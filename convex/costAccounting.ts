// Round upward so fractional-cent provider charges never understate spending.
export function settledCents(reservation:number,costUsd:unknown):number {
 if(typeof costUsd!=='number'||!Number.isFinite(costUsd)||costUsd<0)return reservation;
 return Math.ceil(costUsd*1000000)/10000;
}
