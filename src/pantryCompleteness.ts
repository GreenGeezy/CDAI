/** Do not silently assume common staples are available. Other ingredients remain model-reviewed. */
export function includeMissingStaples(ingredients:string[], missing:string[], raw:string):string[]{
 let pantry=raw;
 try{const parsed=JSON.parse(raw);if(typeof parsed.pantry==='string')pantry=parsed.pantry}catch{}
 const result=[...missing];
 for(const staple of ['salt','water','sugar','eggs']){
  const pattern=new RegExp(`\\b${staple==='eggs'?'eggs?':staple}\\b`,'i');
  const required=ingredients.find(line=>pattern.test(line)&&! /optional/i.test(line));
  if(required&&!pattern.test(pantry)&&!result.some(line=>pattern.test(line)))result.push(required);
 }
 return result;
}
