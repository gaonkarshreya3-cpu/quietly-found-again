import { queryOptions } from '@tanstack/react-query';
import { publicData, adminAccess } from '@/lib/lostlink.functions';
import { supabase } from '@/integrations/supabase/client';
export const publicOptions=queryOptions({queryKey:['public-reports'],queryFn:()=>publicData(),staleTime:30000});
export const adminAccessOptions=queryOptions({queryKey:['admin-access'],queryFn:()=>adminAccess(),staleTime:10000});
export const personalOptions=queryOptions({queryKey:['personal'],queryFn:async()=>{
 const {data:{user},error}=await supabase.auth.getUser();if(error||!user)throw new Error('Please sign in.');
 const [reports,claims,notifications,secrets]=await Promise.all([supabase.from('reports').select('*').eq('owner_id',user.id).order('created_at',{ascending:false}),supabase.from('claims').select('*, reports(*)').order('created_at',{ascending:false}),supabase.from('notifications').select('*').order('created_at',{ascending:false}),supabase.from('report_secrets').select('*')]);
 if(reports.error||claims.error||notifications.error||secrets.error)throw new Error('Your activity could not load. Please try again.');
 return {user,reports:reports.data??[],claims:claims.data??[],notifications:notifications.data??[],secrets:secrets.data??[]};
},staleTime:10000,refetchInterval:15000});
export function pageHead(title:string,description:string){return {meta:[{title:`${title} · LostLink`},{name:'description',content:description},{property:'og:title',content:`${title} · LostLink`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]};}
