import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'

const bucket = 'hazya-document-attachments'
const maxSize = 10 * 1024 * 1024

export default function DocumentAttachment({ entryId, userId }: { entryId: string; userId: string }) {
  const [present, setPresent] = useState<boolean | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [version, setVersion] = useState(0)
  const path = `${userId}/${entryId}/documento.pdf`

  useEffect(() => {
    let active = true
    async function load() {
      if (!supabase) return
      setPresent(null)
      try {
        const { data, error } = await supabase.rpc('hazya_document_has_attachment', { entry_id: entryId })
        if (error || typeof data !== 'boolean') throw error ?? new Error('Estado de adjunto desconocido')
        if (active) setPresent(data)
      } catch {
        if (active) setError('No se pudo consultar el adjunto.')
      }
    }
    void load()
    return () => { active = false }
  }, [entryId, version])

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || busy) return
    const file = new FormData(event.currentTarget).get('attachment')
    setNotice('')
    setError('')
    if (!(file instanceof File) || file.type !== 'application/pdf' || file.size < 5 || file.size > maxSize) {
      setError('Selecciona un PDF de hasta 10 MB.')
      return
    }
    setBusy(true)
    try {
      if (await file.slice(0, 5).text() !== '%PDF-') {
        setError('El archivo no tiene un encabezado PDF válido.')
        return
      }
      const { error } = await supabase.storage.from(bucket).upload(path, file, {
        contentType: 'application/pdf', cacheControl: '0', upsert: false,
      })
      if (error) throw error
      setPresent(true)
      setNotice('PDF guardado en el expediente.')
    } catch {
      setError('No se pudo guardar el PDF. Consulta el estado antes de volver a intentar.')
      setVersion(current => current + 1)
    } finally {
      setBusy(false)
    }
  }

  async function download() {
    if (!supabase || busy) return
    setBusy(true)
    setError('')
    try {
      const { data, error } = await supabase.storage.from(bucket).download(path, {}, { cache: 'no-store' })
      if (error || !data) throw error ?? new Error('Archivo no disponible')
      const url = URL.createObjectURL(data)
      const link = document.createElement('a')
      link.href = url
      link.download = 'documento.pdf'
      document.body.append(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
    } catch {
      setError('No se pudo descargar el PDF. Vuelve a consultar el adjunto.')
      setVersion(current => current + 1)
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (!supabase || busy || !window.confirm('¿Eliminar el PDF adjunto? El pendiente se conservará.')) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const { error } = await supabase.storage.from(bucket).remove([path])
      if (error) throw error
      setNotice('Adjunto retirado.')
    } catch {
      setError('No se pudo eliminar el PDF. Consulta el estado antes de volver a intentar.')
    } finally {
      setVersion(current => current + 1)
      setBusy(false)
    }
  }

  return <div>
    {present === null && !error && <p role="status">Consultando adjunto…</p>}
    {present === false && <form onSubmit={upload}>
      <label>Adjuntar PDF
        <input name="attachment" type="file" accept="application/pdf,.pdf" required disabled={busy}/>
      </label>
      <button type="submit" disabled={busy}>{busy ? 'Guardando…' : 'Guardar PDF'}</button>
    </form>}
    {present && <div className="document-actions">
      <button type="button" disabled={busy} onClick={() => void download()}>Descargar PDF</button>
      <button type="button" disabled={busy} onClick={() => void remove()}>Eliminar PDF</button>
    </div>}
    {notice && <p role="status">{notice}</p>}
    {error && <p role="alert">{error} <button type="button" disabled={busy} onClick={() => {
      setError('')
      setVersion(current => current + 1)
    }}>Consultar de nuevo</button></p>}
  </div>
}
