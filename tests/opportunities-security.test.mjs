import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const sql=readFileSync(new URL('../supabase/migrations/0006_opportunities.sql',import.meta.url),'utf8')

test('opportunities link only a broker-owned client and optional broker-owned property',()=>{
 assert.match(sql,/foreign key \(contact_id, owner_id\)\s+references public\.contacts\(id, owner_id\)/i)
 assert.match(sql,/foreign key \(property_id, owner_id\)\s+references public\.properties\(id, owner_id\)/i)
 assert.match(sql,/on delete set null \(property_id\)/i)
})
test('opportunities deny anonymous access and scope every operation to authenticated owner',()=>{
 assert.match(sql,/enable row level security/i)
 assert.match(sql,/revoke all on public\.opportunities from anon/i)
 for(const action of ['select','insert','update','delete']){
  assert.match(sql,new RegExp(`create policy opportunities_${action}_own[\\s\\S]*?owner_id = \\(select auth\\.uid\\(\\)\\)`,'i'))
 }
 assert.match(sql,/check \(owner_id = \(select auth\.uid\(\)\)\)/i)
})
