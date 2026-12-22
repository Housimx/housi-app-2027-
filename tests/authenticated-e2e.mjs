// Run only against the dedicated HAZYA test project with two authorized synthetic identities.
// No service-role key, signup or real customer data. Fixtures are removed after the check.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {mkdir} from 'node:fs/promises'
import {setTimeout as sleep} from 'node:timers/promises'
import {createClient} from '@supabase/supabase-js'
import {chromium} from 'playwright'

const {VITE_SUPABASE_URL:url,VITE_SUPABASE_ANON_KEY:key,HAZYA_TEST_A_EMAIL:aEmail,
 HAZYA_TEST_A_PASSWORD:aPassword,HAZYA_TEST_B_EMAIL:bEmail,HAZYA_TEST_B_PASSWORD:bPassword}=process.env
if(![url,key,aEmail,aPassword,bEmail,bPassword].every(Boolean)){
 console.error('BLOCKED: set VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY and both HAZYA_TEST_{A,B}_{EMAIL,PASSWORD} securely. No authenticated result was produced.')
 process.exit(2)
}
if(aEmail===bEmail)throw new Error('Two different synthetic accounts are required.')
const origin='http://127.0.0.1:4174'
const sb=()=>createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}})
const a=sb(),b=sb(),anon=sb()
const attachmentBucket='hazya-document-attachments'
const attachmentPaths=[]
const pdf=Buffer.from('%PDF-1.4\n%%EOF\n') // Synthetic bytes for transport and access tests.
let server,browser,propertyId,contactId,taskId
const marker='Sprint 0 synthetic '+Date.now()
async function check(result,description){assert.equal(result.error,null,description);return result.data}
async function ready(){for(let i=0;i<60;i++){try{if((await fetch(origin,{signal:AbortSignal.timeout(700)})).ok)return}catch{}await sleep(250)}throw new Error('Dev server unavailable')}
async function login(page,email,password){
 await page.getByLabel('Correo',{exact:true}).fill(email)
 await page.getByLabel('Contraseña',{exact:true}).fill(password)
 await page.getByRole('button',{name:'Entrar',exact:true}).click()
 await page.getByRole('button',{name:'Salir'}).waitFor()
}
async function nav(page,name){await page.locator('.app-sidebar .nav-item.nav-child').filter({hasText:name}).click()}
try{
 const userA=(await check(await a.auth.signInWithPassword({email:aEmail,password:aPassword}),'login A')).user
 const userB=(await check(await b.auth.signInWithPassword({email:bEmail,password:bPassword}),'login B')).user
 assert.ok(userA?.id&&userB?.id&&userA.id!==userB.id)
 const p=await check(await a.from('properties').insert({owner_id:userA.id,title:marker,city:'Tulum',price_mxn:3200000}).select('id').single(),'create property A')
 propertyId=p.id
 const c=await check(await a.from('contacts').insert({owner_id:userA.id,full_name:marker,phone:'0000000000'}).select('id').single(),'create contact A')
 contactId=c.id
 const t=await check(await a.from('followup_tasks').insert({owner_id:userA.id,contact_id:contactId,property_id:propertyId,draft_message:'Mensaje sintético sin enviar',title:'Revisar '+marker}).select('id').single(),'create task A')
 taskId=t.id
 const d=await check(await a.from('property_details').upsert({property_id:propertyId,owner_id:userA.id,area_sqm:85,bedrooms:2,bathrooms:2,has_commercial_permission:false,documentation_declared:false},{onConflict:'property_id'}).select('property_id').single(),'save dossier A')
 assert.equal(d.property_id,propertyId)
 await check(await a.from('property_comparables').insert({property_id:propertyId,owner_id:userA.id,label:'Oferta sintética',source_label:'Fuente sintética de usuario',source_kind:'user_provided',price_mxn:3100000,area_sqm:80}),'save comparable A')
 const read=await check(await a.from('property_details').select('area_sqm').eq('property_id',propertyId).single(),'reopen dossier A')
 assert.equal(Number(read.area_sqm),85)
 const savedTask=await check(await a.from('followup_tasks').select('property_id,draft_message').eq('id',taskId).single(),'reopen follow-up A')
 assert.equal(savedTask.property_id,propertyId)
 assert.equal(savedTask.draft_message,'Mensaje sintético sin enviar')
 await check(await a.from('client_searches').insert({owner_id:userA.id,contact_id:contactId,city:'Tulum',max_price_mxn:3500000,min_bedrooms:2}),'save client search A')
 const search=await check(await a.from('client_searches').select('city,max_price_mxn,min_bedrooms').eq('contact_id',contactId).single(),'reopen client search A')
 assert.equal(search.city,'Tulum')
 for(const table of ['properties','contacts','followup_tasks','property_details','property_comparables','client_searches']){
  const column=table==='property_details'||table==='property_comparables'?'property_id':table==='client_searches'?'contact_id':'id'
  const target=table==='contacts'||table==='client_searches'?contactId:table==='followup_tasks'?taskId:propertyId
  assert.equal((await check(await b.from(table).select('*').eq(column,target),'B read '+table)).length,0,'B read '+table)
  const anonymous=await anon.from(table).select('*').eq(column,target)
  assert.ok(anonymous.error||anonymous.data?.length===0,'anonymous read '+table)
 }
 assert.equal((await check(await b.from('properties').update({title:'cross-account modification'}).eq('id',propertyId).select('id'),'B update property')).length,0)
 assert.ok((await b.from('followup_tasks').insert({owner_id:userB.id,contact_id:contactId,title:'cross-account task'})).error,'cross-owner FK must reject insert')
 assert.ok((await b.from('client_searches').insert({owner_id:userB.id,contact_id:contactId,city:'Tulum'})).error,'cross-owner client search FK must reject insert')
 const bContact=await check(await b.from('contacts').insert({owner_id:userB.id,full_name:marker+' B',phone:'0000000001'}).select('id').single(),'create contact B')
 try{
  assert.ok((await b.from('followup_tasks').insert({owner_id:userB.id,contact_id:bContact.id,property_id:propertyId,title:'cross-account property'})).error,'cross-owner property FK must reject insert')
 }finally{await b.from('contacts').delete().eq('id',bContact.id)}
 assert.ok((await b.from('property_details').insert({property_id:propertyId,owner_id:userB.id,area_sqm:99})).error,'cross-owner dossier insert must fail')
 assert.ok((await anon.from('properties').insert({owner_id:userA.id,title:'anonymous',city:'Tulum',price_mxn:1})).error,'anonymous write must fail')

 const checklist='property_document_checklist'
 const entry=await check(await a.from(checklist).insert({property_id:propertyId,label:'Documento sintético'}).select('id').single(),'A creates checklist entry')
 assert.deepEqual(await check(await b.from(checklist).select('id').eq('id',entry.id),'B reads checklist'),[])
 assert.deepEqual(await check(await b.from(checklist).update({status:'reviewed'}).eq('id',entry.id).select('id'),'B updates checklist'),[])
 assert.deepEqual(await check(await b.from(checklist).delete().eq('id',entry.id).select('id'),'B deletes checklist'),[])
 assert.equal((await b.from(checklist).insert({property_id:propertyId,label:'Documento fuera de cuenta'})).error?.code,'23503')
 assert.equal((await anon.from(checklist).select('id').eq('id',entry.id)).error?.code,'42501')
 assert.equal((await anon.from(checklist).insert({property_id:propertyId,label:'Documento anónimo'})).error?.code,'42501')

 server=spawn('node',['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','4174','--strictPort'],{env:process.env,stdio:'ignore'})
 await ready()
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})})
 await mkdir('screenshots',{recursive:true})
 for(const viewport of [{width:1366,height:860,name:'desktop'},{width:390,height:844,name:'mobile'}]){
  const page=await browser.newPage({viewport})
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.goto(origin)
  await login(page,aEmail,aPassword)
  if(viewport.name==='mobile')await page.getByRole('button',{name:'Abrir menú'}).click()
  await nav(page,'Propiedades')
  await page.getByText(marker,{exact:true}).first().waitFor()
  await page.getByText(marker,{exact:true}).first().locator('..').getByText('Ver Property 360').click()
  await page.getByRole('button',{name:/Abrir Property Intelligence/}).click()
  await page.getByText('Expediente recuperado de tu base HAZYA.').waitFor()
  assert.equal(await page.getByLabel('Superficie (m²)',{exact:true}).inputValue(),'85')
  await page.screenshot({path:`screenshots/sprint0-${viewport.name}-property.png`})
  const propertyCard=page.locator('.data-row').filter({has:page.getByText(marker,{exact:true})})
  const documentLabel='Documento QA '+viewport.name
  await propertyCard.getByRole('button',{name:'Abrir lista de documentos'}).click()
  assert.equal(await page.getByLabel('Propiedad del expediente').inputValue(),propertyId)
  await page.getByLabel('Nombre del documento').fill(documentLabel)
  await page.getByRole('button',{name:'Agregar a la lista'}).click()
  const row=page.locator('.document-checklist article').filter({hasText:documentLabel})
  await row.getByRole('button',{name:'Editar '+documentLabel}).click()
  await page.getByLabel('Estado documental').selectOption('received')
  await page.getByRole('button',{name:'Guardar cambios'}).click()
  await row.getByText('Recibido',{exact:true}).waitFor()
  const attachmentRow=await check(await a.from(checklist).select('id')
    .eq('property_id',propertyId).eq('label',documentLabel).single(),'find attachment entry')
  const path=userA.id+'/'+attachmentRow.id+'/documento.pdf'
  attachmentPaths.push(path)
  await row.getByRole('button',{name:'Archivo adjunto de '+documentLabel}).click()
  await row.getByLabel('Adjuntar PDF').setInputFiles({name:'documento.pdf',mimeType:'application/pdf',buffer:pdf})
  await row.getByRole('button',{name:'Guardar PDF'}).click()
  await row.getByText('PDF guardado en el expediente.').waitFor()
  const ownDownload=await check(await a.storage.from(attachmentBucket).download(path),'A downloads own attachment')
  assert.deepEqual(Buffer.from(await ownDownload.arrayBuffer()),pdf)
  assert.ok((await b.storage.from(attachmentBucket).download(path)).error,'B cannot download A attachment')
  assert.ok((await anon.storage.from(attachmentBucket).download(path)).error,'anonymous cannot download A attachment')
  assert.ok((await b.storage.from(attachmentBucket).upload(path,pdf,{contentType:'application/pdf',upsert:true})).error,'B cannot overwrite A attachment')
  const foreignFolder=userB.id+'/'+attachmentRow.id+'/documento.pdf'
  assert.ok((await b.storage.from(attachmentBucket).upload(foreignFolder,pdf,{contentType:'application/pdf'})).error,'B cannot attach to A entry')
  assert.equal((await a.from(checklist).delete().eq('id',attachmentRow.id)).error?.code,'23503')
  await page.screenshot({path:`screenshots/sprint0-${viewport.name}-documents.png`})
  await page.reload()
  await page.getByRole('button',{name:'Salir'}).waitFor()
  if(viewport.name==='mobile')await page.getByRole('button',{name:'Abrir menú'}).click()
  await nav(page,'Documentos')
  await page.getByLabel('Propiedad del expediente').selectOption(propertyId)
  await row.getByText('Recibido',{exact:true}).waitFor()
  await row.getByRole('button',{name:'Archivo adjunto de '+documentLabel}).click()
  const download=page.waitForEvent('download')
  await row.getByRole('button',{name:'Descargar PDF'}).click()
  assert.equal((await download).suggestedFilename(),'documento.pdf')
  page.once('dialog',dialog=>void dialog.accept())
  await row.getByRole('button',{name:'Eliminar PDF'}).click()
  await row.getByLabel('Adjuntar PDF').waitFor()
  page.once('dialog',dialog=>void dialog.accept())
  await row.getByRole('button',{name:'Quitar '+documentLabel}).click()
  await row.waitFor({state:'detached'})

  if(viewport.name==='mobile')await page.getByRole('button',{name:'Abrir menú'}).click()
  await nav(page,'Clientes')
  await page.getByText(marker,{exact:true}).first().waitFor()
  await page.getByLabel('Cliente',{exact:true}).selectOption(contactId)
  await page.getByText('Coincidencias por reglas (1)').waitFor()
  assert.equal(await page.getByLabel('Presupuesto máximo MXN').inputValue(),'3500000')
  await page.getByRole('button',{name:'Preparar seguimiento →'}).click()
  assert.equal(await page.getByLabel('Elegir cliente').inputValue(),contactId)
  assert.equal(await page.getByLabel('Propiedad de referencia (opcional)').inputValue(),propertyId)
  await page.getByRole('button',{name:'Preparar borrador'}).click()
  await page.getByLabel('Mensaje editable (no enviado)').fill('Mensaje sintético revisado; no enviar.')
  await page.getByRole('button',{name:'Abrir tarea'}).first().click()
  assert.equal(await page.getByLabel('Mensaje editable (no enviado)').inputValue(),'Mensaje sintético sin enviar')
  await page.getByLabel('Mensaje editable (no enviado)').fill('Mensaje sintético revisado; no enviar.')
  await page.getByRole('button',{name:'Guardar cambios del borrador'}).click()
  await page.getByText('Borrador actualizado en tu tarea. No se envió.').waitFor()
  await page.getByRole('button',{name:'Crear otro seguimiento'}).click()
  await page.getByRole('button',{name:'Preparar borrador'}).click()
  await page.getByRole('button',{name:'Guardar seguimiento'}).click()
  await page.getByText('Tarea y contexto guardados en HAZYA. El mensaje no se envió.').waitFor()
  await page.screenshot({path:`screenshots/sprint0-${viewport.name}-followup.png`})
  assert.ok((await page.locator('body').evaluate(e=>e.scrollWidth))<=viewport.width+1,'horizontal overflow '+viewport.name)
  await page.reload()
  await page.getByRole('button',{name:'Salir'}).waitFor()
  if(viewport.name==='mobile')await page.getByRole('button',{name:'Abrir menú'}).click()
  await nav(page,'Clientes')
  await page.getByLabel('Cliente',{exact:true}).selectOption(contactId)
  await page.getByText('Coincidencias por reglas (1)').waitFor()
  assert.equal(await page.getByLabel('Ciudad buscada').inputValue(),'Tulum')
  if(viewport.name==='mobile')await page.getByRole('button',{name:'Abrir menú'}).click()
  await nav(page,'Agenda y tareas')
  await page.getByText('Revisar '+marker,{exact:true}).waitFor()
  await page.getByRole('button',{name:'Abrir tarea'}).first().click()
  assert.equal(await page.getByLabel('Mensaje editable (no enviado)').inputValue(),'Mensaje sintético revisado; no enviar.')
  await page.getByRole('button',{name:'Salir'}).click()
  await login(page,bEmail,bPassword)
  if(viewport.name==='mobile')await page.getByRole('button',{name:'Abrir menú'}).click()
  await nav(page,'Propiedades')
  await page.getByText(marker,{exact:true}).waitFor({state:'detached'})
  assert.equal(await page.getByText(marker,{exact:true}).count(),0)
  if(viewport.name==='mobile')await page.getByRole('button',{name:'Abrir menú'}).click()
  await nav(page,'Clientes')
  assert.equal(await page.getByText(marker,{exact:true}).count(),0)
  assert.deepEqual(errors,[],'browser runtime errors '+viewport.name)
  await page.close()
 }
 console.log('PASS authenticated: A reopen, B/anonymous RLS, desktop 1366x860, mobile 390x844, unsent editable draft')
}finally{
 await browser?.close();server?.kill('SIGTERM')
 if(taskId)await a.from('followup_tasks').delete().eq('id',taskId)
 if(contactId)await a.from('contacts').delete().eq('id',contactId)
 if(attachmentPaths.length)await a.storage.from(attachmentBucket).remove(attachmentPaths)
 if(propertyId)await a.from('properties').delete().eq('id',propertyId)
 await a.auth.signOut();await b.auth.signOut()
}
