import React from 'react';
import {calorieEstimate} from './calories';
export function RecipeCalories({ingredients,servings}:{ingredients:string[];servings:number}){const calories=calorieEstimate(ingredients,servings);return <p className="fine">{calories===null?'Calories: package amounts or ingredient details needed.':<>Estimated {calories} kcal per serving · {servings} servings. Brands and substitutions vary.</>}</p>}
