import {useEffect,useState} from 'react'
import {WORKSPACES,type WorkspaceId} from '../lib/workspaceCatalog'
import {CLUB_TABS} from './ClubHOUSI'
import '../workspace.css'

type Route = WorkspaceId|'home'|'properties'|'contacts'|'community'|'academy'
type Result={label:string;detail:string;route:Route}
interface Props{
 properties:{title:string;city:string}[]
 contacts:{full_name:string}[]
 onNavigate:(route:Route)=>void
}
const quick:Result[]=[
 {label:'Nuevo cliente',detail:'Abrir formulario de contacto',route:'contacts'},
 {label:'Nueva propiedad',detail:'Smart Intake y formulario existente',route:'properties'},
 {label:'Nuevo lead / Inbox',detail:'Flujo de Pipeline · demo',route:'pipeline'},
 {label:'Crear seguimiento',detail:'Agenda y Next Best Action',route:'tasks'},
 {label:'Analizar propiedad',detail:'Smart Intake y Property 360',route:'properties'},
 {label:'Generar campaña',detail:'Marketing Studio · demo',route:'marketing'},
 {label:'Oferta y negociación',detail:'Deal Desk · demo',route:'pipeline'},
 {label:'Encontrar asesor',detail:'Club HOUSI',route:'community'},
 {label:'Aprender',detail:'HOUSI Academy',route:'academy'},
 {label:'Preguntar a HAZYA',detail:'Command Center',route:'home'}
]
export default function GlobalTools({properties,contacts,onNavigate}:Props){
 const [mode,setMode]=useState<'quick'|'search'|null>(null)
 const [term,setTerm]=useState('')
 useEffect(()=>{
  function key(e:KeyboardEvent){if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setMode('search')}if(e.key==='Escape')setMode(null)}
  document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key)
 },[])
 const searchRecords:Result[]=[
  ...properties.map(p=>({label:p.title,detail:'Propiedad · '+p.city,route:'properties' as Route})),
  ...contacts.map(c=>({label:c.full_name,detail:'Cliente registrado',route:'contacts' as Route})),
  ...WORKSPACES.flatMap(w=>w.features.map(f=>({label:f.title,detail:w.title+' · '+f.status,route:w.id as Route}))),
  ...CLUB_TABS.map(t=>({label:'HOUSI · '+t.title,detail:'Club HOUSI · demostración',route:'community' as Route})),
  ...quick
 ]
 const found=mode==='quick'?quick:searchRecords.filter(x=>(x.label+' '+x.detail).toLowerCase().includes(term.toLowerCase())).slice(0,18)
 function navigate(route:Route){setMode(null);setTerm('');onNavigate(route)}
 return <div className="global-tools">
  <button type="button" className="global-search-button" aria-label="Buscar en HAZYA" onClick={()=>{setMode('search');setTerm('')}}>⌕ <span>Buscar</span> <kbd>⌘K</kbd></button>
  <button type="button" className="global-add-button" aria-label="Nueva acción" onClick={()=>setMode('quick')}>＋ <span>Nuevo</span></button>
  {mode&&<div className="global-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setMode(null)}}>
    <div className="global-modal" role="dialog" aria-modal="true" aria-label={mode==='search'?'Búsqueda global':'Nueva acción'}>
      <div className="global-modal-header"><h2>{mode==='search'?'Buscar en HAZYA':'¿Qué necesitas hacer?'}</h2><button type="button" className="workspace-close" aria-label="Cerrar" onClick={()=>setMode(null)}>✕</button></div>
      {mode==='search'&&<label className="global-search-input"><span className="sr-only">Buscar clientes, propiedades y herramientas</span><input autoFocus value={term} onChange={e=>setTerm(e.target.value)} placeholder="Buscar cliente, propiedad, herramienta, Club..." /></label>}
      <div className="global-results">{found.map((x,i)=><button type="button" key={x.label+'-'+i} onClick={()=>navigate(x.route)}><b>{x.label}</b><small>{x.detail}</small><span>→</span></button>)}{!found.length&&<p>No encontramos coincidencias en los datos disponibles. No se buscó en sistemas externos.</p>}</div>
      <p className="workspace-small">Sólo busca registros cargados y el catálogo de herramientas; aún no integra correos, documentos o conversaciones.</p>
    </div>
  </div>}
 </div>
}