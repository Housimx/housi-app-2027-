import {useEffect,useRef,useState} from 'react'
import type {SmartPropertyDraft} from '../lib/smartIntake'
import {buildPropertyIntelligence,demoInput,emptyInput,type IntelligenceInput,type IntelligenceResult} from '../lib/propertyIntelligence'
import {runConnectedAI,importEasyBrokerInventory,type RemoteIntelligence,type InventoryListing} from '../lib/remoteIntelligence'
import {loadStoredPropertyIntel,savePropertyIntel} from '../lib/propertyRepository'
import '../property-intelligence.css'

type Props={draft:SmartPropertyDraft|null;propertyId?:string|null}
const specialists=[
 {name:'Valuación / CMA',role:'Precios comparables'},
 {name:'Investment AI',role:'Rentabilidad bruta'},
 {name:'Location Intelligence',role:'Contexto y fuentes de zona'},
 {name:'Market AI',role:'Competencia y posicionamiento'},
 {name:'Commercial AI',role:'Argumentos y siguiente acción'},
 {name:'Content AI',role:'Texto comercial'},
 {name:'Owner Report',role:'Reporte para propietario'}
]
const money=(v:number|null)=>v===null?'N/D':v.toLocaleString('es-MX',{style:'currency',currency:'MXN',maximumFractionDigits:0})
const percent=(v:number|null)=>v===null?'N/D':v.toFixed(1)+'%'
const number=(s:string):number|null=>s.trim()===''?null:Number(s)
function transformDraft(d:SmartPropertyDraft):IntelligenceInput{
 return {...emptyInput(),title:d.title,city:d.city,askingPriceMxn:d.priceMxn,
  bedrooms:d.bedrooms,bathrooms:d.bathrooms,areaSqm:d.areaSqm}
}
export default function PropertyIntelligenceDemo({draft,propertyId=null}:Props){
 const [open,setOpen]=useState(false)
 const [storedMessage,setStoredMessage]=useState('')
 const [storing,setStoring]=useState(false)
 const [loadingStored,setLoadingStored]=useState(false)
 const [input,setInput]=useState<IntelligenceInput>(()=>emptyInput())
 const [demo,setDemo]=useState(false)
 const [result,setResult]=useState<IntelligenceResult|null>(null)
 const [step,setStep]=useState(0)
 const [busy,setBusy]=useState(false)
 const [aiConsent,setAiConsent]=useState(false)
 const [aiBusy,setAiBusy]=useState(false)
 const [aiReport,setAiReport]=useState<RemoteIntelligence|null>(null)
 const [aiMessage,setAiMessage]=useState('')
 const [inventoryBusy,setInventoryBusy]=useState(false)
 const [inventoryMessage,setInventoryMessage]=useState('')
 const [inventory,setInventory]=useState<InventoryListing[]>([])
 const runId=useRef(0)
 useEffect(()=>{if(!draft)return;setInput(transformDraft(draft));setOpen(true);setDemo(false);setResult(null);setAiReport(null);setAiConsent(false);setStep(0)},[draft])
 useEffect(()=>{
  if(!propertyId)return
  let alive=true
  setStoredMessage('')
  setLoadingStored(true)
  void loadStoredPropertyIntel(propertyId).then(stored=>{
    if(!alive)return
    setInput(current=>({
      ...current,areaSqm:stored.details?.area_sqm??null,
      bedrooms:stored.details?.bedrooms??null,
      bathrooms:stored.details?.bathrooms??null,
      monthlyRentMxn:stored.details?.monthly_rent_estimate_mxn??null,
      photosCount:stored.details?.photo_count??null,
      hasOwnerPermission:stored.details?.has_commercial_permission??false,
      hasDocs:stored.details?.documentation_declared??false,
      comparables:stored.comparables.length?stored.comparables:emptyInput().comparables
    }))
    if(stored.details){
      setStoredMessage('Expediente recuperado de tu base HAZYA.')
    }else{
      setStoredMessage('Esta propiedad aún no tiene datos 360 guardados.')
    }
  }).catch(e=>{if(alive)setStoredMessage(e instanceof Error?e.message:'Error de lectura.')})
   .finally(()=>{if(alive)setLoadingStored(false)})
  return ()=>{alive=false}
 },[propertyId,draft])
 async function saveToHazya(){
  if(!propertyId){setStoredMessage('Registra primero la propiedad en el inventario.');return}
  setStoring(true);setStoredMessage('')
  try{
    const x=await savePropertyIntel(propertyId,input,demo)
    setStoredMessage('Detalles guardados en tu expediente HAZYA. Comparables registrados: '+x.savedComparables+'.')
   }catch(e){setStoredMessage(e instanceof Error?e.message:'No se pudo guardar.')}
  finally{setStoring(false)}
 }
 useEffect(()=>()=>{runId.current++},[])
 function patch<K extends keyof IntelligenceInput>(key:K,value:IntelligenceInput[K]){setInput(v=>({...v,[key]:value}));setResult(null);setAiReport(null)}
 function patchComparable(i:number,key:'priceMxn'|'areaSqm'|'source',value:number|string|null){
  setInput(v=>({...v,comparables:v.comparables.map((c,j)=>j===i?{...c,[key]:value}:c)}));setResult(null);setAiReport(null)
 }
 function loadSample(){runId.current++;setBusy(false);setDemo(true);setInput(demoInput());setResult(null);setStep(0);setOpen(true);setAiReport(null);setAiMessage('');setInventoryMessage('')}
 function clear(){runId.current++;setBusy(false);setDemo(false);setInput(emptyInput());setResult(null);setStep(0);setAiReport(null);setAiMessage('');setInventory([]);setInventoryMessage('')}
 async function run(){
  if(busy)return
  const id=++runId.current
  const snapshot={...input,comparables:input.comparables.map(c=>({...c}))}
  const wasDemo=demo
  setBusy(true);setResult(null);setStep(0)
  for(let n=1;n<=specialists.length;n++){
   await new Promise<void>(resolve=>setTimeout(resolve,230))
   if(id!==runId.current)return
   setStep(n)
  }
  setResult(buildPropertyIntelligence(snapshot,wasDemo));setBusy(false)
 }
 async function analyzeWithRealAI(){
   if(!aiConsent){setAiMessage('Autoriza primero el envío al proveedor de IA.');return}
   setAiBusy(true);setAiMessage('');setAiReport(null)
   try{
    const report=await runConnectedAI(input)
    if(!report.connected||report.mode!=='ai')throw new Error('Respuesta inesperada del servidor.')
    setAiReport(report)
    setResult(buildPropertyIntelligence(input,demo))
   }catch(e){setAiMessage(e instanceof Error?e.message:'No fue posible conectar con la IA.')}
   finally{setAiBusy(false)}
 }
 async function loadEasyBroker(){
   setInventoryBusy(true);setInventoryMessage('');setInventory([])
   try{
    const data=await importEasyBrokerInventory()
    setInventory(data.items)
    setInventoryMessage(data.isDemo?'Inventario de prueba de EasyBroker. No representa el mercado real.':data.warning)
   }catch(e){setInventoryMessage(e instanceof Error?e.message:'No se pudo consultar el inventario.')}
   finally{setInventoryBusy(false)}
 }
 function addInventoryListing(item:InventoryListing){
   if(item.currency!=='MXN'||item.askingPrice===null||item.areaSqm===null||item.areaSqm<=0){
    setInventoryMessage('Para comparar se necesitan precio y superficie confirmados en MXN.')
    return
   }
   const ident='easybroker-'+item.id
   if(input.comparables.some(c=>c.id===ident)){setInventoryMessage('Esta ficha ya se agregó al análisis.');return}
   const source='EasyBroker · '+item.id+' · consultado '+item.fetchedAt.slice(0,10)+(item.publicUrl?' · '+item.publicUrl:'')
   setInput(v=>({...v,comparables:[...v.comparables,{id:ident,label:item.title,
     priceMxn:item.askingPrice,areaSqm:item.areaSqm,source}]}))
   setResult(null);setAiReport(null)
   setInventoryMessage('Ficha agregada como precio publicado, no venta cerrada. Valida similitud y vigencia.')
 }
 const metrics=result?.metrics||[]
 return <section className="pi-wrapper" id="property-intelligence">
  <div className="pi-head">
   <div><span className="pi-kicker">HAZYA PROPERTY INTELLIGENCE · REGLAS Y DEMO</span><h2>Una propiedad. Siete perspectivas. Una decisión.</h2><p>CMA preliminar con datos aportados, cálculo mecánico y reporte revisable. Las siete perspectivas son una simulación.</p></div>
   <button className="pi-open" type="button" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'Cerrar análisis':'Iniciar análisis →'}</button>
  </div>
  {open&&<div className="pi-body">
   <div className="pi-sample-row"><span><strong>Simulación explícita:</strong> no consulta portales, precios reales ni modelos de IA.</span><div><button type="button" className="pi-ghost" onClick={clear}>Nuevo análisis</button><button type="button" className="pi-secondary" onClick={loadSample}>Cargar caso ficticio completo</button></div></div>
   <div className="pi-input-grid">
    <label>Nombre de propiedad<input value={input.title} readOnly={Boolean(propertyId)} maxLength={160} onChange={e=>patch('title',e.target.value)} placeholder="Departamento en..." /></label>
    <label>Ciudad<input value={input.city} readOnly={Boolean(propertyId)} maxLength={120} onChange={e=>patch('city',e.target.value)} placeholder="Tulum" /></label>
    <label className="pi-wide">Referencia para este análisis (no se guarda)<input value={input.address} maxLength={250} onChange={e=>patch('address',e.target.value)} placeholder="Sólo información autorizada" /></label>
    <label>Precio anunciado (MXN)<input type="number" readOnly={Boolean(propertyId)} min="0" step="1000" value={input.askingPriceMxn??''} onChange={e=>patch('askingPriceMxn',number(e.target.value))} /></label>
    <label>Superficie (m²)<input type="number" min="0" step=".01" value={input.areaSqm??''} onChange={e=>patch('areaSqm',number(e.target.value))} /></label>
    <label>Recámaras<input type="number" min="0" max="50" step="1" value={input.bedrooms??''} onChange={e=>patch('bedrooms',number(e.target.value))} /></label>
    <label>Baños<input type="number" min="0" max="50" step="1" value={input.bathrooms??''} onChange={e=>patch('bathrooms',number(e.target.value))} /></label>
    <label>Renta mensual estimada (MXN)<input type="number" min="0" step="100" value={input.monthlyRentMxn??''} onChange={e=>patch('monthlyRentMxn',number(e.target.value))} /></label>
    <label>Fotos disponibles<input type="number" min="0" step="1" value={input.photosCount??''} onChange={e=>patch('photosCount',number(e.target.value))} /></label>
   </div>
   <div className="pi-checks"><label><input type="checkbox" checked={input.hasOwnerPermission} onChange={e=>patch('hasOwnerPermission',e.target.checked)}/> Autorización comercial confirmada por el broker</label><label><input type="checkbox" checked={input.hasDocs} onChange={e=>patch('hasDocs',e.target.checked)}/> Documentación declarada como disponible</label></div>
   <div className="pi-save-row"><div><strong>Expediente Property 360</strong><small>{propertyId?'Guarda características y comparables en tu propiedad. El título, ciudad y precio provienen del inventario; la referencia no se almacena.':'Para guardar, registra primero la propiedad en el inventario de HAZYA.'}</small></div>
     <button type="button" className="pi-secondary" disabled={storing||loadingStored||demo||!propertyId} onClick={()=>void saveToHazya()}>{storing?'Guardando…':loadingStored?'Leyendo…':'Guardar expediente →'}</button></div>
   {storedMessage&&<p className="pi-storage-feedback" role="status">{storedMessage}</p>}
   <div className="pi-comps">
    <div className="pi-comps-title"><strong>Comparables aportados</strong><span>Datos aportados o inventario autorizado; no son ventas cerradas</span></div>
    {input.comparables.map((c,i)=><div className="pi-comprow" key={c.id}>
      <strong>{c.label}</strong>
      <label>Precio MXN<input aria-label={'Precio '+c.label} type="number" min="0" value={c.priceMxn??''} onChange={e=>patchComparable(i,'priceMxn',number(e.target.value))}/></label>
      <label>m²<input aria-label={'Superficie '+c.label} type="number" min="0" value={c.areaSqm??''} onChange={e=>patchComparable(i,'areaSqm',number(e.target.value))}/></label>
      <label>Fuente<input aria-label={'Fuente '+c.label} value={c.source} maxLength={160} onChange={e=>patchComparable(i,'source',e.target.value)} placeholder="URL, registro o nota"/></label>
    </div>)}
    <button type="button" className="pi-ghost" onClick={()=>setInput(v=>({...v,comparables:[...v.comparables,{id:String(v.comparables.length+1),label:'Comparable '+(v.comparables.length+1),priceMxn:null,areaSqm:null,source:''}]}))}>＋ Agregar comparable</button>
   </div>
   <section className="pi-connectors" aria-label="Conexiones de datos e inteligencia artificial">
    <div className="pi-connector-heading"><div><span className="pi-kicker">HAZYA CONNECTORS · STAGING</span><h3>Fuentes trazables e IA conectable</h3><p>Estas funciones requieren un servidor HAZYA independiente, una cuenta de prueba y claves privadas. No se conectan al proyecto HOUSI.</p></div><span className="pi-demo-label">REQUIERE CONFIGURACIÓN</span></div>
    <div className="pi-connector-grid">
     <div className="pi-connector-card">
      <strong>EasyBroker · inventario autorizado</strong>
      <p>Consulta los anuncios de la cuenta conectada. Son precios publicados, no operaciones cerradas ni comparables verificados independientemente.</p><p>Contexto macro oficial: <a href="https://www.gob.mx/shf/documentos/indice-shf-de-precios-de-la-vivienda-en-mexico-2025-a-2026" target="_blank" rel="noopener noreferrer">Índice SHF 2025–2026</a>. No sustituye comparables por inmueble.</p>
      <button type="button" className="pi-secondary" disabled={inventoryBusy} onClick={()=>void loadEasyBroker()}>{inventoryBusy?'Consultando inventario…':'Consultar EasyBroker →'}</button>
      {inventoryMessage&&<p className="pi-feedback" role="status">{inventoryMessage}</p>}
      {inventory.length>0&&<div className="pi-inventory-list">{inventory.slice(0,12).map(item=><article key={item.id}>
       <div><b>{item.title}</b><small>{item.city||'Zona sin confirmar'} · {money(item.askingPrice)} · {item.areaSqm===null?'m² por confirmar':item.areaSqm+' m²'} · {item.currency} {item.isDemo?'· DATOS FICTICIOS':''}</small></div>
       <button type="button" onClick={()=>addInventoryListing(item)}>Agregar oferta →</button>
      </article>)}</div>}
     </div>
     <div className="pi-connector-card">
      <strong>HAZYA AI · análisis contextual</strong>
      <p>Un modelo externo interpretará los datos proporcionados. El CMA matemático permanece separado y la IA no crea precios ni comparables.</p>
      <label className="pi-ai-consent"><input type="checkbox" checked={aiConsent} onChange={e=>setAiConsent(e.target.checked)}/> Autorizo enviar a la IA título, ciudad, características, montos y comparables. No se envía el campo dirección ni archivos. Revisa el título para evitar datos personales.</label>
      <button type="button" className="pi-run" disabled={aiBusy} onClick={()=>void analyzeWithRealAI()}>{aiBusy?'Consultando IA…':'Solicitar análisis con IA real →'}</button>
      {aiMessage&&<p className="pi-feedback" role="status">{aiMessage}</p>}
     </div>
    </div>
    {aiReport&&<section className="pi-ai-output" aria-label="Informe generado con proveedor de IA">
      <div className="pi-connector-heading"><div><span className="pi-kicker">IA EXTERNA · RESPUESTA REAL</span><h3>Interpretación del caso</h3></div><small>{aiReport.model} · {aiReport.generatedAt.slice(0,10)}</small></div>
      <p>{aiReport.analysis.executive_summary}</p>
      <div className="pi-two-col"><div><h4>Precio y negociación</h4><p>{aiReport.analysis.pricing_interpretation}</p><p>{aiReport.analysis.negotiation_arguments.join(' · ')}</p></div><div><h4>Inversión</h4><p>{aiReport.analysis.investment_interpretation}</p></div></div>
      <div className="pi-two-col"><div><h4>Riesgos y faltantes</h4><ul>{[...aiReport.analysis.risks,...aiReport.analysis.location_data_gaps].map((x,i)=><li key={i}>{x}</li>)}</ul></div><div><h4>Acciones comerciales</h4><ol>{aiReport.analysis.commercial_actions.map((x,i)=><li key={i}>{x}</li>)}</ol></div></div>
      <div className="pi-decision"><span>NEXT BEST ACTION</span><h4>{aiReport.analysis.next_best_action}</h4><p>{aiReport.analysis.evidence_limitations}</p></div>
    </section>}
   </section>
   <div className="pi-process-head"><div><b>HAZYA Command · Property Manager</b><small>{busy?'Coordinando etapas de ejemplo…':step===7?'Siete especialistas recorridos · simulación':'Listo para preparar el expediente'}</small></div><button className="pi-run" disabled={busy} type="button" onClick={()=>void run()}>{busy?'Analizando (demo)…':'Generar expediente →'}</button></div>
   <div className="pi-agents" aria-live="polite">{specialists.map((a,i)=><div className={'pi-agent '+(i<step?'done':i===step&&busy?'active':'')} key={a.name}>
    <span className="pi-agent-num">{i<step?'✓':String(i+1).padStart(2,'0')}</span><div><strong>{a.name}</strong><small>{a.role}</small></div><span className="pi-agent-status">{i<step?'Simulado':i===step&&busy?'Procesando…':'Pendiente'}</span></div>)}</div>
   {result&&<section className="pi-results" aria-label="Expediente Property Intelligence">
    <div className="pi-result-head"><div><span className="pi-kicker">PROPERTY INTELLIGENCE PACK</span><h3>Tu expediente de propiedad está preparado</h3><p>{result.demo?'CASO COMPLETAMENTE FICTICIO · sólo para mostrar el producto':'BORRADOR CON DATOS PROPORCIONADOS · sin fuentes de mercado externas'}</p></div>
     <span className="pi-demo-label">DEMO</span></div>
    <div className="pi-metrics">
     <div><small>Precio por m² anunciado</small><strong>{money(result.askingPerSqm)}</strong></div>
     <div><small>Mediana por m² de comparables</small><strong>{money(result.compMedianPerSqm)}</strong></div>
     <div><small>Diferencia contra mediana</small><strong>{percent(result.pricingGapPct)}</strong></div>
     <div><small>Rendimiento bruto anual</small><strong>{percent(result.grossYieldPct)}</strong></div>
    </div>
    <div className="pi-insight">
     <div className="pi-decision"><span>HAZYA DECISION ENGINE</span><h4>{result.recommendation}</h4><p>La recomendación es preliminar. El broker valida datos, condiciones y decide la acción final.</p></div>
     <div className="pi-score"><span>HAZYA SCORE</span><strong>{result.score!==null?result.score+'/100':'N/D'}</strong><small>{result.demo?'Puntuación ficticia de seis componentes':'Sin evidencias de mercado suficientes para calificar'}</small></div>
    </div>
    {metrics.length>0&&<div className="pi-score-grid">{metrics.map(m=><div className="pi-score-row" key={m.label}><div><strong>{m.label}</strong><small>{m.score}/100</small></div><div className="pi-track"><i style={{width:m.score+'%'}}/></div></div>)}</div>}
    <div className="pi-two-col"><div><h4>Información a validar</h4>{result.missing.length?<ul>{result.missing.map(x=><li key={x}>{x}</li>)}</ul>:<p>Los campos solicitados están completos, pero todavía faltan verificaciones externas.</p>}</div><div><h4>Descripción de lanzamiento</h4><p>{result.copy}</p><button className="pi-ghost" onClick={()=>navigator.clipboard?.writeText(result.copy)} type="button">Copiar texto</button></div></div>
    <div className="pi-report-cta"><div><b>Owner Report · 6 páginas</b><p>Resumen, ficha, CMA, inversión/zona, estrategia y recomendaciones. Incluye advertencias y fuentes faltantes.</p></div><button type="button" className="pi-run" onClick={()=>window.print()}>Imprimir / Guardar como PDF ↗</button></div>
    <OwnerPrintable input={input} report={result} ai={aiReport}/>
   </section>}
  </div>}
 </section>
}

