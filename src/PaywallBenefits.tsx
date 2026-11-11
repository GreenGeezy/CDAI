import React from 'react';
import {proBenefits} from './paywallCopy';
export function PaywallBenefits(){return <ul className="benefits pro-benefits">{proBenefits.map(([icon,title,detail])=><li key={title}><span className="benefit-icon" aria-hidden="true">{icon}</span><span><b>{title}</b><small>{detail}</small></span></li>)}</ul>}
