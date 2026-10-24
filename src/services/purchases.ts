import {Purchases} from '@revenuecat/purchases-capacitor';
import {nativeIOS} from './apple';
let configured=false;
let customer:string|undefined;
let queue:Promise<void>=Promise.resolve();
export function identifyPurchases(userId?:string){
 const task=queue.catch(()=>{}).then(async()=>{
  if(!nativeIOS())throw Error('Purchases are available in the iPhone app.');
  if(!configured){await Purchases.configure({apiKey:'appl_OWDWGQkAzgyyEmjtcZiRRdTSUUA',...(userId?{appUserID:userId}:{})});configured=true;customer=userId;}
  else if(userId&&customer!==userId){if(customer)await Purchases.logOut();customer=undefined;await Purchases.logIn({appUserID:userId});customer=userId;}
 });
 queue=task;return task;
}
export async function resetPurchases(){await queue.catch(()=>{});if(configured&&customer){await Purchases.logOut();customer=undefined;}}
