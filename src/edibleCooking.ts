import {preparedIngredientStep} from './presets';
export function edibleCookingSteps(ingredients:string[],steps:string[]):string[]{
 const substitution=preparedIngredientStep(ingredients);
 if(!substitution)return steps;
 return [
  'Measure the recipe’s butter or oil, swapping your chosen portion for the same type of prepared cannabis butter or oil. Keep the total amount the same and mix thoroughly. Use it wherever the steps call for that fat. Do not add raw flower.',
  ...steps,
  'Divide into equal servings. Label the finished food as containing cannabis and store it securely away from children and pets.'
 ];
}
