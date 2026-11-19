import {createFileRoute,Link} from '@tanstack/react-router';
import {useSuspenseQuery} from '@tanstack/react-query';
import {personalOptions,pageHead} from '@/components/lostlink/data';
import {Workspace} from '@/components/lostlink/workspace';
import {ItemCard,Empty} from '@/components/lostlink/items';
import {Button} from '@/components/ui/button';
import {Plus} from 'lucide-react';
export const Route=createFileRoute('/_authenticated/reports')({head:()=>pageHead('My reports','View and track all your lost and found reports, including archived and withdrawn items.'),loader:({context})=>context.queryClient.ensureQueryData(personalOptions),component:()=>{const {data}=useSuspenseQuery(personalOptions);return <Workspace title="Your little things."><div className="quick-actions"><Button asChild><Link to="/report" search={{kind:'lost'}}><Plus/>Add a report</Link></Button></div>{data.reports.length?<div className="item-grid">{data.reports.map(r=><ItemCard key={r.id} report={r}/>)}</div>:<Empty title="No reports just yet" text="Lost something or found a little treasure? Your reports will live here."/>}</Workspace>}});
