/** Señales verificables a partir de datos existentes. No inferir intención, salud comercial ni actividad histórica. */
export interface PropertyBrief {
  id: string
  title: string
  city: string
  price_mxn: number
  created_at: string
}
export interface ContactBrief {
  id: string
  full_name: string
  phone: string | null
  email: string | null
  created_at: string
}
export interface DataSignal {
  label: string
  complete: number
  total: number
  missing: string[]
  nextAction: string
}

export function propertyDataSignal(p: PropertyBrief): DataSignal {
  const missing = [
    !p.title.trim() ? 'Título' : '',
    !p.city.trim() ? 'Ciudad' : '',
    !(Number.isFinite(p.price_mxn) && p.price_mxn > 0) ? 'Precio confirmado' : ''
  ].filter(Boolean)
  return {
    label: 'Datos básicos de la propiedad',
    complete: 3 - missing.length, total:3, missing,
    nextAction: missing.length ?
      'Completar los campos básicos antes de compartir la ficha.' :
      'Solicitar ficha técnica, autorización comercial y documentación. Estos campos aún no se almacenan.'
  }
}
export function contactDataSignal(c: ContactBrief): DataSignal {
  const missing = [
    !c.full_name.trim() ? 'Nombre' : '',
    !(c.phone?.trim() || c.email?.trim()) ? 'Medio de contacto' : ''
  ].filter(Boolean)
  return {
    label: 'Datos de contacto',
    complete:2-missing.length, total:2,missing,
    nextAction:missing.length ?
      'Confirmar los datos de contacto con consentimiento.' :
      'Confirmar necesidad, presupuesto y plazo; todavía no hay conversaciones conectadas.'
  }
}
export interface DailySignal {
  key: string
  title: string
  detail: string
  route: 'properties'|'contacts'
}
export function dailySignals(properties: PropertyBrief[],contacts: ContactBrief[]): DailySignal[] {
  const out: DailySignal[] = []
  const incomplete=properties.find(p=>propertyDataSignal(p).missing.length>0)
  const uncontactable=contacts.find(c=>contactDataSignal(c).missing.length>0)
  if(uncontactable) out.push({key:'contact-'+uncontactable.id,title:'Completar contacto',detail:uncontactable.full_name+' · falta un medio de contacto',route:'contacts'})
  if(incomplete) out.push({key:'property-'+incomplete.id,title:'Completar propiedad',detail:incomplete.title+' · datos básicos pendientes',route:'properties'})
  if(contacts.length && !uncontactable) out.push({key:'qualify',title:'Calificar a un cliente',detail:'Confirmar presupuesto, zona y plazo con un contacto registrado',route:'contacts'})
  if(properties.length && !incomplete) out.push({key:'property360',title:'Completar expediente 360',detail:'Validar fotos, documentos y autorización comercial',route:'properties'})
  if(!contacts.length) out.push({key:'start-clients',title:'Registrar primer cliente',detail:'Empieza por guardar un contacto autorizado',route:'contacts'})
  if(!properties.length) out.push({key:'start-properties',title:'Capturar primera propiedad',detail:'Prueba Smart Intake con una descripción de texto',route:'properties'})
  return out.slice(0,3)
}
