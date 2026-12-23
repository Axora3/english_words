-- Only the two public RPCs may access the private arena. Never expose answer keys via REST.
create schema ew_arena;
revoke all on schema ew_arena from public, anon, authenticated, service_role;

create table ew_arena.players (
  code text primary key default upper(substr(replace(gen_random_uuid()::text,'-',''),1,16)),
  user_id uuid unique not null references public.ew_profiles(id) on delete cascade,
  rating int not null default 1000,
  queue text check(queue in ('ranked','casual')),
  queued_at timestamptz,
  budget_start timestamptz not null default clock_timestamp(),
  requests int not null default 0,
  invites int not null default 0
);
create index on ew_arena.players(queue, queued_at) where queue is not null;
create table ew_arena.blocks (
  player text references ew_arena.players on delete cascade,
  blocked text references ew_arena.players on delete cascade,
  primary key(player, blocked), check(player <> blocked)
);
create table ew_arena.questions (
  id int generated always as identity primary key,
  prompt text not null, options text[] not null check(cardinality(options)=4),
  correct int not null check(correct between 1 and 4)
);
insert into ew_arena.questions(prompt,options,correct) values
 ('mountain','{гол,уул,хөндий,үүл}',2),
 ('river','{мод,арал,гол,уул}',3),
 ('forest','{ой,хот,тууз,зам}',1),
 ('island','{зам,нуур,гол,арал}',4),
 ('morning','{шөнө,орой,өглөө,өдөр}',3),
 ('garden','{цэцэрлэг,тэнгэр,далай,зам}',1),
 ('She ___ a book right now.','{reads,is reading,read,reading}',2),
 ('We ___ to school yesterday.','{go,goes,going,went}',4),
 ('Tom ___ a cat.','{have,has,having,are}',2),
 ('I ___ never visited Paris.','{am,had been,have,was}',3),
 ('They ___ playing football now.','{are,was,do,is}',1),
 ('There ___ two apples on the table.','{is,be,am,are}',4);

create table ew_arena.matches (
  id uuid primary key default gen_random_uuid(),
  a text not null references ew_arena.players on delete cascade,
  b text not null references ew_arena.players on delete cascade,
  check(a<>b),
  mode text not null check(mode in ('casual','ranked')),
  status text not null check(status in ('invited','waiting','active','finished')),
  ready_a boolean not null default false, ready_b boolean not null default false,
  deck int[] not null check(cardinality(deck)=5),
  round int not null default 1 check(round between 1 and 5),
  deadline timestamptz not null,
  created_at timestamptz not null default clock_timestamp(),
  finished_at timestamptz,
  outcome int check(outcome between -1 and 1),
  delta int not null default 0,
  score_a int not null default 0, score_b int not null default 0
);
create index on ew_arena.matches(a,status,finished_at desc);
create index on ew_arena.matches(b,status,finished_at desc);
create table ew_arena.answers (
  match_id uuid references ew_arena.matches on delete cascade,
  round int check(round between 1 and 5),
  player text references ew_arena.players on delete cascade,
  choice int not null check(choice between 1 and 4),
  primary key(match_id, round, player)
);
alter table ew_arena.players enable row level security;
alter table ew_arena.blocks enable row level security;
alter table ew_arena.questions enable row level security;
alter table ew_arena.matches enable row level security;
alter table ew_arena.answers enable row level security;

-- Finish exactly once under the arena transaction lock. Only ranked matchmaking changes Elo.
create function ew_arena.finish(m ew_arena.matches, outcome_a int)
returns void language plpgsql set search_path='' as $$
declare
  change int := 0;
  difference int;
begin
  if m.status <> 'active' then raise exception 'match not active'; end if;
  if m.mode='ranked' then
    select b.rating-a.rating into difference from ew_arena.players a, ew_arena.players b
      where a.code=m.a and b.code=m.b;
    change := round(24 * ((1+outcome_a)/2.0 - 1/(1+power(10,difference/400.0))));
  end if;
  update ew_arena.matches set status='finished', outcome=outcome_a, delta=change,
    finished_at=clock_timestamp() where id=m.id and status='active';
  if found and change<>0 then
    update ew_arena.players set rating=rating+case when code=m.a then change else -change end
      where code in (m.a,m.b);
  end if;
end $$;

-- Resolve elapsed rounds from the prior deadline. Closing both browsers cannot pause the clock.
create function ew_arena.advance(me text)
returns void language plpgsql set search_path='' as $$
declare
  m ew_arena.matches;
  expired boolean;
