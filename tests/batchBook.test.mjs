import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';

function compiled(file){
 const source=fs.readFileSync('src/'+file,'utf8')
  .replace("from 'react'",'from '+JSON.stringify(import.meta.resolve('react')))
  .replace("from './batchCalculation'",()=> 'from '+JSON.stringify(compiled('batchCalculation.ts')));
 const js=ts.transpileModule(source,{fileName:file,compilerOptions:{jsx:ts.JsxEmit.React,module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
 return 'data:text/javascript;base64,'+Buffer.from(js).toString('base64');
}
const {BatchBook}=await import(compiled('BatchBook.tsx'));
const {PortionMap}=await import(compiled('PortionMap.tsx'));
const render=(component,props)=>renderToStaticMarkup(React.createElement(component,props));
const batch={form:'prepared',basis:'mg/g',label:{thc:2,cbd:null},servings:16,amount:10};
const rows=['a','b'].map(id=>({id,recipe:{title:'Brownies'},memo:'Square pan',batch}));
test('the portion diagram preserves the exact number of equal pieces',()=>{
 for(const count of [8,12,16,24,64]){
  assert.equal(render(PortionMap,{count}).split('</i>').length-1,count);
 }
 for(const count of [0,-3,1.5,17,10000])assert.equal(render(PortionMap,{count}),'');
});
test('free saves retain notes and individual estimates, but comparisons require Pro',()=>{
 const free=render(BatchBook,{rows,pro:false});
 assert.match(free,/Square pan/);
 assert.match(free,/Unknown/);
 assert.match(free,/Compare saved batches/);
 assert.doesNotMatch(free,/aria-pressed/);
 const pro=render(BatchBook,{rows,pro:true});
 assert.equal(pro.split('aria-pressed="false"').length-1,2);
});
test('preparation and legacy recipes do not become serving comparisons',()=>{
 const mixed=[rows[0],{...rows[1],recipe:{title:'Oil',preparation:true}},{id:'old',recipe:{title:'Cookies'},batch:null}];
 const view=render(BatchBook,{rows:mixed,pro:true});
 assert.doesNotMatch(view,/aria-pressed/);
 assert.match(view,/Cookies/);
});
