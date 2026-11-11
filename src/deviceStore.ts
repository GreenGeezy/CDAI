// Saved recipes and batches live on this device under one key. There is no
// InfuseKit account, so nothing here is ever keyed to, or merged by, a
// subscription or a restore.
export const DEVICE_COLLECTION='infusekit-batches-device';
type Row={id:string};
type Store=Pick<Storage,'getItem'|'setItem'>;
function rows(store:Store,key:string):Row[]{
 try{const value=JSON.parse(store.getItem(key)||'[]');return Array.isArray(value)?value.filter(row=>row&&typeof row.id==='string'):[]}catch{return []}
}
// Reads the device collection, folding in recipes saved by earlier builds that
// kept separate lists per signed-in owner and for guests.
export function loadCollection<T extends Row>(store:Store):T[]{
 if(store.getItem(DEVICE_COLLECTION)!==null)return rows(store,DEVICE_COLLECTION) as T[];
 const last=store.getItem('infusekit-last-owner');
 const merged:Row[]=[];const seen=new Set<string>();
 for(const key of [...(last&&last!=='guest'?['infusekit-batches-'+last]:[]),'infusekit-batches-guest'])for(const row of rows(store,key))if(!seen.has(row.id)){seen.add(row.id);merged.push(row)}
 try{store.setItem(DEVICE_COLLECTION,JSON.stringify(merged))}catch{/* read-only storage still returns the merged list */}
 return merged as T[];
}
export function storeCollection(store:Store,next:Row[]){store.setItem(DEVICE_COLLECTION,JSON.stringify(next))}
// Removes everything InfuseKit stored on this device.
export function clearDevice(store:Pick<Storage,'removeItem'|'key'|'length'>){
 const keys:string[]=[];for(let i=0;i<store.length;i++){const key=store.key(i);if(key&&key.startsWith('infusekit-'))keys.push(key)}
 for(const key of keys)store.removeItem(key);
}
