import { configured, supabase } from './supabase'
import type { IntelligenceInput } from './propertyIntelligence'

export type RemoteIntelligence = {
  connected: true
  mode: 'ai'
  model: string
  generatedAt: string
  evidence: string
  disclaimer: string
  analysis: {
    executive_summary:string
    pricing_interpretation:string
    investment_interpretation:string
    location_data_gaps:string[]
    risks:string[]
    commercial_actions:string[]
    negotiation_arguments:string[]
    next_best_action:string
    evidence_limitations:string
  }
}
export type InventoryListing = {
  id:string
  title:string
  city:string
  askingPrice:number|null
  areaSqm:number|null
  currency:string
  sourceType:string
  publicUrl:string|null
  fetchedAt:string
  priceStatus:string
  isDemo:boolean
}
export type InventoryResult = {
  mode:'inventory'
  connected:true
  provider:string
  isDemo:boolean
  count:number
  warning:string
  items:InventoryListing[]
}

async function invokeBackend<T>(body:Record<string,unknown>):Promise<T>{
  if(!configured||!supabase)throw new Error('Necesitas configurar la base independiente de HAZYA.')
  const {data:{session},error:sessionError}=await supabase.auth.getSession()
  if(sessionError||!session?.access_token)throw new Error('Inicia sesión en el entorno de pruebas HAZYA.')
  const {data,error}=await supabase.functions.invoke('hazya-property-intelligence',{body})
  if(error){
    const context=error.context
    let detail=''
    if(context && typeof context==='object' && 'json' in context){
      try{
        const info=await (context as Response).json() as {error?:string;detail?:string}
        detail=info.detail||info.error||''
      }catch{ /* preserve safe generic provider message */ }
    }
    throw new Error(detail||'La conexión HAZYA no está activa. Revisa configuración del servidor y acceso de pruebas.')
  }
  if(!data||typeof data!=='object')throw new Error('El servidor devolvió una respuesta vacía.')
  return data as T
}

export async function runConnectedAI(input:IntelligenceInput):Promise<RemoteIntelligence>{
  // No exact address, name of owner or original attachments are ever sent.
  const property={
    title:input.title.slice(0,160),city:input.city.slice(0,120),
    askingPriceMxn:input.askingPriceMxn,areaSqm:input.areaSqm,
    monthlyRentMxn:input.monthlyRentMxn,bedrooms:input.bedrooms,bathrooms:input.bathrooms,
    hasOwnerPermission:input.hasOwnerPermission,hasDocs:input.hasDocs,
    comparables:input.comparables.map(c=>({
      label:c.label,priceMxn:c.priceMxn,areaSqm:c.areaSqm,source:c.source
    })).slice(0,12)
  }
  return invokeBackend<RemoteIntelligence>({mode:'ai',confirmSendToAI:true,property})
}

export async function importEasyBrokerInventory():Promise<InventoryResult>{
  return invokeBackend<InventoryResult>({mode:'inventory'})
}

export async function queryIntelligenceHealth():Promise<{
  mode:'health';aiConfigured:boolean;inventoryConfigured:boolean;staging:true
}>{
  return invokeBackend({mode:'health'})
}
