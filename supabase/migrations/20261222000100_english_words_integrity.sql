-- Conquest receipts, lobby consent and room retries. Apply transactionally.
alter table ew_arena.stakes add column settlement text
 check (settlement is null or (settlement in ('captured','defended','draw','superseded') and settled));
alter table ew_arena.matches add constraint ew_match_scores
 check(score_a between 0 and round and score_b between 0 and round);
alter table ew_arena.members add constraint ew_room_scores
 check(answered between 0 and 10 and score between 0 and answered);
alter table ew_arena.rooms add constraint ew_room_round
 check(round between 0 and cardinality(deck));
create index ew_rooms_host on ew_arena.rooms(host,expires) where not finished;
create index ew_friends_recipient on ew_arena.friends(recipient);
create index ew_blocks_target on ew_arena.blocks(blocked);
create index ew_answers_player on ew_arena.answers(player);

-- A deletion invalidates prior invitations and releases protection with ownership.
create function ew_arena.release_land() returns trigger language plpgsql set search_path='' as $$
begin
 new.revision:=old.revision+1;
 new.protected_until:=null;
 return new;
end $$;
create trigger ew_release_land before update of owner on ew_arena.land
 for each row when (old.owner is not null and new.owner is null) execute function ew_arena.release_land();
update ew_arena.land set protected_until=null,revision=revision+1
 where owner is null and protected_until is not null;

-- Store what this transaction actually awarded. Never infer an old capture from today's owner.
create or replace function ew_arena.settle_land() returns trigger language plpgsql set search_path='' as $$
declare
 stake ew_arena.stakes;
 target ew_arena.land;
 winner text;
 receipt text:='superseded';
begin
 select * into stake from ew_arena.stakes where match_id=new.id and not settled for update;
 if not found then return new; end if;
 if new.outcome=0 then receipt:='draw';
 elsif new.outcome in (-1,1) then
  winner:=case new.outcome when 1 then new.a else new.b end;
  select * into target from ew_arena.land where district=stake.district for update;
  if target.revision=stake.revision and (target.owner is null or target.owner=new.b)
     and (target.protected_until is null or target.protected_until<=clock_timestamp()) then
   receipt:=case when target.owner=winner then 'defended' else 'captured' end;
   update ew_arena.land set owner=winner,protected_until=clock_timestamp()+interval '1 day',
    revision=revision+1 where district=target.district;
  end if;
 end if;
 update ew_arena.stakes set settled=true,settlement=receipt where match_id=new.id;
 return new;
end $$;

-- A post-join block must also prevent starting a shared lobby.
create or replace function ew_arena.clear_friend() returns trigger language plpgsql set search_path='' as $$
begin
 delete from ew_arena.friends where (sender,recipient) in ((new.player,new.blocked),(new.blocked,new.player));
 delete from ew_arena.members m using ew_arena.rooms r
  where m.room=r.code and r.round=0
   and m.player=case when r.host=new.player then new.blocked else new.player end
   and exists(select 1 from ew_arena.members other where other.room=r.code and other.player=new.blocked);
 return new;
end $$;
revoke all on all tables in schema ew_arena from public,anon,authenticated,service_role;
revoke all on all functions in schema ew_arena from public,anon,authenticated,service_role;

