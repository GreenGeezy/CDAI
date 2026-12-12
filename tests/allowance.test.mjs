import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const source=ts.transpileModule(fs.readFileSync(new URL('../convex/allowance.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext}}).outputText;
const {allowance}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const now=1800000000000;
test('no AI requests without a current subscription',()=>{
 assert.equal(allowance([{status:'success',createdAt:1}],null,now).remaining,0);
 assert.equal(allowance([{status:'failed',createdAt:now}],null,now).remaining,0);
 assert.equal(allowance([],null,now).remaining,0);
 assert.equal(allowance([],{expiresAt:now,trial:true},now).limit,0);
 assert.equal(allowance([{status:'pending',createdAt:now-120001}],null,now).remaining,0);
 assert.equal(allowance([{status:'pending',createdAt:now}],null,now).remaining,0);
});
test('trial counts only its own usage',()=>{
 const result=allowance([{status:'success',createdAt:now-5000},{status:'success',createdAt:now}],{expiresAt:now+10000,trial:true,trialStartedAt:now-1000},now);
 assert.equal(result.remaining,2);
});
test('paid usage rolls off after 30 days; expired access has zero allowance',()=>{
 const history=[{status:'success',createdAt:now-31*86400000},{status:'success',createdAt:now}];
 assert.equal(allowance(history,{expiresAt:now+10000,trial:false},now).remaining,19);
 assert.equal(allowance(history,{expiresAt:now,trial:false},now).remaining,0);
});
