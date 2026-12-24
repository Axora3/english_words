-- Never send editorial notes or extra imported fields with a live prompt.
create function eash.prompt(q jsonb) returns jsonb
language sql immutable set search_path='' as $$
 select coalesce(jsonb_object_agg(k,v),'{}'::jsonb)
 from jsonb_each(q) item(k,v)
 where k in ('n','text','kind','options','passage','vertical','topic','points','page')
$$;
revoke all on function eash.prompt(jsonb) from public,anon,authenticated,service_role;

do $$
declare
 body text:=pg_get_functiondef('public.ew_eash(uuid,text,jsonb)'::regprocedure);
 old_expr text:='(value-''key''-''verified'')';
begin
 if strpos(body,old_expr)=0 then raise exception 'unrecognized eash RPC'; end if;
 execute replace(body,old_expr,'eash.prompt(value)');
end $$;

-- Index both joins used at settlement and when filtering the opt-in board.
create index eash_room_attempts on eash.attempts(room,finished) where room is not null;
create index eash_completed_papers on eash.attempts(paper,uid) where xp>0;