create or replace function public.ew_community(p_action text default 'state',p_value text default null,p_match uuid default null,p_district int default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 snap jsonb;
 me text;
 target text:=upper(trim(p_value));
 land ew_arena.land;
 mid uuid;
 lookup jsonb;
begin
 if auth.uid() is null or length(p_value)>64 then raise exception 'invalid request'; end if;
 perform pg_advisory_xact_lock(47329,301);
 if p_action in ('state','queue','leave_queue','invite','ready','answer','decline','forfeit','block','unblock','accept') then
  snap:=public.ew_arena_action(p_action,p_match,p_value);
 else
  snap:=public.ew_arena_state();
 end if;
 me:=snap->>'code';
 if p_action='visibility' and p_value in ('on','off') then
  update ew_arena.players set discoverable=p_value='on' where code=me;
 elsif p_action in ('request','lookup') then
  select jsonb_build_object('code',p.code,'name',l.display_name,'avatar',l.avatar) into lookup
   from ew_arena.players p left join public.ew_leaderboard_profiles l on l.user_id=p.user_id and l.enabled
   where p.code=target and p.discoverable and p.code<>me and not exists
    (select 1 from ew_arena.blocks where (player,blocked) in ((me,target),(target,me)));
  if lookup is null then raise exception 'unavailable'; end if;
  if p_action='request' then
   insert into ew_arena.friends(sender,recipient) values(me,target) on conflict do nothing;
  end if;
 elsif p_action='approve' then
  update ew_arena.friends set accepted=true where sender=target and recipient=me;
  if not found then raise exception 'unknown request'; end if;
 elsif p_action='remove' then
  delete from ew_arena.friends where (sender,recipient) in ((me,target),(target,me));
 elsif p_action='challenge' then
  select * into land from ew_arena.land where district=p_district for update;
  if not found or land.protected_until>clock_timestamp() or (land.owner is not null and land.owner<>target)
     then raise exception 'unavailable'; end if;
  snap:=public.ew_arena_action('invite',null,target);
  insert into ew_arena.stakes(match_id,district,revision) values((snap#>>'{match,id}')::uuid,p_district,land.revision);
 elsif p_action is null or p_action not in ('state','queue','leave_queue','invite','ready','answer','decline','forfeit','block','unblock','accept') then
  raise exception 'invalid action';
 end if;
 mid:=(snap#>>'{match,id}')::uuid;
 if p_action in ('accept','ready') and exists(
  select 1 from ew_arena.stakes s join ew_arena.land l on l.district=s.district
  where s.match_id=mid and (p_district is distinct from s.district or s.revision<>l.revision))
 then raise exception 'confirm current stake'; end if;
 return snap||jsonb_build_object(
  'history',(select coalesce(jsonb_agg(h.item||jsonb_build_object(
   'district',s.district,'settlement',s.settlement,
   'captured',coalesce(s.settlement='captured' and h.item->>'result'='win',false),
   'defended',coalesce(s.settlement='defended' and h.item->>'result'='win',false))
   order by h.ord),'[]'::jsonb)
   from jsonb_array_elements(snap->'history') with ordinality h(item,ord)
   left join ew_arena.stakes s on s.match_id=(h.item->>'id')::uuid),
  'visibility',(select discoverable from ew_arena.players where code=me),
  'lookup',lookup,
  'stake',(select district from ew_arena.stakes where match_id=mid),
  'land',array(select jsonb_build_object('district',district,'owner',owner,'until',protected_until,
   'protected',coalesce(protected_until>clock_timestamp(),false)) from ew_arena.land order by district),
  'friends',array(select jsonb_build_object('code',p.code,'incoming',recipient=me,'accepted',accepted,
   'name',l.display_name,'avatar',l.avatar)
   from ew_arena.friends f join ew_arena.players p on p.code=case when f.sender=me then f.recipient else f.sender end
   left join public.ew_leaderboard_profiles l on l.user_id=p.user_id and l.enabled
   where me in (sender,recipient)),
  'ranking',case when p_action='state' and p_value in ('global','friends','season','territory')
    then ew_arena.board(me,p_value) else '[]'::jsonb end);
end $$;

create or replace function public.ew_room(p_action text,p_code text default null,p_data jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 me text;
 r ew_arena.rooms;
 member ew_arena.members;
 q ew_arena.questions;
 num int;
 size_a int;
 size_b int;
 n int;
 answer int;
begin
 if auth.uid() is null or jsonb_typeof(p_data) is distinct from 'object' or length(p_data::text)>500 or length(p_code)>16 then raise exception 'invalid request'; end if;
 me:=public.ew_arena_state()->>'code';
 if p_action='create' then
  if (select count(*) from ew_arena.rooms where host=me and expires>clock_timestamp() and not finished)>=3 then raise exception 'room limit'; end if;
  num:=(p_data->>'count')::int;
  if num is null or num not in (3,5,10) then raise exception 'invalid length'; end if;
  insert into ew_arena.rooms(host,title,mode,seconds,deck)
   values(me,trim(p_data->>'title'),p_data->>'mode',(p_data->>'seconds')::int,
     array(select id from ew_arena.questions order by random() limit num)) returning * into r;
  insert into ew_arena.members(room,player,team) values(r.code,me,1);
 else
  select * into r from ew_arena.rooms where code=upper(trim(p_code)) and expires>clock_timestamp() for update;
  if not found then raise exception 'unavailable'; end if;
 end if;
 select count(*) filter(where team=1),count(*) filter(where team=2) into size_a,size_b from ew_arena.members where room=r.code;
 if p_action='join' and r.round=0 and size_a+size_b<(case when r.mode='duel' then 2 else 6 end)
 and not exists(select 1 from ew_arena.members x join ew_arena.blocks b
  on (b.player,b.blocked) in ((me,x.player),(x.player,me)) where x.room=r.code) then
  insert into ew_arena.members(room,player,team) values(r.code,me,case when size_a>size_b then 2 else 1 end) on conflict do nothing;
 end if;
 select * into member from ew_arena.members where room=r.code and player=me;
 if not found then raise exception 'unavailable'; end if;
 if p_action='leave' then
  if me=r.host and r.round=0 then delete from ew_arena.rooms where code=r.code;
  elsif r.round=0 then delete from ew_arena.members where room=r.code and player=me; end if;
  return null;
 end if;
 if p_action='ready' and r.round=0 then
  if p_data ? 'ready' and jsonb_typeof(p_data->'ready')<>'boolean' then raise exception 'invalid ready'; end if;
  update ew_arena.members set ready=coalesce((p_data->>'ready')::boolean,not ready) where room=r.code and player=me;
 elsif p_action='start' and me=r.host and r.round=0 then
  if size_a+size_b<2 or (r.mode='team' and (size_a<>size_b or size_a<2))
   or exists(select 1 from ew_arena.members where room=r.code and not ready)
   then raise exception 'not ready'; end if;
  r.round:=1;
  r.deadline:=clock_timestamp()+make_interval(secs=>r.seconds);
 elsif p_action='answer' and not r.finished and r.round>0 and r.deadline>clock_timestamp()
 and member.answered<r.round and (p_data->>'round')::int=r.round then
  answer:=(p_data->>'choice')::int;
  if answer is null or answer not between 1 and 4 then raise exception 'invalid answer'; end if;
  select * into q from ew_arena.questions where id=r.deck[r.round];
  update ew_arena.members set answered=r.round,score=score+(answer=q.correct)::int where room=r.code and player=me;
 elsif p_action is null or p_action not in ('state','join','create') then raise exception 'invalid action'; end if;
 n:=cardinality(r.deck);
 while not r.finished and r.round>0 and (clock_timestamp()>=r.deadline or
   not exists(select 1 from ew_arena.members where room=r.code and answered<>r.round)) loop
  if r.round=n then r.finished:=true;
  else
   r.round:=r.round+1;
   r.deadline:=least(r.deadline,clock_timestamp())+make_interval(secs=>r.seconds);
  end if;
 end loop;
 update ew_arena.rooms set round=r.round,deadline=r.deadline,finished=r.finished where code=r.code
  and (round,deadline,finished) is distinct from (r.round,r.deadline,r.finished);
 select * into q from ew_arena.questions where id=r.deck[r.round];
 return jsonb_build_object('code',r.code,'title',r.title,'mode',r.mode,'host',r.host=me,'total',n,
  'round',r.round,'finished',r.finished,'seconds',r.seconds,'deadline',r.deadline,'server_time',clock_timestamp(),
  'members',array(select jsonb_build_object('self',player=me,'code',player,'team',team,'ready',ready,
    'score',score,'submitted',r.round>0 and answered=r.round) from ew_arena.members where room=r.code order by team,player),
  'question',case when r.round>0 and not r.finished then jsonb_build_object('prompt',q.prompt,'options',q.options) end);
end $$;
revoke all on function public.ew_room(text,text,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.ew_room(text,text,jsonb) to authenticated;
