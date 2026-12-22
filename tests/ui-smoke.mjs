import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {mkdir} from 'node:fs/promises'
import {setTimeout as sleep} from 'node:timers/promises'
import {chromium} from 'playwright'

const host='http://127.0.0.1:4173'
const server=spawn('node',['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],{
 stdio:'inherit',env:{...process.env,VITE_SUPABASE_URL:'',VITE_SUPABASE_ANON_KEY:''}
})
let browser
async function ready(){
 for(let attempt=0;attempt<60;attempt++){
  if(server.exitCode!==null)throw new Error('Preview server exited: '+server.exitCode)
  try{const res=await fetch(host,{signal:AbortSignal.timeout(800)});if(res.ok)return}catch{}
  await sleep(250)
 }
 throw new Error('Preview server never became ready')
}
try{
 await ready()
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}: {})})
 const page=await browser.newPage({viewport:{width:1366,height:860}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(host,{waitUntil:'networkidle'})
 await page.locator('.hazya-command h2').waitFor()
 await mkdir('screenshots',{recursive:true})
 await page.screenshot({path:'screenshots/hazya-desktop-inicio.png',fullPage:false})
 await page.setViewportSize({width:390,height:844})
 await page.waitForTimeout(350) // Allow sidebar exit transition to finish before mobile capture
 await page.screenshot({path:'screenshots/hazya-mobile-inicio.png',fullPage:false})
 await page.setViewportSize({width:1366,height:860})
 assert.match(await page.title(),/HOUSI|HAZYA/i)
 assert.equal(await page.locator('.global-search-button').count(),1)
 assert.equal(await page.locator('.global-add-button').count(),1)
 // Pipeline is visible without an account but must not reveal or create private records.
 await page.locator('.app-sidebar .nav-item.nav-child').filter({hasText:'Oportunidades'}).click()
 assert.match(await page.locator('.opportunities').innerText(),/Inicia sesión para administrar oportunidades/)
 await page.setViewportSize({width:390,height:844})
 await page.waitForTimeout(350)
 const opportunityWidth=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:window.innerWidth}))
 assert.ok(opportunityWidth.scroll<=opportunityWidth.viewport+1,'Opportunities mobile overflow: '+JSON.stringify(opportunityWidth))
 await page.setViewportSize({width:1366,height:860})
 await page.locator('.app-sidebar .nav-area').filter({hasText:'HAZYA IA'}).click()
 await page.locator('.app-sidebar .nav-item.nav-child').filter({hasText:'Marketing Studio'}).click()
 assert.match(await page.locator('.marketing-studio').innerText(),/Inicia sesión para preparar materiales/)
 await page.setViewportSize({width:390,height:844})
 await page.waitForTimeout(350)
 const marketingWidth=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:window.innerWidth}))
 assert.ok(marketingWidth.scroll<=marketingWidth.viewport+1,'Marketing mobile overflow: '+JSON.stringify(marketingWidth))
 await page.setViewportSize({width:1366,height:860})
 await page.locator('.app-sidebar .nav-item.nav-child').filter({hasText:'Reportes'}).click()
 assert.match(await page.locator('.operational-reports').innerText(),/Inicia sesión para consultar tu actividad/)
 // Actual Smart Intake screen and extraction with no Supabase configured
 await page.locator('.global-add-button').click()
 await page.locator('.global-results>button').filter({hasText:'Nueva propiedad'}).click()
 await page.locator('#smart-intake-description').fill('Departamento en Tulum, 2 recámaras, 2 baños, 85 m², precio $3,200,000 MXN')
 await page.getByRole('button',{name:'Extraer borrador'}).click()
 await page.screenshot({path:'screenshots/hazya-desktop-smart-intake.png',fullPage:false})
 // New Property Intelligence reuses existing Smart Intake, with no fake live market feed
 await page.getByRole('button',{name:'Analizar con HAZYA'}).click()
 await page.locator('.pi-wrapper .pi-head h2').waitFor()
 await page.getByRole('button',{name:'Cargar caso ficticio completo'}).click()
 await page.getByRole('button',{name:'Generar expediente'}).click()
 await page.locator('.pi-results').waitFor({timeout:12000})
 assert.match(await page.locator('.pi-score').innerText(),/72\/100/)
 assert.equal(await page.locator('.pi-agent.done').count(),7)
 assert.equal(await page.locator('.pi-print .pi-sheet').count(),6)
 // Secure connectors must explain missing dedicated staging credentials instead of failing silently.
 await page.getByRole('button',{name:'Solicitar análisis con IA real'}).click()
 assert.match(await page.locator('.pi-connectors').innerText(),/Autoriza primero/)
 await page.locator('.pi-ai-consent input').check()
 await page.getByRole('button',{name:'Solicitar análisis con IA real'}).click()
 await page.locator('.pi-connectors .pi-feedback').first().waitFor()
 assert.match(await page.locator('.pi-connectors').innerText(),/base independiente de HAZYA/)
 await page.getByRole('button',{name:'Consultar EasyBroker'}).click()
 assert.match(await page.locator('.pi-connectors').innerText(),/base independiente de HAZYA/)
 await page.locator('.pi-connectors').screenshot({path:'screenshots/hazya-connectors-staging.png'})

 await page.locator('.pi-results').screenshot({path:'screenshots/hazya-property-intelligence-demo.png'})
 await page.setViewportSize({width:390,height:844})
 await page.waitForTimeout(350) // Mobile drawer off-canvas transition
 await page.locator('.pi-results').scrollIntoViewIfNeeded()
 await page.screenshot({path:'screenshots/hazya-property-intelligence-mobile.png',fullPage:false})
 const piWidth=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:window.innerWidth}))
 assert.ok(piWidth.scroll<=piWidth.viewport+1,'Property Intelligence mobile horizontal overflow: '+JSON.stringify(piWidth))
 await page.setViewportSize({width:1366,height:860})

 assert.match(await page.locator('.intake-results').innerText(),/3,200,000/)
 // Explore Club HOUSI via the actual sidebar, not a direct hidden URL
 await page.locator('.app-sidebar .nav-area').filter({hasText:'Club HOUSI'}).click()
 await page.locator('.app-sidebar .nav-item.nav-child').filter({hasText:'Club HOUSI'}).click()
 assert.equal(await page.locator('.club-tabs button').count(),12)
 const labels=['Mi Club','Comunidad','Directorio','Alianzas','Grupos','Mensajes','Academy','Eventos','Beneficios','Marketplace','HOUSI News','Mi membresía']
 for(const label of labels){
  await page.locator('.club-tabs button').filter({hasText:label}).click()
  const heading=await page.locator('.workspace-section-title h3').innerText()
  assert.equal(heading,label,'Bad Club screen '+label)
 }
 await page.locator('.club-tabs button').filter({hasText:'Comunidad'}).click()
 await page.locator('.club-stage .workspace-form textarea').fill('Busco alianza para inmueble de prueba')
 await page.getByRole('button',{name:'Publicar en demo'}).click()
 assert.match(await page.locator('.club-stage').innerText(),/Busco alianza para inmueble de prueba/)
 await page.locator('.club-tabs button').filter({hasText:'Directorio'}).click()
 await page.getByRole('button',{name:'Solicitar conexión'}).first().click()
 assert.match(await page.locator('.club-stage').innerText(),/Solicitud enviada en demo/)
 await page.locator('.club-tabs button').filter({hasText:'Alianzas'}).click()
 await page.locator('.workspace-simulator input').first().fill('5000000')
 assert.match(await page.locator('.workspace-sim-result').innerText(),/75,000/)
 await page.locator('.club-tabs button').filter({hasText:'Mensajes'}).click()
 await page.locator('#club-chat-input').fill('Mensaje de prueba del Club HOUSI')
 await page.getByRole('button',{name:'Enviar demo'}).click()
 assert.match(await page.locator('.club-chat').innerText(),/Mensaje de prueba del Club HOUSI/)
 await page.locator('.club-tabs button').filter({hasText:'Eventos'}).click()
 await page.getByRole('button',{name:'Confirmar asistencia (demo)'}).first().click()
 assert.match(await page.locator('.club-stage').innerText(),/Registro demo confirmado/)
 // Search catalog and ensure remaining demo exploration still works.
 await page.locator('.global-search-button').click()
 await page.locator('.global-search-input input').fill('Contract Summary')
 await page.locator('.global-results>button').filter({hasText:'Contract Summary'}).click()
 const documents=page.getByRole('region',{name:'Lista de documentos',exact:true})
 assert.match(await documents.innerText(),/Inicia sesión para consultar tu lista/)
 assert.equal(await documents.getByRole('textbox').count(),0)
 assert.equal(await documents.locator('input[type=file]').count(),0)
 await documents.screenshot({path:'screenshots/hazya-desktop-documents.png'})
 await page.setViewportSize({width:390,height:844})
 await page.waitForTimeout(350)
 await documents.screenshot({path:'screenshots/hazya-mobile-documents.png'})
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Documents mobile horizontal overflow')
 await page.setViewportSize({width:1366,height:860})
 await page.locator('.workspace-feature-card').filter({hasText:'Contract Summary'}).click()
 await page.getByRole('button',{name:'Simular siguiente etapa'}).click()
 assert.match(await page.locator('.workspace-feature-detail').innerText(),/Etapa recorrida en simulación/)
 await page.getByRole('button',{name:'Reiniciar simulación'}).click()
 assert.match(await page.locator('.workspace-feature-detail').innerText(),/Simulación reiniciada/)
 // Mobile nav, horizontal overflow, and Club tabs
 await page.setViewportSize({width:390,height:844})
 await page.waitForTimeout(350)
 await page.locator('.mobile-bottom-nav button').filter({hasText:'Club'}).click()
 await page.locator('.club-tabs button').filter({hasText:'Mi Club'}).click()
 await page.screenshot({path:'screenshots/hazya-mobile-club-viewport.png',fullPage:false})
 const widths=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:window.innerWidth}))
 assert.ok(widths.scroll<=widths.viewport+1,'Unexpected horizontal scroll: '+JSON.stringify(widths))
 await mkdir('screenshots',{recursive:true})
 await page.screenshot({path:'screenshots/hazya-mobile-club.png',fullPage:true})
 assert.deepEqual(errors,[],'Runtime errors '+errors.join('; '))
 console.log('PASS: desktop, Smart Intake, all 12 Club tabs, simulation, global search, mobile 390px, no page errors')
}finally{
 await browser?.close()
 server.kill('SIGTERM')
}
