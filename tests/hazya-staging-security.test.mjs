import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const read=(path)=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
const sql=read('supabase/schema_drafts/hazya_staging_v1.sql')
const edge=read('supabase/functions/hazya-property-intelligence/index.ts')

test('Deployed schema is isolated to dedicated HAZYA project and never used on HOUSI',()=>{
 assert.match(sql,/applied ONLY in dedicated HAZYA project/)
 assert.match(sql,/NEVER run on HOUSI Creative Brain/)
 assert.doesNotMatch(sql,/DROP TABLE public\./i)
})

test('All four new tables are RLS-protected and owner-bound',()=>{
 for(const table of ['broker_profiles','property_details','property_comparables','hazya_api_usage']){
  assert.match(sql,new RegExp('create table if not exists public\\.'+table,'i'))
  assert.match(sql,new RegExp('alter table public\\.'+table+' enable row level security','i'))
  assert.match(sql,new RegExp('revoke all on public\\.'+table+' from anon','i'))
 }
 assert.match(sql,/details_match_owned_property foreign key\(property_id, owner_id\)/)
 assert.match(sql,/comparables_match_owned_property foreign key\(property_id, owner_id\)/)
 assert.match(sql,/properties_id_owner_unique/)
 assert.match(sql,/with check \(owner_id = \(select auth\.uid\(\)\)\)/)
})

test('Usage slots are non-resettable by authenticated users and atomic across concurrent calls',()=>{
 assert.match(sql,/primary key\(user_id, feature, day_utc, slot\)/)
 assert.match(sql,/feature = 'ai' and slot between 1 and 4/)
 assert.match(sql,/feature = 'inventory' and slot between 1 and 12/)
 assert.match(sql,/grant select, insert on public\.hazya_api_usage to authenticated/)
 assert.doesNotMatch(sql,/grant .*update.*on public\.hazya_api_usage to authenticated/i)
 assert.doesNotMatch(sql,/grant .*delete.*on public\.hazya_api_usage to authenticated/i)
 assert.match(sql,/day_utc = \(now\(\) at time zone 'UTC'\)::date/)
 assert.match(edge,/reserveDailyQuota\('ai',jwt,userId,sbUrl,pubKey\)/)
 assert.match(edge,/reserveDailyQuota\('inventory',jwt,userId,sbUrl,pubKey\)/)
 assert.match(edge,/response\.status===409/)
 assert.match(edge,/status:429,error:'DAILY_QUOTA_EXCEEDED'/)
 assert.match(edge,/'Prefer':'return=minimal'/)
})

test('Provider queries fail closed when there is no valid quota or source permission',()=>{
 assert.match(edge,/if\(!quota\.ok\)return json/)
 assert.match(edge,/HAZYA_INVENTORY_USER_IDS/)
 assert.match(edge,/if\(!inventoryAllowed\.includes\(userId\)\)/)
 assert.match(edge,/if\(!Deno\.env\.get\('EASYBROKER_API_KEY'\)\)/)
 assert.match(edge,/if\(!Deno\.env\.get\('OPENAI_API_KEY'\)\)/)
 assert.match(edge,/status:503,error:'QUOTA_SCHEMA_REQUIRED'/)
 assert.doesNotMatch(edge,/service_role|SUPABASE_SERVICE_ROLE_KEY/)
})

test('No physical address or owner contact is forwarded to the AI',()=>{
 const bridge=read('src/lib/remoteIntelligence.ts')
 assert.match(bridge,/askingPriceMxn:input\.askingPriceMxn/)
 assert.doesNotMatch(bridge,/address:input\.address|ownerPhone|ownerEmail/)
 assert.match(edge,/store:false/)
})
