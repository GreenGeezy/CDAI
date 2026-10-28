import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const moduleFrom=async(file,preamble)=>{
 const code=preamble+fs.readFileSync(file,'utf8').replace(/^import .*;\r?\n/gm,'');
 return import('data:text/javascript;base64,'+Buffer.from(ts.transpileModule(code,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText).toString('base64'));
};
const wrappers=`const action=x=>x.handler,internalMutation=action;
const v=new Proxy({},{get:()=>()=>null});
const internal={googleNative:{issue:'issue',expire:'expire'},demoAccess:{expire:'expire'}};
`;
const challenges=await moduleFrom('convex/googleNative.ts',wrappers);
const demo=await moduleFrom('convex/demoAccess.ts',wrappers);
function database(rows){return {
 async get(id){return rows.find(r=>r._id===id)||null},
 async delete(id){rows.splice(rows.findIndex(r=>r._id===id),1)},
 async insert(table,value){const id=table+'-'+rows.length;rows.push({...value,_id:id});return id},
 query(){let filters=[];const cursor={withIndex(name,fn){const q={eq(k,v){filters.push(r=>r[k]===v);return q},gte(k,v){filters.push(r=>r[k]>=v);return q},lte(k,v){filters.push(r=>r[k]<=v);return q}};fn(q);return cursor},async unique(){return rows.filter(r=>filters.every(f=>f(r)))[0]||null},async take(n){return rows.filter(r=>filters.every(f=>f(r))).slice(0,n)}};return cursor}
}}
const context=rows=>({db:database(rows),scheduler:{async runAfter(){}}});
test('Google challenge is single-use and rejects expired or unknown nonces',async()=>{
 const rows=[{_id:'one',nonce:'n'.repeat(72),expiresAt:Date.now()+10000},{_id:'expired',nonce:'x'.repeat(72),expiresAt:Date.now()-1}];
 const ctx=context(rows);await challenges.consume(ctx,{nonce:'n'.repeat(72)});
 await assert.rejects(()=>challenges.consume(ctx,{nonce:'n'.repeat(72)}),/expired/);
 await assert.rejects(()=>challenges.consume(ctx,{nonce:'x'.repeat(72)}),/expired/);
 await assert.rejects(()=>challenges.consume(ctx,{nonce:'unknown'}),/expired/);
});
test('Demo sign-in rate limit isolates accounts and expires attempts',async()=>{
 const rows=[];const ctx=context(rows);
 for(let i=0;i<5;i++)assert.equal(await demo.attempt(ctx,{key:'review'}),true);
 assert.equal(await demo.attempt(ctx,{key:'review'}),false);
 assert.equal(await demo.attempt(ctx,{key:'disposable'}),true);
 rows.forEach(row=>row.createdAt-=16*60000);
 assert.equal(await demo.attempt(ctx,{key:'review'}),true);
});
test('Demo comparison rejects malformed hashes and authenticates only an exact match',async()=>{
 const a=await demo.sha256('review:correct-password');
 assert.equal(demo.equalHash(a,await demo.sha256('review:correct-password')),true);
 assert.equal(demo.equalHash(a,await demo.sha256('review:wrong-password')),false);
 assert.equal(demo.equalHash(a,''),false);
});
