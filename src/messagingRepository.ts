import { getSupabaseClient } from './lib/supabase.js'
import { prepareMessage } from './messaging.js'
function idNumber(value:string){let h=0;for(const c of value)h=(Math.imul(h,31)+c.charCodeAt(0))|0;return Math.abs(h)||1}
export async function loadRealConversations():Promise<any[]>{
 const supabase=getSupabaseClient();if(!supabase) return []
 const {data:{user},error:authError}=await supabase.auth.getUser();if(authError)throw authError;if(!user)return []
 const {data,error}=await supabase.from('conversations').select('id,listing_id,participant_one,participant_two,created_at,messages(id,sender_id,content,created_at,read_at)').order('created_at',{ascending:false})
 if(error)throw error
 const rows=data||[]
 const peerIds=[...new Set(rows.map((r:any)=>r.participant_one===user.id?r.participant_two:r.participant_one))]
 const [profiles,listings]=await Promise.all([
  peerIds.length?supabase.from('public_profiles').select('id,full_name,username').in('id',peerIds):Promise.resolve({data:[],error:null} as any),
  rows.some((r:any)=>r.listing_id)?supabase.from('listings').select('id,title,organization').in('id',rows.map((r:any)=>r.listing_id).filter(Boolean)):Promise.resolve({data:[],error:null} as any)
 ])
 if(profiles.error)throw profiles.error;if(listings.error)throw listings.error
 const pmap=new Map((profiles.data||[]).map((p:any)=>[p.id,p]))
 const lmap=new Map((listings.data||[]).map((l:any)=>[l.id,l]))
 return rows.map((r:any)=>{
  const peerId=r.participant_one===user.id?r.participant_two:r.participant_one
  const p:any=pmap.get(peerId);const listing:any=lmap.get(r.listing_id)
  const name=p?.full_name||p?.username||listing?.organization||'Membre NEXORA'
  const messages=(r.messages||[]).slice().sort((a:any,b:any)=>a.created_at.localeCompare(b.created_at)).map((m:any)=>({id:idNumber(m.id),backendId:m.id,author:m.sender_id===user.id?'me':'them',text:m.content,at:m.created_at}))
  return {id:idNumber(r.id),backendId:r.id,key:'db:'+r.id,name,initials:name.split(/\\s+/).slice(0,2).map((x:string)=>x[0]?.toUpperCase()).join('')||'N',tone:'lavender',context:listing?{opportunityId:idNumber(listing.id),title:listing.title,intent:'contact'}:null,blocked:false,report:null,messages}
 })
}
export async function openRealConversation(peerId:string,listingId:string|null=null):Promise<string>{
 const supabase=getSupabaseClient();if(!supabase)throw new Error('Connexion NEXORA non configurée.')
 const {data:{user},error:authError}=await supabase.auth.getUser();if(authError)throw authError;if(!user)throw new Error('Connecte-toi pour écrire.')
 if(peerId===user.id)throw new Error('Tu ne peux pas ouvrir une conversation avec toi-même.')
 let query=supabase.from('conversations').select('id').or('and(participant_one.eq.'+user.id+',participant_two.eq.'+peerId+'),and(participant_one.eq.'+peerId+',participant_two.eq.'+user.id+')')
 if(listingId) query=query.eq('listing_id',listingId)
 else query=query.is('listing_id',null)
 const {data,error}=await query.limit(1).maybeSingle();if(error)throw error
 if(data?.id)return data.id
 const {data:created,error:createError}=await supabase.from('conversations').insert({participant_one:user.id,participant_two:peerId,listing_id:listingId}).select('id').single()
 if(createError)throw createError
 return created.id
}
export async function sendRealMessage(conversationId:string,value:string):Promise<any>{
 const supabase=getSupabaseClient();if(!supabase)throw new Error('Connexion NEXORA non configurée.')
 const prepared=prepareMessage(value);if(!prepared.ok)throw new Error(prepared.error)
 const {data:{user},error:authError}=await supabase.auth.getUser();if(authError)throw authError;if(!user)throw new Error('Connecte-toi pour envoyer un message.')
 const {data,error}=await supabase.from('messages').insert({conversation_id:conversationId,sender_id:user.id,content:prepared.text}).select('*').single()
 if(error)throw error
 return {id:idNumber(data.id),backendId:data.id,author:'me',text:data.content,at:data.created_at,masked:prepared.masked}
}
