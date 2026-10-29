import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
const sharp=createRequire(new URL('../website/package.json',import.meta.url))('sharp');
const root='output/google-play';
const shots=[
 ['01-welcome.png',['Your first edible.','Made by you.'],'Simple recipes. A clear place to start.'],
 ['02-butter.png',['Start with','butter or oil.'],'Preparation guides for your next batch.'],
 ['03-calculator.png',['Your batch.','Clearly estimated.'],'THC & CBD estimates from your inputs.'],
 ['04-pantry.png',['Your pantry.','New possibilities.'],'Confirm your ingredients. Explore recipe ideas.'],
 ['05-library.png',['Find your kind','of edible.'],'Browse recipes and dietary preferences.'],
 ['06-kitchen.png',['Keep a favourite.','Make it again.'],'Save recipes and batch notes for next time.'],
];
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
const manifest=[];
for(let i=0;i<shots.length;i++){
 const [source,lines,caption]=shots[i];
 const raw=await fs.readFile(`${root}/source/android/${source}`);
 const meta=await sharp(raw).metadata();
 const w=620,h=Math.round(w*meta.height/meta.width),x=230,y=430;
 const bg=Buffer.from(`<svg width="1080" height="1920"><defs><radialGradient id="glow"><stop stop-color="#53415e"/><stop offset="1" stop-color="#24172e"/></radialGradient></defs><rect width="1080" height="1920" fill="#24172e"/><circle cx="960" cy="1480" r="720" fill="url(#glow)"/><g font-family="Arial" fill="#fff9ec"><text x="70" y="83" font-size="24" font-weight="700" letter-spacing="5" fill="#ceef69">INFUSEKIT</text><text x="1010" y="83" text-anchor="end" font-size="23" fill="#d8ccdf">${String(i+1).padStart(2,'0')} / 06</text><text x="70" y="190" font-size="76" font-weight="700" letter-spacing="-3">${esc(lines[0])}</text><text x="70" y="278" font-size="76" font-weight="700" letter-spacing="-3">${esc(lines[1])}</text><text x="74" y="343" font-size="29" fill="#d8ccdf">${esc(caption)}</text><rect x="70" y="373" width="78" height="5" rx="2.5" fill="#ceef69"/><rect x="${x-13}" y="${y-13}" width="${w+26}" height="${h+26}" rx="43" fill="#110b18" stroke="#6b5b74" stroke-width="2"/><text x="540" y="1883" text-anchor="middle" font-size="21" fill="#d8ccdf">21+ where lawful · Real Android app screen</text></g></svg>`);
 const screen=await sharp(raw).resize(w,h).png().toBuffer();
 const name=`phone-${String(i+1).padStart(2,'0')}.png`;
 await sharp(bg).composite([{input:screen,left:x,top:y}]).removeAlpha().png({compressionLevel:9}).toFile(`${root}/${name}`);
 manifest.push({filename:name,width:1080,height:1920,source:`source/android/${source}`,sourceWidth:meta.width,sourceHeight:meta.height,sourceSha256:crypto.createHash('sha256').update(raw).digest('hex'),headline:lines.join(' '),provenance:'Actual Android API 36 emulator capture; deterministic typography and framing. No generated app UI.'});
}
const thumbs=await Promise.all(manifest.map(async(a,i)=>({input:await sharp(`${root}/${a.filename}`).resize(324,576).toBuffer(),left:24+(i%3)*348,top:24+Math.floor(i/3)*600})));
await sharp({create:{width:1068,height:1224,channels:3,background:'#eae5ed'}}).composite(thumbs).png().toFile(`${root}/phone-contact-sheet.png`);
await fs.writeFile(`${root}/screenshot-manifest.json`,JSON.stringify({captured:'2026-10-29',platform:'Android',screenshots:manifest,tabletStatus:'Pending genuine tablet capture and responsive verification'},null,2));
console.log('Six phone screenshots and contact sheet composed.');

