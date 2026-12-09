import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'

async function loadLocal(file) {
  const source=readFileSync(new URL('../src/lib/'+file+'.ts',import.meta.url),'utf8')
  const compiled=ts.transpileModule(source,{fileName:file+'.ts',compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
  return import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'))
}
const {parseSmartProperty}=await loadLocal('smartIntake')
const {propertyDataSignal,contactDataSignal,dailySignals}=await loadLocal('recordIntelligence')
const {resolveCommand}=await loadLocal('hazyaCommand')

test('Smart Intake extracts text-only Mexican property details',()=>{
  const p=parseSmartProperty('Departamento en Tulum, dos recámaras, 2 baños, 85 m², precio $3,200,000 MXN')
  assert.equal(p.propertyType,'Departamento')
  assert.equal(p.city,'Tulum')
  assert.equal(p.priceMxn,3200000)
  assert.equal(p.bathrooms,2)
  assert.equal(p.areaSqm,85)
  assert.equal(p.title,'Departamento en Tulum')
})
test('Smart Intake supports amounts expressed in millions and accents',()=>{
  const p=parseSmartProperty('Casa en Cancún, precio 4.5 millones de pesos, 3 recámaras, 2 baños')
  assert.equal(p.city,'Cancún')
  assert.equal(p.priceMxn,4500000)
  assert.equal(p.bedrooms,3)
  assert.equal(p.bathrooms,2)
})
test('Smart Intake never assumes an unprovided price or city',()=>{
  const p=parseSmartProperty('Casa muy bonita de 145 m²')
  assert.equal(p.priceMxn,null)
  assert.equal(p.city,'')
  assert.ok(p.missing.includes('Precio en MXN confirmado'))
  assert.ok(p.missing.includes('Ciudad o ubicación'))
})
test('Smart Intake does not treat USD as MXN',()=>{
  const p=parseSmartProperty('Departamento en Tulum $200,000 USD')
  assert.equal(p.priceMxn,null)
  assert.match(p.notes.join(' '),/moneda distinta de MXN/)
})
test('Smart Intake never fetches or sends user input',()=>{
  const s=readFileSync(new URL('../src/lib/smartIntake.ts',import.meta.url),'utf8')
  assert.doesNotMatch(s,/\bfetch\s*\(|XMLHttpRequest|OPENAI_API_KEY|service_role/i)
})
test('Property 360 only scores existing basic fields, not unobserved commercial health',()=>{
  const signal=propertyDataSignal({id:'a',title:'Casa',city:'',price_mxn:0,created_at:'2026-12-01'})
  assert.equal(signal.complete,1)
  assert.deepEqual(signal.missing,['Ciudad','Precio confirmado'])
  assert.doesNotMatch(signal.nextAction,/92\/100|financiamiento|alta intención/i)
})
test('Client 360 does not invent readiness from contact details',()=>{
  const signal=contactDataSignal({id:'b',full_name:'Cliente ejemplo',email:null,phone:null,created_at:'2026-12-01'})
  assert.equal(signal.complete,1)
  assert.deepEqual(signal.missing,['Medio de contacto'])
})
test('Daily command recommends next steps based only on records',()=>{
  const signals=dailySignals([{id:'a',title:'Terreno',city:'Tulum',price_mxn:3200000,created_at:'2026-12-01'}],[{id:'b',full_name:'Comprador',email:null,phone:null,created_at:'2026-12-01'}])
  assert.equal(signals[0].title,'Completar contacto')
  assert.ok(signals.length<=3)
  assert.doesNotMatch(JSON.stringify(signals),/48 horas|última interacción|visita realizada/i)
})
test('Decision Engine does not approve paid campaigns without evidence',()=>{
  const x=resolveCommand('Quiero meter $10,000 a Meta Ads para esta propiedad')
  assert.equal(x.intent,'marketing')
  assert.equal(x.decision,'WAIT')
  assert.equal(x.approvalRequired,true)
  assert.match(x.nextBestAction,/comparables/)
})
test('Unsold property is flagged for pricing research, not reprice claim',()=>{
  const x=resolveCommand('Esta propiedad no se vende')
  assert.equal(x.intent,'pricing')
  assert.equal(x.decision,'REQUEST INFORMATION')
})
test('Property launch request is routed through Marketing Studio',()=>{
  const x=resolveCommand('Quiero lanzar esta propiedad')
  assert.equal(x.intent,'marketing')
  assert.equal(x.capability,'COMING SOON')
})
