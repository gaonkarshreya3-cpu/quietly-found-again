import {describe,it,expect} from 'vitest';
import {matchReports,weights,validateImage,bothConfirmed,type Report} from '@/lib/lostlink';
const report=(extra:Partial<Report>={}):Report=>({id:'lost',owner_id:'one',kind:'lost',title:'Blue backpack',category:'Bags',color:'Blue',description:'Canvas bag with laptop compartment',location:'Library',event_date:'2026-11-18',image_path:null,status:'active',created_at:'2026-11-18',updated_at:'2026-11-18',...extra});
const found=report({id:'found',owner_id:'two',kind:'found'});
describe('LostLink matching rules',()=>{
 it('uses the specified 25/20/15/15/15/10 weights',()=>expect(weights).toEqual({category:25,name:20,color:15,description:15,location:15,date:10}));
 it('only matches lost against found',()=>expect(matchReports(report(),report({id:'another',owner_id:'two'}))).toBeNull());
 it('does not match itself',()=>expect(matchReports(report(),report())).toBeNull());
 it('excludes closed and withdrawn reports',()=>{expect(matchReports(report({status:'withdrawn'}),found)).toBeNull();expect(matchReports(report(),report({...found,status:'returned'}))).toBeNull();});
 it('excludes incompatible categories',()=>expect(matchReports(report(),report({...found,category:'Keys'}))).toBeNull());
 it('normalizes text and scores identical compatible attributes at 100',()=>expect(matchReports(report({title:'BLUE Backpack!'}),found)?.score).toBe(100));
 it('does not penalize missing optional colours',()=>expect(matchReports(report({color:''}),found)?.score).toBe(100));
 it('does not match found dates before the loss',()=>expect(matchReports(report(),report({...found,event_date:'2026-11-01'}))).toBeNull());
});
describe('Upload and return rules',()=>{
 it('rejects unsupported uploads',()=>expect(validateImage(new File(['abc'],'bad.svg',{type:'image/svg+xml'}))).toBe('Use a JPG, PNG or WebP image.'));
 it('rejects images larger than 5 MB',()=>expect(validateImage(new File([new Uint8Array(5*1024*1024+1)],'big.png',{type:'image/png'}))).toBe('Images must be 5 MB or smaller.'));
 it('requires confirmations from both parties',()=>{expect(bothConfirmed(true,false)).toBe(false);expect(bothConfirmed(false,true)).toBe(false);expect(bothConfirmed(true,true)).toBe(true);});
});
