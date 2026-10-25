// Approximate kcal per household unit; generic ingredients, not brand nutrition labels.
const foods:[RegExp,number,number][]=[[/peanut butter/i,1518,5.88],[/butter(?!milk)/i,1628,7.17],[/coconut oil|olive oil|vegetable oil|\boil\b/i,1920,8.84],[/almond flour/i,640,5.7],[/flour/i,455,3.64],[/erythritol/i,0,0],[/sugar-free chocolate/i,800,4.7],[/chocolate|chips/i,800,5.35],[/sugar/i,774,3.87],[/cocoa/i,196,2.28],[/oats/i,307,3.89],[/peanut butter/i,1518,5.88],[/maple syrup/i,819,2.6],[/plant milk|almond milk/i,40,.17],[/coconut milk/i,445,1.97],[/yogurt/i,150,.63],[/berries|raspberries/i,64,.52],[/walnuts/i,765,6.54],[/chia/i,960,4.86],[/cheddar|cheese/i,455,4.03],[/marshmallows/i,159,3.18],[/rice cereal/i,103,3.87],[/pasta/i,370,3.71],[/vanilla/i,576,2.88],[/salt|water|baking powder|parsley|cinnamon|zest/i,0,0]];
export function calorieEstimate(ingredients:string[],servings:number):number|null{
 if(!Number.isFinite(servings)||servings<=0)return null;
 let total=0;
 for(const original of ingredients){
 const text=original.replace(/[½⅓¼¾⅔⅛]/g,c=>({'½':'0.5','⅓':'0.333','¼':'0.25','¾':'0.75','⅔':'0.667','⅛':'0.125'}[c]!)).replace(/(\d)(0\.\d+)/g,(_,a,b)=>String(Number(a)+Number(b)));
 const match=text.match(/^\s*(\d+(?:\.\d+)?)\s*(.*)/);if(!match)return null;
 const quantity=Number(match[1]),rest=match[2];
 if(/\b(?:optional|or|to taste|as needed)\b|\//i.test(rest))return null;
 if(/^eggs?\b/i.test(rest)){total+=quantity*72;continue}
 if(/^slices? (?:bread)/i.test(rest)){total+=quantity*80;continue}
 if(/strips?.*bacon/i.test(rest)){total+=quantity*43;continue}
 if(/garlic clove/i.test(rest)){total+=quantity*4;continue}
 const food=foods.find(([pattern])=>pattern.test(rest));if(!food)return null;
 const units=rest.match(/^(cups?|tbsp|tsp|g|grams?|ml)\b/i)?.[1].toLowerCase();
 if(!units)return null;
 total+=quantity*(units==='tbsp'?food[1]/16:units==='tsp'?food[1]/48:units==='g'||units.startsWith('gram')?food[2]:units==='ml'?food[1]/240:food[1]);
 }
 return Math.round(total/servings/5)*5;
}
