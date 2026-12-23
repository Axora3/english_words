-- Account cosmetics and verified practice only. Never import a browser wallet.
-- All mutations serialize on the user's home. Credits and purchases are immutable
-- receipts, not client-supplied totals. Opting out only affects public scoring.
create table ew_arena.homes (
 user_id uuid primary key references public.ew_profiles on delete cascade,
 settings jsonb not null default '{"tier":0,"pose":"idle","name":"","wear":[],"layouts":{},"scene":"meadow"}',
 bucket timestamptz not null default clock_timestamp(),
 requests integer not null default 0
);
create table ew_arena.study_turns (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references ew_arena.homes on delete cascade,
 lesson integer not null references ew_arena.questions,
 study_day date not null,
 started timestamptz not null,
 submitted timestamptz,
 xp integer not null default 0 check(xp in (0,15)),
 unique(user_id,study_day,lesson)
);
create index ew_study_active on ew_arena.study_turns(user_id,started) where submitted is null;
create table ew_arena.purchases (
 user_id uuid not null references ew_arena.homes on delete cascade,
 item text not null,
 price integer not null check(price>0),
 purchased timestamptz not null default clock_timestamp(),
 primary key(user_id,item)
);
alter table ew_arena.homes enable row level security;
alter table ew_arena.study_turns enable row level security;
alter table ew_arena.purchases enable row level security;
revoke all on ew_arena.homes,ew_arena.study_turns,ew_arena.purchases from public, anon, authenticated, service_role;

