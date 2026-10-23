export function estimate(potency:string,amount:string,servings:string){
 if(potency.trim()===''||amount.trim()==='')return null;
 const p=Number(potency),a=Number(amount),s=Number(servings);
 if(![p,a,s].every(Number.isFinite)||p<0||a<0||!Number.isInteger(s)||s<1)throw new Error('Enter nonnegative potency and amount, and a whole number of servings.');
 const total=p*a;
 if(!Number.isFinite(total))throw new Error('These values are too large.');
 return {total,perServing:total/s};
}
