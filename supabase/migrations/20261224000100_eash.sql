-- Private, versioned eash.papers. No direct REST grants.
create schema eash;
revoke all on schema eash from public,anon,authenticated;
create table eash.admins(uid uuid primary key references auth.users on delete cascade);
create table eash.papers(
 id uuid primary key default gen_random_uuid(), subject int not null check(subject between 0 and 10),
 title text not null check(length(title) between 1 and 150), source text unique not null,
 status text not null default 'DRAFT' check(status in ('DRAFT','NEEDS_REVIEW','VERIFIED','PUBLISHED','ARCHIVED')),
 seconds int check(seconds between 10 and 21600), questions jsonb not null check(jsonb_array_length(questions) between 1 and 150),
 rights boolean not null default false, reward int not null default 0 check(reward in (0,5,10,15))
);
create table eash.members(
 uid uuid primary key references auth.users on delete cascade, alias uuid unique default gen_random_uuid(),
 visible boolean not null default false, goal int not null default 5 check(goal between 1 and 100),
 bucket timestamptz default now(), hits int default 0
);
create table eash.rooms(
 id uuid primary key default gen_random_uuid(), paper uuid not null references eash.papers,
 private boolean not null, capacity int not null check(capacity in (2,4,6)), created timestamptz default now(), deadline timestamptz
);
create table eash.attempts(
 id uuid primary key default gen_random_uuid(), uid uuid not null references eash.members on delete cascade,
 paper uuid not null references eash.papers, room uuid references eash.rooms, team int,
 items jsonb not null, answers jsonb not null default '{}', flags jsonb not null default '{}',
 started timestamptz default now(), deadline timestamptz, finished timestamptz, result jsonb, xp int default 0,
 unique(room,uid)
);
create unique index eash_active on eash.attempts(uid) where finished is null;
create index eash_history on eash.attempts(uid,finished desc);
create index eash_queue on eash.rooms(paper,capacity,created) where deadline is null and not private;
create table eash.feedback(id bigint generated always as identity primary key, uid uuid references eash.members on delete cascade,
 paper uuid references eash.papers, detail text not null check(length(detail) between 1 and 500), created timestamptz default now());
create table eash.audit(id bigint generated always as identity primary key, actor uuid references auth.users on delete set null,
 paper uuid references eash.papers, action text, created timestamptz default now());
create table eash.saved(uid uuid references eash.members on delete cascade,paper uuid references eash.papers,n int,primary key(uid,paper,n));
alter table eash.admins enable row level security;
alter table eash.papers enable row level security;
alter table eash.members enable row level security;
alter table eash.rooms enable row level security;
alter table eash.attempts enable row level security;
alter table eash.feedback enable row level security;
alter table eash.audit enable row level security;
alter table eash.saved enable row level security;

create function eash.grade(items jsonb,answers jsonb) returns jsonb language plpgsql immutable set search_path='' as $$
declare q jsonb; v jsonb; report jsonb:='[]'; count_ok int:=0; blank int:=0; raw int:=0; maximum int:=0; k text; score int;
begin
   for q in select value from jsonb_array_elements(items) loop
    k:=q->>'n'; v:=answers->k; score:=(q->>'points')::int; maximum:=maximum+score;
    if v is null or v='""' or v='[]' or v='{}' then blank:=blank+1; end if;
    if q->>'kind'='multiple' and jsonb_typeof(v)='array' then
     v:=to_jsonb(coalesce(jsonb_typeof(v)='array' and v @> (q->'key') and (q->'key') @> v and jsonb_array_length(v)=jsonb_array_length(q->'key'),false));
    elsif q->>'kind'='numeric' and answers->>k ~ '^-?[0-9]{1,30}([.][0-9]{1,30})?$' then
     v:=to_jsonb((answers->>k)::numeric=(q->>'key')::numeric);
    else v:=to_jsonb(coalesce(v=q->'key',false)); end if;
    if v='true' then raw:=raw+score; count_ok:=count_ok+1; end if;
    report:=report||jsonb_build_object('n',q->'n','ok',v,'key',q->'key','topic',q->'topic');
   end loop;
 return jsonb_build_object('correct',count_ok,'blank',blank,'wrong',jsonb_array_length(items)-blank-count_ok,
    'raw',raw,'max',maximum,'review',report);
