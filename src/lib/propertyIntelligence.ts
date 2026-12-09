/** Source-aware Property Intelligence demonstration. No live market data, LLM or network. */
export type Comparable={id:string;label:string;priceMxn:number|null;areaSqm:number|null;source:string}
export interface IntelligenceInput {
 title:string;city:string;address:string;askingPriceMxn:number|null;areaSqm:number|null;
 monthlyRentMxn:number|null;bedrooms:number|null;bathrooms:number|null;
 photosCount:number|null;hasOwnerPermission:boolean;hasDocs:boolean;comparables:Comparable[]
}
export type Metric={label:string;score:number;basis:string}
export interface IntelligenceResult{
 title:string;city:string;address:string;demo:boolean;
 askingPerSqm:number|null;compMedianPerSqm:number|null;cmaRangeMxn:[number,number]|null;
 pricingGapPct:number|null;grossYieldPct:number|null;score:number|null;
 metrics:Metric[];missing:string[];recommendation:string;copy:string;methodology:string;compCount:number
}
const positive=(v:number|null):v is number=>v!==null&&Number.isFinite(v)&&v>0
const median=(nums:number[])=>{const a=[...nums].sort((x,y)=>x-y);const m=Math.floor(a.length/2);return a.length%2?a[m]:(a[m-1]+a[m])/2}
export function buildPropertyIntelligence(input:IntelligenceInput,demo=false):IntelligenceResult {
 const price=positive(input.askingPriceMxn)?input.askingPriceMxn:null
 const area=positive(input.areaSqm)?input.areaSqm:null
 const askingPerSqm=price!==null&&area!==null?price/area:null
 const valid=input.comparables.filter(c=>positive(c.priceMxn)&&positive(c.areaSqm)&&c.source.trim())
 const rates=valid.map(c=>c.priceMxn!/c.areaSqm!)
 const compMedianPerSqm=rates.length>=2?median(rates):null
 const cmaRangeMxn=compMedianPerSqm!==null&&area!==null?
  [Math.round(Math.min(...rates)*area),Math.round(Math.max(...rates)*area)] as [number,number]:null
 const pricingGapPct=compMedianPerSqm!==null&&askingPerSqm!==null?((askingPerSqm/compMedianPerSqm)-1)*100:null
 const grossYieldPct=price!==null&&positive(input.monthlyRentMxn)?input.monthlyRentMxn*12/price*100:null
 const missing=[
 !input.city.trim()?'Ubicación por confirmar':'',
 !input.address.trim()?'Dirección o referencia por confirmar':'',
 price===null?'Precio anunciado no confirmado':'',
 area===null?'Superficie en m² no confirmada':'',
 valid.length<2?'Se requieren al menos 2 comparables documentados':'',
 !input.hasOwnerPermission?'Autorización comercial pendiente':'',
 !input.hasDocs?'Expediente documental pendiente':'',
 input.photosCount===null||input.photosCount<6?'Revisar fotografías y calidad visual':'',
 !positive(input.monthlyRentMxn)?'Renta estimada no proporcionada':''
 ].filter(Boolean)
 const metrics:Metric[]=demo?[
 {label:'Precio',score:68,basis:'Ejemplo ficticio; no es valuación'},
 {label:'Demanda',score:74,basis:'Ejemplo ficticio; sin leads conectados'},
 {label:'Rentabilidad',score:64,basis:'Ejemplo ficticio; sin gastos'},
 {label:'Ubicación',score:78,basis:'Ejemplo ficticio; sin geodatos'},
 {label:'Comercialización',score:88,basis:'Ejemplo ficticio; sin campañas'},
 {label:'Riesgo',score:60,basis:'Ejemplo ficticio; sin auditoría documental'}
 ]:[]
 const score=demo?Math.round(metrics.reduce((n,m)=>n+m.score,0)/metrics.length):null
 const topic=input.title.trim()||'Propiedad sin título',city=input.city.trim()
 const facts=[topic,city?'en '+city:'',area!==null?'con '+area+' m²':'',
  input.bedrooms!==null?input.bedrooms+' recámaras':'',
  input.bathrooms!==null?input.bathrooms+' baños':''].filter(Boolean)
 const copy=facts.join(' · ')+'. '+(price!==null?'Precio anunciado: '+Math.round(price).toLocaleString('es-MX')+' MXN. ':'')+
  'Solicita información y confirma disponibilidad, condiciones y documentación antes de agendar una visita.'
 const recommendation=!input.hasOwnerPermission?'REQUEST INFORMATION: obtener autorización comercial antes de publicar o compartir.':
  valid.length<2?'WAIT: reunir comparables con fuente y fecha antes de defender el precio.':
  input.photosCount!==null&&input.photosCount<6?'REVIEW: completar material fotográfico antes de invertir en anuncios.':
  !input.hasDocs?'REQUEST INFORMATION: validar documentación con el propietario.':
  'REVIEW: comparar precio, fotos y demanda verificada antes de decidir una campaña.'
 return {title:topic,city,address:input.address.trim(),demo,askingPerSqm,compMedianPerSqm,cmaRangeMxn,pricingGapPct,
  grossYieldPct,score,metrics,missing,recommendation,copy,compCount:valid.length,
  methodology:'CMA preliminar: mediana y extremos de precios por m² de comparables aportados; sin ajustes por antigüedad, nivel, acabados, fecha ni situación comercial. Renta expresada como rendimiento bruto, sin gastos, impuestos ni vacancia. No sustituye avalúo certificado.'}
}
export const demoInput=():IntelligenceInput=>({
 title:'Departamento de muestra · Tulum',city:'Tulum',address:'Ubicación de ejemplo — no corresponde a una propiedad real',
 askingPriceMxn:3200000,areaSqm:85,monthlyRentMxn:18000,bedrooms:2,bathrooms:2,photosCount:9,
 hasOwnerPermission:true,hasDocs:true,
 comparables:[
  {id:'a',label:'Comparable ficticio A',priceMxn:3000000,areaSqm:80,source:'Dato de simulación'},
  {id:'b',label:'Comparable ficticio B',priceMxn:3400000,areaSqm:92,source:'Dato de simulación'},
  {id:'c',label:'Comparable ficticio C',priceMxn:3300000,areaSqm:88,source:'Dato de simulación'}
 ]
})
export const emptyInput=():IntelligenceInput=>({
 title:'',city:'',address:'',askingPriceMxn:null,areaSqm:null,monthlyRentMxn:null,bedrooms:null,bathrooms:null,
 photosCount:null,hasOwnerPermission:false,hasDocs:false,
 comparables:[
  {id:'a',label:'Comparable A',priceMxn:null,areaSqm:null,source:''},
  {id:'b',label:'Comparable B',priceMxn:null,areaSqm:null,source:''}
 ]
})
