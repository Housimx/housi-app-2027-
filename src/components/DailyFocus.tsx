import { dailySignals, type ContactBrief, type PropertyBrief } from '../lib/recordIntelligence'

interface Props {
  properties: PropertyBrief[]
  contacts: ContactBrief[]
  connected: boolean
  onNavigate: (route:'properties'|'contacts')=>void
}
export default function DailyFocus({properties,contacts,connected,onNavigate}:Props) {
  const signals=connected?dailySignals(properties,contacts):[]
  return <section className="daily-focus" aria-label="Prioridades sugeridas">
    <div className="daily-focus-head"><div><span className="intelligence-overline">YOUR DAY WITH HAZYA</span><h2>¿Qué necesita tu atención?</h2></div><span className="feature-status">BETA</span></div>
    {!connected?<p>Conecta tu sesión para obtener sugerencias basadas en tus clientes y propiedades. No se muestran tareas ficticias.</p>:
      <div className="daily-focus-grid">{signals.map((s,i)=><div className="daily-focus-item" key={s.key}>
        <span className="daily-num">{String(i+1).padStart(2,'0')}</span><strong>{s.title}</strong><p>{s.detail}</p><button type="button" onClick={()=>onNavigate(s.route)}>Revisar →</button>
      </div>)}</div>}
    <p className="daily-disclaimer">Recomendaciones con datos básicos disponibles. Las conversaciones, visitas y tareas aún no están integradas.</p>
  </section>
}
