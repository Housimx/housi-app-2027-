import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'

const source = readFileSync(new URL('../src/lib/hazyaCommand.ts', import.meta.url), 'utf8')
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  fileName: 'hazyaCommand.ts'
}).outputText
const { resolveCommand } = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'))

test('detects property intake and routes to working property base', () => {
  const r = resolveCommand('Tengo una propiedad nueva')
  assert.equal(r.intent, 'property')
  assert.equal(r.route, 'properties')
  assert.equal(r.capability, 'BETA')
})

test('interprets buyer needs without pretending matching is connected', () => {
  const r = resolveCommand('Tengo un comprador buscando departamento')
  assert.equal(r.intent, 'buyer')
  assert.equal(r.route, 'contacts')
  assert.match(r.explanation, /matching automático aún no está conectado/)
})

test('responds to negotiation and flags planned deal desk', () => {
  const r = resolveCommand('Necesito preparar una negociación')
  assert.equal(r.intent, 'negotiation')
  assert.equal(r.capability, 'COMING SOON')
})

test('flags human approval when user asks to send an offer', () => {
  const r = resolveCommand('Quiero enviar una oferta y negociar el cierre')
  assert.equal(r.approvalRequired, true)
  assert.match(r.nextBestAction, /aprobación humana/)
})

test('no network or LLM connection is invoked by local command engine', () => {
  assert.doesNotMatch(source, /fetch\(|XMLHttpRequest|service_role|OPENAI_API_KEY|localStorage|supabase\./i)
})

test('detects seller capture and follow-ups', () => {
  assert.equal(resolveCommand('Quiero captar propietarios').intent, 'capture')
  assert.equal(resolveCommand('Mi cliente dejó de responder').intent, 'followup')
})

test('does not classify arbitrary text as a verified lead', () => {
  const r = resolveCommand('Ayúdame a organizar mi negocio')
  assert.equal(r.intent, 'general')
  assert.equal(r.capability, 'COMING SOON')
})
