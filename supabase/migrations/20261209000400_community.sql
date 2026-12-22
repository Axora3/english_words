-- Player codes are arena pseudonyms. Search is exact and requires the owner's consent.
alter table ew_arena.players add column discoverable boolean not null default false;
create table ew_arena.friends (
 sender text references ew_arena.players on delete cascade,
 recipient text references ew_arena.players on delete cascade,
 accepted boolean not null default false,
 primary key(sender,recipient), check(sender<>recipient)
);
create unique index ew_friend_pair on ew_arena.friends(least(sender,recipient),greatest(sender,recipient));
create table ew_arena.land (
 district integer primary key check(district between 1 and 5),
 owner text references ew_arena.players on delete set null,
 revision integer not null default 0,
 protected_until timestamptz
);
insert into ew_arena.land(district) select generate_series(1,5);
create table ew_arena.stakes (
 match_id uuid primary key references ew_arena.matches on delete cascade,
 district integer references ew_arena.land not null,
 revision integer not null, settled boolean not null default false
);
alter table ew_arena.friends enable row level security;
alter table ew_arena.land enable row level security;
alter table ew_arena.stakes enable row level security;

create function ew_arena.settle_land() returns trigger language plpgsql set search_path='' as $$
declare stake ew_arena.stakes;
begin
 update ew_arena.stakes set settled=true where match_id=new.id and not settled returning * into stake;
 if found and new.outcome in (-1,1) then
  update ew_arena.land set owner=case new.outcome when 1 then new.a else new.b end,
   protected_until=clock_timestamp()+interval '1 day',revision=revision+1
   where district=stake.district and revision=stake.revision and (owner is null or owner=new.b)
    and (protected_until is null or protected_until<=clock_timestamp());
 end if;
 return new;
end $$;
create trigger ew_capture after update of status on ew_arena.matches
 for each row when (old.status='active' and new.status='finished') execute function ew_arena.settle_land();

create function ew_arena.clear_friend() returns trigger language plpgsql set search_path='' as $$
begin
 delete from ew_arena.friends where (sender,recipient) in ((new.player,new.blocked),(new.blocked,new.player));
 return new;
end $$;
create trigger ew_clear_blocked after insert on ew_arena.blocks for each row execute function ew_arena.clear_friend();
revoke all on function ew_arena.clear_friend(),ew_arena.settle_land() from public,anon,authenticated,service_role;

create function ew_arena.board(me text, scope text) returns jsonb language sql stable set search_path='' as $$
 with entrants as (
  select p.code,l.display_name,l.avatar,p.rating,
   (select count(*) from ew_arena.land where owner=p.code) as holdings,
   (select count(*) from ew_arena.matches m where m.mode='ranked' and m.status='finished'
    and m.finished_at>=date_trunc('quarter',now() at time zone 'UTC') at time zone 'UTC'
    and ((m.a=p.code and m.outcome=1) or (m.b=p.code and m.outcome=-1))) as wins
  from ew_arena.players p join public.ew_leaderboard_profiles l on l.user_id=p.user_id and l.enabled
  where not exists(select 1 from ew_arena.blocks where (player,blocked) in ((me,p.code),(p.code,me)))
   and (scope<>'friends' or p.code=me or exists(select 1 from ew_arena.friends
    where accepted and (sender,recipient) in ((me,p.code),(p.code,me))))
   and (scope='territory' or exists(select 1 from ew_arena.matches m
    where m.status='finished' and m.mode='ranked' and p.code in(m.a,m.b)))
 ), scored as (
  select *,case scope when 'territory' then holdings when 'season' then wins else rating end as points
  from entrants where (scope<>'territory' or holdings>0) and (scope<>'season' or wins>0)
 ), standings as (
  select *,row_number() over(order by points desc,code) as position from scored
 )
 select coalesce(jsonb_agg(jsonb_build_object('name',display_name,'avatar',avatar,'rating',rating,
  'points',points,'rank',position,'self',code=me) order by position),'[]'::jsonb)
  from standings where position<=50 or code=me
$$;
revoke all on function ew_arena.board(text,text) from public,anon,authenticated,service_role;

create function public.ew_community(p_action text default 'state',p_value text default null,p_match uuid default null,p_district int default null)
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
-- Only the wrapper can accept a staked game. The internal state reader needs definer privileges.
alter function public.ew_arena_state() security definer;
revoke execute on function public.ew_arena_action(text,uuid,text) from authenticated;
revoke all on function public.ew_community(text,text,uuid,int) from public,anon,authenticated,service_role;
grant execute on function public.ew_community(text,text,uuid,int) to authenticated;
