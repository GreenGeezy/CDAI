import {ConvexHttpClient} from 'convex/browser';
import {makeFunctionReference as ref} from 'convex/server';
import assert from 'node:assert/strict';
const url='https://opulent-barracuda-114.convex.cloud';
async function guest(){const client=new ConvexHttpClient(url);const login=await client.action(ref('auth:signIn'),{provider:'anonymous'});assert.ok(login.tokens?.token);client.setAuth(login.tokens.token);return client;}
const a=await guest(),b=await guest();
try{
 const user=await a.query(ref('account:identity'),{});assert.ok(user);
 const snapshot=JSON.stringify({recipe:{title:'Integration test',ingredients:['Water'],steps:['Test fixture only.']},batch:null});
 const id=await a.mutation(ref('batches:save'),{name:'Disposable integration test',notes:'',snapshot});
 assert.equal((await a.query(ref('batches:list'),{})).length,1);
 assert.equal((await b.query(ref('batches:list'),{})).length,0);
 await assert.rejects(()=>b.mutation(ref('batches:remove'),{id}));
 assert.equal((await a.action(ref('billing:reconcile'),{})).active,false);
 await assert.rejects(()=>a.action(ref('auth:signIn'),{provider:'apple-native',params:{identityToken:'forged-token',nonce:'a'.repeat(72)}}));
 await a.mutation(ref('account:requestDeletion'),{});
 // Deletion blocks access immediately, while bounded cleanup runs asynchronously.
 assert.equal(await a.query(ref('account:identity'),{}),null);
 await assert.rejects(()=>a.mutation(ref('batches:save'),{name:'Must reject',notes:''}));
 console.log('PASS: ownership isolation, billing API access, forged Apple token rejection, deletion access block');
}finally{
 for(const client of [a,b]){try{await client.mutation(ref('account:requestDeletion'),{})}catch{}}
}
