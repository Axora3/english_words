-- Keep the staged projection and wallet contract. Abort on unexpected RPC versions.
create table eash.teachers(uid uuid primary key references auth.users on delete cascade);
create table eash.reviews(
 paper uuid references eash.papers, n int not null, item jsonb not null,
 state text not null check(state in ('AUTO_CHECKED','NEEDS_REVIEW','TEACHER_VERIFIED','REJECTED')),
 reviewer uuid references auth.users on delete set null,
 notes text not null, reference text not null, difficulty text not null,
 reviewed_at timestamptz default now(), primary key(paper,n)
);
create table eash.bonuses(
 uid uuid references eash.members on delete cascade, award text, attempt uuid references eash.attempts on delete cascade,
 primary key(uid,award)
);
alter table eash.teachers enable row level security;
alter table eash.reviews enable row level security;
alter table eash.bonuses enable row level security;
revoke all on eash.teachers,eash.reviews,eash.bonuses from public,anon,authenticated,service_role;
alter table eash.rooms add column invitee uuid references auth.users on delete set null;
alter table eash.attempts add column daily boolean default false;
alter table eash.papers drop constraint papers_subject_check, add check(subject between 0 and 11);
update eash.papers set status='ARCHIVED' where source like 'original-v1-%' and subject not in (0,3,4);
insert into eash.papers(subject,title,source,status,seconds,rights,reward,questions)
select 11,'Холимог · Математик, физик, хими','mixed-beta','PUBLISHED',210,true,0,
 jsonb_agg(item||jsonb_build_object('n',idx) order by idx)
from (select value item,row_number() over(order by subject,ord) idx from eash.papers,
 jsonb_array_elements(questions) with ordinality j(value,ord)
 where source in ('original-v1-0','original-v1-3','original-v1-4')) items;

do $patch$
declare
 f text:=pg_get_functiondef('public.ew_eash(uuid,text,jsonb)'::regprocedure);
 change record;
