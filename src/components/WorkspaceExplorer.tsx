import {useState} from 'react'
import {findWorkspace,type WorkspaceId,type WorkFeature} from '../lib/workspaceCatalog'
import '../workspace.css'

export default function WorkspaceExplorer({section,onNavigate}:{section:WorkspaceId;onNavigate?:(route:'properties')=>void}){
 const data=findWorkspace(section)
 const [selected,setSelected]=useState<string|null>(null)
 const [stage,setStage]=useState(0)
 const [context,setContext]=useState('')
 const [notice,setNotice]=useState('')
 if(!data)return null
 const feature=data.features.find(x=>x.id===selected)
 function choose(f:WorkFeature){setSelected(f.id);setStage(0);setContext('');setNotice('')}
 function advance(){if(!feature)return;setStage(s=>Math.min(s+1,feature.steps.length));setNotice('Paso de demostración actualizado. No se ejecutó ninguna acción real.')}
 function reset(){setStage(0);setContext('');setNotice('Simulación reiniciada.')}
 return <section className="workspace-explorer">
   <div className="workspace-banner"><div><span className="workspace-eyebrow">HAZYA BROKER OS · {data.id.toUpperCase()}</span><h2>{data.title}</h2><p>{data.subtitle}</p></div><span className="demo-flag">ESTRUCTURA EN DESARROLLO</span></div>
   <div className="workspace-summary"><strong>Regla de diseño</strong><span>{data.focus}</span></div>
   <div className="workspace-feature-grid">{data.features.map(f=><button className={'workspace-feature-card '+(selected===f.id?'active':'')} key={f.id} type="button" onClick={()=>choose(f)}>
    <span className="feature-head"><strong>{f.title}</strong><small className={'feature-label label-'+f.status.toLowerCase().replace(' ','-')}>{f.status}</small></span>
    <span className="feature-description">{f.description}</span><span className="feature-cta">{f.action} →</span>
   </button>)}</div>
   {feature&&<section className="workspace-feature-detail" aria-label={'Exploración: '+feature.title}>
    <div className="workspace-item-top"><span className="workspace-eyebrow">{feature.status==='DEMO'?'RECORRIDO SIMULADO':'CAPACIDAD PLANIFICADA'}</span><button className="workspace-close" type="button" onClick={()=>setSelected(null)} aria-label="Cerrar detalle">✕</button></div>
    <h3>{feature.title}</h3><p>{feature.description}</p>
    {feature.status==='COMING SOON'||feature.status==='CONNECTABLE'?<div className="workspace-notice">Esta capacidad requiere desarrollo o integración. Puedes revisar su flujo, pero todavía no funciona de forma real.</div>:<div className="workspace-notice">Demostración interna. Esta pantalla no lee datos externos, no llama a una IA ni envía información.</div>}
    {(feature.id==='property-pack'||feature.id==='pricing')&&onNavigate&&
      <button className="workspace-primary" type="button" onClick={()=>onNavigate('properties')}>Abrir Property Intelligence en Propiedades →</button>}
    <label className="workspace-context-input">Contexto opcional para la demostración<textarea rows={2} maxLength={800} placeholder="Ej. Comprador interesado en Tulum, presupuesto aproximado…" value={context} onChange={e=>setContext(e.target.value)}/></label>
    {context.trim()&&<p className="workspace-context-preview"><b>Contexto del ejemplo:</b> {context.trim()}</p>}
    <div className="workspace-timeline">{feature.steps.map((step,i)=><div key={step} className={'workspace-step '+(i<stage?'done':i===stage?'current':'')}><span>{i<stage?'✓':i+1}</span><div><b>{step}</b><small>{i<stage?'Etapa recorrida en simulación':i===stage?'Siguiente etapa propuesta':'Pendiente'}</small></div></div>)}</div>
    {notice&&<div className="workspace-notice" role="status">{notice}</div>}
    <div className="workspace-form-row">
      <button type="button" className="workspace-primary" disabled={stage===feature.steps.length} onClick={advance}>{stage===feature.steps.length?'Recorrido completado ✓':'Simular siguiente etapa →'}</button>
      <button type="button" className="workspace-outline" onClick={reset}>Reiniciar simulación</button>
    </div>
    <p className="workspace-small">Ninguna etapa modifica clientes, propiedades, contratos, campañas ni registros reales. Para activarla harán falta conectores, backend, permisos y pruebas.</p>
   </section>}
 </section>
}