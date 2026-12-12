import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const asModule=(code)=>'data:text/javascript;base64,'+Buffer.from(ts.transpileModule(code,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText).toString('base64');
const read=(path)=>fs.readFileSync(path,'utf8');

// App Review guideline 5.1.1(v): purchase and restore must not depend on registration.
test('the iOS app has no sign-in screen or sign-in call on any user path',()=>{
 const main=read('src/main.tsx'),paywall=read('src/NativePaywall.tsx'),controls=read('src/AccountControls.tsx');
 assert.doesNotMatch(main,/page==='signin'|authenticateApple|Continue with Apple|signIn\('(apple-native|anonymous)'/);
 assert.doesNotMatch(paywall,/onAuthenticate|appleIdentity|signIn/);
 assert.doesNotMatch(main+paywall+controls,/Sign in|sign in to|Sign out|Delete account/);
 assert.match(main,/signIn\('install'\)/);
});
test('purchase and restore do not wait for a session or an identity',()=>{
 const paywall=read('src/NativePaywall.tsx'),store=read('src/services/purchases.ts');
 assert.match(paywall,/ensurePurchases\(sessionId\|\|undefined\)/);
 assert.match(store,/export async function restorePurchases\(\)\{\s*await ensurePurchases\(\);/);
 assert.doesNotMatch(store,/convex|signIn/);
});
test('only the two App Store products can be offered',()=>{
 const store=read('src/services/purchases.ts');
 assert.match(store,/com\.agcomsolutions\.infusekit\.pro\.annual/);assert.match(store,/com\.agcomsolutions\.infusekit\.pro\.weekly/);
 assert.match(read('src/NativePaywall.tsx'),/identifier===ANNUAL_PRODUCT/);
});
test('the server never takes a customer id, plan or expiry from the app',()=>{
 const billing=read('convex/billing.ts');
 assert.match(billing,/export const reconcile=action\(\{args:\{\}/);
 assert.match(billing,/applyVerified=internalMutation/);
});
test('installation sessions are rate limited and can be switched off',()=>{
 const auth=read('convex/auth.ts');
 assert.match(auth,/INSTALL_SESSIONS==='off'/);assert.match(auth,/internal\.sessions\.admit/);
 assert.match(read('convex/sessions.ts'),/count>=hourlyLimit\(\)/);
});

const {verifiedAccess,subscriptionChain,PRO_ENTITLEMENT}=await import(asModule(read('convex/revenuecatState.ts')));
const now=1800000000000;
const entitlement={entitlement_id:PRO_ENTITLEMENT,expires_at:now+1000};
const subscription={id:'sub1',store:'app_store',environment:'production',store_subscription_identifier:'2000000123',gives_access:true,status:'active',current_period_starts_at:now-1000,entitlements:{items:[{id:PRO_ENTITLEMENT}]}};
test('paid usage is keyed to the store subscription, not the installation',()=>{
 const result=verifiedAccess([entitlement],[subscription],now);
 assert.equal(result.chain,'app_store:production:2000000123');assert.equal(result.environment,'production');
 assert.equal(subscriptionChain({...subscription,store_subscription_identifier:null}),'app_store:production:sub1');
});
test('sandbox and production subscriptions never share an allowance',()=>{
 assert.notEqual(subscriptionChain(subscription),subscriptionChain({...subscription,environment:'sandbox'}));
});
test('inactive access carries no subscription chain',()=>{
 assert.equal(verifiedAccess([{...entitlement,expires_at:now}],[subscription],now).chain,undefined);
});

const {loadCollection,storeCollection,clearDevice,DEVICE_COLLECTION}=await import(asModule(read('src/deviceStore.ts')));
const memory=(seed={})=>{const data=new Map(Object.entries(seed));return {getItem:k=>data.has(k)?data.get(k):null,setItem:(k,v)=>{data.set(k,String(v))},removeItem:k=>{data.delete(k)},key:i=>[...data.keys()][i]??null,get length(){return data.size},data}};
test('recipes saved by an earlier build are kept on upgrade',()=>{
 const store=memory({'infusekit-last-owner':'user1','infusekit-batches-user1':JSON.stringify([{id:'a'},{id:'b'}]),'infusekit-batches-guest':JSON.stringify([{id:'b'},{id:'c'}])});
 assert.deepEqual(loadCollection(store).map(r=>r.id),['a','b','c']);
 assert.deepEqual(JSON.parse(store.getItem(DEVICE_COLLECTION)).map(r=>r.id),['a','b','c']);
});
test('the device collection is authoritative once it exists; corrupt data is ignored',()=>{
 const store=memory({'infusekit-batches-guest':JSON.stringify([{id:'old'}])});storeCollection(store,[{id:'new'}]);
 assert.deepEqual(loadCollection(store).map(r=>r.id),['new']);
 assert.deepEqual(loadCollection(memory({[DEVICE_COLLECTION]:'{bad'})),[]);
});
test('erasing removes every InfuseKit key and nothing else',()=>{
 const store=memory({'infusekit-diets':'[]','infusekit-batches-device':'[]','other-app':'keep'});clearDevice(store);
 assert.deepEqual([...store.data.keys()],['other-app']);
});

const {weeklyEquivalent,savingsPercent,trialDuration,proBenefits}=await import(asModule(read('src/paywallCopy.ts')));
test('paywall comparisons never overstate the offer',()=>{
 assert.equal(savingsPercent(49.99,5.99),83);assert.equal(savingsPercent(49.99,0),0);assert.equal(savingsPercent(undefined,5.99),0);
 assert.match(weeklyEquivalent(49.99,'USD'),/0\.97/);assert.equal(weeklyEquivalent(0,'USD'),null);assert.equal(weeklyEquivalent(49.99,undefined),null);
 assert.equal(trialDuration('3-day'),'3 days');assert.equal(trialDuration('1-week'),'1 week');
});
// Owner direction: allowances may be raised server-side, so the app never quotes them.
test('app copy states no recipe or AI-request counts and never promises unlimited AI',()=>{
 const copy=[read('src/PaywallView.tsx'),read('src/main.tsx'),read('src/NativePaywall.tsx'),read('src/AccountControls.tsx'),proBenefits.flat().join(' ')].join(' ');
 assert.doesNotMatch(copy,/\b\d+\s+(custom\s+)?(AI\s+)?(recipes?|sessions?|scans?|requests?)\b/i);
 assert.doesNotMatch(copy,/includes \d+ AI|every 30 days|unlimited AI/i);
});

const {recordKitchenUse,canAskForReview,scheduleReview}=await import(asModule(read('src/reviewPolicy.ts')));
test('rating eligibility waits for repeat value and respects release and time limits',()=>{
 const store=memory(),now=1800000000000,day=86400000;
 recordKitchenUse(store,now);
 recordKitchenUse(store,now+day);
 assert.equal(canAskForReview(store,now,false),false);
 assert.equal(canAskForReview(store,now,true),true);
 assert.equal(canAskForReview(store,now+day,false),true);
 store.setItem('infusekit-review-requested',JSON.stringify({release:'1.1.0',at:now}));
 assert.equal(canAskForReview(store,now+150*day,true),false);
 store.setItem('infusekit-review-requested',JSON.stringify({release:'1.0',at:now}));
 assert.equal(canAskForReview(store,now+day,true),false);
 assert.equal(canAskForReview(store,now+121*day,true),true);
});
test('rating requests cancel on user input and a native dismissal never triggers a second prompt',async t=>{
 const store=memory();
 const doc=new EventTarget();
 doc.visibilityState='visible';
 globalThis.document=doc;
 globalThis.window=new EventTarget();
 t.after(()=>{delete globalThis.document;delete globalThis.window});
 let calls=0,fire;
 t.mock.method(globalThis,'setTimeout',fn=>{fire=fn;return 1});
 t.mock.method(globalThis,'clearTimeout',()=>{fire=null});
 const ask=async()=>{calls++};
 scheduleReview(store,true,ask);
 doc.dispatchEvent(new Event('pointerdown'));
 assert.equal(fire,null);
 assert.equal(calls,0);
 scheduleReview(store,true,ask);
 fire();
 assert.equal(calls,1);
 assert.equal(canAskForReview(store,Date.now(),true),false);
});
