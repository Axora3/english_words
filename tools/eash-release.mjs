// Offline only. Never automatically connect to a project.
import {readdirSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const dir=new URL('../supabase/migrations/',import.meta.url);
const files=readdirSync(dir).filter(f=>f.endsWith('.sql')).sort();
assert.equal(files.length,12);
export const baseline=files.slice(0,9).map(f=>f.slice(0,14));
const versionList=baseline.map(v=>"'"+v+"'").join(',');
export const transaction=`begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
do $guard$ begin
 if to_regnamespace('eash') is not null or
 (select array_agg(version::text order by version) from supabase_migrations.schema_migrations)
 is distinct from array[${versionList}] then raise exception 'unexpected baseline'; end if;
end $guard$;
${files.slice(9).map(f=>readFileSync(new URL(f,dir),'utf8')+
"\ninsert into supabase_migrations.schema_migrations(version,name) values ('"+f.slice(0,14)+"','"+f.slice(15,-4)+"');").join('\n')}
commit;`;
if(import.meta.main)console.log(transaction);
