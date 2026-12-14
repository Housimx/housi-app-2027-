import {useEffect,useState} from 'react'
import {supabase} from '../lib/supabase'

type Contact={id:string;full_name:string;phone:string|null;email:string|null;created_at:string}
type Task={id:string;contact_id:string;title:string;status:'open'|'done';due_at:string}
type Props={contacts:Contact[];userId:string|null;refreshKey:number}

export default function FollowUpCenter({contacts,userId,refreshKey}:Props){
 const [tasks,setTasks]=useState<Task[]>([])
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const [notice,setNotice]=useState('')
 const [selected,setSelected]=useState('')
 const [draft,setDraft]=useState('')
 useEffect(()=>{
  if(!userId||!supabase){setTasks([]);return}
  let live=true
  void supabase.from('followup_tasks').select('id,contact_id,title,status,due_at')
   .eq('owner_id',userId).order('due_at',{ascending:true}).limit(100)
   .then(({data,error})=>{if(!live)return;if(error)setError('No se pudieron cargar las tareas.');else {setTasks((data||[]) as Task[]);setError('')}})
  return ()=>{live=false}
 },[userId,refreshKey])
 const contact=contacts.find(c=>c.id===selected)
 function message(c:Contact){
  return 'Hola '+c.full_name.split(' ')[0]+', ¿cómo estás? Te escribo para dar seguimiento a tu búsqueda inmobiliaria. ¿Te parece si revisamos las opciones disponibles y coordinamos el siguiente paso?'
 }
 async function createTask(){
  if(!userId||!selected||!supabase)return
  setBusy(true);setError('');setNotice('')
  const {data,error}=await supabase.from('followup_tasks').insert({
   owner_id:userId,contact_id:selected,
   title:'Dar seguimiento a '+(contact?.full_name||'cliente'),
   due_at:new Date().toISOString()
  }).select('id,contact_id,title,status,due_at').single()
  if(error)setError('No se pudo guardar la tarea: '+error.message)
  else {setTasks(current=>[data as Task,...current]);setNotice('Tarea guardada en HAZYA.')}
  setBusy(false)
 }
 async function complete(task:Task){
  if(!supabase||!userId)return
  setBusy(true);setError('')
  const {error}=await supabase.from('followup_tasks').update({status:'done'})
   .eq('id',task.id).eq('owner_id',userId)
  if(error)setError('No se pudo completar la tarea.')
  else setTasks(current=>current.map(t=>t.id===task.id?{...t,status:'done'}:t))
  setBusy(false)
 }
 const open=tasks.filter(t=>t.status==='open')
 return <section className="data-card" aria-label="Seguimiento real">
  <h2>Next Best Action · Seguimientos <span>BETA</span></h2>
  <p>Regla verificable: un contacto sin tarea abierta necesita seguimiento. No se analizan conversaciones ni se usa IA externa.</p>
  {!userId?<p>Inicia sesión para guardar tareas.</p>:<>
   <label>Elegir cliente
    <select value={selected} onChange={e=>{setSelected(e.target.value);setDraft('')}}>
     <option value="">Selecciona un contacto</option>
     {contacts.map(c=><option value={c.id} key={c.id}>{c.full_name}</option>)}
    </select>
   </label>
   {contact&&<div className="followup-actions">
    <p><strong>Recomendación:</strong> {open.some(t=>t.contact_id===contact.id)?'Ya existe un seguimiento abierto.':'Crear un seguimiento y preparar un mensaje para este contacto.'}</p>
    <button type="button" className="primary" onClick={()=>setDraft(message(contact))}>Generar borrador</button>
    <button type="button" disabled={busy} onClick={()=>void createTask()}>Crear tarea</button>
   </div>}
   {draft&&<div className="form-card"><label>Mensaje editable (no enviado)
    <textarea value={draft} rows={4} onChange={e=>setDraft(e.target.value)}/>
   </label>
   <button type="button" onClick={()=>void navigator.clipboard.writeText(draft).then(()=>setNotice('Mensaje copiado. No se envió.')).catch(()=>setError('No se pudo copiar.'))}>Copiar borrador</button></div>}
   <h3>Tareas abiertas ({open.length})</h3>
   {open.length===0?<p>No hay tareas abiertas.</p>:open.map(t=><div className="data-row" key={t.id}>
    <strong>{t.title}</strong><small>Vence: {new Date(t.due_at).toLocaleString('es-MX')}</small>
    <button type="button" disabled={busy} onClick={()=>void complete(t)}>Marcar completada</button>
   </div>)}
   {notice&&<p role="status">{notice}</p>}
   {error&&<p role="alert">{error}</p>}
  </>}
 </section>
}
