import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import ts from 'typescript'

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
const source=read('src/lib/propertyIntelligence.ts')
const js=ts.transpileModule(source,{fileName:'propertyIntelligence.ts',
 compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
const {buildPropertyIntelligence,demoInput,emptyInput}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))

test('Demo case has seven specialist sections and a six-page printable owner report',()=>{
 const ui=read('src/components/PropertyIntelligenceDemo.tsx')
 assert.equal((ui.match(/name:'/g)||[]).length,7)
 assert.equal((ui.match(/className="pi-sheet"/g)||[]).length,6)
 assert.match(ui,/window\.print\(\)/)
 assert.match(ui,/Simulación explícita/)
})

test('Sample scores are explicitly fictitious, 72/100 across six named components',()=>{
 const r=buildPropertyIntelligence(demoInput(),true)
 assert.equal(r.demo,true)
 assert.equal(r.metrics.length,6)
 assert.equal(r.score,72)
 assert.equal(r.compCount,3)
 assert.equal(r.city,'Tulum')
 assert.ok(r.metrics.every(m=>m.basis.toLowerCase().includes('ficticio')))
})

test('CMA uses user supplied comparable price/m2 and adjusts mechanical range by area',()=>{
 const r=buildPropertyIntelligence(demoInput(),true)
 assert.ok(Math.abs(r.askingPerSqm-3200000/85)<.01)
 assert.ok(Math.abs(r.compMedianPerSqm-37500)<.01)
 assert.deepEqual(r.cmaRangeMxn,[Math.round((3400000/92)*85),Math.round(37500*85)])
 assert.ok(r.pricingGapPct>0&&r.pricingGapPct<2)
})

test('Gross rental yield does not claim net ROI',()=>{
 const r=buildPropertyIntelligence(demoInput(),true)
 assert.ok(Math.abs(r.grossYieldPct-6.75)<.00001)
 assert.match(r.methodology,/rendimiento bruto/)
 assert.match(r.methodology,/No sustituye avalúo certificado/)
})

test('Without evidence, no CMA, yield, or readiness score is invented',()=>{
 const r=buildPropertyIntelligence(emptyInput())
 assert.equal(r.score,null)
 assert.equal(r.cmaRangeMxn,null)
 assert.equal(r.compMedianPerSqm,null)
 assert.equal(r.askingPerSqm,null)
 assert.equal(r.grossYieldPct,null)
 assert.match(r.recommendation,/REQUEST INFORMATION/)
 assert.ok(r.missing.length>=6)
})

test('Comparable without a source is rejected from any CMA',()=>{
 const p=demoInput()
 p.comparables[0].source=''
 p.comparables[1].source=''
 const r=buildPropertyIntelligence(p,false)
 assert.equal(r.compCount,1)
 assert.equal(r.compMedianPerSqm,null)
 assert.equal(r.score,null)
 assert.match(r.recommendation,/comparables/)
})

test('Input-derived analysis never calls network or model services',()=>{
 assert.doesNotMatch(source,/\bfetch\s*\(|XMLHttpRequest|supabase\.|OPENAI_API_KEY|service_role/)
 const ui=read('src/components/PropertyIntelligenceDemo.tsx')
 assert.match(ui,/Datos aportados o inventario autorizado/)
 assert.match(ui,/CASO COMPLETAMENTE FICTICIO/)
 assert.match(ui,/Imprimir \/ Guardar como PDF/)
})

test('Intelligence reuses Smart Intake and saved Property 360',()=>{
 const app=read('src/App.tsx')
 const intake=read('src/components/SmartIntake.tsx')
 assert.match(app,/onAnalyzeDraft=\{draft=>startIntelligence\(draft\)\}/)
 assert.match(app,/PropertyIntelligenceDemo key=\{session.*?draft=\{analysisDraft\} propertyId=\{analysisPropertyId\}/)
 assert.match(app,/onAnalyze=\{analyzeSaved\}/)
 assert.match(intake,/onAnalyzeDraft\?\:/)
})

test('Property capture request routes to central Property Intelligence; no extra menu',async()=>{
 const cmdSource=read('src/lib/hazyaCommand.ts')
 const compiled=ts.transpileModule(cmdSource,{fileName:'hazyaCommand.ts',compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
 const {resolveCommand}=await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'))
 const result=resolveCommand('Tengo esta propiedad y quiero captarla')
 assert.equal(result.route,'properties')
 assert.equal(result.actionLabel,'Abrir Property Intelligence')
 const catalog=read('src/lib/workspaceCatalog.ts')
 assert.equal((catalog.match(/f\('property-pack'/g)||[]).length,1)
 assert.match(catalog,/Property Intelligence \/ CMA/)
 const explorer=read('src/components/WorkspaceExplorer.tsx')
 assert.match(explorer,/onNavigate\('properties'\)/)
})
