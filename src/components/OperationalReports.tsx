import {useEffect,useState} from 'react'
import {supabase} from '../lib/supabase'
import './operational-reports.css'

type Counts={active:number;won:number;lost:number;open:number;overdue:number;done:number}
type Props={userId:string|null;propertyCount:number;contactCount:number;refreshKey:number;onNavigate:(section:'properties'|'contacts'|'pipeline'|'tasks')=>void}

export default function OperationalReports({userId,propertyCount,contactCount,refreshKey,onNavigate}:Props){
 const [counts,setCounts]=useState<Counts|null>(null)
 const [loading,setLoading]=useState(false)
 const [error,setError]=useState('')
 const [updated,setUpdated]=useState('')
 const [retry,setRetry]=useState(0)
 useEffect(()=>{
  if(!supabase||!userId){setCounts(null);return}
  let live=true
  setLoading(true);setError('')
  const now=new Date().toISOString()
  const own=(table:'opportunities'|'followup_tasks')=>supabase!.from(table).select('id',{head:true,count:'exact'}).eq('owner_id',userId)
  void Promise.all([
   own('opportunities').in('stage',['nuevo','calificado','visita','oferta']),
   own('opportunities').eq('stage','ganado'),
   own('opportunities').eq('stage','perdido'),
   own('followup_tasks').eq('status','open'),
   own('followup_tasks').eq('status','open').lt('due_at',now),
   own('followup_tasks').eq('status','done')
  ]).then(results=>{
   if(!live)return
   setLoading(false)
   if(results.some(r=>r.error||r.count===null)){
    setCounts(null);setError('No se pudo consultar la actividad. Reintenta.');return
   }
   const [active,won,lost,open,overdue,done]=results.map(r=>r.count||0)
   setCounts({active,won,lost,open,overdue,done});setUpdated(new Date().toLocaleString('es-MX'))
  }).catch(()=>{
   if(!live)return
   setLoading(false);setCounts(null);setError('No se pudo consultar la actividad. Reintenta.')
  })
  return ()=>{live=false}
 },[userId,refreshKey,retry])
 return <section className="operational-reports" aria-label="Actividad operativa">
  <div className="notice">Conteos de tus registros en HAZYA. “Ganado” y “Perdido” son etapas declaradas por el asesor, no ventas verificadas. No se calculan comisiones, conversión ni ingresos.</div>
  {!userId?<p>Inicia sesión para consultar tu actividad.</p>:<>
   {loading?<p role="status">Consultando actividad…</p>:error?<p role="alert">{error} <button type="button" onClick={()=>setRetry(v=>v+1)}>Reintentar</button></p>:counts&&<>
    <p className="reports-asof">Consulta: {updated}. Propiedades y clientes usan los registros cargados en esta sesión.</p>
    <div className="report-grid">
     <button type="button" onClick={()=>onNavigate('properties')}><strong>{propertyCount}</strong><span>Propiedades registradas</span></button>
     <button type="button" onClick={()=>onNavigate('contacts')}><strong>{contactCount}</strong><span>Clientes registrados</span></button>
     <button type="button" onClick={()=>onNavigate('pipeline')}><strong>{counts.active}</strong><span>Oportunidades activas</span></button>
     <button type="button" onClick={()=>onNavigate('tasks')}><strong>{counts.overdue}</strong><span>Seguimientos vencidos</span></button>
    </div>
    <div className="data-card report-breakdown"><h2>Detalle de actividad</h2>
     <dl><div><dt>Oportunidades marcadas como ganadas</dt><dd>{counts.won}</dd></div>
      <div><dt>Oportunidades marcadas como perdidas</dt><dd>{counts.lost}</dd></div>
      <div><dt>Seguimientos abiertos</dt><dd>{counts.open}</dd></div>
      <div><dt>Seguimientos completados</dt><dd>{counts.done}</dd></div></dl>
     <button type="button" onClick={()=>setRetry(v=>v+1)}>Actualizar actividad</button>
    </div>
   </>}
  </>}
 </section>
}