end $$;
revoke all on function eash.grade(jsonb,jsonb) from public,anon,authenticated,service_role;

create function public.ew_eash(owner_id uuid, op text, payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); m eash.members; a eash.attempts; p eash.papers; r eash.rooms; q jsonb; v jsonb; report jsonb:='[]';
 admin_ok boolean; count_ok int:=0; blank int:=0; raw int:=0; maximum int:=0; n int; k text; score int;
 t timestamptz; chosen uuid:=(payload->>'paper')::uuid; mode text:=payload->>'mode';
begin
 if u is null or owner_id is distinct from u then raise exception 'account mismatch'; end if;
 if payload is null or jsonb_typeof(payload)<>'object' or length(payload::text)>250000 then raise exception 'invalid payload'; end if;
 insert into eash.members(uid) values(u) on conflict do nothing;
 select * into strict m from eash.members where uid=u for update;
 t:=clock_timestamp();
 if m.bucket<t-interval '1 minute' then m.bucket:=t; m.hits:=0; end if;
 if m.hits>=100 then raise exception 'rate limit'; end if;
 update eash.members set bucket=m.bucket,hits=m.hits+1 where uid=u;
 admin_ok:=exists(select from eash.admins where uid=u);
 if op in ('report','save') and not exists(select from eash.attempts z where z.uid=u and z.paper=chosen and z.finished is not null) then raise exception 'not attempted'; end if;
 if op='settings' then
  update eash.members set visible=coalesce((payload->>'visible')::boolean,visible),goal=coalesce((payload->>'goal')::int,goal) where uid=u;
  return 'true';
 elsif op='report' then
  insert into eash.feedback values(default,u,chosen,payload->>'detail',default); return 'true';
 elsif op='save' then
  insert into eash.saved values(u,chosen,(payload->>'n')::int) on conflict do nothing; return 'true';
 elsif op='admin' then
  if not admin_ok then raise exception 'admin only'; end if;
  if mode='list' then return jsonb_build_object('papers',(select jsonb_agg(x) from (select id,title,status from eash.papers limit 100)x),
    'reports',(select jsonb_agg(x) from (select paper,detail,created from eash.feedback order by created desc limit 50)x),
    'audit',(select jsonb_agg(x) from (select paper,action,created from eash.audit order by created desc limit 50)x)); end if;
  if mode='draft' then
   insert into eash.papers(subject,title,source,questions,seconds) values((payload->>'subject')::int,payload->>'title',payload->>'source',payload->'questions',(payload->>'seconds')::int) returning id into chosen;
  else
   select * into strict p from eash.papers where id=chosen for update;
   if mode='preview' then return to_jsonb(p); end if;
   if mode='edit' and p.status in ('DRAFT','NEEDS_REVIEW') then
    update eash.papers set questions=payload->'questions',status='NEEDS_REVIEW' where id=chosen;
   elsif mode='verify' and p.status in ('DRAFT','NEEDS_REVIEW') and payload->'rights'='true' and length(trim(p.source))>3 then
    for q in select value from jsonb_array_elements(p.questions) loop
     if q->>'kind' in ('single','multiple','matching') and not coalesce(jsonb_typeof(q->'options')='array' and jsonb_array_length(q->'options')>=2 and not exists(select from jsonb_array_elements(q->'options') opt where jsonb_typeof(opt)<>'string' or opt='""') and jsonb_array_length(q->'options')=(select count(distinct opt) from jsonb_array_elements(q->'options') opt),false) then raise exception 'invalid options'; end if;
     if not coalesce(length(trim(q->>'text'))>0 and q->'verified'='true' and (q->>'points')::int between 1 and 100
      and (q->>'page')::int>0 and (q->>'n')::int>0 and ((q->>'kind' in ('single','numeric','short') and jsonb_typeof(q->'key')='string' and length(trim(q->>'key'))>0)
       or (q->>'kind'='multiple' and jsonb_typeof(q->'key')='array' and jsonb_array_length(q->'key')>0 and (q->'options') @> (q->'key'))
       or (q->>'kind'='matching' and jsonb_typeof(q->'key')='object' and q->'key'<>'{}' and jsonb_typeof(q->'options')='array'
          and not exists(select from jsonb_each_text(q->'key') kv where not (q->'options' ? kv.value))))
      and (q->>'kind'<>'single' or (jsonb_typeof(q->'options')='array' and jsonb_array_length(q->'options')>=2 and q->'options' ? (q->>'key')))
      and (q->>'kind'<>'numeric' or q->>'key' ~ '^-?[0-9]+([.][0-9]+)?$'),false) then raise exception 'unverified'; end if;
    end loop;
    if (select count(distinct (value->>'n')::int) from jsonb_array_elements(p.questions))<>jsonb_array_length(p.questions) then raise exception 'duplicate'; end if;
    update eash.papers set status='VERIFIED',rights=true where id=chosen;
   elsif mode='publish' and p.status='VERIFIED' and p.rights then update eash.papers set status='PUBLISHED' where id=chosen;
   elsif mode='archive' then update eash.papers set status='ARCHIVED' where id=chosen;
   else raise exception 'invalid transition'; end if;
  end if;
  insert into eash.audit(actor,paper,action) values(u,chosen,mode); return to_jsonb(chosen);
 elsif op='home' then
  return jsonb_build_object('admin',admin_ok,'visible',m.visible,'goal',m.goal,
   'papers',(select jsonb_agg(x) from (select id,subject,title,seconds,jsonb_array_length(questions) as size,
    (select jsonb_agg(distinct value->>'topic') from jsonb_array_elements(questions) where value->>'topic'<>'') topics
    from eash.papers where status='PUBLISHED' and rights order by title limit 100)x),
   'saved',(select jsonb_agg(jsonb_build_object('paper',paper,'n',n1.n)) from eash.saved n1 where uid=u),
   'active',(select id from eash.attempts where uid=u and finished is null),
   'weak',(select jsonb_agg(w) from (select z.paper,y->>'topic' as topic,count(*) as misses from eash.attempts z, jsonb_array_elements(z.result->'review') y where z.uid=u and y->'ok'='false' and y->>'topic'<>'' group by 1,2 order by 3 desc limit 5)w),
   'history',(select jsonb_agg(x) from (select id,paper,finished,xp,result-'review' as result from eash.attempts where uid=u and finished is not null order by finished desc limit 50)x));
 elsif op='leaders' then
  return coalesce((select jsonb_agg(x) from (select left(b.alias::text,8) as player,sum(z.xp) as xp from eash.attempts z join eash.members b using(uid)
   join eash.papers h on h.id=z.paper where b.visible and z.finished is not null and (payload->>'subject' is null or h.subject=(payload->>'subject')::int)
   and (mode<>'week' or z.finished>t-interval '7 days') and (mode<>'month' or z.finished>t-interval '30 days')
   and (mode<>'battle' or z.room is not null)
   and (mode<>'friends' or b.uid=u or exists(select from ew_arena.friends f
    join ew_arena.players l on l.code=f.sender join ew_arena.players rr on rr.code=f.recipient
    where f.accepted and ((l.user_id=u and rr.user_id=b.uid) or (rr.user_id=u and l.user_id=b.uid))))
   group by b.alias having sum(z.xp)>0 order by 2 desc limit 50)x),'[]');
 end if;
 if op='start' then
  if exists(select from eash.attempts z join eash.rooms rm on rm.id=z.room where z.uid=u and rm.deadline>t
   and exists(select from eash.attempts other where other.room=z.room and other.finished is null)) then raise exception 'battle active'; end if;
  if mode='join' then
   select * into strict r from eash.rooms where id=(payload->>'room')::uuid and deadline is null and created>t-interval '10 minutes' for update;
   chosen:=r.paper;
  end if;
  select * into strict p from eash.papers where id=chosen and status='PUBLISHED' and rights for share;
  a.items:=p.questions;
  if mode in ('quick','private','join') then
   if mode<>'join' then
    n:=coalesce((payload->>'capacity')::int,2);
    perform pg_advisory_xact_lock(hashtext(chosen::text));
    if mode='quick' then select * into r from eash.rooms where paper=chosen and not private and capacity=n and deadline is null and created>t-interval '10 minutes' order by created limit 1 for update; end if;
    if r.id is null then insert into eash.rooms(paper,private,capacity) values(chosen,mode='private',n) returning * into r; end if;
   end if;
   select count(*) into n from eash.attempts where room=r.id;
   insert into eash.attempts(uid,paper,items,room,team) values(u,chosen,a.items,r.id,case when (select count(*) filter(where team=0)>count(*) filter(where team=1) from eash.attempts where room=r.id) then 1 else 0 end) returning * into a;
   if n+1=r.capacity then
    t:=clock_timestamp();
    update eash.rooms set deadline=t+make_interval(secs=>coalesce(p.seconds,90)) where id=r.id returning * into r;
    update eash.attempts set started=t,deadline=r.deadline where room=r.id;
   end if;
  else
   if mode='timed' and p.seconds is not null then a.deadline:=t+make_interval(secs=>p.seconds);
   elsif mode in ('random','topic','mistakes','saved','daily') then
    select jsonb_agg(x) into a.items from (select value as x from jsonb_array_elements(p.questions) j
     where mode='random' or mode='daily' or (mode='topic' and value->>'topic'=payload->>'topic')
     or (mode='saved' and exists(select from eash.saved s where s.uid=u and s.paper=chosen and s.n=(j.value->>'n')::int))
     or (mode='mistakes' and exists(select from eash.attempts z, jsonb_array_elements(z.result->'review') y where z.uid=u and z.paper=chosen and y->'ok'='false' and y->>'n'=j.value->>'n'))
     order by case when mode='daily' then md5(value::text||(t at time zone 'Asia/Ulaanbaatar')::date::text) else random()::text end limit 5) subset;
    if a.items is null then raise exception 'empty'; end if;
   elsif mode is distinct from 'practice' then raise exception 'invalid mode'; end if;
   insert into eash.attempts(uid,paper,items,deadline) values(u,chosen,a.items,a.deadline) returning * into a;
  end if;
 else a.id:=(payload->>'id')::uuid; end if;
 select * into strict a from eash.attempts where uid=u and id=a.id;
 select * into strict p from eash.papers where id=a.paper;
 if a.room is not null then
  select * into strict r from eash.rooms where id=a.room for update;
  select * into strict a from eash.attempts where uid=u and id=a.id;
  if r.deadline is null then
   if op='cancel' or r.created<t-interval '10 minutes' then
    delete from eash.attempts where id=a.id;
    if not exists(select from eash.attempts where room=r.id) then delete from eash.rooms where id=r.id; end if;
    return '{"cancelled":true}';
   end if;
   return jsonb_build_object('waiting',true,'room',a.room,'id',a.id);
  end if;
 end if;
 t:=clock_timestamp();
 if a.finished is null then
  if op in ('answer','finish') and (a.deadline is null or t<a.deadline) then
   if jsonb_typeof(payload->'answers') is distinct from 'object' or length((payload->'answers')::text)>32000 or jsonb_typeof(coalesce(payload->'flags','{}'))<>'object'
    or length(coalesce(payload->>'flags',''))>4000
    or exists(select from jsonb_each(payload->'answers') v1 where jsonb_typeof(v1.value) not in ('string','array','object') or length(v1.value::text)>512
     or not exists(select from jsonb_array_elements(a.items) j where j->>'n'=v1.key)) then raise exception 'invalid answers'; end if;
   a.answers:=payload->'answers'; a.flags:=coalesce(payload->'flags','{}');
   update eash.attempts set answers=a.answers,flags=a.flags where id=a.id;
  end if;
  if op in ('finish','surrender') or t>=a.deadline then
   if op='surrender' then a.answers:='{}'; end if;
   a.result:=eash.grade(a.items,a.answers);
   raw:=(a.result->>'raw')::int;
   a.finished:=least(t,a.deadline);
   if raw>0 and jsonb_array_length(a.items)=jsonb_array_length(p.questions)
    and not exists(select from eash.attempts z where z.uid=u and z.paper=a.paper and z.xp>0) then a.xp:=p.reward; end if;
   a.result:=a.result||jsonb_build_object('seconds',floor(extract(epoch from a.finished-a.started)));
   update eash.attempts set answers=a.answers,finished=a.finished,result=a.result,xp=a.xp where id=a.id;
  end if;
 end if;
 if a.room is not null and a.finished is not null then
  if t<r.deadline and exists(select from eash.attempts z where z.room=a.room and z.finished is null) then
   return jsonb_build_object('id',a.id,'waiting',true,'until',r.deadline);
  end if;
  -- After the deadline, disconnected players are scored from their frozen answers.
  select coalesce(sum(case when z.team=a.team then 1 else -1 end*
    (coalesce(z.result,eash.grade(z.items,z.answers))->>'raw')::int),0) into score from eash.attempts z where z.room=a.room;
  a.result:=a.result||jsonb_build_object('margin',score);
 end if;
 return jsonb_build_object('id',a.id,'paper',p.id,'title',p.title,'subject',p.subject,'deadline',a.deadline,'now',t,
  'answers',a.answers,'flags',a.flags,'room',a.room,'result',a.result,'xp',a.xp,
  'items',(select jsonb_agg((value-'key'-'verified')||case when value->>'kind'='matching' then jsonb_build_object('prompts',(select jsonb_agg(prompt order by prompt) from jsonb_object_keys(value->'key') prompt)) else '{}' end order by ord) from jsonb_array_elements(a.items) with ordinality j(value,ord)));
