import {ConvexHttpClient} from 'convex/browser';
import {makeFunctionReference as ref} from 'convex/server';
import assert from 'node:assert/strict';
for(const pantry of ['peanuts','brownie mix, butter, sugar']){
 const client=new ConvexHttpClient('https://opulent-barracuda-114.convex.cloud');
 const login=await client.action(ref('auth:signIn'),{provider:'anonymous'});client.setAuth(login.tokens.token);
 try{
 const recipe=await client.action(ref('ai:personalize'),{templateId:'auto',ingredients:JSON.stringify({pantry,diet:[],avoid:[]}),requestId:crypto.randomUUID()});
 assert.ok(recipe.ingredients.length&&recipe.steps.length);assert.ok(recipe.missingIngredients.length,'An incomplete pantry must show missing ingredients');
 console.log(JSON.stringify({pantry,title:recipe.title,additionalIngredients:recipe.missingIngredients,steps:recipe.steps.length}));
 await assert.rejects(()=>client.action(ref('ai:personalize'),{templateId:'auto',ingredients:JSON.stringify({pantry,diet:[],avoid:[]}),requestId:crypto.randomUUID()}),/ALLOWANCE_REACHED|included AI recipes/);
 console.log('PASS: exhausted allowance has an actionable error');
 }finally{await client.mutation(ref('account:requestDeletion'),{})}
}
