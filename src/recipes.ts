import {presets} from './presets';
export type Recipe={id:string;name:string;category:string;time:number;servings:number;ingredients:string[];steps:string[]};
export const recipes:Recipe[]=presets.map(p=>({id:p.id,name:p.title,category:'Culinary',time:p.minutes,servings:p.servings,ingredients:p.ingredients,steps:p.steps}));
