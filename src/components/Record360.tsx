import { contactDataSignal, propertyDataSignal, type ContactBrief, type PropertyBrief } from '../lib/recordIntelligence'

function Quality({complete,total,label}:{complete:number,total:number,label:string}) {
  return <div className="data-quality"><span>{label}</span><strong>{complete}/{total} campos</strong>
    <div className="quality-track" role="progressbar" aria-label={label} aria-valuenow={complete} aria-valuemin={0} aria-valuemax={total}><i style={{width:(100*complete/total)+'%'}}/></div>
  </div>
}
export function Property360({property,onAnalyze}:{property:PropertyBrief;onAnalyze?:(property:PropertyBrief)=>void}) {
  const s=propertyDataSignal(property)
  return <details className="record-360"><summary>Ver Property 360 <span>↗</span></summary>
    <div className="record-body"><span className="feature-status">BETA · EXPEDIENTE BÁSICO</span>
      <Quality complete={s.complete} total={s.total} label={s.label}/>
      <dl><div><dt>Nombre</dt><dd>{property.title}</dd></div>
        <div><dt>Ciudad</dt><dd>{property.city}</dd></div>
        <div><dt>Precio declarado</dt><dd>{property.price_mxn.toLocaleString('es-MX',{style:'currency',currency:'MXN'})}</dd></div>
      </dl><strong>Siguiente acción</strong><p>{s.nextAction}</p>
      <small>Fotos, documentos, owner, visitas, comparables, campañas y Property Health comercial: COMING SOON. No se infieren datos inexistentes.</small>
      {onAnalyze&&<button className="pi-mini-action" type="button" onClick={()=>onAnalyze(property)}>Abrir Property Intelligence →</button>}
    </div>
  </details>
}
export function Client360({contact}:{contact:ContactBrief}) {
  const s=contactDataSignal(contact)
  return <details className="record-360"><summary>Ver Client 360 <span>↗</span></summary>
    <div className="record-body"><span className="feature-status">BETA · PERFIL BÁSICO</span>
      <Quality complete={s.complete} total={s.total} label={s.label}/>
      <dl><div><dt>Nombre</dt><dd>{contact.full_name}</dd></div>
        <div><dt>Teléfono</dt><dd>{contact.phone||'No registrado'}</dd></div>
        <div><dt>Correo</dt><dd>{contact.email||'No registrado'}</dd></div>
      </dl><strong>Siguiente acción</strong><p>{s.nextAction}</p>
      <small>Intención, financiación, conversaciones, Buyer Readiness y Client Health: COMING SOON. No se calculan puntuaciones inventadas.</small>
    </div>
  </details>
}
