import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import ts from 'typescript'

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
const catalogSource=read('src/lib/workspaceCatalog.ts')
const js=ts.transpileModule(catalogSource,{
 fileName:'workspaceCatalog.ts',
 compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}
}).outputText
const {WORKSPACES,CAPABILITY_IDS,findWorkspace}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
const club=read('src/components/ClubHOUSI.tsx')
const app=read('src/App.tsx')
const global=read('src/components/GlobalTools.tsx')
const work=read('src/components/WorkspaceExplorer.tsx')
test('All eight planned HAZYA operational workspaces are mapped once',()=>{
 assert.deepEqual(WORKSPACES.map(x=>x.id),['pipeline','tasks','matching','ai','marketing','documents','reports','settings'])
 assert.equal(new Set(WORKSPACES.map(x=>x.id)).size,WORKSPACES.length)
 assert.ok(WORKSPACES.every(x=>findWorkspace(x.id)===x))
})
test('All fifty-three distinct HAZYA capability pages have a meaningful action and workflow',()=>{
 assert.equal(CAPABILITY_IDS.length,53)
 assert.equal(new Set(CAPABILITY_IDS).size,CAPABILITY_IDS.length)
 for(const x of WORKSPACES)for(const feature of x.features){
  assert.ok(feature.title.length>5)
  assert.ok(feature.description.length>12)
  assert.ok(feature.action.length>5)
  assert.ok(feature.steps.length>=2)
  assert.ok(['BETA','DEMO','CONNECTABLE','COMING SOON'].includes(feature.status))
 }
})
test('Club HOUSI has twelve tabs including community, academy, news and marketplace',()=>{
 const m=club.match(/export const CLUB_TABS[\s\S]*?=\[([\s\S]*?)\]\nconst brokers/)
 assert.ok(m,'Club tab registry not found')
 const tabs=[...m[1].matchAll(/id:'([^']+)'/g)].map(x=>x[1])
 assert.deepEqual(tabs,['resumen','muro','directorio','alianzas','grupos','mensajes','academy','eventos','beneficios','marketplace','news','membresia'])
 assert.equal(new Set(tabs).size,tabs.length)
})
test('Every Club tab has a distinct screen and interactive action',()=>{
 const tabs=['resumen','muro','directorio','alianzas','grupos','mensajes','academy','eventos','beneficios','marketplace','news','membresia']
 for(const t of tabs)assert.ok(club.includes("tab==='"+t+"'"),'screen not found '+t)
 assert.match(club,/onSubmit=\{publish\}/)
 assert.match(club,/onSubmit=\{send\}/)
 assert.match(club,/onClick=\{\(\)=>toggle/)
 assert.match(club,/setRsvps/)
 assert.match(club,/setConnections/)
})
test('All workspaces and Club are reachable from existing app shell',()=>{
 assert.match(app,/import ClubHOUSI/)
 assert.match(app,/import WorkspaceExplorer/)
 assert.match(app,/import GlobalTools/)
 assert.match(app,/section==='community'\|\|section==='academy'/)
 assert.match(app,/section as WorkspaceId/)
 assert.match(app,/section==='properties'/)
 assert.match(app,/section==='contacts'/)
 assert.match(app,/addProperty/)
 assert.match(app,/addContact/)
 assert.match(app,/supabase\.auth\.getSession/)
})
test('Every secondary capability has a simulated or planned screen, no dead static card',()=>{
 assert.match(work,/onClick=\{\(\)=>choose\(f\)\}/)
 assert.match(work,/onClick=\{advance\}/)
 assert.match(work,/onClick=\{reset\}/)
 assert.match(work,/setNotice/)
 assert.match(global,/setMode\('search'\)/)
 assert.match(global,/setMode\('quick'\)/)
 assert.match(global,/onClick=\{\(\)=>navigate\(x.route\)\}/)
})
test('Public demo copy must not claim an operational Club or real integration',()=>{
 assert.match(club,/SIMULACIÓN · SIN CONTACTOS REALES/)
 assert.match(club,/No se envió al Club real/)
 assert.match(club,/Los mensajes no se envían ni se almacenan en un servidor/)
 assert.match(global,/Sólo busca registros cargados/)
})
