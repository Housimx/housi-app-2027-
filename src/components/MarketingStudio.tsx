import {useEffect,useState,type FormEvent} from 'react'
import {supabase} from '../lib/supabase'
import {draftFromProperty,type MarketingChannel} from '../lib/marketingDraft'
import './marketing-studio.css'

type Property={id:string;title:string;city:string;price_mxn:number}
type Draft={id:string;property_id:string;channel:MarketingChannel;body:string;source_title:string;source_city:string;source_price_mxn:number;source_captured_at:string;updated_at:string}
type Props={userId:string|null;properties:Property[];refreshKey:number}
const fields='id,property_id,channel,body,source_title,source_city,source_price_mxn,source_captured_at,updated_at'
const channels:{id:MarketingChannel;label:string}[]=[{id:'ficha',label:'Ficha breve'},{id:'redes',label:'Redes sociales'},{id:'whatsapp',label:'WhatsApp'}]

export default function MarketingStudio({userId,properties,refreshKey}:Props){
 const [items,setItems]=useState<Draft[]>([])
 const [propertyId,setPropertyId]=useState('')
 const [channel,setChannel]=useState<MarketingChannel>('ficha')
 const [body,setBody]=useState('')
 const [editing,setEditing]=useState<string|null>(null)
 const [loading,setLoading]=useState(false)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const [notice,setNotice]=useState('')
 const [retry,setRetry]=useState(0)
 const [reviewedId,setReviewedId]=useState<string|null>(null)
 useEffect(()=>{
  if(!supabase||!userId){setItems([]);return}
  let live=true
  setLoading(true);setError('')
  void supabase.from('marketing_drafts').select(fields).eq('owner_id',userId)
   .order('updated_at',{ascending:false}).limit(100).then(({data,error})=>{
    if(!live)return
    setLoading(false)
    if(error){setItems([]);setError('No se pudieron cargar tus borradores. Reintenta.');return}
    setItems((data||[]) as Draft[])
   })
  return ()=>{live=false}
 },[userId,refreshKey,retry])
 const property=properties.find(p=>p.id===propertyId)
 function prepare(){
  if(!property)return
  setEditing(null);setBody(draftFromProperty(property,channel));setError('');setNotice('')
 }
 function open(item:Draft){
  setPropertyId(item.property_id);setChannel(item.channel);setBody(item.body);setEditing(item.id);setReviewedId(null);setError('');setNotice('')
 }
 async function save(event:FormEvent<HTMLFormElement>){
  event.preventDefault()
  if(!supabase||!userId||!property){setError('Selecciona una propiedad de tu inventario.');return}
  const copy=body.trim()
  if(!copy||copy.length>3000){setError('El texto debe contener entre 1 y 3000 caracteres.');return}
  setBusy(true);setError('');setNotice('')
  try{
   if(editing){
    const original=items.find(i=>i.id===editing)
    if(!original||original.property_id!==property.id||original.channel!==channel){setError('Este borrador pertenece a otra propiedad o formato. Prepara uno nuevo.');return}
    const {data,error}=await supabase.from('marketing_drafts').update({body:copy,updated_at:new Date().toISOString()})
     .eq('id',editing).eq('owner_id',userId).select(fields).single()
    if(error||!data)throw error||new Error('Sin registro')
    setItems(current=>current.map(i=>i.id===editing?data as Draft:i))
    setReviewedId(null)
    setNotice('Borrador actualizado. No se publicó ni se envió.')
   }else{
    const {data,error}=await supabase.from('marketing_drafts').insert({
     owner_id:userId,property_id:property.id,channel,body:copy,
     source_title:property.title,source_city:property.city,source_price_mxn:property.price_mxn
    }).select(fields).single()
    if(error||!data)throw error||new Error('Sin registro')
    setItems(current=>[data as Draft,...current]);setEditing(data.id);setReviewedId(null)
    setNotice('Borrador guardado para revisión. No se publicó ni se envió.')
   }
  }catch{setError('No se pudo guardar el borrador. Revisa la conexión y reintenta.')}
  finally{setBusy(false)}
 }
 async function copy(item:Draft){
  if(reviewedId!==item.id)return
  try{
   await navigator.clipboard.writeText(item.body)
   setNotice('Texto copiado. HAZYA no lo envió ni publicó.');setError('')
  }catch{setError('El navegador no permitió copiar. Selecciona el texto para copiarlo manualmente.')}
 }
 return <section className="marketing-studio" aria-label="Borradores comerciales">
  <div className="notice">Textos iniciales creados con reglas a partir de tu inventario, sin IA externa. Verifica características, precio y disponibilidad antes de compartir. HAZYA no publica ni envía mensajes aquí.</div>
  {!userId?<p>Inicia sesión para preparar materiales de tus propiedades.</p>:<div className="content-columns">
   <form className="form-card" onSubmit={e=>void save(e)}>
    <h2>{editing?'Editar borrador':'Preparar material'}</h2>
    <label>Propiedad<select required disabled={Boolean(editing)} value={propertyId} onChange={e=>{setPropertyId(e.target.value);setBody('')}}><option value="">Selecciona una propiedad</option>{properties.map(p=><option key={p.id} value={p.id}>{p.title} · {p.city}</option>)}</select></label>
    <label>Formato<select disabled={Boolean(editing)} value={channel} onChange={e=>{setChannel(e.target.value as MarketingChannel);setBody('')}}>{channels.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</select></label>
    {!editing&&<button type="button" disabled={!property} onClick={prepare}>Crear texto inicial con datos declarados</button>}
    <label>Texto para revisar<textarea required maxLength={3000} rows={9} value={body} onChange={e=>setBody(e.target.value)}/></label>
    <button className="primary" disabled={busy||!property||!body.trim()}>{busy?'Guardando…':'Guardar borrador sin enviar'}</button>
    {editing&&<button type="button" disabled={busy} onClick={()=>{setEditing(null);setBody('')}}>Preparar otro</button>}
    {!properties.length&&<small>Guarda una propiedad antes de crear material comercial.</small>}
   </form>
   <div className="data-card"><h2>Mis borradores <span>{items.length}</span></h2>
    {loading?<p role="status">Cargando borradores…</p>:error&&!items.length?<p>No se pueden mostrar los borradores ahora.</p>:items.length?items.map(item=><article className="data-row" key={item.id}>
     <strong>{channels.find(c=>c.id===item.channel)?.label} · {item.source_title}</strong>
     <span>{item.source_city} · Precio anunciado al crear: {Number(item.source_price_mxn).toLocaleString('es-MX',{style:'currency',currency:'MXN'})}</span>
     <small>Datos capturados: {new Date(item.source_captured_at).toLocaleDateString('es-MX')}. Confirma si el precio cambió.</small>
     <p>{item.body}</p>
     {properties.some(p=>p.id===item.property_id)?<button type="button" onClick={()=>open(item)}>Reabrir y editar</button>:<small>La propiedad ya no está en tu inventario.</small>}
     <label className="marketing-review"><input type="checkbox" checked={reviewedId===item.id} onChange={e=>setReviewedId(e.target.checked?item.id:null)}/>Revisé precio, características y disponibilidad para este texto</label>
     <button type="button" disabled={reviewedId!==item.id} onClick={()=>void copy(item)}>Copiar texto revisado</button>
    </article>):<p>Aún no hay borradores guardados.</p>}
   </div>
  </div>}
  {notice&&<p role="status">{notice}</p>}
  {error&&<p role="alert">{error} <button type="button" onClick={()=>setRetry(v=>v+1)}>Reintentar lectura</button></p>}
 </section>
}
