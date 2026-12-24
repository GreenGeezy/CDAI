export const ANNUAL_PRODUCT='com.agcomsolutions.infusekit.pro.annual';
export const WEEKLY_PRODUCT='com.agcomsolutions.infusekit.pro.weekly';

export type Info={entitlements?:{active?:{pro?:{
 productIdentifier:string;isActive:boolean;expirationDateMillis?:number|null;expirationDate?:string|null;
}}}};

// The store supplies the end date for both trial and paid periods. Turning off
// auto-renewal does not revoke the remaining time in the current period.
export function activeUntil(info:Info|null|undefined,now:number){
 const access=info?.entitlements?.active?.pro;
 if(!access?.isActive||![ANNUAL_PRODUCT,WEEKLY_PRODUCT].includes(access.productIdentifier))return 0;
 const end=access.expirationDateMillis??Date.parse(access.expirationDate??'');
 return Number.isFinite(end)&&end>now?end:0;
}

export function screenFor(request:string,adult:boolean,subscribed:boolean){
 if(!adult)return 'welcome';
 if(!subscribed)return ['goals','first'].includes(request)?request:'paywall';
 return ['welcome','adult','goals','first'].includes(request)?'create':request;
}
