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
const {EatingStyle}=await import(compile('EatingStyle.tsx'));
const {sampleFor,sampleCuts,eatingStyles}=await import(compile('sampleRecipe.ts'));
const {PaywallView}=await import(compile('PaywallView.tsx'));
const render=(component,props)=>renderToStaticMarkup(React.createElement(component,props));
const products={yearly:{price:49.99,priceString:'$49.99',currencyCode:'USD'},weekly:{price:5.99,priceString:'$5.99',currencyCode:'USD'}};
test('sample CTA announces the plan screen without promising a trial',()=>{
 const sample=sampleFor([]);
 for(const pieces of [8,16,24]){
  const html=render(FirstBatch,{sample,pieces});
  assert.match(html,new RegExp(pieces+' equal pieces'));
  assert.match(html,/aria-describedby="next-step">Make this recipe/);
  assert.match(html,/id="next-step"[^>]*>Subscription required. See plans next/);
  assert.doesNotMatch(html,/free trial|Choose my plan/i);
 }
});
test('checkout button and renewal disclosure match the selected offer',()=>{
 for(const annual of [true,false]){
  const html=render(PaywallView,{...products,annual,annualTrial:'7-day',weeklyTrial:'7-day'});
  const length='7-day';
  assert.match(html,/No payment due today/);
  assert.ok(html.includes('Start my '+length+' free trial'));
  assert.ok(html.includes(length+' free trial, then '+(annual?'$49.99 per year':'$5.99 per week')));
  assert.match(html,/Restore purchases/);
  assert.match(html,/Back to sample/);
 }
});
test('unconfirmed eligibility and missing products never promise free access',()=>{
 const paid=render(PaywallView,{...products,annual:false});
 assert.doesNotMatch(paid,/free trial|days free|No payment due today/);
 assert.match(paid,/>Subscribe</);
 assert.match(render(PaywallView,{loading:true,annual:true}),/disabled=""[^>]*>Loading plans/);
});

test('checkout follows whatever free period the store returns for either plan',()=>{
 const html=render(PaywallView,{...products,annual:false,annualTrial:'7-day',weeklyTrial:'3-day'});
 assert.ok(html.includes('Start my 3-day free trial'));
 assert.ok(html.includes('3 days free')&&html.includes('7 days free'));
 assert.doesNotMatch(fs.readFileSync('src/NativePaywall.tsx','utf8'),/'(3|7)-day'/);
});
test('the sample only claims the eating styles its recipe really fits',()=>{
 for(const style of eatingStyles){
  const {recipe,matched}=sampleFor([style]);
  assert.ok(recipe.tile>=0,style+' needs a photo');
  assert.deepEqual(matched,style==='Prefer organic'?[]:[style]);
 }
 const both=sampleFor(['Keto','Vegan']);
 assert.equal(both.recipe.id,'lime-guacamole');
 assert.deepEqual(both.matched,['Keto','Vegan']);
 // No recipe is both: only the style that really fits is named.
 const mixed=sampleFor(['High protein','Vegan']);
 assert.equal(mixed.matched.length,1);
 assert.equal(sampleFor(['Lower sugar','Vegan','Gluten-free','Dairy-free']).recipe.id,'chia-pudding');
 const html=render(FirstBatch,{sample:mixed,pieces:12});
 assert.doesNotMatch(html,/✓ Vegan[^]*✓ High protein|✓ High protein[^]*✓ Vegan/);
 for(const servings of [2,6,12,16])for(const cut of sampleCuts(servings))assert.ok(Number.isInteger(cut)&&cut>=2&&cut<=64);
});
test('eating styles are toggles and the paywall speaks to the first supported answer',()=>{
 assert.match(render(EatingStyle,{diet:['Vegan']}),/aria-pressed="true"><span aria-hidden="true">✓<\/span>Vegan/);
 assert.match(render(PaywallView,{...products,annual:true,diet:['Lower sugar']}),/Lower-sugar edibles, made your way/);
 assert.match(render(PaywallView,{...products,annual:true,diet:['Prefer organic']}),/Homemade edibles, made your way/);
});
test('onboarding and paywall make no health claims',()=>{
 const copy=['src/EatingStyle.tsx','src/FirstBatch.tsx','src/PaywallView.tsx','src/paywallCopy.ts','src/main.tsx'].map(f=>fs.readFileSync(f,'utf8')).join(' ').replace(/^\s*\/\/.*$/gm,'');
 assert.doesNotMatch(copy,/\b(healthy|healthier|healthiest|wellness|medical|heals?|cures?|treats?|guilt.free|sugar.free edibles)\b/i);
});
