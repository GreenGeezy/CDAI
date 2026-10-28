import {Camera,CameraSource,CameraResultType} from '@capacitor/camera';
import {Capacitor} from '@capacitor/core';
export const nativeDevice=()=>Capacitor.isNativePlatform();
const deviceSettings=()=>Capacitor.getPlatform()==='android'?'Android Settings → Apps → InfuseKit → Permissions':'iPhone Settings → Apps → InfuseKit';
let selecting=false;
export async function selectNativePhoto(source:'camera'|'library'):Promise<File>{
 if(selecting)throw Error('Photo selection cancelled.');
 selecting=true;
 try{
  if(source==='camera'){
   let permission=await Camera.checkPermissions();
   if(permission.camera==='prompt'||permission.camera==='prompt-with-rationale')permission=await Camera.requestPermissions({permissions:['camera']});
   if(permission.camera==='denied')throw Error(`Camera access is off. Open ${deviceSettings()} → Camera, then try again.`);
  }
  const photo=await Camera.getPhoto({source:source==='camera'?CameraSource.Camera:CameraSource.Photos,resultType:CameraResultType.Base64,quality:85,correctOrientation:true,saveToGallery:false,width:1280,height:1280,presentationStyle:'fullscreen'});
  if(!photo.base64String)throw Error('No photo selected. Please try again.');
  const bytes=Uint8Array.from(atob(photo.base64String),c=>c.charCodeAt(0));
  const format=photo.format==='png'?'png':'jpeg';
  return new File([bytes],`pantry.${format}`,{type:`image/${format}`});
 }catch(error){
  const message=error instanceof Error?error.message:String(error);
  if(/cancel/i.test(message))throw Error('Photo selection cancelled.');
  if(/permission|access is off/i.test(message))throw Error(source==='camera'?`Camera access is off. Open ${deviceSettings()} → Camera, then try again.`:`Photo access is off. Open ${deviceSettings()} and check photo access, then try again.`);
  throw Error(`Could not ${source==='camera'?'take':'open'} the photo. ${message}`);
 }finally{selecting=false}
}
