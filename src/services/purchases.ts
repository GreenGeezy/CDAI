import {Purchases} from '@revenuecat/purchases-capacitor';
import {nativeAndroid,nativeStore} from './platform';
let configured=false;
let customer:string|undefined;
let queue:Promise<void>=Promise.resolve();
export function identifyPurchases(userId?:string){
 const task=queue.catch(()=>{}).then(async()=>{
  if(!nativeStore())throw Error('Purchases are available in the mobile app.');
  const apiKey=nativeAndroid()?import.meta.env.VITE_REVENUECAT_ANDROID_KEY:(import.meta.env.VITE_REVENUECAT_IOS_KEY||'appl_OWDWGQkAzgyyEmjtcZiRRdTSUUA');
  if(!apiKey||!apiKey.startsWith(nativeAndroid()?'goog_':'appl_'))throw Error('Store configuration is unavailable.');
  if(!configured){await Purchases.configure({apiKey,...(userId?{appUserID:userId}:{})});configured=true;customer=userId;}
  else if(userId&&customer!==userId){if(customer)await Purchases.logOut();customer=undefined;await Purchases.logIn({appUserID:userId});customer=userId;}
 });
 queue=task;return task;
}
export function resetPurchases(){const task=queue.catch(()=>{}).then(async()=>{if(configured&&customer){await Purchases.logOut();customer=undefined;}});queue=task;return task;}
