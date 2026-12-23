// Offline SQL generator. Never connects to a database. Only for the pre-history community schema.
import {readFile,readdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
export async function legacyUpgrade(){
 const dir=new URL('../supabase/migrations/',import.meta.url);
 const files=(await readdir(dir)).filter(f=>f.endsWith('.sql')).sort();
 if(files.length!==9||!files[0].startsWith('20261117000100_')||!files.at(-1).startsWith('20261223000300_'))throw Error('Review the migration set before upgrading');
 const scripts=await Promise.all(files.slice(1).map(f=>readFile(new URL(f,dir),'utf8')));
 const economy=scripts.find(s=>s.includes('create function public.ew_economy('));
 if(!economy||economy.split('total/5-spent').length!==3||!economy.includes(' spent integer;'))throw Error('Unrecognized economy contract');
 const history=files.map(f=>{
  const [,version,name]=/^(\d{14})_([a-z0-9_]+)\.sql$/.exec(f);
  return "('"+version+"','"+name+"')";
 });
 return `begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
select pg_advisory_xact_lock(310012);
do $$ begin
 if to_regclass('supabase_migrations.schema_migrations') is not null
 or to_regnamespace('ew_arena') is not null
 or to_regprocedure('public.ew_claim_device(text,text)') is null
 or to_regprocedure('public.ew_device_status(text)') is null
 or to_regprocedure('public.ew_push_learning_state(jsonb,bigint,text)') is null
 or (select count(*) from pg_class where relnamespace='public'::regnamespace and relrowsecurity
 and relname in ('ew_profiles','ew_learning_states','ew_cloud_backups','ew_public_stats','ew_coin_ledger'))<>5
 then raise exception 'Expected unversioned legacy deployment'; end if;
end $$;
lock table public.ew_profiles,public.ew_learning_states,public.ew_cloud_backups,public.ew_public_stats,public.ew_coin_ledger in share row exclusive mode;
${scripts.map(s=>s===economy?s.replace(' spent integer;', ' spent integer; opening integer;').replace('select coalesce(sum(price)', 'select coalesce((select coins from ew_arena.opening_balances where user_id=uid),0) into opening;\n select coalesce(sum(price)').replaceAll('total/5-spent','opening+total/5-spent'):s).join('\n')}
create table ew_arena.opening_balances(
 user_id uuid primary key references auth.users(id) on delete cascade,
 coins integer not null check(coins>=0)
);
alter table ew_arena.opening_balances enable row level security;
revoke all on ew_arena.opening_balances from public,anon,authenticated,service_role;
insert into ew_arena.opening_balances select user_id,sum(amount) from public.ew_coin_ledger group by user_id;
create function public.ew_transfer_device(p_owner uuid,p_device_id text)
returns jsonb language plpgsql security invoker set search_path='' as $$
begin
 if auth.uid() is null or auth.uid() is distinct from p_owner then
  raise exception 'Account changed' using errcode='42501';
 end if;
 perform public.ew_claim_device(p_device_id,'English Words');
 return public.ew_device_status(p_device_id);
end $$;
revoke all on function public.ew_transfer_device(uuid,text) from public,anon,service_role;
grant execute on function public.ew_transfer_device(uuid,text) to authenticated;
create schema if not exists supabase_migrations;
create table supabase_migrations.schema_migrations(version text primary key, statements text[], name text);
insert into supabase_migrations.schema_migrations(version,name) values ${history.join(',')};
notify pgrst,'reload schema';
commit;`;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(await legacyUpgrade());
