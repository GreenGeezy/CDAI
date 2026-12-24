import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const src=fs.readFileSync(new URL('../src/subscription.ts',import.meta.url),'utf8');
const js=ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.ESNext}}).outputText;
const {activeUntil,screenFor,WEEKLY_PRODUCT,ANNUAL_PRODUCT}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const now=1800000000000;
const receipt=pro=>({entitlements:{active:{pro}}});
test('trial and paid periods lock exactly at expiry even when the cached active flag remains true',()=>{
 for(const productIdentifier of [WEEKLY_PRODUCT,ANNUAL_PRODUCT]){
  for(const periodType of ['TRIAL','NORMAL']){
   const pro={productIdentifier,isActive:true,periodType,willRenew:false,expirationDateMillis:now+1};
   assert.equal(activeUntil(receipt(pro),now),now+1);
   assert.equal(activeUntil(receipt(pro),now+1),0);
   assert.equal(activeUntil(receipt({...pro,isActive:false}),now),0);
   assert.equal(activeUntil(receipt({...pro,expirationDateMillis:null,expirationDate:new Date(now+100).toISOString()}),now),now+100);
  }
 }
});
test('unknown products, missing dates, invalid receipts and empty entitlements stay locked',()=>{
 const pro={productIdentifier:WEEKLY_PRODUCT,isActive:true};
 for(const data of [null,{},receipt(pro),receipt({...pro,expirationDateMillis:Infinity}),receipt({...pro,expirationDate:'?'}),receipt({...pro,productIdentifier:'other',expirationDateMillis:now+1})])assert.equal(activeUntil(data,now),0);
});
test('old onboarding progress, expired sessions and unexpected navigation cannot enter kitchen tools',()=>{
 for(const route of ['create','calculator','photo','library','review','kitchen','preferences','demo','recipe','cook','tutorial','unknown']){
  assert.equal(screenFor(route,true,false),'paywall');
  assert.equal(screenFor(route,false,true),'welcome');
 }
 for(const open of ['goals','first']){
  assert.equal(screenFor(open,true,false),open);
  assert.equal(screenFor(open,true,true),'create');
  assert.equal(screenFor(open,false,false),'welcome');
 }
});
