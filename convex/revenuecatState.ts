export const PRO_ENTITLEMENT = 'entl4f1cb2815e';
type ActiveEntitlement = {entitlement_id:string;expires_at:number|null};
type Subscription = {gives_access:boolean;status:string;current_period_starts_at:number;entitlements:{items:{id:string}[]}};
export function verifiedAccess(entitlements:ActiveEntitlement[],subscriptions:Subscription[],now:number){
 const pro=entitlements.find(item=>item.entitlement_id===PRO_ENTITLEMENT);
 // InfuseKit only sells expiring subscriptions; never infer lifetime access.
 const expiresAt=pro&&typeof pro.expires_at==='number'&&Number.isFinite(pro.expires_at)?pro.expires_at:0;
 const active=expiresAt>now;
 const matching=subscriptions.filter(item=>item.gives_access&&item.entitlements?.items?.some(e=>e.id===PRO_ENTITLEMENT));
 const paid=matching.some(item=>item.status!=='trialing');
 const trial=active&&!paid&&matching.some(item=>item.status==='trialing');
 const starts=matching.filter(item=>item.status==='trialing').map(item=>item.current_period_starts_at).filter(Number.isFinite);
 return {active,expiresAt,trial,...(trial&&starts.length?{trialStartedAt:Math.min(...starts)}:{})};
}
