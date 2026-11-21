import { Link, useRouter } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Brand } from './brand';
import { Bell,ArrowUpRight,LogOut,Menu } from 'lucide-react';
import { useState } from 'react';
export function Header(){const router=useRouter();const {queryClient}=router.options.context;const [open,setOpen]=useState(false);const {data:user}=useQuery({queryKey:['auth-user'],queryFn:async()=>{const {data}=await supabase.auth.getUser();return data.user;},staleTime:30000});
 const {data:unread=0}=useQuery({queryKey:['unread-notifications',user?.id],enabled:Boolean(user),queryFn:async()=>{if(!user)return 0;const {count,error}=await supabase.from('notifications').select('id',{count:'exact',head:true}).eq('user_id',user.id).eq('is_read',false);if(error)throw error;return count??0;},refetchInterval:15000});
 async function signOut(){await queryClient.cancelQueries();queryClient.clear();await supabase.auth.signOut();await router.navigate({to:'/auth',replace:true});}
 return <header className="site-header"><div className="container header-inner"><Brand/><nav className={open?'main-nav is-open':'main-nav'} aria-label="Main navigation"><Link to="/browse" onClick={()=>setOpen(false)}>Browse items</Link><Link to="/matches" onClick={()=>setOpen(false)}>Smart matches<span className="tiny-star">✦</span></Link><Link to="/how-it-works" onClick={()=>setOpen(false)}>How it works</Link></nav><div className="header-actions">{user?<><Button variant="ghost" size="icon" asChild title="Notifications"><Link className="notification-bell" to="/notifications" aria-label={`Notifications${unread?`, ${unread} unread`:''}`}><Bell/>{unread>0&&<span className="notification-count">{unread>99?'99+':unread}</span>}</Link></Button><Button variant="outline" asChild><Link to="/dashboard">My dashboard<ArrowUpRight/></Link></Button><Button variant="ghost" size="icon" onClick={signOut} title="Sign out"><LogOut/></Button></>:<><Button variant="ghost" asChild className="login-link"><Link to="/auth">Log in</Link></Button><Button asChild><Link to="/auth">Join your campus<ArrowUpRight/></Link></Button></>}<Button className="mobile-menu" variant="ghost" size="icon" title="Open navigation" onClick={()=>setOpen(!open)}><Menu/></Button></div></div></header>;
}
