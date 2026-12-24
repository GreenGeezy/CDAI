import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const asModule=(code)=>'data:text/javascript;base64,'+Buffer.from(ts.transpileModule(code,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText).toString('base64');
const presetsURL=asModule(fs.readFileSync('src/presets.ts','utf8'));
const matching=fs.readFileSync('src/recipeMatching.ts','utf8').replace("'./presets'",JSON.stringify(presetsURL));
const {selectRecipeTemplate,recipeSuggestions,missingIngredients,cloudTemplate,picksFor}=await import(asModule(matching));
const {presets}=await import(presetsURL);
const partsCode=fs.readFileSync('src/RecipeParts.tsx','utf8');const stepMinutes=(await import(asModule(partsCode.slice(partsCode.indexOf('export function stepMinutes'),partsCode.indexOf('// Keeps the screen awake'))))).stepMinutes;
test('pantry selection does not always return brownies',()=>{assert.equal(selectRecipeTemplate(JSON.stringify({pantry:'pasta butter parsley'})).id,'herb-pasta')});
test('all dietary selections are applied together',()=>{const recipe=selectRecipeTemplate(JSON.stringify({pantry:'coconut milk chia raspberries',diet:['Vegan','Gluten-free'],avoid:['Peanuts']}));assert.equal(recipe.id,'chia-pudding')});
test('incompatible diets fail instead of silently ignoring a selection',()=>{assert.throws(()=>selectRecipeTemplate(JSON.stringify({pantry:'eggs',diet:['Vegan','Carnivore']})),/No recipe matches/)});
test('declared allergens are excluded from template selection',()=>{const recipe=selectRecipeTemplate(JSON.stringify({pantry:'peanut butter oats cocoa',avoid:['Peanuts']}));assert.ok(!recipe.allergens.includes('Peanuts'))});
const infusionsURL=asModule(fs.readFileSync('src/infusionRecipes.ts','utf8'));
const {infusionRecipes}=await import(infusionsURL);
test('every recipe and guide has its own bundled photo',()=>{const css=fs.readFileSync('src/prototype.css','utf8');const all=[...presets,...infusionRecipes];assert.equal(new Set(all.map(p=>p.tile)).size,all.length);for(const p of all){assert.ok(fs.existsSync('public/images/recipes/'+p.tile+'.jpg'),p.id);assert.ok(css.includes('.tile-'+p.tile+'{background-image:url(/images/recipes/'+p.tile+'.jpg)}'),p.id)}});
test('home suggestions fit the chosen diet and never contain an avoided allergen',()=>{for(const diet of [[],['Vegan'],['Keto','Lower sugar'],['Vegan','High protein']])for(const avoid of [[],['Milk'],['Tree nuts','Eggs']]){const picks=picksFor(presets,diet,avoid);assert.ok(picks.length>0&&picks.length<=6,diet+' '+avoid);for(const p of picks)assert.ok(!p.allergens.some(a=>avoid.includes(a)),p.id)}for(const p of picksFor(presets,['Vegan','Keto'],[]))assert.ok(p.tags.includes('Vegan')&&p.tags.includes('Keto'))});
test('timers read the first time in a step and stay within a day of cooking',()=>{assert.equal(stepMinutes('Bake 12–15 minutes until golden.'),12);assert.equal(stepMinutes('Chill for 2 hours.'),120);assert.equal(stepMinutes('Heat oven to 350°F / 175°C.'),null);for(const p of [...presets,...infusionRecipes])for(const s of p.steps){const m=stepMinutes(s);assert.ok(m===null||(m>=1&&m<=480),s)}});
test('lower-sugar recipes list no added sugar, honey or syrup',()=>{const lower=presets.filter(p=>p.tags.includes('Lower sugar'));assert.ok(lower.length>=10);for(const p of lower)for(const i of p.ingredients)assert.doesNotMatch(i.replace(/sugar-free/i,''),/\b(sugar|honey|syrup|marshmallows?|molasses|agave)\b/i,p.id)});
test('diet tags agree with the ingredient restrictions',()=>{for(const p of presets)for(const diet of ['Vegan','Vegetarian','Dairy-free','Gluten-free'])if(p.tags.includes(diet))assert.doesNotThrow(()=>validateRecipeRestrictions(p.ingredients,JSON.stringify({diet:[diet]})),p.id+' '+diet)});
test('requests to the deployed backend never name a recipe it does not have',()=>{for(const diet of [['Lower sugar'],['Vegan'],['Lower sugar','Vegan'],['Keto']]){const id=cloudTemplate(JSON.stringify({pantry:'chickpeas avocado oats banana',diet}));assert.ok(!presets.find(p=>p.id===id)?.local,id);assert.notEqual(id,'auto')}});
test('all permission strings required by the installed iOS camera plugin are present',()=>{const source=fs.readFileSync('node_modules/@capacitor/camera/ios/Sources/CameraPlugin/CameraTypes.swift','utf8');const plist=fs.readFileSync('ios/App/App/Info.plist','utf8');for(const match of source.matchAll(/"(NS\w+UsageDescription)"/g))assert.ok(plist.includes(`<key>${match[1]}</key>`),match[1])});

const {validateRecipeRestrictions}=await import(asModule(fs.readFileSync('src/recipeValidation.ts','utf8')));
test('generated butter recipe cannot pass dairy-free or vegan restrictions',()=>{for(const diet of [['Dairy-free'],['Vegan']])assert.throws(()=>validateRecipeRestrictions(['½ cup butter','2 eggs'],JSON.stringify({diet})),/conflicts/)});
test('plant milk and nut butter do not trigger a milk exclusion',()=>{assert.doesNotThrow(()=>validateRecipeRestrictions(['coconut milk','peanut butter'],JSON.stringify({avoid:['Milk']})))});
test('nut substitution still triggers a declared nut exclusion',()=>{assert.throws(()=>validateRecipeRestrictions(['almond milk'],JSON.stringify({avoid:['Tree nuts']})),/conflicts/)});
test('ordinary pantry flour does not silently become specialty gluten-free flour',()=>{assert.equal(selectRecipeTemplate(JSON.stringify({pantry:'flour cocoa powder eggs butter sugar vanilla extract'})).id,'brownies')});

test('brownie mix, butter and sugar returns useful recipe options',()=>{const matches=recipeSuggestions(JSON.stringify({pantry:'brownie mix, butter, sugar'}));assert.ok(matches.length);assert.ok(matches.some(p=>p.id==='box-brownies'));assert.ok(missingIngredients(matches[0],'brownie mix, butter, sugar').length)});
test('peanuts alone returns recipes with additional ingredients',()=>{const matches=recipeSuggestions(JSON.stringify({pantry:'peanuts'}));assert.equal(matches[0].id,'oat-bites');assert.ok(missingIngredients(matches[0],'peanuts').length)});
const edibleCode=fs.readFileSync('src/edibleCooking.ts','utf8').replace("'./presets'",JSON.stringify(presetsURL));
const {edibleCookingSteps}=await import(asModule(edibleCode));
test('every preset has explicit prepared-cannabis steps in cooking mode',()=>{for(const recipe of presets){const steps=edibleCookingSteps(recipe.ingredients,recipe.steps);assert.match(steps[0],/prepared cannabis/,recipe.id);assert.match(steps.at(-1),/Label the finished food/,recipe.id)}});

const {includeMissingStaples}=await import(asModule(fs.readFileSync('src/pantryCompleteness.ts','utf8')));
test('unconfirmed staples are shown even when the model omits them',()=>{assert.deepEqual(includeMissingStaples(['1 cup flour','1/4 tsp salt','2 eggs'],[],JSON.stringify({pantry:'flour, eggs'})),['1/4 tsp salt'])});
test('confirmed and optional staples do not become shopping requirements',()=>{assert.deepEqual(includeMissingStaples(['1/4 tsp salt','optional sugar'],[],'salt'),[])});

const {freeTrialLabel}=await import(asModule(fs.readFileSync('src/paywallCopy.ts','utf8')));
test('trial copy follows the actual eligible store offer',()=>{assert.equal(freeTrialLabel({price:0,periodUnit:'DAY',periodNumberOfUnits:3,cycles:1},true),'3-day');assert.equal(freeTrialLabel({price:0,periodUnit:'WEEK',periodNumberOfUnits:1,cycles:2},true),'2-week')});
test('paid, ineligible and malformed offers never claim a free trial',()=>{const intro={price:0,periodUnit:'DAY',periodNumberOfUnits:3,cycles:1};assert.equal(freeTrialLabel(intro,false),null);assert.equal(freeTrialLabel({...intro,price:1},true),null);assert.equal(freeTrialLabel({...intro,cycles:0},true),null);assert.equal(freeTrialLabel(null,true),null)});

const starterCode=fs.readFileSync('src/starterRecipe.ts','utf8').replace("'./presets'",JSON.stringify(presetsURL)).replace("'./edibleCooking'",JSON.stringify(asModule(edibleCode)));
const {starterRecord,mergeStarter}=await import(asModule(starterCode));
test('starter save is idempotent and does not overwrite account records',()=>{const existing={id:'existing',recipe:{title:'My own'}};const first=mergeStarter([existing],starterRecord);assert.equal(first.length,2);assert.equal(mergeStarter(first,starterRecord).length,2);assert.equal(first[1],existing);assert.equal(starterRecord.origin,'onboarding-example');assert.equal(starterRecord.batch,null)});
test('starter has cannabis preparation steps and no invented package amounts',()=>{assert.match(starterRecord.recipe.steps[0],/prepared cannabis/);assert.ok(starterRecord.recipe.ingredients.some(x=>x.includes('package')));assert.deepEqual(starterRecord.recipe.missingIngredients,['Eggs','Water'])});

const {calorieEstimate}=await import(asModule(fs.readFileSync('src/calories.ts','utf8')));
test('calories use quantities and serving count',()=>{assert.equal(calorieEstimate(['2 eggs','1 tbsp butter'],2),125);assert.equal(calorieEstimate(['½ cup peanut butter'],2),380)});
test('calories do not invent unknown package or ingredient values',()=>{assert.equal(calorieEstimate(['1 box brownie mix'],16),null);assert.equal(calorieEstimate(['1 cup mystery powder'],4),null);assert.equal(calorieEstimate(['2 eggs'],0),null)});

test('both plan trials use store duration and independent eligibility',()=>{
 const intro={price:0,periodUnit:'WEEK',periodNumberOfUnits:1,cycles:1};
 assert.equal(freeTrialLabel(intro,true),'7-day');
 assert.equal(freeTrialLabel({...intro,periodUnit:'DAY',periodNumberOfUnits:3},true),'3-day');
 assert.equal(freeTrialLabel(intro,false),null);
 assert.equal(freeTrialLabel({...intro,periodUnit:'UNKNOWN'},true),null);
});
test('a changed offer requires another purchase decision',async()=>{
 const {offerChanged}=await import(asModule(fs.readFileSync('src/paywallCopy.ts','utf8')));
 const weekly={price:5.99,priceString:'$5.99',currencyCode:'USD'};
 assert.equal(offerChanged(weekly,{...weekly},'3-day','3-day'),false);
 assert.equal(offerChanged(weekly,weekly,null,null),false);
 for(const [before,after] of [['3-day',null],[null,'3-day'],['7-day','3-day']]){
  assert.equal(offerChanged(weekly,weekly,before,after),true);
 }
 for(const change of [{price:6.99},{priceString:'$6.99'},{currencyCode:'CAD'}]){
  assert.equal(offerChanged(weekly,{...weekly,...change},null,null),true);
 }
});
