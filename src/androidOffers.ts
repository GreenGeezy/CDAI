import type {PurchasesStoreProduct,SubscriptionOption} from '@revenuecat/purchases-capacitor';

// Only show our launch base plans and the exact eligible offer we will purchase.
export function androidOption(product:PurchasesStoreProduct|undefined,annual:boolean):SubscriptionOption|null{
 if(!product)return null;
 const base=annual?'annual':'weekly';
 const options=(product.subscriptionOptions||[]).filter(option=>option.id===base||option.id.startsWith(base+':'));
 const trial=annual?options.find(option=>option.id===base+':trial-3-days'&&option.pricingPhases.length===2&&option.pricingPhases[0].price.amountMicros===0&&option.pricingPhases[0].billingPeriod.iso8601==='P3D'):undefined;
 return trial||options.find(option=>option.isBasePlan)||null;
}
export function androidPresentation(option:SubscriptionOption|null){
 if(!option)return null;
 const recurring=option.pricingPhases.at(-1);
 if(!recurring||recurring.price.amountMicros<=0)return null;
 return {price:recurring.price.amountMicros/1_000_000,priceString:recurring.price.formatted,currencyCode:recurring.price.currencyCode};
}
export const androidTrial=(option:SubscriptionOption|null)=>option?.pricingPhases[0]?.price.amountMicros===0?'3-day':null;
export function sameAndroidOffer(a:SubscriptionOption|null,b:SubscriptionOption|null){
 return !!a&&!!b&&a.id===b.id&&a.productId===b.productId&&JSON.stringify(a.pricingPhases)===JSON.stringify(b.pricingPhases);
}
