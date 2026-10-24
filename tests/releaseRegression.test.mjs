import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const asModule=(code)=>'data:text/javascript;base64,'+Buffer.from(ts.transpileModule(code,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText).toString('base64');
const presetsURL=asModule(fs.readFileSync('src/presets.ts','utf8'));
const matching=fs.readFileSync('src/recipeMatching.ts','utf8').replace("'./presets'",JSON.stringify(presetsURL));
const {selectRecipeTemplate,recipeSuggestions,missingIngredients}=await import(asModule(matching));
const {presets}=await import(presetsURL);
test('pantry selection does not always return brownies',()=>{assert.equal(selectRecipeTemplate(JSON.stringify({pantry:'pasta butter parsley'})).id,'herb-pasta')});
test('all dietary selections are applied together',()=>{const recipe=selectRecipeTemplate(JSON.stringify({pantry:'coconut milk chia raspberries',diet:['Vegan','Gluten-free'],avoid:['Peanuts']}));assert.equal(recipe.id,'chia-pudding')});
test('incompatible diets fail instead of silently ignoring a selection',()=>{assert.throws(()=>selectRecipeTemplate(JSON.stringify({pantry:'eggs',diet:['Vegan','Carnivore']})),/No recipe matches/)});
test('declared allergens are excluded from template selection',()=>{const recipe=selectRecipeTemplate(JSON.stringify({pantry:'peanut butter oats cocoa',avoid:['Peanuts']}));assert.ok(!recipe.allergens.includes('Peanuts'))});
test('every preset has a bundled image',()=>{assert.ok(fs.existsSync('public/images/recipe-library.png'));assert.ok(fs.existsSync('public/images/beginner-recipes.png'));for(const recipe of presets)assert.ok(recipe.tile>=0&&recipe.tile<=14,recipe.id)});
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