function OwnerPrintable({input,report,ai}:{input:IntelligenceInput;report:IntelligenceResult;ai:RemoteIntelligence|null}){
 const note=report.demo?'DOCUMENTO DEMOSTRATIVO — TODOS LOS DATOS SON FICTICIOS':'ANÁLISIS PRELIMINAR — DATOS APORTADOS SIN VALIDACIÓN EXTERNA'
 return <div className="pi-print">
  <section className="pi-sheet"><header>HAZYA · BROKER OS <span>01 / 06</span></header><div className="pi-sheet-hero"><small>PROPERTY INTELLIGENCE PACK</small><h1>{report.title}</h1><p>{report.city||'Ubicación no confirmada'}</p><span>{note}</span></div><h2>Expediente para el propietario</h2><p>Un análisis comercial orientativo que reúne datos de propiedad, evidencia aportada, perspectivas de especialistas y recomendaciones revisables.</p><div className="pi-sheet-foot">HAZYA prepara. El broker valida y decide.</div></section>
  <section className="pi-sheet"><header>PROPERTY OVERVIEW <span>02 / 06</span></header><h2>Ficha técnica</h2><table><tbody><tr><th>Inmueble</th><td>{report.title}</td></tr><tr><th>Ciudad</th><td>{report.city||'No aportada'}</td></tr><tr><th>Referencia</th><td>{report.address||'No aportada'}</td></tr><tr><th>Precio anunciado</th><td>{money(input.askingPriceMxn)}</td></tr><tr><th>Superficie</th><td>{input.areaSqm??'N/D'} m²</td></tr><tr><th>Recámaras</th><td>{input.bedrooms??'N/D'}</td></tr><tr><th>Baños</th><td>{input.bathrooms??'N/D'}</td></tr><tr><th>Fotografías</th><td>{input.photosCount??'N/D'}</td></tr></tbody></table><p className="pi-note">Datos registrados por el usuario. Fotografías y documentos no se analizan en esta versión.</p></section>
  <section className="pi-sheet"><header>PRICING & CMA <span>03 / 06</span></header><h2>Comparables y precio</h2><div className="pi-print-kpi"><div><span>Precio/m² anunciado</span><b>{money(report.askingPerSqm)}</b></div><div><span>Mediana comparable/m²</span><b>{money(report.compMedianPerSqm)}</b></div></div><table><thead><tr><th>Referencia</th><th>Precio</th><th>Superficie</th><th>Fuente</th></tr></thead><tbody>{input.comparables.map(c=><tr key={c.id}><td>{c.label}</td><td>{money(c.priceMxn)}</td><td>{c.areaSqm??'N/D'} m²</td><td>{c.source||'Sin fuente'}</td></tr>)}</tbody></table><p>Rango mecánico por precio/m² aportado: {report.cmaRangeMxn?money(report.cmaRangeMxn[0])+' – '+money(report.cmaRangeMxn[1]):'No disponible'}.</p><p className="pi-note">{report.methodology}</p></section>
  <section className="pi-sheet"><header>INVESTMENT & LOCATION <span>04 / 06</span></header><h2>Rentabilidad y ubicación</h2><div className="pi-print-kpi"><div><span>Renta mensual declarada</span><b>{money(input.monthlyRentMxn)}</b></div><div><span>Rendimiento bruto</span><b>{percent(report.grossYieldPct)}</b></div></div><h3>Qué falta para un análisis de inversión real</h3><p>Vacancia, mantenimiento, impuestos, adquisición, costos de cierre, financiamiento, administración y rentas comparables verificables.</p><h3>Inteligencia de ubicación</h3><p>Servicios, transporte, colegios, riesgos y desarrollos requieren datos geográficos públicos o conectores autorizados. En esta demo no se afirman datos de la colonia.</p><p className="pi-note">Una rentabilidad bruta no equivale a ROI neto, cap rate neto ni promesa de ingresos.</p></section>
  <section className="pi-sheet"><header>GO-TO-MARKET <span>05 / 06</span></header><h2>Estrategia comercial</h2><h3>Mensaje inicial para anuncio</h3><p>{report.copy}</p><h3>Validaciones antes de invertir</h3><ol><li>Comprobar autorización de comercialización.</li><li>Verificar documentación, fotos y características.</li><li>Comparar precio con evidencia ajustada a condición y fecha.</li><li>Definir buyer persona y métricas reales antes de campañas.</li></ol>{report.metrics.length>0&&<><h3>HAZYA Score · ejemplo ficticio</h3>{report.metrics.map(m=><div className="pi-print-bar" key={m.label}><span>{m.label}</span><i><b style={{width:m.score+'%'}}/></i><strong>{m.score}</strong></div>)}</>}</section>
  <section className="pi-sheet"><header>RECOMMENDATION <span>06 / 06</span></header><h2>Decisión recomendada</h2><div className="pi-print-decision">{report.recommendation}</div><h3>Datos y fuentes pendientes</h3>{report.missing.length?<ul>{report.missing.map(s=><li key={s}>{s}</li>)}</ul>:<p>Validar datos con fuentes independientes antes de tomar decisiones.</p>}<h3>Próximo paso del broker</h3><p>Revisar este borrador con el propietario, solicitar soportes y convertir las observaciones en un plan comercial documentado.</p>{ai&&<><h3>Interpretación de IA externa</h3><p>{ai.analysis.executive_summary}</p><p>{ai.analysis.next_best_action}</p></>}<p className="pi-note">Este documento es una opinión comercial orientativa y NO sustituye avalúo certificado, estudio de mercado validado, asesoría financiera o revisión jurídica. No usa información de mercado en vivo. {note}.</p><div className="pi-sheet-foot">HAZYA BROKER OS · Inteligencia para decidir · Broker responsable de la decisión</div></section>
 </div>
}
