-- Private storage for an opt-in scoreboard. Trusted event ingestion is server-only.
create table public.ew_leaderboard_profiles (
  user_id uuid primary key references public.ew_profiles(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 32 and display_name !~ '[@[:cntrl:]]'),
  avatar text not null check (avatar in ('welcome','reading','headphones','trophy')),
  enabled boolean not null default false
);

create table public.ew_leaderboard_events (
  user_id uuid not null references public.ew_leaderboard_profiles(user_id) on delete cascade,
  event_key text not null check (event_key ~ '^[A-Za-z0-9:_-]{1,100}$'),
  kind text not null check (kind in ('word','review','grammar','practice','test','challenge')),
  xp smallint not null check (xp between 5 and 30),
  verified_at timestamptz not null default clock_timestamp(),
  primary key (user_id, event_key)
);

create index ew_leaderboard_events_user_time on public.ew_leaderboard_events(user_id, verified_at);
alter table public.ew_leaderboard_profiles enable row level security;
alter table public.ew_leaderboard_events enable row level security;
revoke all on public.ew_leaderboard_profiles, public.ew_leaderboard_events from public, anon, authenticated, service_role;

create function public.ew_set_leaderboard_profile(p_enabled boolean, p_name text, p_avatar text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  chosen_name text := btrim(p_name);
begin
  if uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if p_enabled is false then
    update public.ew_leaderboard_profiles set enabled = false where user_id = uid;
    return;
  end if;
  if p_enabled is null or chosen_name is null or char_length(chosen_name) not between 2 and 32
     or chosen_name ~ '[@[:cntrl:]]' or p_avatar is null or p_avatar not in ('welcome','reading','headphones','trophy') then
    raise exception 'invalid public profile' using errcode = '22023';
  end if;
  insert into public.ew_profiles(id) values (uid) on conflict (id) do nothing;
  insert into public.ew_leaderboard_profiles(user_id,display_name,avatar,enabled)
    values (uid,chosen_name,p_avatar,true)
    on conflict (user_id) do update
    set display_name = excluded.display_name, avatar = excluded.avatar, enabled = true;
end;
$$;

create function public.ew_record_verified_event(p_user_id uuid, p_event_key text, p_kind text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  points smallint := case p_kind
    when 'word' then 10 when 'review' then 5 when 'grammar' then 30
    when 'practice' then 15 when 'test' then 25 when 'challenge' then 10 end;
  enrollment boolean;
  now_at timestamptz;
begin
  if p_user_id is null or points is null or p_event_key is null or p_event_key !~ '^[A-Za-z0-9:_-]{1,100}$' then
    raise exception 'invalid verified event' using errcode = '22023';
  end if;
  -- Row locking serializes writes per player and makes opt-out atomic with scoring.
  select p.enabled into enrollment from public.ew_leaderboard_profiles p where p.user_id = p_user_id for update;
  if enrollment is distinct from true then return false; end if;
  if exists (select 1 from public.ew_leaderboard_events where user_id = p_user_id and event_key = p_event_key) then
    return false;
  end if;
  now_at := clock_timestamp();
  if (select count(*) from public.ew_leaderboard_events where user_id = p_user_id and verified_at > now_at - interval '1 minute') >= 20 then
    raise exception 'verified event rate limit' using errcode = '54000';
  end if;
  insert into public.ew_leaderboard_events(user_id,event_key,kind,xp,verified_at)
    values (p_user_id,p_event_key,p_kind,points,now_at);
  return true;
end;
$$;

create function public.ew_leaderboard(p_period text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  month_start timestamptz := date_trunc('month', now() at time zone 'UTC') at time zone 'UTC';
  since_at timestamptz;
  result jsonb;
  own jsonb;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  since_at := case p_period
    when 'week' then date_trunc('week', now() at time zone 'UTC') at time zone 'UTC'
    when 'month' then month_start when 'all' then '-infinity'::timestamptz end;
  if since_at is null then raise exception 'invalid ranking period' using errcode = '22023'; end if;
  select jsonb_build_object('name',display_name,'avatar',avatar,'enabled',enabled)
    into own from public.ew_leaderboard_profiles where user_id = uid;
  with scores as (
    select p.user_id,p.display_name,p.avatar,
      sum(e.xp) filter (where e.verified_at >= since_at) as xp,
      coalesce(sum(e.xp) filter (where e.verified_at >= month_start),0) as month_xp
    from public.ew_leaderboard_profiles p
    join public.ew_leaderboard_events e on e.user_id = p.user_id
    where p.enabled and e.verified_at >= least(since_at,month_start)
    group by p.user_id,p.display_name,p.avatar
  ), ranked as (
    select user_id,display_name,avatar,xp,
      row_number() over (order by xp desc, user_id) as position,
      case when month_xp >= 3000 then 'diamond' when month_xp >= 1500 then 'emerald'
           when month_xp >= 750 then 'gold' when month_xp >= 300 then 'silver' else 'bronze' end as league
    from scores where xp > 0
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'rank',position,'name',display_name,'avatar',avatar,'xp',xp,'league',league,'self',user_id=uid
  ) order by position),'[]'::jsonb)
  into result from ranked where position <= 50 or user_id = uid;
  return jsonb_build_object('rows',result,'profile',own,'optedIn',coalesce((own->>'enabled')::boolean,false));
end;
$$;

revoke all on function public.ew_set_leaderboard_profile(boolean,text,text), public.ew_leaderboard(text)
  from public, anon, authenticated, service_role;
grant execute on function public.ew_set_leaderboard_profile(boolean,text,text), public.ew_leaderboard(text) to authenticated;
revoke all on function public.ew_record_verified_event(uuid,text,text) from public, anon, authenticated, service_role;
grant execute on function public.ew_record_verified_event(uuid,text,text) to service_role;
