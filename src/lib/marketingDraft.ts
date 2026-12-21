export type MarketingChannel='ficha'|'redes'|'whatsapp'
export type MarketingProperty={title:string;city:string;price_mxn:number}

// This is a deterministic starting draft. It uses only the broker's declared fields.
export function draftFromProperty(property:MarketingProperty,channel:MarketingChannel):string{
 const price=Number(property.price_mxn).toLocaleString('es-MX',{style:'currency',currency:'MXN'})
 const fact=`${property.title.trim()} en ${property.city.trim()}. Precio anunciado: ${price}.`
 if(channel==='ficha')return `${fact}\n\nCaracterísticas, disponibilidad y condiciones: por confirmar con el propietario antes de publicar.`
 if(channel==='redes')return `${fact}\n\nConfirma detalles y disponibilidad antes de agendar una visita.`
 return `Hola. Te comparto una propiedad para revisar: ${fact} Si te interesa, confirmo disponibilidad y condiciones antes de coordinar el siguiente paso.`
}
