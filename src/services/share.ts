import {Capacitor} from '@capacitor/core';
import {Directory,Filesystem} from '@capacitor/filesystem';
import {Share} from '@capacitor/share';

// The campaign name shows in App Store Connect, Analytics, Campaigns.
export type Campaign='label'|'recipe'|'list'|'friend'|'qr';
export const appLink=(campaign:Campaign)=>'https://apps.apple.com/app/apple-store/id6826289362?pt=127859278&ct='+campaign+'&mt=8';
export type ShareResult='shared'|'cancelled'|'copied'|'failed';
const cancelled=(e:unknown)=>/cancel|abort|dismiss/i.test(e instanceof Error?e.name+' '+e.message:String(e));

// Opens the system share sheet. A picture that cannot be attached never blocks
// the message, and a missing share sheet falls back to the clipboard.
// A label travels alone, because Apple offers Save Image and Print for a picture
// without words. Its name and QR code are part of the picture.
export async function share({title,text,from,image,alone=false,name='infusekit'}:{title:string;text:string;alone?:boolean;from:Campaign;image?:string|null;name?:string}):Promise<ShareResult>{
 const message=text.trim()+'\n\n'+appLink(from);
 if(Capacitor.isNativePlatform()){
  let files:string[]|undefined;
  if(image){
   try{
    const saved=await Filesystem.writeFile({path:name+'.jpg',data:image.slice(image.indexOf(',')+1),directory:Directory.Cache});
    files=[saved.uri];
   }catch{/* Send the words alone. */}
  }
  try{await Share.share({title,dialogTitle:title,...(files&&alone?{}:{text:message}),...(files?{files}:{})});return 'shared'}
  catch(e){if(cancelled(e))return 'cancelled'}
  if(files)try{await Share.share({title,text:message,dialogTitle:title});return 'shared'}catch(e){if(cancelled(e))return 'cancelled'}
 }else if(typeof navigator.share==='function'){
  try{await navigator.share({title,text:message});return 'shared'}catch(e){if(cancelled(e))return 'cancelled'}
 }
 try{await navigator.clipboard.writeText(message);return 'copied'}catch{return 'failed'}
}
