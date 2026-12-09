import {useState, type FormEvent} from 'react'
import '../workspace.css'

export type ClubTab='resumen'|'muro'|'directorio'|'alianzas'|'grupos'|'mensajes'|'academy'|'eventos'|'beneficios'|'marketplace'|'news'|'membresia'
export const CLUB_TABS: {id:ClubTab;title:string;symbol:string}[]=[
{id:'resumen',title:'Mi Club',symbol:'⌂'},{id:'muro',title:'Comunidad',symbol:'◫'},{id:'directorio',title:'Directorio',symbol:'◎'},
{id:'alianzas',title:'Alianzas',symbol:'◇'},{id:'grupos',title:'Grupos',symbol:'◉'},{id:'mensajes',title:'Mensajes',symbol:'✉'},
{id:'academy',title:'Academy',symbol:'▤'},{id:'eventos',title:'Eventos',symbol:'▦'},{id:'beneficios',title:'Beneficios',symbol:'✧'},
{id:'marketplace',title:'Marketplace',symbol:'▣'},{id:'news',title:'HOUSI News',symbol:'◈'},{id:'membresia',title:'Mi membresía',symbol:'♧'}
]
const brokers=[
{id:'a',name:'Mariana · Perfil demostrativo',city:'CDMX',specialty:'Compra y venta residencial',tag:'Colabora en Polanco'},
{id:'b',name:'Diego · Perfil demostrativo',city:'Quintana Roo',specialty:'Inversión y preventa',tag:'Riviera Maya'},
{id:'c',name:'Sofía · Perfil demostrativo',city:'Estado de México',specialty:'Propiedades familiares',tag:'Zona poniente'},
{id:'d',name:'Valeria · Perfil demostrativo',city:'Yucatán',specialty:'Renta y administración',tag:'Mérida'}
]
const seeds=[
{id:1,kind:'Busco',owner:'Asesoría Demo CDMX',text:'Busco departamento de 2 recámaras en Polanco para comprador precalificado.',location:'CDMX'},
{id:2,kind:'Ofrezco',owner:'Asesoría Demo Riviera',text:'Propiedad demostrativa en Tulum disponible para colaboración entre colegas.',location:'Quintana Roo'},
{id:3,kind:'Servicios',owner:'Red Demo HOUSI',text:'Servicio de fotografía profesional de inmuebles. Disponibilidad por confirmar.',location:'Nacional'}
]
const events=[{id:'e1',day:'JUE',date:'17 DIC',title:'Real Estate Club · Sesión demo',place:'En línea',time:'19:00 h'},
{id:'e2',day:'SÁB',date:'19 DIC',title:'Taller de marketing inmobiliario · Demo',place:'En línea',time:'10:00 h'}]
const courses=[{id:'c1',title:'Primeros pasos como broker',time:'4 lecciones · ejemplo'},
{id:'c2',title:'Uso de IA en la operación inmobiliaria',time:'7 lecciones · ejemplo'},
{id:'c3',title:'Captación y exclusiva',time:'5 lecciones · ejemplo'}]
const services=[{id:'s1',name:'Pólizas jurídicas',description:'Directorio y contacto con especialistas',group:'Servicios'},
{id:'s2',name:'Fotografía inmobiliaria',description:'Proveedor autorizado por zona',group:'Servicios'},
{id:'s3',name:'Créditos hipotecarios',description:'Enlace con asesor financiero',group:'Servicios'},
{id:'s4',name:'Inventario colaborativo',description:'Productos y oportunidades entre socios',group:'Propiedades'}]
const safe=(s:string)=>s.trim().slice(0,700)
export default function ClubHOUSI({initialTab='resumen'}:{initialTab?:ClubTab}){
 const [tab,setTab]=useState<ClubTab>(initialTab)
 const [feed,setFeed]=useState(seeds)
 const [filter,setFilter]=useState('Todos')
 const [post,setPost]=useState('')
 const [postKind,setPostKind]=useState('Busco')
 const [connections,setConnections]=useState<string[]>([])
 const [requests,setRequests]=useState<number[]>([])
 const [rsvps,setRsvps]=useState<string[]>([])
 const [completed,setCompleted]=useState<string[]>([])
 const [group,setGroup]=useState('Riviera Maya')
 const [chat,setChat]=useState('Comunidad HOUSI · Demo')
 const [draft,setDraft]=useState('')
 const [threads,setThreads]=useState<Record<string,string[]>>({'Comunidad HOUSI · Demo':['Bienvenido al chat de muestra. Ningún mensaje sale de esta página.'],'Alianzas HOUSI · Demo':['Comparte una oportunidad comercial con autorización.']})
 const [detail,setDetail]=useState('')
 const [salePrice,setSalePrice]=useState(3200000)
 const [commissionRate,setCommissionRate]=useState(3)
 const [sharePct,setSharePct]=useState(50)
 const [notice,setNotice]=useState('')
 function goto(t:ClubTab){setTab(t);setDetail('');setNotice('')}
 function toggle(value:string,items:string[],setter:(x:string[])=>void){setter(items.includes(value)?items.filter(x=>x!==value):[...items,value])}
 function publish(e:FormEvent){e.preventDefault();if(!post.trim())return;setFeed(v=>[{id:Math.max(...v.map(x=>x.id),0)+1,kind:postKind,owner:'Mi perfil · Simulación',text:safe(post),location:'Nacional'},...v]);setPost('');setNotice('Publicación creada dentro de esta demo. No se envió al Club real.')}
 function send(e:FormEvent){e.preventDefault();if(!draft.trim())return;setThreads(v=>({...v,[chat]:[...(v[chat]||[]),safe(draft)]}));setDraft('');setNotice('Mensaje guardado solo en esta vista de demostración.')}
 const commissionEstimate=Math.round(Math.max(0,salePrice)*Math.min(Math.max(0,commissionRate),100)*Math.min(Math.max(0,sharePct),100)/10000)
 const heading=CLUB_TABS.find(x=>x.id===tab)?.title
 return <section className="club-layout">
  <div className="workspace-banner"><div><span className="workspace-eyebrow">HOUSI CLUB · DENTRO DE HAZYA BROKER OS</span><h2>Tu club, tus negocios, tu comunidad.</h2><p>Colaboración, formación y respaldo humano. HAZYA es la tecnología; HOUSI es la comunidad.</p></div><span className="demo-flag">SIMULACIÓN · SIN CONTACTOS REALES</span></div>
  <div className="club-content">
   <nav className="club-tabs" aria-label="Áreas del Club HOUSI">{CLUB_TABS.map(t=><button type="button" aria-current={tab===t.id?'page':undefined} className={tab===t.id?'selected':''} key={t.id} onClick={()=>goto(t.id)}><span aria-hidden="true">{t.symbol}</span>{t.title}</button>)}</nav>
   <div className="club-stage"><div className="workspace-section-title"><div><span className="workspace-eyebrow">CLUB HOUSI / {heading?.toUpperCase()}</span><h3>{heading}</h3></div><span className="demo-flag">DEMO</span></div>
    {notice&&<div className="workspace-notice" role="status">{notice}</div>}
    {tab==='resumen'&&<><p>Explora la experiencia completa del Club sin salir de HAZYA.</p><div className="club-grid">{([
     {id:'muro',icon:'◫',title:'Publica una oportunidad',text:'Colabora con asesores de todo México.'},
     {id:'directorio',icon:'◎',title:'Encuentra un colega',text:'Perfiles, zonas y especialidades.'},
     {id:'academy',icon:'▤',title:'Aprende con Academy',text:'Rutas y materiales de capacitación.'},
     {id:'alianzas',icon:'◇',title:'Haz una alianza',text:'Conecta una necesidad con inventario.'},
     {id:'grupos',icon:'◉',title:'Entra a un grupo',text:'Comunidades por zona y especialidad.'},
     {id:'membresia',icon:'♧',title:'Mi membresía',text:'Beneficios y estado de mi cuenta.'}
    ] as {id:ClubTab;icon:string;title:string;text:string}[]).map(item=><button className="workspace-card-button" key={item.id} onClick={()=>goto(item.id)}><b className="workspace-card-icon">{item.icon}</b><strong>{item.title}</strong><small>{item.text}</small><span>Explorar →</span></button>)}</div></>}
    {tab==='muro'&&<><form className="workspace-form" onSubmit={publish}><label>Compartir con la comunidad<textarea value={post} onChange={e=>setPost(e.target.value)} maxLength={700} placeholder="¿Qué buscas, ofreces o quieres preguntar?" /></label><div className="workspace-form-row"><select aria-label="Tipo de publicación" value={postKind} onChange={e=>setPostKind(e.target.value)}><option>Busco</option><option>Ofrezco</option><option>Servicios</option><option>Pregunta</option></select><button className="workspace-primary" disabled={!post.trim()}>Publicar en demo</button></div></form><div className="workspace-filter">{['Todos','Busco','Ofrezco','Servicios','Pregunta'].map(x=><button type="button" className={x===filter?'active':''} key={x} onClick={()=>setFilter(x)}>{x}</button>)}</div><div className="workspace-stack">{feed.filter(f=>filter==='Todos'||f.kind===filter).map(f=><article className="workspace-item" key={f.id}><div className="workspace-item-top"><strong>{f.owner}</strong><small>{f.kind} · {f.location}</small></div><p>{f.text}</p><button type="button" className="workspace-text-btn" onClick={()=>{toggle(String(f.id),requests.map(String),x=>setRequests(x.map(Number)));setNotice('Interés registrado en esta demo, sin notificación externa.')}}>{requests.includes(f.id)?'Interés registrado ✓':'Me interesa / colaborar →'}</button></article>)}</div></>}
    {tab==='directorio'&&<><p>Perfiles completamente ficticios. En la plataforma real cada asesor controlará su información y privacidad.</p><div className="club-grid">{brokers.map(b=><article key={b.id} className="workspace-item"><div className="broker-avatar">{b.name.charAt(0)}</div><h4>{b.name}</h4><p>{b.city} · {b.specialty}</p><small>{b.tag}</small><button type="button" className="workspace-outline" onClick={()=>toggle(b.id,connections,setConnections)}>{connections.includes(b.id)?'Solicitud enviada en demo ✓':'Solicitar conexión'}</button></article>)}</div></>}
    {tab==='alianzas'&&<><p>Tablero para compartir inventario, necesidades y acuerdos de colaboración con autorización.</p><div className="workspace-stack">{feed.filter(f=>f.kind==='Busco'||f.kind==='Ofrezco').map(f=><article key={f.id} className="workspace-item"><div className="workspace-item-top"><strong>{f.kind==='Busco'?'Demanda compartida':'Inventario compartible'}</strong><small>{f.location}</small></div><h4>{f.owner}</h4><p>{f.text}</p><button type="button" className="workspace-primary" onClick={()=>{if(!requests.includes(f.id))setRequests(v=>[...v,f.id]);setNotice('Solicitud simulada. Comisión y autorización deberán documentarse antes de una alianza real.')}}>{requests.includes(f.id)?'Solicitud registrada ✓':'Solicitar alianza'}</button></article>)}</div><div className="workspace-simulator">
      <h4>Simulador de colaboración</h4><p>Estimación ilustrativa; los porcentajes reales se pactan y autorizan entre las partes.</p>
      <div className="workspace-form-row">
       <label>Precio de venta MXN<input type="number" min="0" step="1000" value={salePrice} onChange={e=>setSalePrice(Number(e.target.value)||0)} /></label>
       <label>Comisión total (%)<input type="number" min="0" max="100" step=".5" value={commissionRate} onChange={e=>setCommissionRate(Math.min(Math.max(Number(e.target.value)||0,0),100))} /></label>
       <label>Participación (%)<input type="number" min="0" max="100" step="5" value={sharePct} onChange={e=>setSharePct(Math.min(Math.max(Number(e.target.value)||0,0),100))} /></label>
      </div>
      <div className="workspace-sim-result"><small>Comisión estimada de la participación</small><strong>{commissionEstimate.toLocaleString('es-MX',{style:'currency',currency:'MXN'})}</strong></div>
      <small>Antes de utilizarla deben verificarse impuestos, honorarios, condiciones del acuerdo y autorización.</small>
     </div><button className="workspace-outline" onClick={()=>goto('muro')}>Compartir otra oportunidad →</button></>}
    {tab==='grupos'&&<><p>Elige un grupo para explorar mensajes de muestra.</p><div className="workspace-filter">{['Riviera Maya','Ciudad de México','Inversión','Nuevos asesores'].map(n=><button type="button" className={n===group?'active':''} key={n} onClick={()=>setGroup(n)}>{n}</button>)}</div><div className="workspace-item"><h4>Grupo HOUSI · {group}</h4><p>Discusión de ejemplo: oportunidades, dudas y colaboración profesional en {group}.</p><button type="button" className="workspace-primary" onClick={()=>{setChat('Comunidad HOUSI · Demo');goto('mensajes')}}>Abrir conversación demo →</button></div></>}
    {tab==='mensajes'&&<><p>Inbox de ejemplo. Los mensajes no se envían ni se almacenan en un servidor.</p><div className="workspace-filter">{['Comunidad HOUSI · Demo','Alianzas HOUSI · Demo'].map(n=><button type="button" className={chat===n?'active':''} key={n} onClick={()=>setChat(n)}>{n}</button>)}</div><div className="club-chat" aria-label="Conversación de muestra">{(threads[chat]||[]).map((t,i)=><p key={i} className={i?'mine':''}>{t}</p>)}</div><form className="workspace-form-row" onSubmit={send}><label className="sr-only" htmlFor="club-chat-input">Mensaje de demo</label><input id="club-chat-input" value={draft} maxLength={700} onChange={e=>setDraft(e.target.value)} placeholder="Escribe un mensaje de prueba..." /><button className="workspace-primary" disabled={!draft.trim()}>Enviar demo</button></form></>}
    {tab==='academy'&&<><p>Vista prevista de cursos, grabaciones, materiales y certificaciones. Contenido ilustrativo.</p><div className="workspace-stack">{courses.map(c=><article className="workspace-item" key={c.id}><div className="workspace-item-top"><strong>{c.title}</strong><small>{c.time}</small></div><p>Ruta de aprendizaje · material de muestra</p><button type="button" className="workspace-outline" onClick={()=>{toggle(c.id,completed,setCompleted);setNotice('Progreso simulado. No actualiza el portal Academy.')}}>{completed.includes(c.id)?'Ejemplo completado ✓':'Marcar avance de prueba'}</button></article>)}</div></>}
    {tab==='eventos'&&<><div className="workspace-stack">{events.map(ev=><article key={ev.id} className="workspace-item workspace-event"><div className="workspace-date"><b>{ev.day}</b><strong>{ev.date}</strong></div><div><h4>{ev.title}</h4><p>{ev.place} · {ev.time}</p><button className="workspace-outline" onClick={()=>toggle(ev.id,rsvps,setRsvps)}>{rsvps.includes(ev.id)?'Registro demo confirmado ✓':'Confirmar asistencia (demo)'}</button></div></article>)}</div></>}
    {tab==='beneficios'&&<><p>Beneficios sujetos a los convenios y condiciones vigentes; esta pantalla no concede descuentos reales.</p><div className="club-grid">{['Capacitación HOUSI Academy','Pólizas jurídicas y asesoría','Portales y herramientas inmobiliarias','Inventario compartido','Convenios y certificaciones SEP','Red nacional HOUSI','Créditos hipotecarios','Proyectos e inversiones','HOUSI HUB Tulum · Espacio físico'].map(x=><article className="workspace-item" key={x}><div className="workspace-card-icon">✧</div><h4>{x}</h4><p>Consulta requisitos y disponibilidad.</p><button type="button" className="workspace-text-btn" onClick={()=>setDetail(detail===x?'':x)}>{detail===x?'Cerrar requisitos':'Ver requisitos →'}</button>{detail===x&&<small>Requiere verificar membresía, vigencia y condiciones del proveedor. No hay conexión activa.</small>}</article>)}</div></>}
    {tab==='marketplace'&&<><p>Servicios y oportunidades comercializables por miembros, con moderación y permisos.</p><div className="club-grid">{services.map(s=><article className="workspace-item" key={s.id}><small>{s.group}</small><h4>{s.name}</h4><p>{s.description}</p><button className="workspace-outline" onClick={()=>{setDetail(s.id);setNotice('Solicitud ilustrativa preparada. Aún no se envía a un proveedor.')}}>{detail===s.id?'Solicitud preparada ✓':'Consultar servicio'}</button></article>)}</div></>}
    {tab==='news'&&<><p>El resumen HOUSI News podrá conectarse con las ediciones y fuentes oficiales. Aquí se muestra la estructura.</p><article className="workspace-item"><small>EDICIÓN DE MUESTRA · SIN NOTICIAS ACTUALES</small><h4>Panorama inmobiliario de la semana</h4><p>Secciones previstas: México, Riviera Maya, tasas, regulación, análisis para asesores y fuentes verificables.</p><button className="workspace-outline" onClick={()=>setDetail(detail==='ejemplo'?'':'ejemplo')}>{detail==='ejemplo'?'Cerrar vista':'Ver formato de edición'}</button>{detail==='ejemplo'&&<p>1. Señales del mercado. 2. Cambios normativos. 3. Oportunidades. 4. Acciones para el asesor. Sin fuentes conectadas no se publicarán datos de actualidad.</p>}</article></>}
    {tab==='membresia'&&<><div className="workspace-item"><small>MEMBRESÍA · ESTADO SIMULADO</small><h4>Mi Club HOUSI</h4><p>Plan, vigencia, número de socio, comprobantes y accesos se mostrarán únicamente después de conectar el sistema oficial.</p><div className="workspace-form-row"><button type="button" className="workspace-primary" onClick={()=>goto('beneficios')}>Explorar beneficios</button><button type="button" className="workspace-outline" onClick={()=>goto('academy')}>Ver Academy</button></div></div></>}
   </div>
  </div>
 </section>
}