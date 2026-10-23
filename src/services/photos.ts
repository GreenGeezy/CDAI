/** Re-encoding drops source EXIF metadata; uploads must use the returned JPEG. */
export async function preparePantryPhoto(file:File):Promise<string>{
 if(!file.type.startsWith('image/')||file.size>10_000_000)throw new Error('Choose an image under 10 MB.');
 const bitmap=await createImageBitmap(file);
 try{
  if(!bitmap.width||!bitmap.height||bitmap.width*bitmap.height>40_000_000)throw new Error('Choose a smaller image.');
  const scale=Math.min(1,1280/Math.max(bitmap.width,bitmap.height));
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  const context=canvas.getContext('2d');if(!context)throw new Error('Photo preparation is unavailable.');
  context.fillStyle='#fff';context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(bitmap,0,0,canvas.width,canvas.height);
  const data=canvas.toDataURL('image/jpeg',0.8);
  if(data.length>2_000_000)throw new Error('Choose a less detailed or smaller photo.');
  return data;
 }finally{bitmap.close()}
}
