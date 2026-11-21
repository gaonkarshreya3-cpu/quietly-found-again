import {createFileRoute,Link} from '@tanstack/react-router';
import {useSuspenseQuery,useQueryClient} from '@tanstack/react-query';
import {personalOptions,pageHead} from '@/components/lostlink/data';
import {Workspace} from '@/components/lostlink/workspace';
import {Empty} from '@/components/lostlink/items';
import {Button} from '@/components/ui/button';
import {supabase} from '@/integrations/supabase/client';
import {Bell,Check} from 'lucide-react';
import {toast} from 'sonner';
export const Route=createFileRoute('/_authenticated/notifications')({head:()=>pageHead('My notifications','Follow private claim updates and campus return activity.'),loader:({context})=>context.queryClient.ensureQueryData(personalOptions),component:Notifications});
function Notifications(){const {data}=useSuspenseQuery(personalOptions);const qc=useQueryClient();async function read(id:string){const {error}=await supabase.from('notifications').update({is_read:true}).eq('id',id);if(error)toast.error('Could not mark this notification as read.');else await Promise.all([qc.invalidateQueries({queryKey:['personal']}),qc.invalidateQueries({queryKey:['unread-notifications']})]);}return <Workspace title="A little heads-up.">{data.notifications.length?<div className="activity-list">{data.notifications.map(n=><div key={n.id} className="activity-row"><Bell size={20}/><div><h3>{n.title}</h3><p>{new Date(n.created_at).toLocaleString()}</p></div>{n.claim_id?<Button variant="outline" asChild><Link to="/claims">View claim</Link></Button>:n.report_id?<Button variant="outline" asChild><Link to="/items/$id" params={{id:n.report_id}}>View report</Link></Button>:null}{!n.is_read&&<Button variant="ghost" title="Mark as read" size="icon" onClick={()=>read(n.id)}><Check/></Button>}</div>)}</div>:<Empty title="All quiet for now" text="We’ll let you know when a claim or return needs your attention."/>}</Workspace>}
