import {configured,supabase} from './supabase'
import type {IntelligenceInput,Comparable} from './propertyIntelligence'

export interface PropertyDetails {
 property_type:string|null
 area_sqm:number|null
 bedrooms:number|null
 bathrooms:number|null
 monthly_rent_estimate_mxn:number|null
 photo_count:number|null
 has_commercial_permission:boolean
 documentation_declared:boolean
}
export type StoredPropertyIntel={
 details:PropertyDetails|null
 comparables:Comparable[]
}

async function verifiedOwner():Promise<string>{
 if(!configured||!supabase)throw new Error('Configura primero el Supabase exclusivo de HAZYA.')
 const {data,error}=await supabase.auth.getUser()
 if(error||!data.user||data.user.is_anonymous)throw new Error('Inicia sesión para abrir tu expediente.')
 return data.user.id
}

export async function loadStoredPropertyIntel(propertyId:string):Promise<StoredPropertyIntel>{
 const userId=await verifiedOwner()
 if(!supabase)throw new Error('HAZYA no tiene base configurada.')
 const {data:owned,error:ownerError}=await supabase.from('properties').select('id').eq('id',propertyId).eq('owner_id',userId).maybeSingle()
 if(ownerError||!owned)throw new Error('No se encontró esta propiedad en tu inventario.')
 const [details,comparables]=await Promise.all([
  supabase.from('property_details').select('property_type,area_sqm,bedrooms,bathrooms,monthly_rent_estimate_mxn,photo_count,has_commercial_permission,documentation_declared')
   .eq('property_id',propertyId).eq('owner_id',userId).maybeSingle(),
  supabase.from('property_comparables').select('id,label,price_mxn,area_sqm,source_label,observed_on')
   .eq('property_id',propertyId).eq('owner_id',userId).order('observed_on',{ascending:false}).limit(12)
 ])
 if(details.error||comparables.error)throw new Error('No se pudo leer Property 360. Comprueba que el esquema HAZYA se instaló y que tienes permiso.')
 const items=(comparables.data||[]).map(c=>({
  id:c.id as string,label:c.label as string,
  priceMxn:Number(c.price_mxn),areaSqm:Number(c.area_sqm),source:c.source_label as string
 }))
 return {details:details.data as PropertyDetails|null,comparables:items}
}

/** Save is opt-in; no fictitious demo is persisted, and every write is scoped by auth.uid() RLS. */
export async function savePropertyIntel(propertyId:string,input:IntelligenceInput,isDemo:boolean):Promise<{savedComparables:number}>{
 if(isDemo)throw new Error('No se pueden guardar inmuebles ficticios en la base real.')
 const userId=await verifiedOwner()
 if(!supabase)throw new Error('HAZYA no tiene base configurada.')
 const {data:owned,error:ownerError}=await supabase.from('properties').select('id').eq('id',propertyId).eq('owner_id',userId).maybeSingle()
 if(ownerError||!owned)throw new Error('No se encontró esta propiedad en tu inventario.')
 if(input.comparables.length>12)throw new Error('Sólo se pueden guardar 12 comparables por propiedad.')
 const validCount=(n:number|null,max:number)=>n===null||(Number.isInteger(n)&&n>=0&&n<=max)
 if((input.areaSqm!==null&&(!Number.isFinite(input.areaSqm)||input.areaSqm<=0))||
    (input.monthlyRentMxn!==null&&(!Number.isFinite(input.monthlyRentMxn)||input.monthlyRentMxn<0))||
    !validCount(input.bedrooms,50)||!validCount(input.bathrooms,50)||!validCount(input.photosCount,300))
  throw new Error('Revisa superficies, renta y cantidades del expediente.')
 if(input.comparables.some(c=>c.priceMxn!==null||c.areaSqm!==null||c.source.trim())&&
    input.comparables.some(c=>(c.priceMxn!==null||c.areaSqm!==null||c.source.trim())&&
      (!c.label.trim()||c.source.trim().length<3||!c.priceMxn||c.priceMxn<=0||!c.areaSqm||c.areaSqm<=0)))
  throw new Error('Completa precio, superficie y fuente de cada comparable iniciado.')
 const numberOrNull=(n:number|null)=>n!==null&&Number.isFinite(n)?n:null
 const {error:detailError}=await supabase.from('property_details').upsert({
  property_id:propertyId,
  owner_id:userId,
  property_type:null,
  area_sqm:numberOrNull(input.areaSqm),
  bedrooms:numberOrNull(input.bedrooms),
  bathrooms:numberOrNull(input.bathrooms),
  monthly_rent_estimate_mxn:numberOrNull(input.monthlyRentMxn),
  photo_count:numberOrNull(input.photosCount),
  has_commercial_permission:input.hasOwnerPermission,
  documentation_declared:input.hasDocs,
  updated_at:new Date().toISOString()
 },{onConflict:'property_id'})
 if(detailError)throw new Error('No se pudieron guardar los detalles de Property 360. Verifica los permisos de la base HAZYA.')
 const valid=input.comparables.filter(c=>
  c.label.trim().length>0&&c.source.trim().length>=3&&
  c.priceMxn!==null&&Number.isFinite(c.priceMxn)&&c.priceMxn>0&&
  c.areaSqm!==null&&Number.isFinite(c.areaSqm)&&c.areaSqm>0
 )
 if(valid.length===0)return {savedComparables:0}
 const payload=valid.map(c=>({
  property_id:propertyId,owner_id:userId,label:c.label.slice(0,160).trim(),
  source_label:c.source.slice(0,300).trim(),
  source_kind:'user_provided', // A typed source name is NOT verified provider provenance.
  price_mxn:c.priceMxn,area_sqm:c.areaSqm,observed_on:new Date().toISOString().slice(0,10)
 }))
 const {error:compsError}=await supabase.from('property_comparables').upsert(payload,{
  onConflict:'property_id,owner_id,source_label,price_mxn,area_sqm',ignoreDuplicates:true
 })
 if(compsError)throw new Error('Detalles guardados, pero no se pudieron registrar todos los comparables. Revisa el esquema HAZYA.')
 return {savedComparables:valid.length}
}