begin
  select * into m from ew_arena.matches where status<>'finished' and me in (a,b) for update;
  if not found then return; end if;
  if m.status <> 'active' then
    delete from ew_arena.matches where id=m.id and deadline<=clock_timestamp();
    return;
  end if;
  loop
    expired := m.deadline<=clock_timestamp();
    exit when not expired and (select count(*) from ew_arena.answers
      where match_id=m.id and round=m.round)<2;
    if m.round=5 then
      perform ew_arena.finish(m,sign(m.score_a-m.score_b)::int);
      return;
    end if;
    update ew_arena.matches set round=round+1,
      deadline=(case when expired then deadline else clock_timestamp() end)
        + case when mode='ranked' then interval '20 seconds' else interval '90 seconds' end
      where id=m.id returning * into m;
  end loop;
end $$;

create function public.ew_arena_action(p_action text,p_match uuid default null,p_value text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  uid uuid := auth.uid();
  me text;
  opponent text;
  m ew_arena.matches;
  own_a boolean;
  choice int;
  correct int;
  payload jsonb;
  now_at timestamptz;
  viewer ew_arena.players;
begin
  if uid is null then raise exception 'authentication required' using errcode='28000'; end if;
  if length(p_value)>64 then raise exception 'invalid value'; end if;
  -- A single ordering point covers queue selection, invitations, blocks and match settlement.
  perform pg_advisory_xact_lock(47329,301);
  now_at := clock_timestamp();
  insert into public.ew_profiles(id) values(uid) on conflict do nothing;
  insert into ew_arena.players(user_id) values(uid) on conflict(user_id) do nothing;
  update ew_arena.players set
    invites=case when budget_start<=now_at-interval '1 minute' then 0 else invites end,
    requests=case when budget_start<=now_at-interval '1 minute' then 1 else requests+1 end,
    budget_start=case when budget_start<=now_at-interval '1 minute' then now_at else budget_start end,
    queue=case when queued_at<=now_at-interval '45 seconds' then null else queue end
    where user_id=uid returning * into viewer;
  if viewer.requests>100 then raise exception 'slow down'; end if;
  me := viewer.code;
  perform ew_arena.advance(me);
  select * into m from ew_arena.matches where status<>'finished' and me in (a,b);
  own_a := m.a=me;
  if p_action='state' then
    if viewer.queue is not null then
      update ew_arena.players set queued_at=now_at where code=me;
    end if;
  elsif p_action='leave_queue' then
    update ew_arena.players set queue=null where code=me;
  elsif p_action in ('block','unblock') then
    opponent := upper(trim(p_value));
    if p_action='block' then
      insert into ew_arena.blocks values(me,opponent) on conflict do nothing;
      if opponent in (m.a,m.b) then
        if m.status='active' then
          perform ew_arena.finish(m,case when own_a then -1 else 1 end);
        else
          delete from ew_arena.matches where id=m.id;
        end if;
      end if;
    else
      delete from ew_arena.blocks where player=me and blocked=opponent;
    end if;
  elsif p_action in ('queue','invite') then
    if m.id is not null then raise exception 'already playing'; end if;
    if p_action='invite' then
      if viewer.invites>=5 then raise exception 'invite limit'; end if;
      update ew_arena.players set invites=invites+1 where code=me;
      opponent := upper(trim(p_value));
      if opponent is null or opponent=me or not exists(select 1 from ew_arena.players where code=opponent and (queue is null or queued_at<=now_at-interval '45 seconds'))
        then raise exception 'unavailable'; end if;
      perform ew_arena.advance(opponent);
      if exists(select 1 from ew_arena.matches where opponent in (a,b) and status<>'finished')
        or exists(select 1 from ew_arena.blocks where (player,blocked) in ((me,opponent),(opponent,me)))
        then raise exception 'unavailable'; end if;
    else
      if p_value is null or p_value not in ('casual','ranked') then raise exception 'invalid mode'; end if;
      select p.code into opponent from ew_arena.players p
        where p.code<>me and p.queue=p_value and p.queued_at>now_at-interval '45 seconds'
          and not exists(select 1 from ew_arena.blocks where (player,blocked) in ((me,p.code),(p.code,me)))
          and (p_value='casual' or (abs(p.rating-viewer.rating)<=200 and not exists(
            select 1 from ew_arena.matches h where h.mode='ranked' and h.finished_at>now_at-interval '1 hour'
              and (h.a,h.b) in ((me,p.code),(p.code,me)))))
        order by p.queued_at limit 1;
    end if;
    if opponent is null then
      update ew_arena.players set queue=p_value,queued_at=now_at where code=me;
    else
      update ew_arena.players set queue=null where code in (me,opponent);
      insert into ew_arena.matches(a,b,mode,status,deck,deadline)
        values(me,opponent,case when p_action='invite' then 'casual' else p_value end,
          case when p_action='invite' then 'invited' else 'waiting' end,
          array(select id from ew_arena.questions order by random() limit 5),now_at+interval '90 seconds');
    end if;
  elsif m.id is null or p_match is distinct from m.id then
    raise exception 'invalid match';
  elsif p_action='accept' and not own_a and m.status='invited' then
    update ew_arena.matches set status='waiting',deadline=now_at+interval '90 seconds' where id=m.id;
  elsif p_action='decline' and m.status in ('waiting','invited') then
    delete from ew_arena.matches where id=m.id;
  elsif p_action='ready' and m.status='waiting' then
    update ew_arena.matches set ready_a=ready_a or own_a, ready_b=ready_b or not own_a
      where id=m.id returning * into m;
    if m.ready_a and m.ready_b then
      update ew_arena.matches set status='active',
        deadline=now_at+case when mode='ranked' then interval '20 seconds' else interval '90 seconds' end
        where id=m.id;
    end if;
  elsif p_action='answer' and m.status='active' then
    if p_value is null or p_value !~ '^[1-5]:[1-4]$' or left(p_value,1)::int<>m.round
      or clock_timestamp()>=m.deadline then raise exception 'invalid or expired answer'; end if;
    choice := right(p_value,1)::int;
    insert into ew_arena.answers values(m.id,m.round,me,choice);
    select q.correct into correct from ew_arena.questions q where id=m.deck[m.round];
    if choice=correct then
      update ew_arena.matches set score_a=score_a+own_a::int, score_b=score_b+(not own_a)::int where id=m.id;
    end if;
    perform ew_arena.advance(me);
  elsif p_action='forfeit' and m.status='active' then
    perform ew_arena.finish(m,case when own_a then -1 else 1 end);
  else raise exception 'invalid action';
  end if;
  select * into viewer from ew_arena.players where code=me;
  select * into m from ew_arena.matches where status<>'finished' and me in (a,b);
  if found then
    own_a := m.a=me;
    payload := jsonb_build_object(
      'id',m.id,'mode',m.mode,'status',m.status,'incoming',not own_a,
      'opponent',case when own_a then m.b else m.a end,
      'ready',case when own_a then m.ready_a else m.ready_b end,
      'opponent_ready',case when own_a then m.ready_b else m.ready_a end,
      'score',case when own_a then m.score_a else m.score_b end,
      'opponent_score',case when own_a then m.score_b else m.score_a end,
      'round',m.round,'total',5,'deadline',m.deadline,
      'submitted',exists(select 1 from ew_arena.answers where match_id=m.id and round=m.round and player=me),
      'question',case when m.status='active' then
        (select jsonb_build_object('prompt',prompt,'options',options) from ew_arena.questions where id=m.deck[m.round]) end);
  end if;
  return jsonb_build_object('code',me,'rating',viewer.rating,'queue',viewer.queue,
    'blocked',array(select blocked from ew_arena.blocks where player=me),
    'server_time',clock_timestamp(),'match',payload,
    'history',array(select jsonb_build_object('id',id,'mode',mode,'finished_at',finished_at,
        'opponent',case when a=me then b else a end,
        'score',case when a=me then score_a else score_b end,
        'opponent_score',case when a=me then score_b else score_a end,
        'result',case outcome*(case when a=me then 1 else -1 end) when 1 then 'win' when -1 then 'loss' else 'draw' end,
        'delta',case when a=me then delta else -delta end)
      from ew_arena.matches where status='finished' and me in (a,b) order by finished_at desc limit 10));
end $$;
create function public.ew_arena_state() returns jsonb language sql security invoker set search_path=''
  as $$ select public.ew_arena_action('state') $$;
revoke all on all functions in schema ew_arena from public, anon, authenticated, service_role;
revoke all on function public.ew_arena_state(), public.ew_arena_action(text,uuid,text) from public, anon, authenticated, service_role;
grant execute on function public.ew_arena_state(), public.ew_arena_action(text,uuid,text) to authenticated;
