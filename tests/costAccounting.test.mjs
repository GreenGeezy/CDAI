import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const source=ts.transpileModule(fs.readFileSync(new URL('../convex/costAccounting.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext}}).outputText;
const {settledCents}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
test('known provider cost releases unused reservation without rounding down',()=>{
 assert.equal(settledCents(5,0.0000684),0.0069);
 assert.equal(settledCents(5,0),0);
 assert.equal(settledCents(5,0.06),6);
});
test('unknown or invalid billing retains reservation',()=>{
 for(const value of [undefined,null,NaN,Infinity,-1,'0.01'])assert.equal(settledCents(5,value),5);
});
