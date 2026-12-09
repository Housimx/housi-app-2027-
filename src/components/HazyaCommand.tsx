import { useState, type FormEvent } from 'react'
import { resolveCommand, type CommandResolution, type CommandRoute } from '../lib/hazyaCommand'
import '../command.css'

type Props = {
  propertyCount: number | null
  contactCount: number | null
  onNavigate: (route: CommandRoute) => void
}

const quickActions = [
  'Tengo una propiedad nueva',
  'Tengo un comprador buscando departamento',
  'Este cliente dejó de responder',
  'Necesito analizar el precio de una propiedad',
  'Quiero captar propietarios',
  'Necesito preparar una negociación'
]

export default function HazyaCommand({ propertyCount, contactCount, onNavigate }: Props) {
  const [prompt, setPrompt] = useState('')
  const [result, setResult] = useState<CommandResolution | null>(null)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!prompt.trim()) return
    setResult(resolveCommand(prompt))
  }

  function selectQuick(value: string) {
    setPrompt(value)
    setResult(resolveCommand(value))
  }

  return <section className="hazya-command" aria-labelledby="hazya-command-title">
    <div className="hazya-command-hero">
      <div className="hazya-command-kicker"><span className="hazya-command-live" aria-hidden="true"/> HAZYA COMMAND <small>BETA CONCEPTUAL</small></div>
      <h2 id="hazya-command-title">¿Qué necesitas resolver hoy?</h2>
      <p>Escribe como trabajas. HAZYA organizará una ruta y el siguiente paso.</p>
      <form className="hazya-command-form" onSubmit={submit}>
        <label htmlFor="hazya-request" className="sr-only">Describe tu solicitud inmobiliaria</label>
        <textarea id="hazya-request" rows={2} maxLength={1200} value={prompt}
          placeholder="Ej. Tengo un comprador buscando departamento en Tulum..."
          onChange={e => setPrompt(e.target.value)}/>
        <div className="hazya-command-formfoot"><span>Interpretación local · no envía información a terceros</span>
          <button type="submit" disabled={!prompt.trim()}>Preparar plan <span aria-hidden="true">↗</span></button>
        </div>
      </form>
    </div>
    <div className="hazya-command-quick">
      <h3>Empieza con una tarea</h3>
      <div className="hazya-command-chips">{quickActions.map(value =>
        <button type="button" key={value} onClick={() => selectQuick(value)}>{value} <span aria-hidden="true">↗</span></button>
      )}</div>
    </div>
    {result && <div className="hazya-command-result" role="region" aria-label="Plan recomendado por HAZYA">
      <div className="hazya-command-resulttop">
        <div><span className="hazya-command-eyebrow">RUTA PREPARADA</span><h3>{result.headline}</h3></div>
        <span className="hazya-command-state">{result.capability}</span>
      </div>
      <p>{result.explanation}</p>
      <div className="hazya-command-next"><strong>Next Best Action</strong><span>{result.nextBestAction}</span></div>
      {result.decision && <p className="hazya-command-decision"><strong>Decision Engine · {result.decision}</strong> — {result.decisionReason}</p>}
      <h4>Información que necesitamos</h4>
      <ol>{result.questions.map(q => <li key={q}>{q}</li>)}</ol>
      <div className="hazya-command-experts">Especialidades propuestas: {result.specialists.join(' · ')}</div>
      {result.approvalRequired && <div className="hazya-command-approval">APPROVAL REQUIRED · No se enviarán mensajes, ofertas ni cambios sin tu autorización.</div>}
      <div className="hazya-command-cta"><button type="button" onClick={() => onNavigate(result.route)}>{result.actionLabel} <span aria-hidden="true">→</span></button>
        <button className="hazya-command-clear" type="button" onClick={() => {setResult(null);setPrompt('')}}>Nueva consulta</button></div>
      <small className="hazya-command-disclaimer">Motor demostrativo basado en reglas; sin modelo de IA, fuentes externas, automatizaciones ni ejecución de acciones.</small>
    </div>}
    <div className="hazya-command-insights">
      <div><span>Propiedades registradas</span><strong>{propertyCount === null ? 'Sin conexión' : propertyCount}</strong></div>
      <div><span>Contactos registrados</span><strong>{contactCount === null ? 'Sin conexión' : contactCount}</strong></div>
      <div><span>Estado</span><strong>Trabajo asistido · Beta</strong></div>
    </div>
  </section>
}
