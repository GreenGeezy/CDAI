import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
const results=[];
for(const model of process.argv.slice(2).length?process.argv.slice(2):['google/gemini-3.5-flash-lite']){
 for(const pantry of ['peanuts','brownie mix, butter, sugar']){
  try{const output=execFileSync(process.execPath,['node_modules/convex/bin/main.js','run','ai:benchmark',JSON.stringify({model,pantry})],{encoding:'utf8',timeout:180000});results.push({model,pantry,result:JSON.parse(output)});}catch(error){results.push({model,pantry,error:'Benchmark request failed'});}
  fs.mkdirSync('output',{recursive:true});fs.writeFileSync('output/model-benchmark.json',JSON.stringify(results,null,2));
  console.log(JSON.stringify(results.at(-1)));
 }
}
