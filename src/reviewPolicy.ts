// Only a finished batch qualifies: a successful device save, or its label just sent.
// StoreKit alone decides whether to show a sheet. No satisfaction or rating data.
const reviewKey='infusekit-review-requested';
const firstUseKey='infusekit-kitchen-first-use';
const release='1.2.0';
type Store=Pick<Storage,'getItem'|'setItem'>;
export function recordKitchenUse(store:Store,now:number){
 try{if(!store.getItem(firstUseKey))store.setItem(firstUseKey,String(now))}catch{}
}
export function canAskForReview(store:Store,now:number,hasPreviousSave:boolean){
 try{
  const first=Number(store.getItem(firstUseKey));
  if(!hasPreviousSave&&!(first>0&&now-first>=86400000))return false;
  const previous=JSON.parse(store.getItem(reviewKey)||'null');
  return !previous||(previous.release!==release&&now-previous.at>=120*86400000);
 }catch{return false}
}
export function scheduleReview(store:Store,hasPreviousSave:boolean,request:()=>Promise<void>){
 if(document.visibilityState!=='visible'||!canAskForReview(store,Date.now(),hasPreviousSave))return ()=>{};
 const events=['pointerdown','keydown','visibilitychange','scroll'];
 const cancel=()=>{
  clearTimeout(timer);
  for(const event of events)document.removeEventListener(event,cancel,true);
  window.removeEventListener('pagehide',cancel);
 };
 const timer=setTimeout(()=>{
  cancel();
  if(document.visibilityState!=='visible'||!canAskForReview(store,Date.now(),hasPreviousSave))return;
  try{
   store.setItem(reviewKey,JSON.stringify({release,at:Date.now()}));
   void request().catch(()=>{});
  }catch{/* An unavailable review service must never block a saved recipe. */}
 },2400);
 for(const event of events)document.addEventListener(event,cancel,true);
 window.addEventListener('pagehide',cancel);
 return cancel;
}
