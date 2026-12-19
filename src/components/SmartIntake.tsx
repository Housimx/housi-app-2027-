import { useState } from 'react'
import { parseSmartProperty, type SmartPropertyDraft } from '../lib/smartIntake'
import '../intelligence.css'

interface Props {
  onApplyDraft: (draft: SmartPropertyDraft) => void
  onAnalyzeDraft?: (draft: SmartPropertyDraft) => void
  isConnected: boolean
}

export default function SmartIntake({ onApplyDraft, onAnalyzeDraft, isConnected }: Props) {
  const [input,setInput] = useState('')
  const [draft,setDraft] = useState<SmartPropertyDraft|null>(null)
  return <div className="intake-card">
    <div className="intake-header"><div><span className="intelligence-overline">SMART PROPERTY INTAKE</span><h2>Descríbela. HAZYA organiza los datos.</h2></div><span className="feature-status">BETA · TEXTO</span></div>
    <p>Ejemplo: “Departamento en Tulum, 2 recámaras, 2 baños, 85 m², precio $3,200,000 MXN”.</p>
    <label htmlFor="smart-intake-description">Información de la propiedad</label>
    <textarea id="smart-intake-description" rows={3} value={input} onChange={e=>{setInput(e.target.value);setDraft(null)}}
      placeholder="Pega una descripción o escribe lo que sabes..." maxLength={4000}/>
    <div className="intake-action"><button type="button" className="primary" disabled={!input.trim()} onClick={()=>setDraft(parseSmartProperty(input))}>Extraer borrador →</button>
      <small>Procesamiento local · no analiza archivos ni usa IA conectada</small></div>
    {draft&&<div className="intake-results" role="status">
      <div className="intake-result-head"><strong>Borrador extraído</strong><span>{draft.missing.length?'Por completar':'Campos básicos identificados'}</span></div>
      <dl>
        <div><dt>Tipo</dt><dd>{draft.propertyType||'Por confirmar'}</dd></div>
        <div><dt>Ciudad</dt><dd>{draft.city||'Por confirmar'}</dd></div>
        <div><dt>Precio</dt><dd>{draft.priceMxn === null ? 'Por confirmar':draft.priceMxn.toLocaleString('es-MX',{style:'currency',currency:'MXN'})}</dd></div>
        <div><dt>Recámaras</dt><dd>{draft.bedrooms??'Por confirmar'}</dd></div>
        <div><dt>Baños</dt><dd>{draft.bathrooms??'Por confirmar'}</dd></div>
        <div><dt>Superficie</dt><dd>{draft.areaSqm!==null?draft.areaSqm+' m²':'Por confirmar'}</dd></div>
      </dl>
      {draft.missing.length>0&&<p className="intake-missing">Falta confirmar: {draft.missing.join(' · ')}</p>}
      <div className="intake-action">
      <button type="button" className="primary" onClick={()=>onApplyDraft(draft)}>Utilizar en el formulario →</button>
      {onAnalyzeDraft&&<button type="button" className="primary" onClick={()=>onAnalyzeDraft(draft)}>Analizar con HAZYA →</button>}
      </div>
      <p className="intake-notice">{isConnected?'Revisa y confirma los campos antes de guardar.':'Puedes preparar el borrador; para guardar debes iniciar sesión y tener una base conectada.'}</p>
      <details><summary>Alcance de esta versión</summary>{draft.notes.map(n=><p key={n}>{n}</p>)}</details>
    </div>}
  </div>
}
