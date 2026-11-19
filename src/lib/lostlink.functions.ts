import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
export const publicData = createServerFn({method:'GET'}).handler(async()=>{
 const key=process.env['SUPABASE_PUBLISHABLE_KEY']!;
 const client=createClient<Database>(process.env['SUPABASE_URL']!,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const h=new Headers(init?.headers);if(key.startsWith('sb_')&&h.get('Authorization')===`Bearer ${key}`)h.delete('Authorization');h.set('apikey',key);return fetch(input,{...init,headers:h});}}});
 const [{data:reports,error},{data:stats}]=await Promise.all([client.from('reports').select('*').order('created_at',{ascending:false}).limit(500),client.rpc('recovery_stats')]);
 if(error) throw new Error('Listings could not load. Please try again.');
 return {reports:reports??[],stats:stats as {lost:number;found:number;returned:number;total:number}};
});
export const adminData=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {data:admin}=await context.supabase.rpc('is_admin');if(!admin)throw new Error('Administrator access required.');
 const [{data:reports},{data:flags},{data:claims},{data:history}]=await Promise.all([context.supabase.from('reports').select('*').order('created_at',{ascending:false}),context.supabase.from('report_flags').select('*'),context.supabase.from('claims').select('*'),context.supabase.from('status_history').select('*').order('created_at',{ascending:false}).limit(100)]);
 return {reports:reports??[],flags:flags??[],claims:claims??[],history:history??[]};
});
