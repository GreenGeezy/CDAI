import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const code=ts.transpileModule(fs.readFileSync(new URL('../src/batchCalculation.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext}}).outputText;
const {calculateBatch}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const input={form:'prepared',basis:'mg/ml',label:{thc:2,cbd:null},amount:10,servings:4};
test('prepared label separates cannabinoids, batch and servings',()=>{assert.deepEqual(calculateBatch(input),{version:1,kind:'estimated',thc:{batch:20,serving:5},cbd:null})});
test('container concentration and grams retain units',()=>{assert.equal(calculateBatch({...input,basis:'container',containerSize:100,label:{thc:200,cbd:0}}).thc.batch,20);assert.equal(calculateBatch({...input,basis:'mg/g'}).thc.batch,20)});
test('flower remains theoretical without an explicit recovery assumption',()=>{const flower={...input,form:'flower',basis:'percent',label:{thc:20,cbd:1},amount:1,portion:.5};assert.equal(calculateBatch(flower).kind,'theoretical');assert.equal(calculateBatch(flower).thc.batch,100);assert.equal(calculateBatch({...flower,recoveryPercent:50}).thc.batch,50)});
test('rejects impossible units and invalid amounts',()=>{for(const change of [{servings:0},{amount:-1},{portion:2},{basis:'percent'},{recoveryPercent:101},{label:{thc:Infinity,cbd:null}},{basis:'container',containerSize:2}])assert.throws(()=>calculateBatch({...input,...change}))});

test('measured infusion yield applies only the recipe fraction',()=>{const flower={...input,form:'flower',basis:'percent',label:{thc:20,cbd:1},amount:2,servings:10,preparedYieldGrams:100,recipeAmountGrams:25};const result=calculateBatch(flower);assert.equal(result.thc.batch,100);assert.equal(result.thc.serving,10);assert.equal(result.cbd.batch,5);assert.equal(result.kind,'theoretical')});
test('incomplete and excessive infusion quantities are rejected',()=>{for(const pair of [{preparedYieldGrams:100},{preparedYieldGrams:0,recipeAmountGrams:2},{preparedYieldGrams:100,recipeAmountGrams:101}])assert.throws(()=>calculateBatch({...input,form:'flower',basis:'percent',...pair}))});
