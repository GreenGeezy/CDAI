import {Camera,CameraSource,CameraResultType} from '@capacitor/camera';
import {Capacitor} from '@capacitor/core';
export const nativeDevice=()=>Capacitor.isNativePlatform();
export async function selectNativePhoto(source:'camera'|'library'):Promise<File>{
 const photo=await Camera.getPhoto({source:source==='camera'?CameraSource.Camera:CameraSource.Photos,resultType:CameraResultType.Uri,quality:85,correctOrientation:true,saveToGallery:false,width:1280,height:1280});
 if(!photo.webPath)throw new Error('No photo selected.');
 const response=await fetch(photo.webPath);const blob=await response.blob();
 return new File([blob],'pantry.jpg',{type:blob.type||'image/jpeg'});
}
