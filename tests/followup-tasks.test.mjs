import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const app=read('src/App.tsx')
const tasks=read('src/components/FollowUpCenter.tsx')
const sql=read('supabase/migrations/0003_followup_tasks.sql')
test('Follow-ups are accessible from Clients and Tasks without removing original modules',()=>{
 assert.match(app,/section==='tasks'\?<FollowUpCenter/)
 assert.match(app,/FollowUpCenter key=\{session.*?contacts=\{contacts\}/)
 assert.match(app,/phase:'BETA'/)
})
test('Follow-up writes require an authenticated user and have a transparent draft',()=>{
 assert.match(tasks,/if\(!userId\|\|!contact\|\|!supabase\)return/)
 assert.match(tasks,/owner_id:userId,contact_id:contact\.id,property_id:property\?\.id\|\|null,draft_message:/)
 assert.match(tasks,/eq\('owner_id',userId\)/)
 assert.match(tasks,/Mensaje editable \(no enviado\)/)
 assert.match(tasks,/setDraft\(task\.draft_message\|\|''\)/)
 assert.doesNotMatch(tasks,/signUp\(|sendWhatsApp|sendEmail/)
})
test('Task foreign key enforces same contact owner and RLS for all operations',()=>{
 assert.match(sql,/foreign key\(contact_id,owner_id\)/)
 assert.match(sql,/references public\.contacts\(id,owner_id\)/)
 assert.match(sql,/enable row level security/)
 for(const action of ['select','insert','update','delete'])assert.match(sql,new RegExp('create policy tasks_'+action+'_own'))
 assert.match(sql,/revoke all on public\.followup_tasks from anon,authenticated/)
})
test('Follow-up context is owned, persisted and unsent',()=>{
 const migration=read('supabase/migrations/0004_followup_context.sql')
 assert.match(migration,/foreign key \(property_id, owner_id\)/)
 assert.match(migration,/references public\.properties\(id, owner_id\)/)
 assert.match(migration,/draft_message text/)
 assert.match(migration,/followup_draft_length check/)
 assert.match(tasks,/\.eq\('id',editing\)\.eq\('owner_id',userId\)\.eq\('contact_id',contact\.id\)/)
 assert.match(tasks,/Mensaje copiado\. No se envió\./)
})
