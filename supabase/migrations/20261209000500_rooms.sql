-- Private cooperative, individual and team sessions. Custom results never affect ranked rating.
create table ew_arena.rooms(
 code text primary key default upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)),
 host text not null references ew_arena.players on delete cascade,
 title text not null check(length(title) between 1 and 40),
 mode text not null check(mode in ('team','group','study','duel')),
 seconds int not null check(seconds in (20,45,90)),
 deck int[] not null check(cardinality(deck) between 3 and 10),
 round int not null default 0, deadline timestamptz, finished boolean not null default false,
 expires timestamptz not null default clock_timestamp()+interval '2 hours'
);
create table ew_arena.members(
 room text references ew_arena.rooms on delete cascade,
 player text references ew_arena.players on delete cascade,
 team int not null check(team in (1,2)), ready boolean not null default false,
 score int not null default 0, answered int not null default 0,
 primary key(room,player)
);
alter table ew_arena.rooms enable row level security;
alter table ew_arena.members enable row level security;
create index on ew_arena.members(player);
create function public.ew_room(p_action text,p_code text default null,p_data jsonb default '{}')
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
 if auth.uid() is null or length(p_data::text)>500 or length(p_code)>16 then raise exception 'invalid request'; end if;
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
  update ew_arena.members set ready=not ready where room=r.code and player=me;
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
 update ew_arena.rooms set round=r.round,deadline=r.deadline,finished=r.finished where code=r.code;
 select * into q from ew_arena.questions where id=r.deck[r.round];
 return jsonb_build_object('code',r.code,'title',r.title,'mode',r.mode,'host',r.host=me,'total',n,
  'round',r.round,'finished',r.finished,'seconds',r.seconds,'deadline',r.deadline,'server_time',clock_timestamp(),
  'members',array(select jsonb_build_object('self',player=me,'code',player,'team',team,'ready',ready,
    'score',score,'submitted',answered=r.round) from ew_arena.members where room=r.code order by team,player),
  'question',case when r.round>0 and not r.finished then jsonb_build_object('prompt',q.prompt,'options',q.options) end);
end $$;
revoke all on function public.ew_room(text,text,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.ew_room(text,text,jsonb) to authenticated;
