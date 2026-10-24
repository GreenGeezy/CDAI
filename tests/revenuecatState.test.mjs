import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const source=ts.transpileModule(fs.readFileSync(new URL('../convex/revenuecatState.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext}}).outputText;
const {verifiedAccess,PRO_ENTITLEMENT}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const now=1800000000000;
const entitlement={entitlement_id:PRO_ENTITLEMENT,expires_at:now+1000};
const subscription={gives_access:true,status:'trialing',current_period_starts_at:now-1000,entitlements:{items:[{id:PRO_ENTITLEMENT}]}};
test('verified pro trial uses its actual period start',()=>assert.deepEqual(verifiedAccess([entitlement],[subscription],now),{active:true,expiresAt:now+1000,trial:true,trialStartedAt:now-1000}));
test('expired, unknown or missing entitlements never grant access',()=>{
 for(const value of [[],[{...entitlement,expires_at:now}],[{...entitlement,entitlement_id:'unrelated'}],[{...entitlement,expires_at:null}]])assert.equal(verifiedAccess(value,[subscription],now).active,false);
});
test('unrelated trials do not restrict a paid pro subscription',()=>{
 const paid={...subscription,status:'active'};const other={...subscription,entitlements:{items:[{id:'other'}]}};
 assert.equal(verifiedAccess([entitlement],[paid,other],now).trial,false);
});
