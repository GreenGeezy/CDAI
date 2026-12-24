import test from 'node:test';import assert from 'node:assert/strict';import {createServer} from 'vite';
const server=await createServer({server:{middlewareMode:true},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});
test.after(()=>server.close());
const {labelCard,recipeCard,shoppingText}=await server.ssrLoadModule('/src/shareContent.ts');
const {wrap}=await server.ssrLoadModule('/src/shareImage.ts');
const {appLink}=await server.ssrLoadModule('/src/services/share.ts');
const {paywallPicks}=await server.ssrLoadModule('/src/PaywallView.tsx');
const {presets}=await server.ssrLoadModule('/src/presets.ts');
const {eatingStyles}=await server.ssrLoadModule('/src/sampleRecipe.ts');
const batch={form:'prepared',basis:'mg/ml',label:{thc:2,cbd:1},amount:10,servings:12,portion:1};
const cookies=presets.find(p=>p.id==='almond-cookies');
test('a label repeats the batch estimate and always carries the safety words',()=>{
 const card=labelCard(cookies,batch,Date.UTC(2026,11,24,12));
 assert.deepEqual(card.numbers.map(n=>n[1]),['1.67 mg','0.83 mg']);
 assert.match(card.text,/contains cannabis/);assert.match(card.text,/Estimates only\. Adults 21\+\. Keep away from children and pets\./);
 assert.match(card.allergens,/tree nuts/);assert.match(card.facts[0],/12 equal pieces/);
});
test('a label never invents a strength',()=>{
 assert.equal(labelCard(cookies,{...batch,amount:0},0),null);
 const card=labelCard(cookies,{...batch,label:{thc:null,cbd:1}},0);assert.equal(card.numbers[0][1],'Unknown');
 const flower={form:'flower',basis:'percent',label:{thc:20,cbd:null},amount:7,servings:1,portion:1};
 const butter={title:'Cannabis butter',ingredients:['butter'],preparation:true};
 assert.equal(labelCard(butter,flower,0),null);
 const strength=labelCard(butter,{...flower,preparedYieldGrams:220,recipeAmountGrams:220},0);
 assert.equal(strength.numbers[0][1],'6.36 mg/g');assert.match(strength.numbersNote,/before preparation losses/);
});
test('shared text makes no health, dose or sharing-of-cannabis claim',()=>{
 for(const p of presets){const card=recipeCard(p);assert.doesNotMatch(card.text,/health|safe|dose|lab|friend|high\b/i);assert.match(card.text,/21\+/)}
 assert.match(shoppingText('Brownies',['2 eggs']),/^Shopping list for Brownies\n• 2 eggs/);
});
test('every shared link opens InfuseKit and names its source',()=>{for(const from of ['label','recipe','list','friend','qr'])assert.equal(appLink(from),`https://apps.apple.com/app/apple-store/id6826289362?pt=127859278&ct=${from}&mt=8`)});
test('long words and lists stay inside the card',()=>{const c={measureText:t=>({width:t.length*10})};
 assert.deepEqual(wrap(c,'one two three',70,3),['one two','three']);const cut=wrap(c,'aa bb cc dd ee ff gg',50,2);assert.equal(cut.length,2);assert.ok(cut[1].endsWith('…')&&cut[1].length<=5)});
test('the paywall shows four different recipes that fit first',()=>{for(const diet of [[],...eatingStyles.map(s=>[s]),['Keto','Vegan']]){const picks=paywallPicks(diet);assert.equal(new Set(picks.map(p=>p.id)).size,4,String(diet))}assert.ok(paywallPicks(['Vegan']).every(p=>p.tags.includes('Vegan')))});

test('only known App Store links open a place in the app',async()=>{
 const {targetFor}=await server.ssrLoadModule('/src/services/links.ts');
 assert.deepEqual(targetFor('infusekit://lower-sugar'),{page:'library',tag:'Lower sugar',diet:'Lower sugar'});
 assert.equal(targetFor('infusekit://butter/').tag,'Preparation');assert.equal(targetFor('INFUSEKIT://calculator').page,'calculator');
 for(const bad of ['','infusekit://','infusekit://kitchen','infusekit://constructor','https://lower-sugar','infusekit://lower-sugar?x=1','javascript:alert(1)'])assert.equal(targetFor(bad),null,bad);
});
