import {execFileSync} from 'node:child_process';
import {generateKeyPair,exportPKCS8,exportJWK} from 'jose';
const cli='node_modules/convex/bin/main.js';
const run=args=>execFileSync(process.execPath,[cli,...args],{encoding:'utf8',stdio:['pipe','pipe','pipe']});
const existing=run(['env','list','--prod']);
async function set(name,value){execFileSync(process.execPath,[cli,'env','set',name,'--prod'],{input:value+'\n',encoding:'utf8',stdio:['pipe','pipe','pipe']});console.log('Configured production '+name);}
if(!existing.includes('JWT_PRIVATE_KEY')&&!existing.includes('JWKS')){
 const pair=await generateKeyPair('RS256',{extractable:true});
 await set('JWT_PRIVATE_KEY',(await exportPKCS8(pair.privateKey)).trimEnd().replace(/\n/g,' '));
 await set('JWKS',JSON.stringify({keys:[{use:'sig',...await exportJWK(pair.publicKey)}]}));
}
if(!existing.includes('OPENROUTER_API_KEY')){
 const key=run(['env','get','OPENROUTER_API_KEY']).trim();
 if(!key)throw Error('Development provider key is unavailable.');
 await set('OPENROUTER_API_KEY',key);
}
await set('ALLOW_GUEST_PILOT','false');
await set('SITE_URL','https://infusekit.mastergrowbot.com');
