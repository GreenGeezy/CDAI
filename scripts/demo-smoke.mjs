import fs from 'node:fs';
import {ConvexHttpClient} from 'convex/browser';
import {makeFunctionReference as ref} from 'convex/server';
const accounts=JSON.parse(fs.readFileSync('.private/android-demo.json','utf8'));
const url=process.argv.includes('--prod')?'https://wonderful-cassowary-1.convex.cloud':'https://opulent-barracuda-114.convex.cloud';
const clients=[];
for(const account of accounts){const client=new ConvexHttpClient(url);const result=await client.action(ref('auth:signIn'),{provider:'review-demo',params:account});if(!result.tokens?.token)throw Error('No demo session');client.setAuth(result.tokens.token);const id=await client.query(ref('account:identity'),{});clients.push({username:account.username,id});}
fs.writeFileSync('.private/demo-users'+(process.argv.includes('--prod')?'-prod':'-dev')+'.json',JSON.stringify(clients,null,2));console.log(JSON.stringify(clients));