create function public.ew_economy(p_owner uuid,p_action text,p_value text default null,p_slot integer default null,p_room text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 uid uuid:=auth.uid();
 now_at timestamptz;
 today date;
 h ew_arena.homes;
 t ew_arena.study_turns;
 q ew_arena.questions;
 total integer;
 spent integer;
 cost integer;
 required_tier integer;
 tier integer;
 furnishing boolean;
 receipt_map jsonb;
 outcome text:='ok';
 current_question jsonb;
 space jsonb;
 k text;
begin
 if uid is null or uid is distinct from p_owner then
  raise exception 'account mismatch' using errcode='42501';
 end if;
 if char_length(p_value)>64 or char_length(p_room)>16 or char_length(p_action)>16 then
  raise exception 'invalid payload' using errcode='22023';
 end if;
 insert into public.ew_profiles(id) values(uid) on conflict do nothing;
 insert into ew_arena.homes(user_id) values(uid) on conflict do nothing;
 select * into strict h from ew_arena.homes where user_id=uid for update;
 now_at:=clock_timestamp();
 today:=(now_at at time zone 'UTC')::date;
 if h.bucket<=now_at-interval '1 minute' then h.bucket:=now_at; h.requests:=0; end if;
 if h.requests>=60 then raise exception 'economy rate limit' using errcode='54000'; end if;
 tier:=(h.settings->>'tier')::integer;
 select coalesce(sum(xp),0) into total from ew_arena.study_turns where user_id=uid;
 select coalesce(sum(price),0) into spent from ew_arena.purchases where user_id=uid;
 select c.price,c.min_tier,c.furniture into cost,required_tier,furnishing from (values
  ('scarf',2,0,false),('hat',4,0,false),('glasses',6,0,false),('headphones',8,0,false),('coat',10,0,false),
  ('plant',2,0,true),('desk',5,0,true),('lamp',8,0,true),('books',12,1,true),('picture',8,0,true),
  ('flowers',4,0,true),('trophy',15,2,true),('roof',18,1,false),('snow',9,0,true)
 ) as c(item,price,min_tier,furniture) where c.item=p_value;

 if p_action in ('start','read') then
  select * into t from ew_arena.study_turns where user_id=uid and submitted is null
   and started>now_at-interval '5 minutes' and study_day=today order by started desc limit 1;
  if p_action='start' and t.id is null then
   select * into q from ew_arena.questions v where not exists
    (select 1 from ew_arena.study_turns s where s.user_id=uid and s.study_day=today and s.lesson=v.id)
    order by random() limit 1;
   if q.id is null then outcome:='daily-limit';
   else
    insert into ew_arena.study_turns(user_id,lesson,study_day,started) values(uid,q.id,today,now_at) returning * into t;
   end if;
  end if;
  if t.id is not null then
   select * into strict q from ew_arena.questions where id=t.lesson;
   current_question:=jsonb_build_object('id',t.id,'prompt',q.prompt,'options',q.options,'expires',t.started+interval '5 minutes');
  end if;
 elsif p_action='answer' then
  select * into t from ew_arena.study_turns where user_id=uid and id=p_value::uuid;
  if t.id is null or p_slot is null or p_slot not between 1 and 4 then raise exception 'invalid turn' using errcode='22023'; end if;
  if t.submitted is not null then outcome:='already-answered';
  elsif t.started<=now_at-interval '5 minutes' or t.study_day<>today then outcome:='expired';
  else
   select * into strict q from ew_arena.questions where id=t.lesson;
   if q.correct=p_slot then
    t.xp:=15; total:=total+t.xp; outcome:='correct';
    perform public.ew_record_verified_event(uid,'practice:'||t.id::text,'practice');
   else outcome:='incorrect'; end if;
   update ew_arena.study_turns set submitted=now_at,xp=t.xp where id=t.id;
  end if;
 elsif p_action='buy' then
  if cost is null or required_tier>tier then raise exception 'invalid item' using errcode='22023'; end if;
  if exists(select from ew_arena.purchases where user_id=uid and item=p_value) then outcome:='owned';
  elsif total/5-spent<cost then outcome:='insufficient';
  else
   insert into ew_arena.purchases(user_id,item,price) values(uid,p_value,cost);
   spent:=spent+cost;
  end if;
 elsif p_action in ('wear','remove') then
  if furnishing is distinct from false or not exists(select from ew_arena.purchases where user_id=uid and item=p_value)
    then raise exception 'item unavailable' using errcode='22023'; end if;
  h.settings:=jsonb_set(h.settings,'{wear}',((h.settings->'wear')-p_value)||
   case when p_action='wear' then jsonb_build_array(p_value) else '[]'::jsonb end);
 elsif p_action='upgrade' and p_value=(tier+1)::text and total>=(array[100,350,750,1500])[tier+1] then
  h.settings:=jsonb_set(h.settings,'{tier}',to_jsonb(tier+1));
 elsif (p_action='pose' and p_value in ('idle','welcome','reading','thinking','happy','sleeping','writing','speaking'))
    or (p_action='scene' and p_value in ('meadow','sea','dusk'))
    or (p_action='name' and char_length(btrim(p_value)) between 1 and 24 and p_value !~ '[[:cntrl:]]') then
  h.settings:=jsonb_set(h.settings,array[p_action],to_jsonb(btrim(p_value)));
 elsif p_action in ('wall','floor','place') then
  if tier < (case p_room when 'study' then 0 when 'garden' then 0 when 'bed' then 1 when 'library' then 2 when 'lounge' then 3 else 99 end)
    then raise exception 'invalid room' using errcode='22023'; end if;
  if p_action='place' and p_slot between 0 and 2 and p_value is not null then
   if p_value<>'' then
    if furnishing is distinct from true or not exists(select from ew_arena.purchases where user_id=uid and item=p_value)
      then raise exception 'item unavailable' using errcode='22023'; end if;
    for k in select jsonb_object_keys(h.settings->'layouts') loop
     for i in 0..2 loop
      if h.settings#>>array['layouts',k,'items',i::text]=p_value then
       h.settings:=jsonb_set(h.settings,array['layouts',k,'items',i::text],'null');
      end if;
     end loop;
    end loop;
   end if;
  elsif ((p_action='wall' and p_value in ('cream','mint','blue')) or (p_action='floor' and p_value in ('wood','grass','sand'))) is not true
   then raise exception 'invalid furniture' using errcode='22023';
  end if;
  space:=coalesce(h.settings#>array['layouts',p_room],jsonb_build_object('wall','cream','floor',case when p_room='garden' then 'grass' else 'wood' end,'items','[null,null,null]'::jsonb));
  if p_action='place' then
   space:=jsonb_set(space,array['items',p_slot::text],coalesce(to_jsonb(nullif(p_value,'')),'null'::jsonb));
  else space:=jsonb_set(space,array[p_action],to_jsonb(p_value)); end if;
  h.settings:=jsonb_set(h.settings,array['layouts',p_room],space);
 else raise exception 'invalid economy action' using errcode='22023';
 end if;
 update ew_arena.homes set settings=h.settings,bucket=h.bucket,requests=h.requests+1 where user_id=uid;
 select coalesce(jsonb_object_agg(item,jsonb_build_object('id','purchase:'||item,'at',floor(extract(epoch from purchased)*1000),'price',price)),'{}')
  into receipt_map from ew_arena.purchases where user_id=uid;
 return jsonb_build_object('home',h.settings||jsonb_build_object('receipts',receipt_map),'xp',total,'coins',total/5-spent,'turn',current_question,'status',outcome);
end;
$$;
revoke all on function public.ew_economy(uuid,text,text,integer,text) from public,anon,authenticated,service_role;
grant execute on function public.ew_economy(uuid,text,text,integer,text) to authenticated;
