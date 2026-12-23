-- A private per-user invalidation signal. Never publish questions, answers,
-- opponent identifiers or raw match rows. Clients re-read the authorized RPC.
create table public.ew_arena_refresh (
 id uuid primary key default gen_random_uuid(),
 user_id uuid unique not null references public.ew_profiles(id) on delete cascade,
 revision bigint not null default 1
);
alter table public.ew_arena_refresh enable row level security;
revoke all on public.ew_arena_refresh from public, anon, authenticated;
grant select on public.ew_arena_refresh to authenticated;
create policy ew_own_signal on public.ew_arena_refresh for select to authenticated
 using (user_id=(select auth.uid()));

do $$
begin
 if exists(select 1 from pg_publication where pubname='supabase_realtime' and not puballtables)
 and not exists(select 1 from pg_publication_tables where pubname='supabase_realtime'
 and schemaname='public' and tablename='ew_arena_refresh') then
  alter publication supabase_realtime add table public.ew_arena_refresh;
 end if;
end $$;

create function ew_arena.notify_change() returns trigger language plpgsql security definer set search_path='' as $$
declare
 entry jsonb;
 recipients text[];
begin
 if tg_op='UPDATE' and new is not distinct from old then return null; end if;
 entry:=case when tg_op='DELETE' then to_jsonb(old) else to_jsonb(new) end;
 case tg_table_name
 when 'matches' then recipients:=array[entry->>'a',entry->>'b'];
 when 'friends' then recipients:=array[entry->>'sender',entry->>'recipient'];
 when 'members','rooms' then
  select array_agg(player) into recipients from ew_arena.members
   where room=coalesce(entry->>'room',entry->>'code');
 else return null;
 end case;
 insert into public.ew_arena_refresh as current_signal(user_id)
 select p.user_id from ew_arena.players p join public.ew_profiles u on u.id=p.user_id
 where p.code=any(recipients) order by p.user_id
 on conflict(user_id) do update set revision=current_signal.revision+1;
 return null;
end $$;
revoke all on function ew_arena.notify_change() from public, anon, authenticated, service_role;
create trigger ew_match_signal after insert or update or delete on ew_arena.matches
 for each row execute function ew_arena.notify_change();
create trigger ew_friend_signal after insert or update or delete on ew_arena.friends
 for each row execute function ew_arena.notify_change();
create trigger ew_member_signal after insert or update or delete on ew_arena.members
 for each row execute function ew_arena.notify_change();
create trigger ew_room_signal after update on ew_arena.rooms
 for each row execute function ew_arena.notify_change();

create function public.ew_weekly_battles(p_start timestamptz,p_end timestamptz)
returns integer language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or p_start is null or p_end is null or p_end<=p_start
    or p_end-p_start>interval '8 days' then raise exception 'invalid weekly period'; end if;
 return (select count(*)::int from ew_arena.matches m join ew_arena.players p
   on p.code in (m.a,m.b) where p.user_id=auth.uid() and m.status='finished'
   and m.finished_at>=p_start and m.finished_at<p_end);
end $$;
revoke all on function public.ew_weekly_battles(timestamptz,timestamptz) from public, anon;
grant execute on function public.ew_weekly_battles(timestamptz,timestamptz) to authenticated;
