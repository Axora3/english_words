-- Existing decks reference question IDs, which must remain stable.
alter table ew_arena.questions
 add column topic text not null default 'words' check(topic in ('words','grammar')),
 add column difficulty text not null default 'basic' check(difficulty in ('basic','advanced'));
update ew_arena.questions set topic='grammar' where position('___' in prompt)>0;
insert into ew_arena.questions(prompt,options,correct,topic,difficulty) values
 ('window',array['ширээ','цонх','хаалга','шат'],2,'words','basic'),
 ('bread',array['давс','цай','талх','ус'],3,'words','basic'),
 ('summer',array['өвөл','намар','хавар','зун'],4,'words','basic'),
 ('chair',array['сандал','ор','гэрэл','хана'],1,'words','basic'),
 ('reliable',array['түргэн','найдвартай','эргэлзээтэй','ховор'],2,'words','advanced'),
 ('reduce',array['орчуулах','хадгалах','бууруулах','нэмэх'],3,'words','advanced'),
 ('evidence',array['санамж','хүсэлт','оролцоо','нотолгоо'],4,'words','advanced'),
 ('achieve',array['хүрэх','хүлээх','эрэх','тооцоолох'],1,'words','advanced'),
 ('efficient',array['эмзэг','үр ашигтай','дуу чимээтэй','сул'],2,'words','advanced'),
 ('hesitate',array['унших','давтах','эргэлзэх','өөрчлөх'],3,'words','advanced'),
 ('maintain',array['алга болох','засахаас татгалзах','өгөх','хэвээр хадгалах'],4,'words','advanced'),
 ('obstacle',array['саад','эрмэлзэл','төлөвлөгөө','үр дүн'],1,'words','advanced'),
 ('estimate',array['хуваах','тооцоолох','зурах','бичих'],2,'words','advanced'),
 ('temporary',array['баттай','холын','түр зуурын','байнгын'],3,'words','advanced'),
 ('He ___ a bike every day.',array['to ride','rides','ride','riding'],2,'grammar','basic'),
 ('I ___ tired now.',array['is','are','am','be'],3,'grammar','basic'),
 ('These shoes ___ red.',array['is','am','has','are'],4,'grammar','basic'),
 ('They can ___ well.',array['swim','swims','swam','swimming'],1,'grammar','basic'),
 ('If I had known, I ___ earlier.',array['am leaving','would have left','will leave','leave'],2,'grammar','advanced'),
 ('By next week she ___ the report.',array['will have finish','is finish','will have finished','has finishing'],3,'grammar','advanced'),
 ('I wish I ___ taller.',array['am','be','have been being','were'],4,'grammar','advanced'),
 ('The letter ___ yesterday.',array['was sent','has been send','is sending','sent it'],1,'grammar','advanced'),
 ('She insisted on ___ alone.',array['go','going','gone','to go'],2,'grammar','advanced'),
 ('The woman ___ car broke down is here.',array['whom','what','whose','which'],3,'grammar','advanced'),
 ('Rarely ___ such a view.',array['I have seen','I saw','seen I','have I seen'],4,'grammar','advanced'),
 ('Despite ___ late, he stayed.',array['being','be','to be','was'],1,'grammar','advanced'),
 ('I look forward to ___ you.',array['have met','meeting','meet','met'],2,'grammar','advanced'),
 ('He asked me where I ___.',array['did I live','living','lived','do live'],3,'grammar','advanced');

alter table ew_arena.rooms add column topic text not null default 'mixed',
 add column difficulty text not null default 'mixed';
-- Retain the tested membership, blocking, timeout and scoring path.
alter function public.ew_room(text,text,jsonb) set schema ew_arena;
revoke all on function ew_arena.ew_room(text,text,jsonb) from public,anon,authenticated,service_role;
create function public.ew_room(p_action text,p_code text default null,p_data jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 result jsonb;
 subject text:=coalesce(p_data->>'topic','mixed');
 grade text:=coalesce(p_data->>'difficulty','mixed');
begin
 if p_action='create' and (subject not in ('mixed','words','grammar') or grade not in ('mixed','basic','advanced')) then
  raise exception 'invalid room selection';
 end if;
 result:=ew_arena.ew_room(p_action,p_code,p_data);
 if p_action='create' then
  update ew_arena.rooms set topic=subject,difficulty=grade,
    deck=array(select id from ew_arena.questions q
      where (subject='mixed' or q.topic=subject) and (grade='mixed' or q.difficulty=grade)
      order by random() limit (result->>'total')::integer)
    where code=result->>'code';
 elsif result->>'code' is not null then
  select topic,difficulty into subject,grade from ew_arena.rooms where code=result->>'code';
 end if;
 return result||jsonb_build_object('topic',subject,'difficulty',grade);
end $$;
revoke all on function public.ew_room(text,text,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.ew_room(text,text,jsonb) to authenticated;
