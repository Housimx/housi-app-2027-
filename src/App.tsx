import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { configured, supabase } from './lib/supabase'
import './shell.css'
import HazyaCommand from './components/HazyaCommand'
import SmartIntake from './components/SmartIntake'
import PropertyIntelligenceDemo from './components/PropertyIntelligenceDemo'
import type { SmartPropertyDraft } from './lib/smartIntake'
import DailyFocus from './components/DailyFocus'
import FollowUpCenter from './components/FollowUpCenter'
import ClientSearch from './components/ClientSearch'
import OpportunityPipeline from './components/OpportunityPipeline'
import MarketingStudio from './components/MarketingStudio'
import OperationalReports from './components/OperationalReports'
import PropertyDocumentChecklist from './components/PropertyDocumentChecklist'
import './components/document-checklist.css'
import { Client360, Property360 } from './components/Record360'
import './intelligence.css'
import ClubHOUSI from './components/ClubHOUSI'
import WorkspaceExplorer from './components/WorkspaceExplorer'
import GlobalTools from './components/GlobalTools'
import type { WorkspaceId } from './lib/workspaceCatalog'

type Property = { id: string; title: string; city: string; price_mxn: number; created_at: string }
type Contact = { id: string; full_name: string; phone: string | null; email: string | null; created_at: string }
type ModuleId = 'home'|'properties'|'contacts'|'pipeline'|'tasks'|'matching'|'ai'|'marketing'|'documents'|'reports'|'academy'|'community'|'settings'
type Module = { id: ModuleId; name: string; icon: string; group: string; description: string; features: string[]; phase: string }
const modules: Module[] = [
  { id:'home',name:'HAZYA Command',icon:'⌂',group:'Operación',description:'El centro de operaciones inmobiliario: una solicitud, un plan y el siguiente paso.',features:['Indicadores de actividad','Seguimientos prioritarios','Acciones rápidas','Resumen de oportunidades'],phase:'BETA' },
  { id:'properties',name:'Propiedades',icon:'▦',group:'Operación',description:'Inventario centralizado de propiedades.',features:['Alta y consulta (BETA)','Smart Intake por texto (BETA)','Property 360 con datos básicos (BETA)','Galería e importación (COMING SOON)'],phase:'BETA' },
  { id:'contacts',name:'Clientes',icon:'♙',group:'Operación',description:'Organiza compradores, propietarios, arrendatarios y prospectos.',features:['Alta y consulta (BETA)','Client 360 básico (BETA)','Perfil de búsqueda y coincidencias por reglas (BETA)','Historial de conversación (COMING SOON)'],phase:'BETA' },
  { id:'pipeline',name:'Oportunidades',icon:'◫',group:'Operación',description:'Registra negociaciones con cliente, propiedad, etapa y siguiente paso.',features:['Etapas guardadas (BETA)','Seguimiento vinculado (BETA)','Valor de operación (PENDIENTE)','Motivos de pérdida (PENDIENTE)'],phase:'BETA' },
  { id:'tasks',name:'Agenda y tareas',icon:'◷',group:'Operación',description:'Seguimientos reales con tareas guardadas y borradores revisables.',features:['Tareas por fecha (BETA)','Crear y completar seguimiento (BETA)','Agenda de visitas (COMING SOON)'],phase:'BETA' },
  { id:'matching',name:'Matching IA',icon:'◇',group:'Inteligencia artificial',description:'Cruza necesidades de clientes con propiedades disponibles.',features:['Coincidencias explicadas','Filtros de búsqueda','Recomendaciones revisables','Alertas de nuevas coincidencias'],phase:'DEMO' },
  { id:'ai',name:'HAZYA Intelligence',icon:'✳',group:'Inteligencia artificial',description:'Copiloto inmobiliario para convertir información en acciones.',features:['Asistencia sobre propiedades','Resumen de clientes','Sugerencias de seguimiento','Historial de solicitudes'],phase:'DEMO' },
  { id:'marketing',name:'Marketing Studio',icon:'▤',group:'Inteligencia artificial',description:'Prepara textos comerciales editables basados en propiedades registradas.',features:['Borradores para ficha, redes y WhatsApp (BETA)','Publicación y campañas (PENDIENTE)','Redacción con IA (PENDIENTE)'],phase:'BETA' },
  { id:'documents',name:'Documentos',icon:'▧',group:'Herramientas',description:'Organiza los pendientes documentales por propiedad.',features:['Lista y estados documentales (BETA)','Biblioteca de archivos y revisión asistida (PENDIENTE)'],phase:'BETA' },
  { id:'reports',name:'Reportes',icon:'▥',group:'Herramientas',description:'Consulta conteos de tus registros y seguimientos.',features:['Actividad operativa (BETA)','Conversión y valor de operación (PENDIENTE)','Exportación (PENDIENTE)'],phase:'BETA' },
  { id:'academy',name:'HOUSI Academy',icon:'◈',group:'Ecosistema HOUSI',description:'Acceso futuro a capacitación, recursos y procesos.',features:['Cursos','Biblioteca de recursos','Rutas de aprendizaje','Certificaciones'],phase:'DEMO' },
  { id:'community',name:'Club HOUSI',icon:'◎',group:'Ecosistema HOUSI',description:'Red profesional y herramientas de colaboración.',features:['Directorio profesional','Alianzas','Beneficios','Oportunidades compartidas'],phase:'DEMO' },
  { id:'settings',name:'Configuración',icon:'⚙',group:'Cuenta',description:'Gestiona preferencias y seguridad de tu espacio.',features:['Perfil profesional','Preferencias','Plan y consumo IA','Seguridad y privacidad'],phase:'DEMO' }
]
const areas: { label: string; icon: string; ids: ModuleId[] }[] = [
  {label:'Inicio',icon:'⌂',ids:['home']},
  {label:'Operaciones',icon:'▦',ids:['properties','contacts','pipeline','tasks','documents']},
  {label:'HAZYA IA',icon:'✳',ids:['ai','matching','marketing','reports']},
  {label:'Club HOUSI',icon:'◎',ids:['community','academy']},
  {label:'Más',icon:'⚙',ids:['settings']}
]
export default function App() {
  const [documentPropertyId,setDocumentPropertyId] = useState('')
  const [section,setSection] = useState<ModuleId>('home')
  const [sidebar,setSidebar] = useState(false)
  const [expanded,setExpanded] = useState('Operaciones')
  const [session,setSession] = useState<Session|null>(null)
  const [loading,setLoading] = useState(true)
  const [saving,setSaving] = useState(false)
  const [signingIn,setSigningIn] = useState(false)
  const [recordsLoading,setRecordsLoading] = useState(false)
  const accountRef=useRef<string|null>(null)
  const authEventRef=useRef(0)
  const [email,setEmail] = useState('')
  const [password,setPassword] = useState('')
  const [message,setMessage] = useState('')
  const [properties,setProperties] = useState<Property[]>([])
  const [contacts,setContacts] = useState<Contact[]>([])
  const [refreshKey,setRefreshKey] = useState(0)
  const [followUpFocus,setFollowUpFocus] = useState<{contactId:string;propertyId:string;seq:number}|null>(null)
  const [title,setTitle] = useState('')
  const [city,setCity] = useState('')
  const [price,setPrice] = useState('')
  const [fullName,setFullName] = useState('')
  const [phone,setPhone] = useState('')
  const [contactEmail,setContactEmail] = useState('')
  const [analysisDraft,setAnalysisDraft] = useState<SmartPropertyDraft|null>(null)
  const [analysisPropertyId,setAnalysisPropertyId] = useState<string|null>(null)
  useEffect(() => {
    if (!supabase) {setLoading(false);return}
    let live=true
    const initialEvent=authEventRef.current
    supabase.auth.getSession().then(({data,error})=>{if(live&&initialEvent===authEventRef.current){setSession(data.session);setLoading(false);if(error)setMessage('No se pudo comprobar la sesión. Intenta iniciar de nuevo.')}})
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,s)=>{
      if(!live)return
      authEventRef.current++
      const changed=accountRef.current!==(s?.user.id||null)
      accountRef.current=s?.user.id||null
      setSession(s);setLoading(false)
      if(changed){setDocumentPropertyId('');setProperties([]);setContacts([]);setFollowUpFocus(null);setAnalysisDraft(null);setAnalysisPropertyId(null);setTitle('');setCity('');setPrice('');setFullName('');setPhone('');setContactEmail('');setMessage('')}
    })
    return ()=>{live=false;subscription.unsubscribe()}
  },[])
  useEffect(()=>{if(session){accountRef.current=session.user.id;void refresh(session.user.id)}else{accountRef.current=null;setProperties([]);setContacts([])}},[session?.user.id])
  async function refresh(userId:string){
    if(!supabase)return
    setRecordsLoading(true)
    try{
      const [p,c]=await Promise.all([supabase.from('properties').select('id,title,city,price_mxn,created_at').eq('owner_id',userId).order('created_at',{ascending:false}),supabase.from('contacts').select('id,full_name,phone,email,created_at').eq('owner_id',userId).order('created_at',{ascending:false})])
      if(accountRef.current!==userId)return
      if(p.error||c.error)throw new Error('Consulta fallida')
      setProperties(p.data||[]);setContacts(c.data||[]);setRefreshKey(v=>v+1)
    }catch{if(accountRef.current===userId)setMessage('No se pudieron cargar tus datos. Reintenta la consulta.')}
    finally{if(accountRef.current===userId)setRecordsLoading(false)}
  }
  async function login(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(!supabase)return
    setMessage('');setSigningIn(true)
    try{const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});if(error)setMessage('No se pudo iniciar sesión. Revisa tus credenciales o solicita acceso al administrador.')}
    catch{setMessage('No se pudo conectar. Revisa tu conexión y vuelve a intentar.')}
    finally{setSigningIn(false);setPassword('')}
  }
  async function addProperty(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(!supabase||!session)return
    const value=Number(price)
    if(!price.trim()||!Number.isFinite(value)||value<=0||value>9999999999999||!title.trim()||!city.trim()){setMessage('Confirma título, ciudad y precio positivo.');return}
    setSaving(true)
    try{const {error}=await supabase.from('properties').insert({owner_id:session.user.id,title:title.trim(),city:city.trim(),price_mxn:value})
      if(accountRef.current!==session.user.id)return
      if(error){setMessage('No se pudo guardar la propiedad. Revisa los datos e intenta de nuevo.');return}
      setTitle('');setCity('');setPrice('');setMessage('Propiedad guardada');await refresh(session.user.id)
    }catch{if(accountRef.current===session.user.id)setMessage('Sin conexión. Reintenta guardar la propiedad.')}
    finally{setSaving(false)}
  }
  async function addContact(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(!supabase||!session)return
    if(!fullName.trim()||(!phone.trim()&&!contactEmail.trim())){setMessage('Indica un nombre y al menos un medio de contacto autorizado.');return}
    setSaving(true)
    try{const {error}=await supabase.from('contacts').insert({owner_id:session.user.id,full_name:fullName.trim(),phone:phone.trim()||null,email:contactEmail.trim()||null})
      if(accountRef.current!==session.user.id)return
      if(error){setMessage('No se pudo guardar el cliente. Revisa los datos e intenta de nuevo.');return}
      setFullName('');setPhone('');setContactEmail('');setMessage('Cliente guardado');await refresh(session.user.id)
    }catch{if(accountRef.current===session.user.id)setMessage('Sin conexión. Reintenta guardar el cliente.')}
    finally{setSaving(false)}
  }
  function startIntelligence(draft:SmartPropertyDraft,propertyId:string|null=null){
    setAnalysisPropertyId(propertyId)
    setAnalysisDraft({...draft})
    requestAnimationFrame(()=>document.getElementById('property-intelligence')?.scrollIntoView({behavior:'smooth',block:'start'}))
  }
  function analyzeSaved(property:Property){
    startIntelligence({
      sourceText:property.title,title:property.title,city:property.city,priceMxn:property.price_mxn,
      propertyType:null,bedrooms:null,bathrooms:null,areaSqm:null,notes:[],missing:[]
    },property.id)
  }
  const active=modules.find(m=>m.id===section)!
  const navigate=(id:ModuleId)=>{setSection(id);setExpanded(areas.find(a=>a.ids.includes(id))?.label||'');setSidebar(false);setMessage('')}
  const operational=Boolean(configured&&session&&!session.user.is_anonymous)
  return <div className="app-frame">
    <aside className={'app-sidebar '+(sidebar?'is-open':'')}>
      <div className="brand"><div className="brand-mark">H</div><div><strong>HAZYA</strong><small>BROKER OS · POWERED BY HOUSI</small></div></div>
      <div className="workspace"><span>ESPACIO DE TRABAJO</span><strong>{session?.user.email?.split('@')[0]||'Vista de arquitectura'}</strong><small>{operational?'Sesión conectada':'Entorno sin conectar'}</small></div>
      <nav aria-label="Navegación principal">{areas.map(area=><div className="nav-group" key={area.label}>
        {area.ids.length===1 ? <button type="button" className={'nav-item '+(area.ids.includes(section)?'selected':'')} onClick={()=>navigate(area.ids[0])}><span className="nav-icon" aria-hidden="true">{area.icon}</span>{area.label}</button> :
          <><button type="button" className={'nav-area '+(area.ids.includes(section)?'is-current':'')} aria-expanded={expanded===area.label} onClick={()=>setExpanded(expanded===area.label?'':area.label)}><span className="nav-icon" aria-hidden="true">{area.icon}</span>{area.label}<span className="nav-area-arrow" aria-hidden="true">{expanded===area.label?'−':'+'}</span></button>
          {(expanded===area.label||area.ids.includes(section))&&area.ids.map(id=>{const m=modules.find(x=>x.id===id)!;return <button type="button" key={m.id} className={'nav-item nav-child '+(section===m.id?'selected':'')} onClick={()=>navigate(m.id)}><span className="nav-icon" aria-hidden="true">{m.icon}</span><span>{m.name}</span>{m.phase==='BETA'&&<i aria-label="Beta">•</i>}</button>})}</>}
      </div>)}</nav>
      <div className="sidebar-foot">IA para ejecutar. HOUSI para colaborar.<small>Base funcional + módulos por fases</small></div>
    </aside>
    {sidebar&&<button className="backdrop" aria-label="Cerrar menú" onClick={()=>setSidebar(false)}/>}
    <div className="app-main">
      <header className="app-topbar"><button className="mobile-menu" onClick={()=>setSidebar(!sidebar)} aria-label="Abrir menú">☰</button><div className="crumb">HAZYA BROKER OS <span>/</span> {active.name}</div><div className="top-actions"><GlobalTools properties={operational?properties:[]} contacts={operational?contacts:[]} onNavigate={navigate}/><span className="env-pill">DESARROLLO · SIN LANZAR</span>{session&&<button className="text-button" onClick={()=>void supabase?.auth.signOut()}>Salir</button>}</div></header>
      <div className="app-content">
        <div className="page-heading"><div><div className="overline">{active.group.toUpperCase()}</div><h1>{active.name}</h1><p>{active.description}</p></div><span className={'status '+(active.phase==='BETA'?'status-progress':'')}>{active.phase}</span></div>
        {!configured&&<div className="notice"><strong>Vista de arquitectura sin conexión.</strong> Puedes explorar todos los módulos. Para guardar datos reales será necesario configurar una base de datos de desarrollo independiente.</div>}
        {configured&&!session&&!loading&&<div className="auth-panel"><h2>Acceso de asesores</h2><p>Inicia sesión con una cuenta autorizada. El registro público no está disponible.</p><form onSubmit={login}><label>Correo<input required type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Contraseña<input required type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="primary" disabled={signingIn}>{signingIn?'Entrando…':'Entrar'}</button></form></div>}
        {loading&&<p>Verificando sesión…</p>}
        {message&&<div role="status" className="notice">{message}</div>}
        {operational&&<div role="status">{recordsLoading?'Cargando tus registros…':<button type="button" className="text-button" onClick={()=>void refresh(session!.user.id)}>Actualizar registros</button>}</div>}
        {section==='home'?<>
          <HazyaCommand propertyCount={operational?properties.length:null} contactCount={operational?contacts.length:null} onNavigate={navigate}/>
          <DailyFocus properties={properties} contacts={contacts} connected={operational} onNavigate={navigate}/>
          <div className="hazya-home-prompt">
            <div><strong>Un cliente → una acción → un negocio.</strong><p>Comienza registrando inventario y contactos. Las demás áreas se integrarán por etapas, con permisos y controles.</p></div>
            <button type="button" className="primary" onClick={()=>navigate('properties')}>Registrar propiedad →</button>
          </div>
          <details className="module-directory"><summary>Explorar biblioteca de módulos <span>Ver todas las herramientas ↘</span></summary>
            <div className="module-grid">{modules.filter(m=>!['home','settings'].includes(m.id)).map(m=><button key={m.id} className="module-card" onClick={()=>navigate(m.id)}><span className="module-symbol">{m.icon}</span><strong>{m.name}</strong><small>{m.description}</small><span className="module-link">{m.phase} · Abrir módulo →</span></button>)}</div>
          </details>
        </>:
        section==='properties'?<>
          <SmartIntake isConnected={operational}
            onApplyDraft={draft=>{setTitle(draft.title);setCity(draft.city);setPrice(draft.priceMxn===null?'':String(draft.priceMxn));setMessage('Borrador trasladado al formulario. Confirma o corrige los datos antes de guardar.')}}
            onAnalyzeDraft={draft=>startIntelligence(draft)}/>
          <PropertyIntelligenceDemo key={session?.user.id||'visitante'} draft={analysisDraft} propertyId={analysisPropertyId}/>
          {operational?<div className="content-columns">
            <form className="form-card" onSubmit={addProperty}>
              <h2>Confirmar alta de propiedad</h2>
              <label>Nombre o título<input required maxLength={160} value={title} onChange={e=>setTitle(e.target.value)}/></label>
              <label>Ciudad<input required maxLength={120} value={city} onChange={e=>setCity(e.target.value)}/></label>
              <label>Precio MXN<input required type="number" min="0" step="0.01" value={price} onChange={e=>setPrice(e.target.value)}/></label>
              <button className="primary" disabled={saving}>{saving?'Guardando…':'Guardar propiedad (requiere confirmación)'}</button>
              <small>El alta guarda título, ciudad y precio. Después abre Property 360 para completar y guardar los detalles.</small>
            </form>
            <div className="data-card"><h2>Mi inventario <span>{properties.length}</span></h2>
              {properties.length?properties.map(p=><div className="data-row" key={p.id}>
                <strong>{p.title}</strong><span>{p.city} · {p.price_mxn.toLocaleString('es-MX',{style:'currency',currency:'MXN'})}</span>
                <Property360 property={p} onAnalyze={analyzeSaved}/>
                <button type="button" className="pi-mini-action" onClick={()=>{setDocumentPropertyId(p.id);navigate('documents')}}>Abrir lista de documentos</button>
              </div>):<p>No hay propiedades registradas.</p>}
            </div>
          </div>:<div className="notice">Smart Intake funciona en modo demostrativo. Para guardar una propiedad, inicia sesión en un entorno con base de datos autorizada.</div>}
        </>:
        section==='contacts'?operational?<div className="content-columns">
          <form className="form-card" onSubmit={addContact}><h2>Agregar cliente</h2><label>Nombre<input required maxLength={160} value={fullName} onChange={e=>setFullName(e.target.value)}/></label><label>Teléfono<input maxLength={30} value={phone} onChange={e=>setPhone(e.target.value)}/></label><label>Correo<input type="email" maxLength={254} value={contactEmail} onChange={e=>setContactEmail(e.target.value)}/></label><button className="primary" disabled={saving}>{saving?'Guardando…':'Guardar cliente'}</button></form>
          <div className="data-card"><h2>Contactos <span>{contacts.length}</span></h2>{contacts.length?contacts.map(c=><div className="data-row" key={c.id}><strong>{c.full_name}</strong><span>{c.phone||c.email||'Sin información adicional'}</span><Client360 contact={c}/></div>):<p>No hay contactos registrados.</p>}</div>
          <ClientSearch key={session!.user.id} userId={session!.user.id} contacts={contacts} properties={properties} onFollowUp={(contactId,propertyId)=>{
            setFollowUpFocus(previous=>({contactId,propertyId,seq:(previous?.seq||0)+1}))
            requestAnimationFrame(()=>document.getElementById('followup-center')?.scrollIntoView({behavior:'smooth',block:'start'}))
          }}/>
          <FollowUpCenter key={session!.user.id} contacts={contacts} properties={properties} userId={session!.user.id} refreshKey={refreshKey} focusSelection={followUpFocus}/>
        </div>:<div className="notice">Inicia sesión en un entorno autorizado para consultar y administrar los contactos. Client 360 utilizará únicamente los datos registrados.</div>:
        section==='pipeline'?<OpportunityPipeline key={session?.user.id||'visitante'} userId={operational?session!.user.id:null} contacts={contacts} properties={properties} refreshKey={refreshKey} onFollowUp={(contactId,propertyId)=>{
          setFollowUpFocus(previous=>({contactId,propertyId,seq:(previous?.seq||0)+1}))
          navigate('tasks')
        }}/>:
        section==='tasks'?<FollowUpCenter key={session?.user.id||'visitante'} contacts={contacts} properties={properties} userId={session?.user.id||null} refreshKey={refreshKey} focusSelection={followUpFocus}/>:
        section==='marketing'?<MarketingStudio key={session?.user.id||'visitante'} userId={operational?session!.user.id:null} properties={properties} refreshKey={refreshKey}/>:
        section==='reports'?<OperationalReports key={session?.user.id||'visitante'} userId={operational?session!.user.id:null} propertyCount={properties.length} contactCount={contacts.length} refreshKey={refreshKey} onNavigate={navigate}/>:
        (section==='community'||section==='academy')?<ClubHOUSI key={section} initialTab={section==='academy'?'academy':'resumen'}/>:
        section==='documents'?<>
          <PropertyDocumentChecklist key={session?.user.id||'visitante'} userId={operational?session!.user.id:null} properties={properties} initialPropertyId={documentPropertyId} onProperties={()=>navigate('properties')}/>
          <WorkspaceExplorer key="documents" section="documents" onNavigate={navigate}/>
        </>:
        (['matching','ai','settings'] as ModuleId[]).includes(section)?<WorkspaceExplorer key={section} section={section as WorkspaceId} onNavigate={navigate}/>:
        <div className="placeholder-layout"><section className="feature-panel"><div className="feature-icon">{active.icon}</div><h2>{active.name}</h2><p>{active.description}</p><div className="planned-label">FUNCIONALIDADES CONTEMPLADAS</div><div className="feature-list">{active.features.map(f=><div key={f}><span>○</span>{f}</div>)}</div><div className="module-footnote">Esta sección es parte del esqueleto navegable. Sus funciones aún no están implementadas.</div></section><aside className="roadmap-card"><h3>Estado del módulo</h3><div className="timeline-step done"><b>1</b><span>Definición del módulo</span></div><div className="timeline-step"><b>2</b><span>Diseño de datos y flujos</span></div><div className="timeline-step"><b>3</b><span>Implementación funcional</span></div><div className="timeline-step"><b>4</b><span>Pruebas y validación</span></div><p>Sin datos ficticios presentados como reales.</p></aside></div>}
      </div>
    </div>
    <nav className="mobile-bottom-nav" aria-label="Accesos principales">{[
      {label:'Inicio',id:'home' as ModuleId,icon:'⌂'},
      {label:'Operar',id:'properties' as ModuleId,icon:'▦'},
      {label:'HAZYA IA',id:'ai' as ModuleId,icon:'✳'},
      {label:'Club',id:'community' as ModuleId,icon:'◎'},
      {label:'Más',id:'settings' as ModuleId,icon:'⚙'}
    ].map(item=><button type="button" key={item.id} className={areas.find(a=>a.ids.includes(item.id))?.ids.includes(section)?'selected':''} onClick={()=>navigate(item.id)}><span aria-hidden="true">{item.icon}</span><small>{item.label}</small></button>)}</nav>
  </div>
}
