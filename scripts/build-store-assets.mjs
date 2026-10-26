import {createRequire} from 'node:module';
import fs from 'node:fs/promises';
const sharp=createRequire(new URL('../website/package.json',import.meta.url))('sharp');
const root='output/app-store';
const svg=(w,h,body)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`);
const esc=s=>s.replaceAll('&','&amp;');
const text=(s,x,y,size,color,weight=700)=>`<text x="${x}" y="${y}" font-family="Arial" font-size="${size}" font-weight="${weight}" letter-spacing="-2" fill="${color}">${esc(s)}</text>`;
const specs=[
 ['01-first-edible','recipe',['Your first edible.','Made by you.'],'Simple recipes. Clear steps.','#24172E','#FFF9EC','#CEEF69'],
 ['02-butter-and-oil','preparation',['Start with','butter or oil.'],'Preparation guides, built in.','#F5F0E6','#24172E','#315C48'],
 ['03-batch-estimates','estimates',['Your batch.','Clearly estimated.'],'THC & CBD, from your inputs.','#D5EE88','#24172E','#315C48'],
 ['04-pantry-recipes','pantry',['Your pantry.','New possibilities.'],'Photo → ingredients → recipe ideas.','#24172E','#FFF9EC','#CEEF69'],
 ['05-your-preferences','diets',['Find your','kind of edible.'],'Vegan, keto & more recipe options.','#F5F0E6','#24172E','#315C48'],
 ['06-make-again','kitchen',['Keep a favorite.','Make it again.'],'Your recipes and batch notes, together.','#24172E','#FFF9EC','#CEEF69']
];
await fs.mkdir(root+'/iphone-1206x2622',{recursive:true});
await fs.mkdir(root+'/iphone-1320x2868',{recursive:true});
for(const [name,screen,lines,sub,bg,fg,accent] of specs){
 const w=1206,h=2622;
 const layout=svg(w,h,`<rect width="100%" height="100%" fill="${bg}"/><circle cx="1150" cy="1850" r="740" fill="${accent}" opacity=".09"/>${text('INFUSEKIT',82,100,34,accent)}${text(lines[0],76,240,98,fg)}${text(lines[1],76,350,98,fg)}${text(sub,80,435,38,fg,400)}<rect x="108" y="516" width="990" height="2070" rx="72" fill="#000" opacity=".14"/><rect x="118" y="508" width="970" height="2050" rx="60" fill="#FFF9EC"/>`);
 const image=await sharp(root+'/source/'+screen+'.png').resize(936,2026).composite([{input:svg(936,2026,'<rect width="936" height="2026" rx="44" fill="white"/>'),blend:'dest-in'}]).png().toBuffer();
 const final=await sharp(layout).composite([{input:image,left:135,top:520}]).flatten({background:bg}).removeAlpha().png().toBuffer();
 await fs.writeFile(root+'/iphone-1206x2622/infusekit-'+name+'.png',final);
 await sharp(final).resize(1320,2868,{fit:'fill'}).removeAlpha().png().toFile(root+'/iphone-1320x2868/infusekit-'+name+'.png');
}
for(const [name,w,h] of [['header',3840,1646],['search',3840,2560]]){
 const art=await sharp(root+'/source/infusekit-culinary-campaign.png').resize(w,h,{fit:'cover',position:'centre'}).toBuffer();
 const x=180,y=name==='header'?480:530,size=name==='header'?205:225;
 const layer=svg(w,h,`<defs><linearGradient id="shade"><stop stop-color="#21172C" stop-opacity=".97"/><stop offset=".55" stop-color="#21172C" stop-opacity=".5"/><stop offset="1" stop-color="#21172C" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#shade)"/>${text('infusekit',x,y-180,95,'#D5EE88')}${text('Homemade edibles.',x,y,size,'#FFF9EC')}${text('Your kind of kitchen.',x,y+size*1.12,size*.72,'#FFF9EC')}`);
 await sharp(art).composite([{input:layer}]).flatten().removeAlpha().png().toFile(root+'/infusekit-'+name+'.png');
}
const thumbs=[];for(let i=0;i<specs.length;i++)thumbs.push({input:await sharp(root+'/iphone-1206x2622/infusekit-'+specs[i][0]+'.png').resize(241,524).toBuffer(),left:i*255,top:0});
await sharp({create:{width:1516,height:524,channels:3,background:'#e8e4de'}}).composite(thumbs).png().toFile(root+'/infusekit-screenshot-overview.png');
const files=await fs.readdir(root+'/iphone-1206x2622');for(const f of files){const m=await sharp(root+'/iphone-1206x2622/'+f).metadata();console.log(f,m.width,m.height,m.channels,m.hasAlpha)}
