import {App} from '@capacitor/app';
import {Capacitor} from '@capacitor/core';

// Places an App Store event or product page may open. Anything else is ignored.
export type LinkTarget={page:'library'|'calculator';tag?:string;diet?:string};
const targets:Record<string,LinkTarget>={
 'lower-sugar':{page:'library',tag:'Lower sugar',diet:'Lower sugar'},
 butter:{page:'library',tag:'Preparation'},
 calculator:{page:'calculator'},
};
export function targetFor(link:string):LinkTarget|null{
 const name=/^infusekit:\/\/([a-z-]{1,30})\/?$/i.exec(link.trim())?.[1].toLowerCase();
 return name&&Object.prototype.hasOwnProperty.call(targets,name)?targets[name]:null;
}
const openedKey='infusekit-opened-link';
export function watchLinks(open:(target:LinkTarget)=>void){
 if(Capacitor.getPlatform()!=='ios')return()=>{};
 let live=true;
 const take=(link?:string)=>{const target=live&&link?targetFor(link):null;if(target)open(target)};
 // The launch link stays the same after a reload, so it is only followed once.
 App.getLaunchUrl().then(result=>{
  if(!live||!result?.url)return;
  try{if(sessionStorage.getItem(openedKey)===result.url)return;sessionStorage.setItem(openedKey,result.url)}catch{}
  take(result.url);
 }).catch(()=>{});
 const listener=App.addListener('appUrlOpen',event=>take(event.url));
 listener.catch(()=>{});
 return()=>{live=false;listener.then(handle=>handle.remove()).catch(()=>{})};
}
