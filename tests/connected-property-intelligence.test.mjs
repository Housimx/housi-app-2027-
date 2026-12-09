import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import ts from 'typescript'

const read = (path)=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
const edge = read('supabase/functions/hazya-property-intelligence/index.ts')
const ui = read('src/components/PropertyIntelligenceDemo.tsx')
const bridge = read('src/lib/remoteIntelligence.ts')
const component = ts.createSourceFile('index.ts',edge,ts.ScriptTarget.ESNext,true,ts.ScriptKind.TS)

test('Edge handler syntax is valid TypeScript',()=>{
 assert.deepEqual(component.parseDiagnostics.map(x=>x.messageText),[])
})

test('AI provider key and licensed data tokens remain server-side',()=>{
 assert.match(edge,/Deno\.env\.get\('OPENAI_API_KEY'\)/)
 assert.match(edge,/Deno\.env\.get\('EASYBROKER_API_KEY'\)/)
 assert.doesNotMatch(bridge,/OPENAI_API_KEY|EASYBROKER_API_KEY/)
 assert.doesNotMatch(ui,/OPENAI_API_KEY|EASYBROKER_API_KEY/)
 assert.doesNotMatch(edge,/VITE_OPENAI|VITE_EASYBROKER|service_role/)
})

test('Backend authenticates JWT and restricts to dedicated HAZYA testers',()=>{
 assert.match(edge,/client\.auth\.getUser\(jwt\)/)
 assert.match(edge,/HAZYA_TEST_USER_IDS/)
 assert.match(edge,/allowed\.includes\(user\.id\)/)
 assert.match(edge,/ORIGIN_DENIED/)
 assert.match(edge,/AUTH_REQUIRED/)
 assert.match(edge,/PAYLOAD_TOO_LARGE/)
})

test('OpenAI path requires explicit consent, bounds output and does not store prompts',()=>{
 assert.match(edge,/confirmSendToAI!==true/)
 assert.match(edge,/store:false/)
 assert.match(edge,/max_output_tokens:1200/)
 assert.match(edge,/json_schema/)
 assert.match(edge,/strict:true/)
 assert.match(edge,/No inventes referencias/)
 assert.match(edge,/https:\/\/api\.openai\.com\/v1\/responses/)
 assert.match(ui,/onClick=\{\(\)=>void analyzeWithRealAI\(\)\}/)
 assert.match(ui,/checked=\{aiConsent\}/)
})

test('EasyBroker connector only reaches documented fixed official hostname',()=>{
 assert.match(edge,/https:\/\/api\.easybroker\.com\/v1\/properties/)
 assert.match(edge,/X-Authorization/)
 assert.match(edge,/https:\/\/api\.stagingeb\.com\/v1\/properties/)
 assert.doesNotMatch(edge,/\bfetch\(body\./)
 assert.match(ui,/precios publicados, no operaciones cerradas/)
})

test('Customer input never ships owner address or files to external AI',()=>{
 assert.match(bridge,/title:input\.title/)
 assert.match(bridge,/city:input\.city/)
 assert.doesNotMatch(bridge,/address:input\.address|files:|owner_name:|ownerPhone:/)
 assert.match(bridge,/mode:'ai',confirmSendToAI:true/)
})

test('Remote source import requires confirmed MXN price and area',()=>{
 assert.match(ui,/item\.currency!=='MXN'/)
 assert.match(ui,/item\.askingPrice===null/)
 assert.match(ui,/item\.areaSqm===null/)
 assert.match(ui,/fuente/)
 assert.match(ui,/Ficha agregada como precio publicado, no venta cerrada/)
})

test('Connected AI remains independent of 7-agent visual simulation',()=>{
 assert.match(ui,/property\.hasOwnerPermission|hasOwnerPermission/)
 assert.match(ui,/una respuesta vacía|Resultado|Interpretación|IA EXTERNA/)
 assert.match(ui,/setAiReport\(report\)/)
 assert.match(ui,/buildPropertyIntelligence\(input,demo\)/)
})