begin
 for change in select * from (values
 ($old$ admin_ok boolean;$old$,$new$
 invited uuid; entry jsonb; award_name text; new_count int;
 teacher boolean:=exists(select from eash.teachers where uid=u);
 admin_ok boolean;$new$),
 ($old$select id,title,status from eash.papers limit 100$old$,$new$select id,title,status,subject from eash.papers order by subject,title limit 100$new$),
 ($old$if mode='preview' then return to_jsonb(p); end if;$old$,$new$
   if mode='preview' then return to_jsonb(p)||jsonb_build_object('teacher',teacher,
     'reviews',(select jsonb_object_agg(rv.n,to_jsonb(rv)-'item'-'reviewer') from eash.reviews rv where rv.paper=chosen)); end if;
   if mode='review' then
    if p.status not in ('DRAFT','NEEDS_REVIEW') or not coalesce(jsonb_array_length(payload->'entries') between 1 and 150,false)
     then raise exception 'invalid review'; end if;
    for entry in select value from jsonb_array_elements(payload->'entries') loop
     select value into strict q from jsonb_array_elements(p.questions) where value->'n'=entry->'item'->'n';
     if q is distinct from entry->'item' or coalesce(length(trim(entry->>'notes')),0)<2
      or coalesce(length(trim(entry->>'reference')),0)<3 or coalesce(entry->>'difficulty','') not in ('easy','medium','hard')
      then raise exception 'stale or incomplete review'; end if;
     if entry->>'state'='TEACHER_VERIFIED' then
      if not teacher then raise exception 'teacher only'; end if;
      q:=q||'{"verified":true}'::jsonb;
      update eash.papers set questions=(select jsonb_agg(case when value->'n'=q->'n' then q else value end order by ord)
       from jsonb_array_elements(questions) with ordinality j(value,ord)) where id=chosen;
     end if;
     insert into eash.reviews values(chosen,(q->>'n')::int,q,entry->>'state',u,entry->>'notes',entry->>'reference',entry->>'difficulty',now())
     on conflict on constraint reviews_pkey do update set item=excluded.item,state=excluded.state,reviewer=u,
      notes=excluded.notes,reference=excluded.reference,difficulty=excluded.difficulty,reviewed_at=now();
     insert into eash.audit(actor,paper,action) values(u,chosen,(entry->>'state')||' #'||(q->>'n'));
    end loop;
    update eash.papers set status='NEEDS_REVIEW' where id=chosen;
    return to_jsonb(chosen);
   end if;
   if mode='edit' then delete from eash.reviews where paper=chosen; end if;
   if mode in ('verify','publish') and exists(select from jsonb_array_elements(p.questions) j
    where not exists(select from eash.reviews rv join eash.teachers tr on tr.uid=rv.reviewer
     where rv.paper=chosen and rv.state='TEACHER_VERIFIED' and rv.item=j))
    then raise exception 'teacher review required'; end if;$new$),
 ($old$'goal',m.goal,$old$,$new$'goal',m.goal,'ranked',false,
    'awards',(select jsonb_agg(award) from eash.bonuses where uid=u),
    'invites',(select jsonb_agg(id) from eash.rooms where invitee=u and deadline is null and created>t-interval '10 minutes'),$new$),
 ($old$if op='start' then$old$,$new$
 if op='start' then
  if mode='ranked' then raise exception 'ranked disabled'; end if;
  if mode='friend' then
   select b.user_id into strict invited from ew_arena.players b join ew_arena.players l on l.user_id=u
    join ew_arena.friends f on f.accepted and ((l.code=f.sender and b.code=f.recipient) or (l.code=f.recipient and b.code=f.sender))
    where b.code=payload->>'friend' and b.user_id<>u;
   mode:='private'; payload:=payload||'{"capacity":2}';
  end if;$new$),
 ($old$chosen:=r.paper;$old$,$new$if r.invitee is not null and r.invitee<>u then raise exception 'invitation only'; end if;
   chosen:=r.paper;$new$),
 ($old$a.items:=p.questions;$old$,$new$if p.subject=11 and mode not in ('quick','private','join') then raise exception 'battle only'; end if;
  a.items:=p.questions;$new$),
 ($old$rooms(paper,private,capacity) values(chosen,mode='private',n)$old$,$new$rooms(paper,private,capacity,invitee) values(chosen,mode='private',n,invited)$new$),
 ($old$attempts(uid,paper,items,deadline) values(u,chosen,a.items,a.deadline)$old$,$new$attempts(uid,paper,items,deadline,daily) values(u,chosen,a.items,a.deadline,mode='daily')$new$),
 ($old$select * into strict p from eash.papers where id=a.paper;$old$,$new$
 if a.finished is not null and exists(select from eash.attempts z where z.uid=u and z.id<>a.id and z.deadline>t
  and (z.finished is null or exists(select from eash.attempts other where other.room=z.room and other.finished is null)))
 then raise exception 'review locked'; end if;
 select * into strict p from eash.papers where id=a.paper;$new$),
 ($old$a.result:=a.result||jsonb_build_object('margin',score);$old$,$new$
  update eash.attempts z set result=z.result||jsonb_build_object('margin',case when z.team=a.team then score else -score end)
   where z.room=a.room and z.finished is not null and not (z.result ? 'margin');
  select result into a.result from eash.attempts where id=a.id;$new$),
 ($old$return jsonb_build_object('id',a.id,'paper',p.id,$old$,$new$
 if a.finished is not null and (a.result->>'raw')::int>0 and a.finished>=transaction_timestamp()-interval '1 day'
  and jsonb_array_length(a.items)=jsonb_array_length(p.questions) then
  foreach award_name in array array[
    case when a.daily then 'daily-'||(a.finished at time zone 'Asia/Ulaanbaatar')::date end,
    case when a.result->'raw'=a.result->'max' then 'perfect-'||p.subject end,
    case when (a.result->>'margin')::int>0 then 'winner' end,
    case when (select count(distinct (z.finished at time zone 'Asia/Ulaanbaatar')::date) from eash.attempts z
       where z.uid=u and (z.result->>'raw')::int>0 and date_trunc('week',z.finished at time zone 'Asia/Ulaanbaatar')
       =date_trunc('week',a.finished at time zone 'Asia/Ulaanbaatar'))>=3
     then 'week-'||date_trunc('week',a.finished at time zone 'Asia/Ulaanbaatar')::date end
  ] loop
   if award_name is null then continue; end if;
   insert into eash.bonuses values(u,award_name,a.id) on conflict do nothing;
   get diagnostics new_count=row_count;
   if new_count=1 and award_name not like 'perfect-%' then
    update eash.attempts set xp=xp+5 where id=a.id returning xp into a.xp;
   end if;
  end loop;
 end if;
 return jsonb_build_object('id',a.id,'paper',p.id,$new$)
 ) as changes(old_text,new_text)
 loop
  if strpos(f,change.old_text)=0 then raise exception 'unexpected RPC version %',change.old_text; end if;
  f:=replace(f,change.old_text,change.new_text);
 end loop;
 execute f;
end $patch$;
