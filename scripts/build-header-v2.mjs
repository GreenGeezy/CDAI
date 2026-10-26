import {createRequire} from 'node:module';
const sharp=createRequire(new URL('../website/package.json',import.meta.url))('sharp');
const width=3840,height=1646;
const art=await sharp('output/app-store/source/infusekit-culinary-campaign.png').resize(width,height,{fit:'cover',position:'centre'}).toBuffer();
const overlay=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="#21172c" stop-opacity=".65"/><stop offset="1" stop-color="#21172c" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#shade)"/><text x="1920" y="760" text-anchor="middle" font-family="Arial" font-size="182" font-weight="700" letter-spacing="-5" fill="#fff9ec">Homemade edibles.</text></svg>`);
await sharp(art).composite([{input:overlay}]).flatten().removeAlpha().png().toFile('output/app-store/infusekit-header-v2.png');
console.log('Header: 3840 × 1646, RGB, opaque');
