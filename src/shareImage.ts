import type {Card} from './shareContent';
const W=1080,H=1350,pad=72;
const ink='#1d2c22',green='#214d39',cream='#fffdf6',lime='#dff0bb',muted='#55644f';
const head='"Manrope Variable",sans-serif',body='"DM Sans Variable",sans-serif';
type C=CanvasRenderingContext2D;
const load=(src:string)=>new Promise<HTMLImageElement|null>(done=>{const i=new Image();i.onload=()=>done(i);i.onerror=()=>done(null);i.src=src});
export function wrap(c:Pick<C,'measureText'>,text:string,width:number,max:number):string[]{
 const lines:string[]=[];let line='';
 for(const word of text.split(/\s+/)){
  const next=line?line+' '+word:word;
  if(line&&c.measureText(next).width>width){lines.push(line);line=word}else line=next;
 }
 if(line)lines.push(line);
 if(lines.length<=max)return lines;
 let last=lines[max-1];
 while(last&&c.measureText(last+'…').width>width)last=last.slice(0,-1);
 return [...lines.slice(0,max-1),last.replace(/[\s·,]+$/,'')+'…'];
}
function text(c:C,value:string,x:number,y:number,font:string,color:string,width=W-pad*2,max=1,gap=1.25):number{
 c.font=font;c.fillStyle=color;c.textBaseline='alphabetic';
 const size=Number(font.match(/(\d+)px/)![1]);
 for(const line of wrap(c,value,width,max)){c.fillText(line,x,y+size*.82);y+=size*gap}
 return y;
}
function box(c:C,x:number,y:number,w:number,h:number,r:number,color:string){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()}
function cover(c:C,image:HTMLImageElement,x:number,y:number,w:number,h:number,r=0){
 const scale=Math.max(w/image.width,h/image.height),sw=w/scale,sh=h/scale;
 c.save();c.beginPath();c.roundRect(x,y,w,h,r);c.clip();
 c.drawImage(image,(image.width-sw)/2,(image.height-sh)/2,sw,sh,x,y,w,h);c.restore();
}
function footer(c:C,icon:HTMLImageElement|null,qr:HTMLImageElement|null,line:string){
 const y=H-206;c.fillStyle='#e8eedd';c.fillRect(0,y,W,206);
 if(icon)cover(c,icon,pad,y+48,110,110,26);
 text(c,'InfuseKit',pad+138,y+56,`800 46px ${head}`,green);
 text(c,line,pad+138,y+116,`500 29px ${body}`,muted,590);
 if(qr){box(c,W-pad-174,y+16,174,174,18,'#ffffff');c.imageSmoothingEnabled=false;c.drawImage(qr,W-pad-167,y+23,160,160);c.imageSmoothingEnabled=true}
}
// Draws a card as a JPEG data address, or null when the device cannot.
export async function drawCard(card:Card):Promise<string|null>{
 try{
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  const c=canvas.getContext('2d');if(!c||typeof c.roundRect!=='function')return null;
  const [photo,icon,qr]=await Promise.all([card.tile!==undefined&&card.tile>=0?load(`/images/recipes/${card.tile}.jpg`):null,load('/images/infusekit-icon-v3.png'),load('/images/app-link.png'),document.fonts.load(`800 60px ${head}`),document.fonts.load(`600 30px ${body}`)]);
  c.imageSmoothingQuality='high';c.fillStyle=cream;c.fillRect(0,0,W,H);
  if(card.kind==='recipe')drawRecipe(c,card,photo);else drawLabel(c,card,photo);
  footer(c,icon,qr,card.kind==='recipe'?'Recipes and THC & CBD calculator':'Make a label for your own batch');
  return canvas.toDataURL('image/jpeg',.9);
 }catch{return null}
}
function drawRecipe(c:C,card:Card,photo:HTMLImageElement|null){
 const top=photo?560:150;
 if(photo)cover(c,photo,0,0,W,top);else{c.fillStyle=green;c.fillRect(0,0,W,top);text(c,'Cleaner edibles, made at home',pad,52,`800 46px ${head}`,'#ffffff')}
 let y=text(c,card.title,pad,top+48,`800 68px ${head}`,ink,W-pad*2,2,1.12)+18;
 c.font=`700 30px ${body}`;let x=pad;
 for(const pill of card.pills){const w=c.measureText(pill).width+52;if(x+w>W-pad)break;box(c,x,y,w,58,29,lime);c.fillStyle=green;c.textBaseline='middle';c.fillText(pill,x+26,y+31);x+=w+14}
 if(card.pills.length)y+=84;
 if(card.facts.length)y=text(c,card.facts.join('  ·  '),pad,y,`700 34px ${body}`,green)+14;
 const room=H-206-36-y-(card.allergens?48:0);
 if(photo)y=text(c,card.ingredients.join(' · '),pad,y,`500 31px ${body}`,muted,W-pad*2,Math.max(1,Math.floor(room/40)),1.3)+8;
 else{const rows=Math.max(2,Math.floor(room/56)),fits=card.ingredients.length<=rows,shown=fits?card.ingredients:card.ingredients.slice(0,rows-1);y+=12;for(const item of shown)y=text(c,'•  '+item,pad,y,`500 36px ${body}`,ink,W-pad*2,1,1.55);if(!fits)y=text(c,'+ '+(card.ingredients.length-shown.length)+' more',pad,y,`600 34px ${body}`,muted,W-pad*2,1,1.55);y+=8}
 if(card.allergens)text(c,card.allergens,pad,y,`700 29px ${body}`,ink);
}
function drawLabel(c:C,card:Card,photo:HTMLImageElement|null){
 c.fillStyle=green;c.fillRect(0,0,W,150);
 text(c,'CONTAINS CANNABIS',pad,50,`800 56px ${head}`,'#ffffff');
 const side=photo?250:0;
 if(photo)cover(c,photo,W-pad-side,196,side,side,34);
 let y=text(c,card.title,pad,200,`800 62px ${head}`,ink,W-pad*2-(side?side+36:0),3,1.12)+14;
 y=Math.max(text(c,card.facts.join('  ·  '),pad,y,`600 32px ${body}`,muted,W-pad*2-(side?side+36:0),2,1.3),photo?196+side:0)+36;
 const w=(W-pad*2-28)/2;
 card.numbers.forEach(([name,value],i)=>{const x=pad+i*(w+28);box(c,x,y,w,206,32,lime);text(c,name,x+34,y+32,`600 32px ${body}`,green,w-60);let size=74;c.font=`800 ${size}px ${head}`;while(size>40&&c.measureText(value).width>w-64){size-=4;c.font=`800 ${size}px ${head}`}text(c,value,x+34,y+92,`800 ${size}px ${head}`,green,w-50)});
 y=text(c,card.numbersNote,pad,y+226,`500 27px ${body}`,muted,W-pad*2,2,1.3)+18;
 const end=H-206-118;
 y=text(c,card.ingredients.join(' · '),pad,y,`500 30px ${body}`,ink,W-pad*2,Math.max(1,Math.min(6,Math.floor((end-y-(card.allergens?48:0))/39))),1.3)+8;
 if(card.allergens)text(c,card.allergens,pad,y,`700 30px ${body}`,ink);
 text(c,'Adults 21+ only. Keep away from children and pets. Not a lab test.',pad,H-206-76,`700 29px ${body}`,'#9a3b22',W-pad*2,1);
}
