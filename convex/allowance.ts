export type Usage = {status:'pending'|'success'|'failed';createdAt:number};
export type Access = {expiresAt:number;trial:boolean;trialStartedAt?:number}|null;
export function allowance(history:Usage[],access:Access,now:number){
 const active=access!==null&&Number.isFinite(access.expiresAt)&&access.expiresAt>now;
 const limit=active?(access.trial?3:20):0;
 const since=active?(access.trial?(access.trialStartedAt??0):now-30*86400000):0;
 const used=history.filter(row=>row.createdAt>=since&&(row.status==='success'||row.status==='pending')).length;
 return {limit,used,remaining:Math.max(0,limit-used)};
}
