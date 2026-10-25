import React from 'react';
export function PaywallBenefits(){return <ul className="benefits pro-benefits">{[['📷','Turn pantry photos into recipe ideas'],['🌿','Make edibles your way'],['📖','Keep every favorite ready to make again']].map(([icon,text])=><li key={text}><span className="benefit-icon" aria-hidden="true">{icon}</span><span>{text}</span></li>)}</ul>}
