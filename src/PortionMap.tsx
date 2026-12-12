import React from 'react';
export function PortionMap({count}:{count:number}){
 if(!Number.isInteger(count)||count<2||count>64)return null;
 let rows=Math.floor(Math.sqrt(count));
 while(count%rows)rows--;
 const columns=count/rows;
 if(columns>12)return null;
 return <div className="portion-map" role="img" aria-label={rows+' rows by '+columns+' columns, '+count+' equal pieces'}>
  <div key={count} style={{gridTemplateColumns:'repeat('+columns+',1fr)'}}>
   {Array.from({length:count},(_,i)=><i key={i} style={{animationDelay:i*10+'ms'}}/>)}
  </div>
  <span>{rows} × {columns}</span>
 </div>
}
