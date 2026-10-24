import {preparedIngredientStep} from './presets';
export function edibleCookingSteps(ingredients:string[],steps:string[]):string[]{
 const substitution=preparedIngredientStep(ingredients);
 if(!substitution)return steps;
 return [
  'Measure the recipe’s butter or oil. Replace the portion you chose with the same type of prepared cannabis butter or oil; keep the total amount unchanged. Combine them thoroughly before cooking. Use this mixture whenever the steps below call for that fat. Do not add raw flower directly.',
  ...steps,
  'Mix or distribute evenly and divide into the recipe’s equal servings. Label the finished food as containing cannabis, record your ingredient and batch notes, and store securely away from children and pets.'
 ];
}
