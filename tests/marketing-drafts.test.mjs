import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import ts from 'typescript'

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
const js=ts.transpileModule(read('src/lib/marketingDraft.ts'),{fileName:'marketingDraft.ts',compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
const {draftFromProperty}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
const property={title:'Casa Río',city:'Tulum',price_mxn:3200000}
test('each commercial format uses only declared property facts and asks to confirm availability',()=>{
 for(const channel of ['ficha','redes','whatsapp']){
  const copy=draftFromProperty(property,channel)
  assert.match(copy,/Casa Río en Tulum/)
  assert.match(copy,/3,200,000/)
  assert.match(copy,/Precio anunciado/)
  assert.match(copy,/confirmar|confirma|confirmo/i)
  assert.doesNotMatch(copy,/recámaras|rendimiento|inversión garantizada/i)
 }
})
test('drafts bind property and owner, deny anonymous grants, preserve a source snapshot',()=>{
 const sql=read('supabase/migrations/0007_marketing_drafts.sql')
 assert.match(sql,/foreign key \(property_id, owner_id\)\s+references public\.properties\(id, owner_id\)/i)
 assert.match(sql,/enable row level security/i)
 assert.match(sql,/revoke all on public\.marketing_drafts from anon/i)
 for(const action of ['select','insert','update','delete'])assert.match(sql,new RegExp(`create policy marketing_drafts_${action}_own[\\s\\S]*?owner_id = \\(select auth\\.uid\\(\\)\\)`,'i'))
 assert.match(sql,/source_captured_at timestamptz/i)
})
