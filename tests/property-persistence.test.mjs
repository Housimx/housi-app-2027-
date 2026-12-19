import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const r=(p)=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const repo=r('src/lib/propertyRepository.ts')
const page=r('src/components/PropertyIntelligenceDemo.tsx')
const app=r('src/App.tsx')
const schema=r('supabase/schema_drafts/hazya_staging_v1.sql')

test('Saved Property 360 requires authenticated owner and database RLS',()=>{
 assert.match(repo,/supabase\.auth\.getUser\(\)/)
 assert.match(repo,/data\.user\.is_anonymous/)
 assert.match(repo,/\.eq\('owner_id',userId\)/)
 assert.match(repo,/owner_id:userId/)
 assert.match(schema,/details_match_owned_property foreign key\(property_id, owner_id\)/)
 assert.match(schema,/comparables_match_owned_property foreign key\(property_id, owner_id\)/)
})
test('Demo properties cannot be written to real database',()=>{
 assert.match(repo,/if\(isDemo\)throw new Error/)
 assert.match(page,/disabled=\{storing\|\|loadingStored\|\|demo\|\|!propertyId\}/)
})
test('Property details and comparables are both persisted in staging, with provenance',()=>{
 assert.match(repo,/from\('property_details'\)\.upsert/)
 assert.match(repo,/from\('property_comparables'\)\.upsert/)
 assert.match(repo,/source_kind:'user_provided'/)
 assert.doesNotMatch(repo,/source_kind:c\.source\.toLowerCase/)
 assert.match(schema,/comparables_evidence_unique/)
 assert.match(repo,/ignoreDuplicates:true/)
})
test('Existing Smart Intake passes draft into saved property view without duplicating modules',()=>{
 assert.match(app,/onAnalyzeDraft=\{draft=>startIntelligence\(draft\)\}/)
 assert.match(app,/propertyId=\{analysisPropertyId\}/)
 assert.match(app,/\},property\.id\)/)
 assert.match(page,/loadStoredPropertyIntel\(propertyId\)/)
 assert.match(page,/savePropertyIntel\(propertyId,input,demo\)/)
})
test('No backend service role or private API key in property repository',()=>{
 assert.doesNotMatch(repo,/service_role|OPENAI_API_KEY|EASYBROKER_API_KEY/)
})
