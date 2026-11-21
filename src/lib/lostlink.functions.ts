import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { isAdministrator } from './admin-access';
import { z } from 'zod';
export const publicData = createServerFn({method:'GET'}).handler(async()=>{
 const key=process.env['SUPABASE_PUBLISHABLE_KEY']!;
 const client=createClient<Database>(process.env['SUPABASE_URL']!,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const h=new Headers(init?.headers);if(key.startsWith('sb_')&&h.get('Authorization')===`Bearer ${key}`)h.delete('Authorization');h.set('apikey',key);return fetch(input,{...init,headers:h});}}});
 const [{data:reports,error},{data:stats}]=await Promise.all([client.from('reports').select('*').order('created_at',{ascending:false}).limit(500),client.rpc('recovery_stats')]);
 if(error) throw new Error('Listings could not load. Please try again.');
 return {reports:reports??[],stats:stats as {lost:number;found:number;returned:number;total:number}};
});
export const adminAccess=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
  const {data,error}=await context.supabase.rpc('is_admin');
  if(error)throw new Error('Your administrator access could not be checked.');
  return isAdministrator(data);
});
export const adminData=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
  const {data:admin,error:roleError}=await context.supabase.rpc('is_admin');if(roleError||!isAdministrator(admin))throw new Error('Administrator access required.');
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const [reports,flags,claims,history,notifications]=await Promise.all([context.supabase.from('reports').select('*').order('created_at',{ascending:false}),context.supabase.from('report_flags').select('*'),context.supabase.from('claims').select('*'),context.supabase.from('status_history').select('*').order('created_at',{ascending:false}).limit(100),supabaseAdmin.from('notifications').select('*').order('created_at',{ascending:false})]);
  if(reports.error||flags.error||claims.error||history.error||notifications.error)throw new Error('Administrator activity could not load.');
  const users:Array<{id:string;email:string;created_at:string;confirmed:boolean}>=[];
  for(let page=1;;page++){
    const {data,error}=await supabaseAdmin.auth.admin.listUsers({page,perPage:200});
    if(error)throw new Error('Registered accounts could not load.');
    users.push(...data.users.map(user=>({id:user.id,email:user.email??'',created_at:user.created_at,confirmed:Boolean(user.email_confirmed_at)})));
    if(data.users.length<200)break;
  }
  return {reports:reports.data??[],flags:flags.data??[],claims:claims.data??[],history:history.data??[],notifications:notifications.data??[],users};
});
export const adminReview=createServerFn({method:'POST'}).middleware([requireSupabaseAuth])
  .inputValidator(z.object({id:z.string().uuid(),action:z.enum(['read_notification','resolve_flag'])}))
  .handler(async({context,data})=>{
    const {data:admin,error:roleError}=await context.supabase.rpc('is_admin');
    if(roleError||!isAdministrator(admin))throw new Error('Administrator access required.');
    const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
    const result=data.action==='read_notification'
      ?await supabaseAdmin.from('notifications').update({is_read:true}).eq('id',data.id)
      :await supabaseAdmin.from('report_flags').update({resolved:true}).eq('id',data.id);
    if(result.error)throw new Error('This update could not be saved.');
  });
