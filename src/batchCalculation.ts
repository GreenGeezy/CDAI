export type Label={thc:number|null;cbd:number|null};
export type BatchInput={form:'prepared'|'flower';basis:'mg/ml'|'mg/g'|'container'|'percent';label:Label;amount:number;containerSize?:number;servings:number;recoveryPercent?:number;portion?:number};
export type BatchEstimate={version:1;kind:'estimated'|'theoretical';thc:{batch:number;serving:number}|null;cbd:{batch:number;serving:number}|null};
export function calculateBatch(input:BatchInput):BatchEstimate{
 const {amount,servings,portion=1,recoveryPercent}=input;
 if(!Number.isFinite(amount)||amount<=0||!Number.isInteger(servings)||servings<1||servings>10000||!Number.isFinite(portion)||portion<=0||portion>1)throw Error('Check quantity, servings and fraction used.');
 if(input.form==='flower'&&input.basis!=='percent')throw Error('Flower requires confirmed total cannabinoid percentages.');
 if(input.form==='prepared'&&input.basis==='percent')throw Error('Use labeled mg per gram, ml or container for prepared ingredients.');
 if(recoveryPercent!==undefined&&(!Number.isFinite(recoveryPercent)||recoveryPercent<0||recoveryPercent>100))throw Error('Recovery must be between 0 and 100%.');
 if(input.basis==='container'&&(!Number.isFinite(input.containerSize)||input.containerSize!<=0||amount>input.containerSize!))throw Error('Check the container size and amount used.');
 const result=(value:number|null)=>{
  if(value===null)return null;
  if(!Number.isFinite(value)||value<0||(input.basis==='percent'&&value>100))throw Error('Check label values.');
  const multiplier=input.basis==='percent'?10:input.basis==='container'?1/input.containerSize!:1;
  const batch=value*amount*multiplier*portion*(input.form==='flower'&&recoveryPercent!==undefined?recoveryPercent/100:1);
  if(!Number.isFinite(batch))throw Error('These quantities are too large.');
  return {batch,serving:batch/servings};
 };
 return {version:1,kind:input.form==='flower'&&recoveryPercent===undefined?'theoretical':'estimated',thc:result(input.label.thc),cbd:result(input.label.cbd)};
}
