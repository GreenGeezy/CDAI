import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';

function compile(file){
 const source=fs.readFileSync('src/'+file,'utf8')
  .replace(/from 'react'/g,()=> 'from '+JSON.stringify(import.meta.resolve('react')))
  .replace(/from '\.\/(\w+)'/g,(_,name)=>'from '+JSON.stringify(compile(name+(fs.existsSync('src/'+name+'.tsx')?'.tsx':'.ts'))));
 const js=ts.transpileModule(source,{fileName:file,compilerOptions:{jsx:ts.JsxEmit.React,module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
 return 'data:text/javascript;base64,'+Buffer.from(js).toString('base64');
}
const {FirstBatch}=await import(compile('FirstBatch.tsx'));
const {PaywallView}=await import(compile('PaywallView.tsx'));
const render=(component,props)=>renderToStaticMarkup(React.createElement(component,props));
const products={yearly:{price:49.99,priceString:'$49.99',currencyCode:'USD'},weekly:{price:5.99,priceString:'$5.99',currencyCode:'USD'}};
test('sample CTA announces the plan screen without promising a trial',()=>{
 for(const pieces of [8,16,24]){
  const html=render(FirstBatch,{pieces});
  assert.match(html,new RegExp('One pan, '+pieces+' pieces'));
  assert.match(html,/aria-describedby="next-step">Create my first batch/);
  assert.match(html,/id="next-step"[^>]*>Subscription required. See plans next/);
  assert.doesNotMatch(html,/free trial|Choose my plan/i);
 }
});
test('checkout button and renewal disclosure match the selected offer',()=>{
 for(const annual of [true,false]){
  const html=render(PaywallView,{...products,annual,annualTrial:'7-day',weeklyTrial:'3-day'});
  const length=annual?'7-day':'3-day';
  assert.ok(html.includes('Start my '+length+' free trial'));
  assert.ok(html.includes(length+' free trial, then '+(annual?'$49.99 per year':'$5.99 per week')));
  assert.match(html,/Restore purchases/);
  assert.match(html,/Back to sample/);
 }
});
test('unconfirmed eligibility and missing products never promise free access',()=>{
 const paid=render(PaywallView,{...products,annual:false});
 assert.doesNotMatch(paid,/free trial|days free/);
 assert.match(paid,/>Subscribe</);
 assert.match(render(PaywallView,{loading:true,annual:true}),/disabled=""[^>]*>Loading plans/);
});
