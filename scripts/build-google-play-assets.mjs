import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
const sharp=createRequire(new URL('../website/package.json',import.meta.url))('sharp');
const root='output/google-play';
await sharp('public/images/infusekit-icon-v3.png').resize(512,512).flatten({background:'#24172e'}).removeAlpha().png().toFile(root+'/icon-512.png');
const artwork=await sharp(root+'/source/feature-culinary.png').resize(1024,500).toBuffer();
const layer=Buffer.from(`<svg width="1024" height="500"><defs><linearGradient id="g"><stop stop-color="#24172e" stop-opacity=".85"/><stop offset="1" stop-color="#24172e" stop-opacity="0"/></linearGradient></defs><rect width="650" height="500" fill="url(#g)"/><g font-family="Arial" fill="#fff9ec"><text x="56" y="119" fill="#ceef69" font-size="25" font-weight="700">INFUSEKIT</text><text x="53" y="215" font-size="53" font-weight="700">Homemade edibles.</text><text x="53" y="280" font-size="53" font-weight="700">Made your way.</text><text x="56" y="342" font-size="22">Simple recipes. Clear batch estimates.</text></g></svg>`);
await sharp(artwork).composite([{input:layer}]).removeAlpha().png().toFile(root+'/feature-1024x500.png');
const densities={mdpi:48,hdpi:72,xhdpi:96,xxhdpi:144,xxxhdpi:192};
for(const [density,size] of Object.entries(densities)){
 const dir='android/app/src/main/res/mipmap-'+density;await fs.mkdir(dir,{recursive:true});
 for(const name of ['ic_launcher.png','ic_launcher_round.png'])await sharp('public/images/infusekit-icon-v3.png').resize(size,size).png().toFile(dir+'/'+name);
 await sharp('public/images/infusekit-icon-v3.png').resize(size,size).extend({top:Math.round(size*.625),bottom:Math.round(size*.625),left:Math.round(size*.625),right:Math.round(size*.625),background:'#24172e'}).resize(Math.round(size*2.25),Math.round(size*2.25)).png().toFile(dir+'/ic_launcher_foreground.png');
}
console.log('Play icon, feature graphic and launcher icons generated.');
