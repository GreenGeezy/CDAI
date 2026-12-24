import React from 'react';

const stories:Record<string,[string,string,number]>={
 first:['One batch,','different cuts.',0],
 library:['Find a new','favorite.',3],
 recipe:['Take it','step by step.',1],
 cook:['Take it','step by step.',1],
 kitchen:['Your own','recipe book.',4],
 calculator:['See the','whole batch.',0],
 create:['Start with','your pantry.',-1],
 paywall:['Made for how','you eat.',3]
};
export function KitchenAside({page,tile}:{page:string;tile?:number}){
 const [heading,accent,image]=stories[page]||['Your next','homemade edible.',3];
 const photo=['first','recipe','cook'].includes(page)&&tile!=null?tile:image;
 return <aside className="desktop-story">
  <div className="wordmark"><img className="brand-icon" src="/images/infusekit-icon-v3.png" alt=""/>infusekit</div>
  <h2>{heading}<br/><em>{accent}</em></h2>
  <div aria-hidden="true" className={photo<0?'aside-pantry':'preset-image tile-'+photo}/>
 </aside>
}
