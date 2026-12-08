/** Extracción local preliminar: no usa IA ni fuentes externas. */
export interface SmartPropertyDraft {
  sourceText: string
  title: string
  city: string
  priceMxn: number | null
  propertyType: string | null
  bedrooms: number | null
  bathrooms: number | null
  areaSqm: number | null
  notes: string[]
  missing: string[]
}

const plain = (v: string) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const matchNumber = (str: string) => Number(str.replace(/,/g, ''))

function parsePrice(text: string): { price: number | null; note?: string } {
  const input = plain(text)
  // Avoid accidentally converting USD to MXN.
  if (/\b(?:usd|us\$|dolares|dollars)\b/.test(input)) {
    return {price: null, note: 'Precio en moneda distinta de MXN: confirma el monto antes de registrarlo.'}
  }
  // Accept $3,200,000, $3.200.000, 3.2 millones, 3 millones.
  const million = input.match(/(?:precio\s*(?:de|:|en)?\s*)?\$?\s*(\d+(?:[.,]\d+)?)\s*(?:millones?|mdp|millon(?:es)?\s+de\s+pesos)/)
  if (million) {
    const normalized = million[1].replace(',', '.')
    const total = Number(normalized) * 1_000_000
    return {price: Number.isFinite(total) && total >= 0 ? Math.round(total) : null}
  }
  const currency = input.match(/(?:precio\s*(?:de|:|en)?\s*)?\$\s*(\d{1,3}(?:[,.\s]\d{3})+|\d{5,9})(?:\s*(?:mxn|pesos))?/i)
    || input.match(/(?:precio|valor|venta)\s*(?:de|:|en)?\s*(\d{1,3}(?:[,.\s]\d{3})+|\d{5,9})\s*(?:mxn|pesos)?/)
  if (!currency) return {price: null}
  const amount = matchNumber(currency[1].replace(/[.\s]/g, '').replace(/,/g, ''))
  return {price: Number.isFinite(amount) && amount >= 0 ? amount : null}
}
function count(text: string, words: string[]): number | null {
  const pattern = new RegExp('(\\d{1,2})\\s*(?:' + words.join('|') + ')\\b', 'i')
  const m = plain(text).match(pattern)
  return m ? Number(m[1]) : null
}
const knownCities = [
  ['Tulum','tulum'], ['Cancún','cancun'], ['Playa del Carmen','playa del carmen'],
  ['Ciudad de México','ciudad de mexico'], ['Ciudad de México','cdmx'], ['Mérida','merida'],
  ['Querétaro','queretaro'], ['Monterrey','monterrey'], ['Guadalajara','guadalajara'],
  ['Puerto Vallarta','puerto vallarta'], ['Los Cabos','los cabos']
] as const

export function parseSmartProperty(raw: string): SmartPropertyDraft {
  const text = raw.slice(0, 4000).trim()
  const input = plain(text)
  const city = knownCities.find(([,token])=>input.includes(token))?.[0] || ''
  const type = /\b(departamento|depa|penthouse|ph)\b/.test(input) ? 'Departamento' :
    /\b(casa|residencia)\b/.test(input) ? 'Casa' :
    /\b(terreno|lote)\b/.test(input) ? 'Terreno' :
    /\b(local|oficina)\b/.test(input) ? 'Local / oficina' : null
  const bedrooms = count(text, ['recamaras?', 'habitaciones?', 'dormitorios?', 'cuartos?'])
  const bathrooms = count(text, ['banos?', 'bano'])
  const areaMatch = input.match(/(\d+(?:[.,]\d+)?)\s*(?:m2|m²|metros?\s*cuadrados?)/)
  const areaSqm = areaMatch ? Number(areaMatch[1].replace(',','.')) : null
  const {price,note} = parsePrice(text)
  const title = type && city ? type + ' en ' + city : type || ''
  const missing = [
    !type ? 'Tipo de propiedad' : '',
    !city ? 'Ciudad o ubicación' : '',
    price === null ? 'Precio en MXN confirmado' : ''
  ].filter(Boolean)
  const notes = [
    note || '',
    'Recámaras, baños y superficie se extraen como borrador; la base actual aún no guarda estos campos.',
    'Fotografías, audio, PDF, video y enlaces requieren conectores y autorización; no se analizaron.'
  ].filter(Boolean)
  return {sourceText:text,title,city,priceMxn:price,propertyType:type,bedrooms,bathrooms,areaSqm,notes,missing}
}
