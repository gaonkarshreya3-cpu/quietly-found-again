import type { Database } from '@/integrations/supabase/types';
export type Report = Database['public']['Tables']['reports']['Row'];
export const categories = ['Electronics','Books & notebooks','ID cards','Wallets & purses','Keys','Stationery','Clothing & accessories','Bags','Jewellery','Other'];
export const locations = ['Main building','Library','Canteen','Computer laboratories','Classrooms','Auditorium','Sports ground','Parking area','Seminar halls','Department offices'];
export const weights = { category:25,name:20,color:15,description:15,location:15,date:10 };
const words = (s:string) => new Set(s.toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(Boolean));
const similarity = (a:string,b:string) => { const x=words(a),y=words(b); const union=new Set([...x,...y]); return union.size ? [...x].filter(v=>y.has(v)).length/union.size : 0; };
export function matchReports(a:Report,b:Report,w=weights) {
 if(a.id===b.id || a.kind===b.kind || a.category!==b.category || a.status!=='active' || b.status!=='active' || a.owner_id===b.owner_id) return null;
 const lost=a.kind==='lost'?a:b,found=a.kind==='found'?a:b;
 const days=(Date.parse(found.event_date)-Date.parse(lost.event_date))/86400000;
 if(days < -1) return null;
 const attrs=[{label:'Category',weight:w.category,score:1},{label:'Item name',weight:w.name,score:similarity(a.title,b.title)},{label:'Colour',weight:w.color,score:a.color&&b.color?similarity(a.color,b.color):null},{label:'Description',weight:w.description,score:similarity(a.description,b.description)},{label:'Location',weight:w.location,score:a.location===b.location?1:0},{label:'Date',weight:w.date,score:Math.max(0,1-Math.abs(days)/14)}];
 const eligible=attrs.filter(v=>v.score!==null); const total=eligible.reduce((sum,v)=>sum+v.weight,0);
 const score=total?Math.round(eligible.reduce((sum,v)=>sum+(v.score??0)*v.weight,0)/total*100):0;
 return {score,group:score>=75?'High potential match':score>=45?'Possible match':'Low similarity',matches:eligible.filter(v=>(v.score??0)>=.5).map(v=>v.label),differences:eligible.filter(v=>(v.score??0)<.5).map(v=>v.label),lost,found};
}
export function validateImage(file:File) { return !['image/jpeg','image/png','image/webp'].includes(file.type)?'Use a JPG, PNG or WebP image.':file.size>5*1024*1024?'Images must be 5 MB or smaller.':null; }
export const shortId=(id:string)=>`LL-${id.slice(0,8).toUpperCase()}`;
export function bothConfirmed(finder:boolean,claimant:boolean){return finder&&claimant;}
