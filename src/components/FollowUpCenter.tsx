import {useEffect,useState} from 'react'
import {supabase} from '../lib/supabase'
import './followup.css'

type Contact={id:string;full_name:string;phone:string|null;email:string|null;created_at:string}
type Property={id:string;title:string;city:string;price_mxn:number}
type Task={id:string;contact_id:string;property_id:string|null;draft_message:string|null;title:string;status:'open'|'done';due_at:string}
type Props={contacts:Contact[];properties?:Property[];userId:string|null;refreshKey:number;focusSelection?:{contactId:string;propertyId:string;seq:number}|null}
const fields='id,contact_id,property_id,draft_message,title,status,due_at'

export default function FollowUpCenter({contacts,properties=[],userId,refreshKey,focusSelection}:Props){
 const [tasks,setTasks]=useState<Task[]>([])
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const [notice,setNotice]=useState('')
 const [selected,setSelected]=useState('')
 const [selectedProperty,setSelectedProperty]=useState('')
 const [draft,setDraft]=useState('')
 const [due,setDue]=useState('')
 const [editing,setEditing]=useState<string|null>(null)
 const [loading,setLoading]=useState(false)
 const [retry,setRetry]=useState(0)
 useEffect(()=>{
  if(!focusSelection)return
  setSelected(focusSelection.contactId);setSelectedProperty(focusSelection.propertyId)
  setDraft('');setEditing(null);setNotice('Confirma los datos y prepara el seguimiento.')
 },[focusSelection?.seq])
 useEffect(()=>{
  if(!userId||!supabase){setTasks([]);setDraft('');setSelected('');setSelectedProperty('');return}
  let live=true
  setLoading(true)
  void supabase.from('followup_tasks').select(fields)
   .eq('owner_id',userId).order('due_at',{ascending:true}).limit(100)
   .then(({data,error})=>{if(!live)return;setLoading(false);if(error){setTasks([]);setError('No se pudieron cargar las tareas.')}else {setTasks((data||[]) as Task[]);setError('')}})
  return ()=>{live=false}
 },[userId,refreshKey,retry])
 const contact=contacts.find(c=>c.id===selected)
 const property=properties.find(p=>p.id===selectedProperty)
 const open=tasks.filter(t=>t.status==='open')
 function message(c:Contact){
  return 'Hola '+c.full_name.split(' ')[0]+', ¿cómo estás? '+(property?'Quería preguntarte si te interesa revisar la propiedad «'+property.title+'» en '+property.city+'. Su precio anunciado es '+property.price_mxn.toLocaleString('es-MX',{style:'currency',currency:'MXN'})+' y debemos confirmar disponibilidad y condiciones. ':'Te escribo para dar seguimiento a tu búsqueda inmobiliaria. ')+'¿Te parece si coordinamos el siguiente paso?'
 }
 function chooseContact(value:string){setSelected(value);setDraft('');setEditing(null);setNotice('')}
 function chooseProperty(value:string){setSelectedProperty(value);setDraft('');setEditing(null);setNotice('')}
 async function saveTask(){
  if(!userId||!contact||!supabase)return
  const parsedDue=due?Date.parse(due):Date.now()
  if(!Number.isFinite(parsedDue)){setError('Revisa la fecha de seguimiento.');return}
  const dueAt=new Date(parsedDue).toISOString()
  if(draft.length>2000){setError('El borrador supera 2000 caracteres.');return}
  setBusy(true);setError('');setNotice('')
  try{
   if(editing){
    const {data,error}=await supabase.from('followup_tasks').update({draft_message:draft.trim()||null})
     .eq('id',editing).eq('owner_id',userId).eq('contact_id',contact.id).select(fields).single()
    if(error)throw error
    setTasks(current=>current.map(t=>t.id===editing?data as Task:t))
    setNotice('Borrador actualizado en tu tarea. No se envió.')
   }else{
    const {data,error}=await supabase.from('followup_tasks').insert({
     owner_id:userId,contact_id:contact.id,property_id:property?.id||null,draft_message:draft.trim()||null,
     title:('Dar seguimiento a '+contact.full_name+(property?' · '+property.title:'')).slice(0,180),
     due_at:dueAt
    }).select(fields).single()
    if(error)throw error
    setTasks(current=>[data as Task,...current].sort((a,b)=>a.due_at.localeCompare(b.due_at)))
    setNotice('Tarea y contexto guardados en HAZYA. El mensaje no se envió.')
    setEditing(data.id)
   }
  }catch{setError('No se pudo guardar el seguimiento. Revisa tu conexión y vuelve a intentar.')}
  finally{setBusy(false)}
 }
 function reopen(task:Task){
  setSelected(task.contact_id);setSelectedProperty(task.property_id||'')
  setDraft(task.draft_message||'');setDue('');setEditing(task.id);setError('');setNotice('Tarea abierta para revisión.')
 }
 async function complete(task:Task){
  if(!supabase||!userId)return
  setBusy(true);setError('')
  try{
   const {data,error}=await supabase.from('followup_tasks').update({status:'done'})
    .eq('id',task.id).eq('owner_id',userId).select('id').single()
   if(error||!data)throw error||new Error('No se encontró la tarea')
   setTasks(current=>current.map(t=>t.id===task.id?{...t,status:'done'}:t))
   if(editing===task.id){setEditing(null);setDraft('')}
  }catch{setError('No se pudo completar la tarea.')}
  finally{setBusy(false)}
 }
 return <section className="data-card followup-center" id="followup-center" aria-label="Seguimiento real">
  <h2>Seguimientos <span>BETA</span></h2>
  <p>Elige a un cliente, una propiedad opcional y el próximo paso. La sugerencia de mensaje usa tus datos declarados; revisa disponibilidad y condiciones antes de compartirla.</p>
  {!userId?<p>Inicia sesión para guardar tareas.</p>:<>
   <label>Elegir cliente
    <select value={selected} onChange={e=>chooseContact(e.target.value)}>
     <option value="">Selecciona un contacto</option>
     {contacts.map(c=><option value={c.id} key={c.id}>{c.full_name}</option>)}
    </select>
   </label>
   <label>Propiedad de referencia (opcional)
    <select value={selectedProperty} onChange={e=>chooseProperty(e.target.value)}>
     <option value="">Sin propiedad seleccionada</option>
     {properties.map(p=><option value={p.id} key={p.id}>{p.title} · {p.city}</option>)}
    </select>
   </label>
   {contact&&<div className="followup-actions">
    <p><strong>Próximo paso:</strong> {open.some(t=>t.contact_id===contact.id)?'Revisa la tarea abierta antes de crear otra.':'Crea un seguimiento para este contacto.'} {property?'La propiedad es una referencia elegida por ti; aún no hay matching verificado.':''}</p>
    {!editing&&<label>Fecha y hora (opcional; por defecto ahora)<input type="datetime-local" value={due} onChange={e=>setDue(e.target.value)}/></label>}
    <button type="button" onClick={()=>setDraft(message(contact))}>Preparar borrador</button>
    <label>Mensaje editable (no enviado)
     <textarea value={draft} rows={4} maxLength={2000} onChange={e=>setDraft(e.target.value)} placeholder="Puedes preparar un mensaje y guardarlo con la tarea."/>
    </label>
    <small>El mensaje se guarda en tu espacio privado. HAZYA nunca lo envía automáticamente.</small>
    <button type="button" className="primary" disabled={busy} onClick={()=>void saveTask()}>{busy?'Guardando…':editing?'Guardar cambios del borrador':'Guardar seguimiento'}</button>
    {editing&&<button type="button" onClick={()=>{setEditing(null);setDraft('');setDue('');setNotice('')}}>Crear otro seguimiento</button>}
    {draft&&<button type="button" onClick={()=>void navigator.clipboard.writeText(draft).then(()=>setNotice('Mensaje copiado. No se envió.')).catch(()=>setError('No se pudo copiar.'))}>Copiar borrador</button>}
   </div>}
   <h3>Tareas abiertas ({open.length})</h3>
   {loading?<p role="status">Cargando tareas…</p>:open.length===0?<p>No hay tareas abiertas.</p>:open.map(t=><div className="data-row" key={t.id}>
    <strong>{t.title}</strong><small>Vence: {new Date(t.due_at).toLocaleString('es-MX')}</small>
    {t.property_id&&<small>Propiedad: {properties.find(p=>p.id===t.property_id)?.title||'Ya no está disponible'}</small>}
    <small>{t.draft_message?'Borrador guardado · no enviado':'Sin borrador'}</small>
    <button type="button" disabled={busy} onClick={()=>reopen(t)}>Abrir tarea</button>
    <button type="button" disabled={busy} onClick={()=>void complete(t)}>Marcar completada</button>
   </div>)}
   {notice&&<p role="status">{notice}</p>}
   {error&&<p role="alert">{error} <button type="button" onClick={()=>setRetry(v=>v+1)}>Reintentar carga</button></p>}
  </>}
 </section>
}
