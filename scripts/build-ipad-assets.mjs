import {createRequire} from 'node:module';
import fs from 'node:fs/promises';
const sharp=createRequire(new URL('../website/package.json',import.meta.url))('sharp');
const dir='output/app-store/ipad-2064x2752';await fs.mkdir(dir,{recursive:true});
const entries=[['01-first-edible','recipe','Your first edible. Made by you.'],['02-butter-and-oil','preparation','Start with butter or oil.'],['03-batch-estimates','estimates','Your batch. Clearly estimated.'],['04-pantry-recipes','pantry','Your pantry. New possibilities.'],['05-your-preferences','diets','Find your kind of edible.'],['06-make-again','kitchen','Keep a favorite. Make it again.']];
for(const [name,screen,title] of entries){
 const bg=screen==='estimates'?'#D5EE88':'#24172E',fg=screen==='estimates'?'#24172E':'#FFF9EC';
 const svg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="2064" height="2752"><rect width="2064" height="2752" fill="${bg}"/><text x="120" y="120" font-family="Arial" font-size="42" fill="${fg}" letter-spacing="5">INFUSEKIT</text><text x="115" y="260" font-family="Arial" font-size="98" font-weight="700" letter-spacing="-3" fill="${fg}">${title}</text></svg>`);
 const screenImage=await sharp('output/app-store/source-ipad/'+screen+'.png').resize(1776,2368).png().toBuffer();
 await sharp(svg).composite([{input:screenImage,left:144,top:340}]).flatten().removeAlpha().png().toFile(dir+'/infusekit-'+name+'.png');
}
const thumbs=await Promise.all(entries.map(async([n],i)=>({input:await sharp(dir+'/infusekit-'+n+'.png').resize(310,413).toBuffer(),left:i*320,top:0})));
await sharp({create:{width:1910,height:413,channels:3,background:'#eee'}}).composite(thumbs).png().toFile('output/app-store/infusekit-ipad-overview.png');
