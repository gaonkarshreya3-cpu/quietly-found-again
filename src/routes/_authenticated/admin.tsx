import {createFileRoute,redirect} from '@tanstack/react-router';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {useState} from 'react';
import {useServerFn} from '@tanstack/react-start';
import {adminData,adminReview} from '@/lib/lostlink.functions';
import {pageHead,adminAccessOptions} from '@/components/lostlink/data';
import {Workspace} from '@/components/lostlink/workspace';
import {Button} from '@/components/ui/button';
import {Empty} from '@/components/lostlink/items';
import {supabase} from '@/integrations/supabase/client';
export const Route=createFileRoute('/_authenticated/admin')({head:()=>pageHead('Administration','Protected LostLink report moderation, claim oversight and activity history.'),loader:async({context})=>{const admin=await context.queryClient.fetchQuery({...adminAccessOptions,staleTime:0});if(!admin)throw redirect({to:'/dashboard'});},component:Admin});
function Admin(){
 const fetch=useServerFn(adminData),review=useServerFn(adminReview);
 const {data,error,isPending}=useQuery({queryKey:['admin'],queryFn:()=>fetch(),refetchInterval:15000});
 const [tab,setTab]=useState('reports'),[message,setMessage]=useState(''),[kind,setKind]=useState('all'),[busy,setBusy]=useState(false);const qc=useQueryClient();
 async function archive(id:string){setBusy(true);const {error}=await supabase.rpc('report_action',{rid:id,act:'archived'});setMessage(error?error.message:'The report has been archived and the action logged.');if(!error)await qc.invalidateQueries();setBusy(false);}
 async function update(id:string,action:'read_notification'|'resolve_flag'){setBusy(true);try{await review({data:{id,action}});setMessage('The update has been saved.');await qc.invalidateQueries();}catch(error){setMessage(error instanceof Error?error.message:'The update could not be saved.');}finally{setBusy(false);}}
 return <Workspace title="Campus command centre.">{isPending?<p>Checking your access…</p>:error?<Empty title="Administrator access required" text="This area is restricted to authorized campus administrators."/>:data?<>
 <div className="summary-grid"><div className="summary-stat tone-blue"><strong>{data.reports.length}</strong><span>Total reports</span></div><div className="summary-stat tone-mint"><strong>{data.reports.filter(r=>r.status==='returned').length}</strong><span>Successful returns</span></div><div className="summary-stat tone-yellow"><strong>{data.flags.filter(f=>!f.resolved).length}</strong><span>Reported concerns</span></div></div>
 <div className="segmented flex-wrap">{['reports','concerns','claims','history','users','notifications'].map(t=><Button key={t} variant={tab===t?'default':'ghost'} onClick={()=>setTab(t)}>{t}</Button>)}</div>{message&&<p role="status" className="form-message">{message}</p>}
 {tab==='reports'?<><select aria-label="Report type" value={kind} onChange={e=>setKind(e.target.value)}><option value="all">All reports</option><option value="lost">Lost reports</option><option value="found">Found reports</option></select>{data.reports.filter(r=>kind==='all'||r.kind===kind).map(r=><div className="activity-row" key={r.id}><div><h3>{r.title}</h3><p>{r.kind} · {r.status} · {r.location}</p></div>{!['returned','archived'].includes(r.status)&&<Button variant="outline" disabled={busy} onClick={()=>archive(r.id)}>Archive</Button>}</div>)}</>
 :tab==='concerns'?data.flags.map(f=><div className="activity-row" key={f.id}><div><h3>{f.reason}</h3><p>{data.reports.find(r=>r.id===f.report_id)?.title??f.report_id} · {f.resolved?'Resolved':'Open'}</p></div><Button variant="outline" disabled={busy} onClick={()=>archive(f.report_id)}>Archive report</Button>{!f.resolved&&<Button variant="outline" disabled={busy} onClick={()=>update(f.id,'resolve_flag')}>Resolve</Button>}</div>)
 :tab==='claims'?data.claims.map(c=><div className="claim-detail" key={c.id}><h3>{data.reports.find(r=>r.id===c.report_id)?.title} <span className="pill">{c.status}</span></h3><p>{c.evidence}</p></div>)
 :tab==='users'?data.users.map(u=><div className="activity-row" key={u.id}><div><h3>{u.email||u.id}</h3><p>Registered {new Date(u.created_at).toLocaleString()} · {u.confirmed?'Confirmed':'Awaiting confirmation'}</p></div></div>)
 :tab==='notifications'?data.notifications.map(n=><div className="activity-row" key={n.id}><div><h3>{n.title}</h3><p>{data.users.find(u=>u.id===n.user_id)?.email??n.user_id} · {new Date(n.created_at).toLocaleString()} · {n.is_read?'Read':'Unread'}</p></div>{!n.is_read&&<Button variant="outline" disabled={busy} onClick={()=>update(n.id,'read_notification')}>Mark as read</Button>}</div>)
 :data.history.map(h=><div className="activity-row" key={h.id}><div><h3>{h.action}</h3><p>{new Date(h.created_at).toLocaleString()} · {h.report_id}</p></div></div>)}</>:null}</Workspace>;
}
