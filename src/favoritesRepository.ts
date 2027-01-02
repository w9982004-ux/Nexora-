import { getSupabaseClient } from './lib/supabase.js'
export async function loadFavoriteListingIds(): Promise<string[]> {
 const supabase=getSupabaseClient(); if(!supabase) return []
 const {data:{user},error:authError}=await supabase.auth.getUser(); if(authError) throw authError; if(!user) return []
 const {data,error}=await supabase.from('favorites').select('listing_id,created_at').eq('user_id',user.id).order('created_at',{ascending:false})
 if(error) throw error
 return (data||[]).map((x:any)=>x.listing_id)
}
export async function saveFavoriteListing(listingId:string, saved:boolean):Promise<void>{
 const supabase=getSupabaseClient(); if(!supabase) throw new Error('Connexion NEXORA non configurée.')
 const {data:{user},error:authError}=await supabase.auth.getUser(); if(authError) throw authError; if(!user) throw new Error('Connecte-toi pour synchroniser tes favoris.')
 if(saved){const {error}=await supabase.from('favorites').insert({user_id:user.id,listing_id:listingId});if(error)throw error}
 else {const {error}=await supabase.from('favorites').delete().eq('user_id',user.id).eq('listing_id',listingId);if(error)throw error}
}
export async function clearFavoriteListings():Promise<void>{
 const supabase=getSupabaseClient(); if(!supabase) throw new Error('Connexion NEXORA non configurée.')
 const {data:{user},error:authError}=await supabase.auth.getUser(); if(authError) throw authError; if(!user) throw new Error('Connecte-toi pour synchroniser tes favoris.')
 const {error}=await supabase.from('favorites').delete().eq('user_id',user.id)
 if(error) throw error
}
