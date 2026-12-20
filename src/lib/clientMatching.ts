export type SearchCriteria={
 city:string|null
 max_price_mxn:number|null
 min_bedrooms:number|null
}
export type MatchProperty={
 id:string
 title:string
 city:string
 price_mxn:number
 bedrooms:number|null
}
export type RuleMatch={property:MatchProperty;reasons:string[]}

const normalized=(value:string)=>value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es-MX')

/** Deterministic filter over this broker's saved listings. Missing required facts never pass. */
export function matchOwnProperties(criteria:SearchCriteria,properties:MatchProperty[]):RuleMatch[]{
 if(!criteria.city&&!criteria.max_price_mxn&&criteria.min_bedrooms===null)return []
 return properties.flatMap(property=>{
  const reasons:string[]=[]
  if(criteria.city){
   if(normalized(criteria.city)!==normalized(property.city))return []
   reasons.push('Ciudad registrada: '+property.city)
  }
  if(criteria.max_price_mxn!==null){
   if(!Number.isFinite(property.price_mxn)||property.price_mxn<=0||property.price_mxn>criteria.max_price_mxn)return []
   reasons.push('Precio anunciado dentro del presupuesto')
  }
  if(criteria.min_bedrooms!==null){
   if(property.bedrooms===null||property.bedrooms<criteria.min_bedrooms)return []
   reasons.push('Recámaras declaradas: '+property.bedrooms)
  }
  return [{property,reasons}]
 })
}
