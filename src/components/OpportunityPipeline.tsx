import {useEffect,useState,type FormEvent} from 'react'
import {supabase} from '../lib/supabase'
import './opportunities.css'

type Contact={id:string;full_name:string}
type Property={id:string;title:string;city:string;price_mxn:number}
type Stage='nuevo'|'calificado'|'visita'|'oferta'|'ganado'|'perdido'
type Opportunity={id:string;contact_id:string;property_id:string|null;stage:Stage;next_step:string|null;notes:string|null;updated_at:string}
type Props={userId:string|null;contacts:Contact[];properties:Property[];refreshKey:number;onFollowUp:(contactId:string,propertyId:string)=>void}
const stages: {id:Stage;label:string}[]=[
 {id:'nuevo',label:'Nuevo'},{id:'calificado',label:'Calificado'},{id:'visita',label:'Visita'},
 {id:'oferta',label:'Oferta'},{id:'ganado',label:'Ganado'},{id:'perdido',label:'Perdido'}
]
const fields='id,contact_id,property_id,stage,next_step,notes,updated_at'

export default function OpportunityPipeline({userId,contacts,properties,refreshKey,onFollowUp}:Props){
 const [items,setItems]=useState<Opportunity[]>([])
 const [contactId,setContactId]=useState('')
 const [propertyId,setPropertyId]=useState('')
 const [nextStep,setNextStep]=useState('')
 const [notes,setNotes]=useState('')
 const [stage,setStage]=useState<Stage>('nuevo')
 const [loading,setLoading]=useState(false)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const [notice,setNotice]=useState('')
 const [retry,setRetry]=useState(0)
 const [editing,setEditing]=useState<string|null>(null)
 const [editStep,setEditStep]=useState('')
 const [editNotes,setEditNotes]=useState('')
 useEffect(()=>{
  if(!supabase||!userId){setItems([]);return}
  let live=true
  setLoading(true);setError('')
  void supabase.from('opportunities').select(fields).eq('owner_id',userId)
   .order('updated_at',{ascending:false}).limit(100)
   .then(({data,error})=>{
    if(!live)return
    setLoading(false)
    if(error){setItems([]);setError('No se pudieron cargar tus oportunidades. Reintenta.');return}
    setItems((data||[]) as Opportunity[])
   })
  return ()=>{live=false}
 },[userId,retry,refreshKey])
 async function create(event:FormEvent<HTMLFormElement>){
  event.preventDefault()
  if(!supabase||!userId||!contacts.some(c=>c.id===contactId)||
   (propertyId&&!properties.some(p=>p.id===propertyId))){setError('Selecciona un cliente y una propiedad válida.');return}
  const step=nextStep.trim(),detail=notes.trim()
  if(step.length>240||detail.length>1000){setError('Revisa la longitud del siguiente paso y las notas.');return}
  setBusy(true);setError('');setNotice('')
  try{
   const {data,error}=await supabase.from('opportunities').insert({
    owner_id:userId,contact_id:contactId,property_id:propertyId||null,
    stage,next_step:step||null,notes:detail||null
   }).select(fields).single()
   if(error||!data)throw error||new Error('Sin registro')
   setItems(current=>[data as Opportunity,...current])
   setContactId('');setPropertyId('');setNextStep('');setNotes('');setStage('nuevo')
   setNotice('Oportunidad guardada en tu espacio.')
  }catch{setError('No se pudo guardar la oportunidad. Revisa la conexión y reintenta.')}
  finally{setBusy(false)}
 }
 async function changeStage(item:Opportunity,value:Stage){
  if(!supabase||!userId||value===item.stage)return
  setBusy(true);setError('');setNotice('')
  try{
   const {data,error}=await supabase.from('opportunities').update({stage:value,updated_at:new Date().toISOString()})
    .eq('id',item.id).eq('owner_id',userId).select(fields).single()
   if(error||!data)throw error||new Error('No se encontró el registro')
   setItems(current=>current.map(row=>row.id===item.id?data as Opportunity:row))
   setNotice('Etapa actualizada.')
  }catch{setError('No se pudo cambiar la etapa. Reintenta.')}
  finally{setBusy(false)}
 }
 function startEdit(item:Opportunity){
  setEditing(item.id);setEditStep(item.next_step||'');setEditNotes(item.notes||'');setError('');setNotice('')
 }
 async function saveDetails(event:FormEvent<HTMLFormElement>,item:Opportunity){
  event.preventDefault()
  if(!supabase||!userId)return
  const step=editStep.trim(),detail=editNotes.trim()
  if(step.length>240||detail.length>1000){setError('Revisa la longitud del siguiente paso y las notas.');return}
  setBusy(true);setError('');setNotice('')
  try{
   const {data,error}=await supabase.from('opportunities').update({
    next_step:step||null,notes:detail||null,updated_at:new Date().toISOString()
   }).eq('id',item.id).eq('owner_id',userId).select(fields).single()
   if(error||!data)throw error||new Error('No se encontró el registro')
   setItems(current=>current.map(row=>row.id===item.id?data as Opportunity:row))
   setEditing(null);setNotice('Siguiente paso y notas actualizados.')
  }catch{setError('No se pudieron guardar los cambios. Reintenta.')}
  finally{setBusy(false)}
 }
 return <section className="opportunities" aria-label="Oportunidades guardadas">
  <div className="notice">Este embudo contiene únicamente negociaciones que registraste. Las etapas no comprueban una venta ni calculan ingresos.</div>
  {!userId?<p>Inicia sesión para administrar oportunidades.</p>:<>
   {!loading&&!error&&<div className="opportunity-counts" aria-label="Resumen por etapa">{stages.map(s=><div key={s.id}><strong>{items.filter(i=>i.stage===s.id).length}</strong><span>{s.label}</span></div>)}</div>}
   <div className="content-columns">
    <form className="form-card" onSubmit={create}>
     <h2>Registrar oportunidad</h2>
     <label>Cliente<select required value={contactId} onChange={e=>setContactId(e.target.value)}><option value="">Selecciona un cliente</option>{contacts.map(c=><option key={c.id} value={c.id}>{c.full_name}</option>)}</select></label>
     <label>Propiedad (opcional)<select value={propertyId} onChange={e=>setPropertyId(e.target.value)}><option value="">Aún sin propiedad</option>{properties.map(p=><option key={p.id} value={p.id}>{p.title} · {p.city}</option>)}</select></label>
     <label>Etapa<select value={stage} onChange={e=>setStage(e.target.value as Stage)}>{stages.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
     <label>Siguiente paso<input maxLength={240} value={nextStep} onChange={e=>setNextStep(e.target.value)} placeholder="Ej. Confirmar visita con el cliente"/></label>
     <label>Notas privadas<textarea maxLength={1000} rows={3} value={notes} onChange={e=>setNotes(e.target.value)}/></label>
     <button className="primary" disabled={busy||!contacts.length}>{busy?'Guardando…':'Guardar oportunidad'}</button>
     {!contacts.length&&<small>Registra un cliente para empezar.</small>}
    </form>
    <div className="data-card"><h2>Mis negociaciones <span>{items.length}</span></h2>
     {loading?<p role="status">Cargando oportunidades…</p>:error&&!items.length?<p>No se puede mostrar el embudo por ahora.</p>:items.length?items.map(item=>{
      const contact=contacts.find(c=>c.id===item.contact_id)
      const property=properties.find(p=>p.id===item.property_id)
      return <article className="data-row opportunity-row" key={item.id}>
       <strong>{contact?.full_name||'Cliente no disponible'}</strong>
       <span>{property?`${property.title} · ${property.city}`:'Sin propiedad vinculada'}</span>
       {item.next_step&&<p>Siguiente paso: {item.next_step}</p>}
       {item.notes&&<small>Nota: {item.notes}</small>}
       {editing===item.id?<form className="opportunity-edit" onSubmit={e=>void saveDetails(e,item)}>
        <label>Siguiente paso<input maxLength={240} value={editStep} onChange={e=>setEditStep(e.target.value)}/></label>
        <label>Notas privadas<textarea maxLength={1000} rows={3} value={editNotes} onChange={e=>setEditNotes(e.target.value)}/></label>
        <button className="primary" disabled={busy}>Guardar cambios</button>
        <button type="button" disabled={busy} onClick={()=>setEditing(null)}>Cancelar</button>
       </form>:<button type="button" onClick={()=>startEdit(item)}>Editar siguiente paso</button>}
       <label>Etapa<select disabled={busy} aria-label={`Etapa de ${contact?.full_name||'oportunidad'}`} value={item.stage} onChange={e=>void changeStage(item,e.target.value as Stage)}>{stages.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
       {contact&&item.stage!=='perdido'&&<button type="button" onClick={()=>onFollowUp(contact.id,property?.id||'')}>Preparar seguimiento →</button>}
      </article>
     }):<p>No has registrado oportunidades. Selecciona un cliente para iniciar.</p>}
    </div>
   </div>
   {notice&&<p role="status">{notice}</p>}
   {error&&<p role="alert">{error} <button type="button" onClick={()=>setRetry(v=>v+1)}>Reintentar lectura</button></p>}
  </>}
 </section>
}
