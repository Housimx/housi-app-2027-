import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import DocumentAttachment from './DocumentAttachment'

type Status = 'pending' | 'received' | 'reviewed'
type Entry = { id: string; label: string; status: Status }
type Property = { id: string; title: string; city: string }

const table = 'property_document_checklist'
const fields = 'id,label,status'
const statuses: Record<Status, string> = {
  pending: 'Pendiente', received: 'Recibido', reviewed: 'Revisado por el asesor',
}

export default function PropertyDocumentChecklist({ userId, properties, initialPropertyId, onProperties }: {
  userId: string | null
  properties: Property[]
  initialPropertyId: string
  onProperties: () => void
}) {
  const [selected, setSelected] = useState(initialPropertyId)
  const propertyId = properties.find(property => property.id === selected)?.id ?? ''
  return <section className="data-card document-checklist" aria-label="Lista de documentos">
    <h2>Lista de documentos por propiedad</h2>
    <p>Registra el estado de cada documento y guarda un PDF privado por pendiente, de hasta 10 MB. La revisión la declara el asesor.</p>
    {!userId ? <p>Inicia sesión para consultar tu lista de documentos.</p> : <>
      {!properties.length ? <button type="button" onClick={onProperties}>Ir a Propiedades</button> :
        <label>Propiedad del expediente
          <select value={propertyId} onChange={event => setSelected(event.target.value)}>
            <option value="">Selecciona una propiedad</option>
            {properties.map(property => <option key={property.id} value={property.id}>{property.title} · {property.city}</option>)}
          </select>
        </label>}
      {propertyId && <Checklist key={propertyId} userId={userId} propertyId={propertyId}/>}
    </>}
  </section>
}

function Checklist({ userId, propertyId }: { userId: string; propertyId: string }) {
  const [entries, setEntries] = useState<Entry[] | null>(null)
  const [retry, setRetry] = useState(0)
  const [loadError, setLoadError] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [label, setLabel] = useState('')
  const [expandedAttachment, setExpandedAttachment] = useState<string | null>(null)
  const [editing, setEditing] = useState<Entry | null>(null)

  useEffect(() => {
    if (!supabase) return
    let live = true
    async function load() {
      setLoadError(false)
      setEntries(null)
      try {
        const { data, error } = await supabase!.from(table).select(fields)
          .eq('owner_id', userId).eq('property_id', propertyId).order('created_at').order('id')
        if (error) throw error
        if (live) setEntries(data)
      } catch {
        if (live) setLoadError(true)
      }
    }
    void load()
    return () => { live = false }
  }, [userId, propertyId, retry])

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || busy) return
    const name = (editing?.label ?? label).trim()
    if (!name || name.length > 120) {
      setError('Escribe un nombre de entre 1 y 120 caracteres.')
      return
    }
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const query = editing
        ? supabase.from(table).update({ label: name, status: editing.status })
          .eq('id', editing.id).eq('owner_id', userId).eq('property_id', propertyId)
        : supabase.from(table).insert({ property_id: propertyId, label: name })
      const { data, error } = await query.select(fields).single()
      if (error) throw error
      setEntries(current => editing
        ? (current ?? []).map(entry => entry.id === data.id ? data : entry)
        : [...(current ?? []), data])
      if (editing) setEditing(null)
      else setLabel('')
      setMessage('Lista actualizada.')
    } catch {
      setError('No se pudo guardar. Revisa la conexión y vuelve a intentar.')
    } finally {
      setBusy(false)
    }
  }

  async function remove(entry: Entry) {
    if (!supabase || busy || !window.confirm('¿Quitar este pendiente de la lista?')) return
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const { error } = await supabase.from(table).delete()
        .eq('id', entry.id).eq('owner_id', userId).eq('property_id', propertyId).select('id').single()
      if (error?.code === '23503') {
        setError('Elimina primero el PDF adjunto a este pendiente.')
        return
      }
      if (error) throw error
      setEntries(current => (current ?? []).filter(row => row.id !== entry.id))
      setMessage('Pendiente eliminado.')
    } catch {
      setError('No se pudo eliminar el pendiente. Intenta de nuevo.')
    } finally {
      setBusy(false)
    }
  }

  if (loadError) return <><p role="alert">No se pudo cargar la lista.</p><button type="button" onClick={() => setRetry(value => value + 1)}>Reintentar</button></>
  if (!entries) return <p role="status">Cargando lista…</p>

  return <>
    <form onSubmit={save}>
      <fieldset disabled={busy}>
        <legend>{editing ? 'Editar documento' : 'Agregar documento'}</legend>
        <label>Nombre del documento
          <input required maxLength={120} value={editing?.label ?? label}
            onChange={event => editing ? setEditing({ ...editing, label: event.target.value }) : setLabel(event.target.value)}/>
        </label>
        {editing && <label>Estado documental
          <select value={editing.status} onChange={event => setEditing({ ...editing, status: event.target.value as Status })}>
            {Object.entries(statuses).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
          </select>
        </label>}
        <button className="primary" type="submit">{editing ? 'Guardar cambios' : 'Agregar a la lista'}</button>
        {editing && <button type="button" onClick={() => { setEditing(null); setError('') }}>Cancelar</button>}
      </fieldset>
    </form>
    {error && <p role="alert">{error}</p>}
    <p role="status">{message}</p>
    {!entries.length && <p>Aún no hay documentos registrados para esta propiedad.</p>}
    {entries.map(entry => <article className="data-row" key={entry.id}>
      <strong>{entry.label}</strong><span>{statuses[entry.status]}</span>
      <div className="document-actions">
        <button type="button" disabled={busy} onClick={() => { setEditing(entry); setError(''); setMessage('') }}>Editar {entry.label}</button>
        <button type="button" disabled={busy || editing?.id === entry.id} onClick={() => void remove(entry)}>Quitar {entry.label}</button>
      </div>
      <button type="button" aria-expanded={expandedAttachment === entry.id}
        onClick={() => setExpandedAttachment(current => current === entry.id ? null : entry.id)}>
        Archivo adjunto de {entry.label}
      </button>
      {expandedAttachment === entry.id && <DocumentAttachment entryId={entry.id} userId={userId}/>}
    </article>)}
  </>
}