end $$;
revoke all on function public.ew_eash(uuid,text,jsonb) from public,anon,service_role;
grant execute on function public.ew_eash(uuid,text,jsonb) to authenticated;

-- Extend only the earned total. Fail closed if the installed wallet differs.
do $$
declare f text:=pg_get_functiondef('public.ew_economy(uuid,text,text,integer,text)'::regprocedure);
 needle text:='select coalesce(sum(xp),0) into total from ew_arena.study_turns where user_id=uid;';
begin
 if strpos(f,needle)=0 then raise exception 'unexpected wallet version'; end if;
 execute replace(f,needle,needle||' total:=total+(select coalesce(sum(eash.attempts.xp),0) from eash.attempts where eash.attempts.uid=auth.uid());');
end $$;
insert into eash.papers(subject,title,source,status,seconds,rights,reward,questions) values(0,'Математик · Богино сорил','original-v1-0','PUBLISHED',90,true,5,'[{"n":1,"page":1,"points":1,"verified":true,"text":"3x + 7 = 22 бол x хэд вэ?","key":"5","topic":"Алгебр","kind":"numeric"},{"n":2,"page":1,"points":1,"verified":true,"text":"80-ын 15% хэд вэ?","key":"12","topic":"Хувь","kind":"numeric"},{"n":3,"page":1,"points":1,"verified":true,"text":"6 ба 8 нэгж катеттай тэгш өнцөгт гурвалжны гипотенузын урт хэд вэ?","key":"10","topic":"Геометр","kind":"numeric"}]');
insert into eash.papers(subject,title,source,status,seconds,rights,reward,questions) values(1,'Монгол хэл · Богино сорил','original-v1-1','PUBLISHED',90,true,5,'[{"n":1,"page":1,"points":1,"verified":true,"text":"Аль нь үйл үг вэ?","key":"гүйх","topic":"Үгийн аймаг","kind":"single","options":["хурдан","гүйх","ногоон"]},{"n":2,"page":1,"points":1,"verified":true,"text":"Аль нь олон тооны хэлбэр вэ?","key":"номнууд","topic":"Олон тоо","kind":"single","options":["номыг","номоор","номнууд"]}]');
insert into eash.papers(subject,title,source,status,seconds,rights,reward,questions) values(2,'Англи хэл · Богино сорил','original-v1-2','PUBLISHED',90,true,5,'[{"n":1,"page":1,"points":1,"verified":true,"text":"My sister ___ to school every day.","key":"walks","topic":"Present simple","kind":"single","options":["walk","walking","walks"]},{"n":2,"page":1,"points":1,"verified":true,"text":"We have lived here ___ 2020.","key":"since","topic":"Prepositions","kind":"single","options":["since","for","in"]},{"n":3,"page":1,"points":1,"verified":true,"text":"If I had known, I ___ called you.","key":"would have","topic":"Conditionals","kind":"single","options":["will","would have","would"]}]');
insert into eash.papers(subject,title,source,status,seconds,rights,reward,questions) values(3,'Физик · Богино сорил','original-v1-3','PUBLISHED',90,true,5,'[{"n":1,"page":1,"points":1,"verified":true,"text":"Бие 4 секундэд жигд 20 м явсан бол хурд хэдэн м/с вэ?","key":"5","topic":"Хөдөлгөөн","kind":"numeric"},{"n":2,"page":1,"points":1,"verified":true,"text":"3 Ω эсэргүүцлээр 2 A гүйдэл гүйвэл хүчдэл хэдэн В вэ?","key":"6","topic":"Цахилгаан","kind":"numeric"}]');
insert into eash.papers(subject,title,source,status,seconds,rights,reward,questions) values(4,'Хими · Богино сорил','original-v1-4','PUBLISHED',90,true,5,'[{"n":1,"page":1,"points":1,"verified":true,"text":"H₂SO₄ молекулд хүчилтөрөгчийн хэдэн атом байдаг вэ?","key":"4","topic":"Томьёо","kind":"numeric"},{"n":2,"page":1,"points":1,"verified":true,"text":"Нүүрстөрөгчийн атомын дугаар хэд вэ?","key":"6","topic":"Атом","kind":"numeric"}]');
insert into eash.papers(subject,title,source,status,seconds,rights,reward,questions) values(5,'Биологи · Богино сорил','original-v1-5','PUBLISHED',90,true,5,'[{"n":1,"page":1,"points":1,"verified":true,"text":"Ургамлын эсийн аль эрхтэнцэрт фотосинтез явагддаг вэ?","key":"Хлоропласт","topic":"Эс","kind":"single","options":["Рибосом","Вакуоль","Хлоропласт"]}]');
insert into eash.papers(subject,title,source,status,seconds,rights,reward,questions) values(6,'Нийгэм судлал · Богино сорил','original-v1-6','PUBLISHED',90,true,5,'[{"n":1,"page":1,"points":1,"verified":true,"text":"Бараа, үйлчилгээний үнийн ерөнхий түвшин тогтвортой өсөхийг юу гэдэг вэ?","key":"Инфляц","topic":"Эдийн засаг","kind":"single","options":["Инфляц","Дефляц","Экспорт"]}]');
insert into eash.papers(subject,title,source,status,seconds,rights,reward,questions) values(7,'Түүх · Богино сорил','original-v1-7','PUBLISHED',90,true,5,'[{"n":1,"page":1,"points":1,"verified":true,"text":"Их Монгол Улс хэдэн онд байгуулагдсан бэ?","key":"1206","topic":"Монголын түүх","kind":"numeric"}]');
insert into eash.papers(subject,title,source,status,seconds,rights,reward,questions) values(8,'Газар зүй · Богино сорил','original-v1-8','PUBLISHED',90,true,5,'[{"n":1,"page":1,"points":1,"verified":true,"text":"Экваторын өргөрөг хэдэн градус вэ?","key":"0","topic":"Солбицол","kind":"numeric"}]');
insert into eash.papers(subject,title,source,status,seconds,rights,reward,questions) values(9,'Орос хэл · Богино сорил','original-v1-9','PUBLISHED',90,true,5,'[{"n":1,"page":1,"points":1,"verified":true,"text":"Я ___ книгу.","key":"читаю","topic":"Глагол","kind":"single","options":["читаю","читаешь","читаем"]}]');
insert into eash.papers(subject,title,source,status,seconds,rights,reward,questions) values(10,'МХБШ · Богино сорил','original-v1-10','PUBLISHED',90,true,5,'[{"n":1,"page":1,"points":1,"verified":true,"text":"Бат номоо буцаахаар номын санд очив. Бат ямар зорилгоор очсон бэ?","key":"Номоо буцаах","topic":"Уншиж ойлгох","kind":"single","options":["Ном худалдаж авах","Номоо буцаах","Ном бичих"]},{"n":2,"page":1,"points":1,"verified":true,"text":"Зөв бичсэн үгийг сонгоно уу.","key":"сургууль","topic":"Зөв бичих","kind":"single","options":["сургуул","сургуүл","сургууль"]}]');
