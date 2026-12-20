import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import ts from 'typescript'

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
const source=read('src/lib/clientMatching.ts')
const js=ts.transpileModule(source,{fileName:'clientMatching.ts',compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
const {matchOwnProperties}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
const homes=[
 {id:'a',title:'Casa A',city:'Tulum',price_mxn:3200000,bedrooms:2},
 {id:'b',title:'Casa B',city:'Cancún',price_mxn:2900000,bedrooms:3},
 {id:'c',title:'Casa C',city:'Tulum',price_mxn:2800000,bedrooms:null},
 {id:'d',title:'Casa D',city:'Tulum',price_mxn:4500000,bedrooms:3}
]

test('matching uses only declared city, advertised price and known bedrooms',()=>{
 const found=matchOwnProperties({city:'túlum',max_price_mxn:3500000,min_bedrooms:2},homes)
 assert.deepEqual(found.map(x=>x.property.id),['a'])
 assert.match(found[0].reasons.join(' '),/Precio anunciado/)
 assert.equal(matchOwnProperties({city:null,max_price_mxn:null,min_bedrooms:2},homes).some(x=>x.property.id==='c'),false)
})
test('no criteria means no inferred match; zero bedrooms is an explicit criterion',()=>{
 assert.deepEqual(matchOwnProperties({city:null,max_price_mxn:null,min_bedrooms:null},homes),[])
 assert.deepEqual(matchOwnProperties({city:null,max_price_mxn:null,min_bedrooms:0},homes).map(x=>x.property.id),['a','b','d'])
})
test('search profile FK and RLS prevent cross-owner linkage and anonymous reads',()=>{
 const sql=read('supabase/migrations/0005_client_search.sql')
 assert.match(sql,/foreign key\(contact_id, owner_id\)/)
 assert.match(sql,/references public\.contacts\(id, owner_id\)/)
 assert.match(sql,/enable row level security/)
 assert.match(sql,/revoke all on public\.client_searches from anon, authenticated/)
 for(const action of ['select','insert','update','delete'])assert.match(sql,new RegExp('client_searches_'+action+'_own'))
 assert.doesNotMatch(source,/\bfetch\(|supabase|OPENAI_API_KEY/)
})
