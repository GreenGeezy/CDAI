export function validateRecipeRestrictions(ingredients:string[],raw:string){
 let preferences:{diet?:unknown;avoid?:unknown}={};try{preferences=JSON.parse(raw)||{}}catch{}
 const diets=Array.isArray(preferences.diet)?preferences.diet:typeof preferences.diet==='string'?[preferences.diet]:[];
 const avoid=Array.isArray(preferences.avoid)?preferences.avoid:[];
 const restrictions=new Set(avoid.filter((v):v is string=>typeof v==='string'));
 if(diets.includes('Vegan')){restrictions.add('Milk');restrictions.add('Eggs');restrictions.add('Meat');restrictions.add('Fish');restrictions.add('Shellfish')}
 if(diets.includes('Vegetarian')){restrictions.add('Meat');restrictions.add('Fish');restrictions.add('Shellfish')}
 if(diets.includes('Pescatarian'))restrictions.add('Meat');
 if(diets.includes('Dairy-free'))restrictions.add('Milk');
 if(diets.includes('Gluten-free'))restrictions.add('Wheat');
 const patterns:Record<string,RegExp>={Milk:/\b(butter|milk|cream|cheese|cheddar|yogurt|whey)\b/i,Eggs:/\beggs?\b/i,Meat:/\b(bacon|beef|pork|chicken|turkey|gelatin|lard)\b/i,Wheat:/\b(wheat|all-purpose flour|bread|pasta|barley|rye)\b/i,Peanuts:/\bpeanuts?\b/i,'Tree nuts':/\b(almonds?|walnuts?|cashews?|pecans?|pistachios?|hazelnuts?)\b/i,Soy:/\b(soy|tofu|edamame)\b/i,Sesame:/\b(sesame|tahini)\b/i,Fish:/\b(fish|salmon|tuna|anchov(?:y|ies))\b/i,Shellfish:/\b(shrimp|prawns?|lobster|crab|clams?|mussels?)\b/i};
 for(const restriction of restrictions){for(const ingredient of ingredients){let text=ingredient;
  if(restriction==='Milk')text=text.replace(/\b(?:peanut|almond|cashew|seed) butter\b/gi,'').replace(/\b(?:coconut|almond|oat|soy|plant) milk\b/gi,'').replace(/\b(?:vegan|dairy-free|plant-based) (?:butter|milk|cream|cheese|yogurt)\b/gi,'');
  if(restriction==='Wheat')text=text.replace(/\bgluten-free\b[^,;]*/gi,'');
  if(patterns[restriction]?.test(text))throw Error('The generated recipe conflicts with a selected restriction. Please try another recipe.');
 }}
}
