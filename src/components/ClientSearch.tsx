import {useEffect,useMemo,useState,type FormEvent} from 'react'
import {supabase} from '../lib/supabase'
import {matchOwnProperties,type MatchProperty,type SearchCriteria} from '../lib/clientMatching'
import './client-search.css'

type Contact={id:string;full_name:string}
type Property={id:string;title:string;city:string;price_mxn:number}
type Props={userId:string;contacts:Contact[];properties:Property[];onFollowUp:(contactId:string,propertyId:string)=>void}

export default function ClientSearch({userId,contacts,properties,onFollowUp}:Props){
 const [contactId,setContactId]=useState('')
 const [city,setCity]=useState('')
 const [budget,setBudget]=useState('')
 const [bedrooms,setBedrooms]=useState('')
 const [saved,setSaved]=useState<SearchCriteria|null>(null)
 const [details,setDetails]=useState<Record<string,number|null>>({})
 const [busy,setBusy]=useState(false)
 const [loading,setLoading]=useState(false)
 const [message,setMessage]=useState('')
 const [error,setError]=useState('')
 const [retry,setRetry]=useState(0)
 useEffect(()=>{
  setContactId('');setCity('');setBudget('');setBedrooms('');setSaved(null);setDetails({});setMessage('');setError('')
 },[userId])
 useEffect(()=>{
  if(!supabase||!userId||!contactId){setSaved(null);return}
  let live=true
  setLoading(true);setError('');setMessage('')
  void supabase.from('client_searches').select('city,max_price_mxn,min_bedrooms')
   .eq('owner_id',userId).eq('contact_id',contactId).maybeSingle()
   .then(({data,error})=>{
    if(!live)return
    setLoading(false)
    if(error){setSaved(null);setError('No se pudo cargar el perfil de búsqueda. Reintenta.');return}
    const profile=data?{city:data.city,max_price_mxn:data.max_price_mxn===null?null:Number(data.max_price_mxn),min_bedrooms:data.min_bedrooms}:null
    setSaved(profile);setCity(profile?.city||'');setBudget(profile?.max_price_mxn===null||!profile?'':String(profile.max_price_mxn))
    setBedrooms(profile?.min_bedrooms===null||!profile?'':String(profile.min_bedrooms))
   })
  return ()=>{live=false}
 },[userId,contactId,retry])
 useEffect(()=>{
  if(!supabase||!userId||!properties.length){setDetails({});return}
  let live=true
  const ids=properties.map(p=>p.id)
  void supabase.from('property_details').select('property_id,bedrooms')
   .eq('owner_id',userId).in('property_id',ids).then(({data,error})=>{
    if(!live)return
    if(error){setDetails({});setError('No se pudieron consultar recámaras del inventario. Reintenta.');return}
    setDetails(Object.fromEntries((data||[]).map(d=>[d.property_id,d.bedrooms])))
   })
  return ()=>{live=false}
 },[userId,properties])
 const matches=useMemo(()=>saved?matchOwnProperties(saved,properties.map(p=>({
  ...p,price_mxn:Number(p.price_mxn),bedrooms:details[p.id]??null
 } as MatchProperty))):[],[saved,properties,details])
 function choose(value:string){
  setContactId(value);setCity('');setBudget('');setBedrooms('');setSaved(null);setError('');setMessage('')
 }
 async function save(event:FormEvent<HTMLFormElement>){
  event.preventDefault()
  if(!supabase||!contactId||!contacts.some(c=>c.id===contactId))return
  const search:SearchCriteria={
   city:city.trim()||null,
   max_price_mxn:budget.trim()?Number(budget):null,
   min_bedrooms:bedrooms.trim()?Number(bedrooms):null
  }
  if(!search.city&&search.max_price_mxn===null&&search.min_bedrooms===null){setError('Indica al menos un criterio o elimina el perfil.');return}
  if((search.city&&search.city.length>120)||
   (search.max_price_mxn!==null&&(!Number.isFinite(search.max_price_mxn)||search.max_price_mxn<=0||search.max_price_mxn>9999999999999))||
   (search.min_bedrooms!==null&&(!Number.isInteger(search.min_bedrooms)||search.min_bedrooms<0||search.min_bedrooms>50))){
   setError('Revisa ciudad, presupuesto positivo y recámaras entre 0 y 50.');return
  }
  setBusy(true);setError('');setMessage('')
  try{
   const {error}=await supabase.from('client_searches').upsert({
    contact_id:contactId,owner_id:userId,...search,updated_at:new Date().toISOString()
   },{onConflict:'contact_id'})
   if(error)throw error
   setSaved(search);setMessage('Búsqueda guardada. Las coincidencias usan sólo tu inventario.')
  }catch{setError('No se pudo guardar el perfil. Revisa la conexión y vuelve a intentar.')}
  finally{setBusy(false)}
 }
 async function remove(){
  if(!supabase||!contactId)return
  setBusy(true);setError('');setMessage('')
  try{
   const {error}=await supabase.from('client_searches').delete().eq('contact_id',contactId).eq('owner_id',userId)
   if(error)throw error
   setSaved(null);setCity('');setBudget('');setBedrooms('');setMessage('Perfil de búsqueda eliminado.')
  }catch{setError('No se pudo eliminar el perfil. Reintenta.')}
  finally{setBusy(false)}
 }
 return <section className="data-card client-search" aria-label="Búsqueda del cliente">
  <h2>Necesidades y propiedades <span>BETA</span></h2>
  <p>Registra lo que el cliente confirmó. HAZYA filtra tus propiedades por reglas; no consulta portales ni supone interés o disponibilidad.</p>
  <label>Cliente
   <select value={contactId} onChange={e=>choose(e.target.value)}>
    <option value="">Selecciona un cliente</option>
    {contacts.map(c=><option key={c.id} value={c.id}>{c.full_name}</option>)}
   </select>
  </label>
  {!contacts.length&&<p>No hay clientes registrados. Guarda uno primero.</p>}
  {contactId&&<form onSubmit={save}>
   {loading?<p role="status">Cargando búsqueda…</p>:<>
    <label>Ciudad buscada<input maxLength={120} value={city} onChange={e=>setCity(e.target.value)} placeholder="Ej. Tulum"/></label>
    <label>Presupuesto máximo MXN<input type="number" min="1" step=".01" value={budget} onChange={e=>setBudget(e.target.value)} placeholder="Opcional"/></label>
    <label>Recámaras mínimas<input type="number" min="0" max="50" step="1" value={bedrooms} onChange={e=>setBedrooms(e.target.value)} placeholder="Opcional"/></label>
    <div className="client-search-actions"><button className="primary" disabled={busy}>{busy?'Guardando…':'Guardar búsqueda'}</button>
     {saved&&<button type="button" disabled={busy} onClick={()=>void remove()}>Eliminar perfil</button>}</div>
    <small>Las coincidencias muestran el último perfil guardado. Guarda los cambios para actualizar los resultados.</small>
   </>}
  </form>}
  {saved&&<div className="client-matches"><h3>Coincidencias por reglas ({matches.length})</h3>
   <p>Precio anunciado y datos declarados por el asesor. Confirma vigencia y características antes de compartir.</p>
   {matches.length?matches.map(({property,reasons})=><div className="data-row" key={property.id}>
    <strong>{property.title}</strong><span>{property.city} · {property.price_mxn.toLocaleString('es-MX',{style:'currency',currency:'MXN'})}</span>
    <small>{reasons.join(' · ')}</small>
    <button type="button" onClick={()=>onFollowUp(contactId,property.id)}>Preparar seguimiento →</button>
   </div>):<p>Ninguna propiedad con datos suficientes cumple los criterios guardados. Revisa tu inventario y confirma con el cliente.</p>}
  </div>}
  {message&&<p role="status">{message}</p>}
  {error&&<p role="alert">{error} <button type="button" onClick={()=>setRetry(v=>v+1)}>Reintentar lectura</button></p>}
 </section>
}
