import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
const sharp=createRequire(new URL('../website/package.json',import.meta.url))('sharp');
const root='output/google-play';
const items=[['03-welcome.png','Your first edible.','Made by you.'],['01-recipe.png','Simple recipes.','A clear place to start.'],['02-estimates.png','Your batch.','Clearly estimated.'],['04-tour.png','From ingredients','to something good.']];
const manifest=[];
for(const size of [7,10]){
 for(let i=0;i<items.length;i++){
  const [source,line1,line2]=items[i],path=`source/tablet${size}/${source}`,raw=await fs.readFile(`${root}/${path}`),meta=await sharp(raw).metadata();
  // The emulator camera includes the physical phone display's black letterbox.
  // Preserve the entire overridden tablet display, removing only those bars.
  const h=Math.round(meta.width*1.6),top=Math.round((meta.height-h)/2);
  const screen=await sharp(raw).extract({left:0,top,width:meta.width,height:h}).resize(780,1248).png().toBuffer();
  const bg=Buffer.from(`<svg width="1080" height="1920"><rect width="1080" height="1920" fill="#24172e"/><g font-family="Arial"><text x="70" y="83" font-size="24" font-weight="700" letter-spacing="5" fill="#ceef69">INFUSEKIT</text><text x="1010" y="83" text-anchor="end" font-size="23" fill="#d8ccdf">${size}-INCH TABLET</text><text x="70" y="190" font-size="76" font-weight="700" letter-spacing="-3" fill="#fff9ec">${line1}</text><text x="70" y="278" font-size="76" font-weight="700" letter-spacing="-3" fill="#fff9ec">${line2}</text><text x="74" y="343" font-size="29" fill="#d8ccdf">Your kitchen companion. Room to explore.</text><rect x="70" y="373" width="78" height="5" rx="2" fill="#ceef69"/><rect x="137" y="457" width="806" height="1274" rx="30" fill="#110b18" stroke="#6b5b74" stroke-width="2"/><text x="540" y="1853" text-anchor="middle" font-size="21" fill="#d8ccdf">21+ where lawful · Real Android tablet screen</text></g></svg>`);
  const filename=`tablet${size}-${String(i+1).padStart(2,'0')}.png`;
  await sharp(bg).composite([{input:screen,left:150,top:470}]).removeAlpha().png({compressionLevel:9}).toFile(`${root}/${filename}`);
  manifest.push({filename,width:1080,height:1920,source:path,sourceSha256:crypto.createHash('sha256').update(raw).digest('hex'),headline:`${line1} ${line2}`,emulatedDisplay:size===7?{width:1200,height:1920,density:213}:{width:1600,height:2560,density:240},sourceCrop:{left:0,top,width:meta.width,height:h},provenance:'Real API 36 Android app capture at specified tablet display settings; only black emulator letterbox removed; deterministic framing and typography.'});
 }
 const thumbs=await Promise.all(manifest.filter(x=>x.filename.startsWith(`tablet${size}-`)).map(async(a,i)=>({input:await sharp(`${root}/${a.filename}`).resize(270,480).toBuffer(),left:20+i*290,top:20})));
 await sharp({create:{width:1180,height:520,channels:3,background:'#eae5ed'}}).composite(thumbs).png().toFile(`${root}/tablet${size}-contact-sheet.png`);
}
await fs.writeFile(`${root}/tablet-manifest.json`,JSON.stringify({captured:'2026-10-29',screenshots:manifest},null,2));
console.log('Eight real tablet screenshots and two contact sheets ready.');
