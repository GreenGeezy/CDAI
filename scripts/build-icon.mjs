import {createRequire} from 'node:module';
const sharp=createRequire(new URL('../website/package.json',import.meta.url))('sharp');
await sharp('public/images/infusekit-icon-v3.png').resize(1024,1024).flatten({background:'#173f35'}).png().toFile('ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png');
