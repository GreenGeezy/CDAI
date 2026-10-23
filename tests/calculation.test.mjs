import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

const compiled = ts.transpileModule(fs.readFileSync(new URL('../src/calculation.ts',import.meta.url),'utf8'), {compilerOptions:{module:ts.ModuleKind.ESNext}}).outputText;
const {estimate} = await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'));
test('separates whole batch and equal servings',()=>{
  assert.deepEqual(estimate('2.5','12','6'),{total:30,perServing:5});
});
test('unknown potency remains unknown, including whitespace',()=>{
  assert.equal(estimate('','12','6'),null);
  assert.equal(estimate('  ','12','6'),null);
});
test('zero confirmed potency is not unknown',()=>{
  assert.deepEqual(estimate('0','12','6'),{total:0,perServing:0});
});
test('rejects invalid quantities, serving counts, and numeric overflow',()=>{
  for(const values of [['-1','2','3'],['1','-2','3'],['1','2','0'],['1','2','1.5'],['Infinity','2','3'],['1e308','1e308','2']]){
    assert.throws(()=>estimate(...values));
  }
});
