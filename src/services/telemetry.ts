import {Capacitor} from '@capacitor/core';
export function notifyFunnel(event:string){
 if(Capacitor.isNativePlatform())window.dispatchEvent(new CustomEvent('infusekit-funnel',{detail:{event,platform:Capacitor.getPlatform()}}));
}
