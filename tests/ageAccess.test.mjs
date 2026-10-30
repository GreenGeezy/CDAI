import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const code=ts.transpileModule(fs.readFileSync('src/ageAccess.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext}}).outputText;
const {ageAllowedPage}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
test('unconfirmed sessions cannot restore or navigate to protected screens',()=>{
  for(const page of ['create','demo','preferences','paywall','kitchen','photo','review','library','recipe','cook','calculator','signin','tutorial','unknown']) assert.equal(ageAllowedPage(page,false),'adult',page);
});
test('welcome and confirmation remain accessible',()=>{
  for(const page of ['welcome','adult']) assert.equal(ageAllowedPage(page,false),page);
});
test('confirmed adults retain their destination',()=>{
  for(const page of ['create','demo','kitchen','recipe','photo']) assert.equal(ageAllowedPage(page,true),page);
});
