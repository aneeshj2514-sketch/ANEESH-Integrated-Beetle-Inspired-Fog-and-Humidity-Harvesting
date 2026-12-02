import {ROOF,MATERIALS} from '../data/constants.js';
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export const rad=d=>d*Math.PI/180;
// Magnus saturation vapour pressure in hPa; calibrated for typical atmospheric temperatures.
export function saturationHpa(T){return 6.112*Math.exp(17.67*T/(T+243.5));}
export function dewPoint(T,RH){if(RH<=0)return -Infinity;const g=Math.log(clamp(RH,0.01,100)/100)+17.67*T/(243.5+T);return 243.5*g/(17.67-g);}
export function rhFromVapour(T,vapourHpa){return clamp(100*vapourHpa/saturationHpa(T),0,100);}
// Wind heading 180° is toward the left gutter, perpendicular to the high edge.
export function normalWind(wind,direction){return Math.max(0,wind*Math.cos(rad(direction-180)));}
// Relative work of adhesion proxy, calibrated to original SiO2 baseline.
export function materialCapture(w){return (1+Math.cos(rad(MATERIALS[w.phil||'silica'].contactAngle)))/(1+Math.cos(rad(MATERIALS.silica.contactAngle)));}
export function drainageFactor(w){const h=m=>Math.cos(rad(MATERIALS[m].receding))-Math.cos(rad(MATERIALS[m].advancing));return (.28*h(w.phil||'silica')+.72*h(w.phob||'ptfe'))/(.28*h('silica')+.72*h('ptfe'));}
export function fogFluxKgS(w){const slope=rad(w.slope);const projected=ROOF.length*ROOF.width*Math.sin(slope);const interception=Math.max(.025,projected);return (w.fog/1000)*normalWind(w.wind,w.direction)*interception*clamp(w.efficiency*materialCapture(w),0,1);}
export function rainFluxKgS(w){return w.rain/1000/3600*(ROOF.width*ROOF.length*Math.cos(rad(w.slope)))*ROOF.waterDensity*.94;}
export function surfaceTension(T){return clamp(.07564-.000155*(T-0),.055,.078);}
export function retentionForce(radius,T,material='ptfe'){const m=MATERIALS[material];const gamma=surfaceTension(T);const width=2*radius;return gamma*width*Math.max(0,Math.cos(rad(m.receding))-Math.cos(rad(m.advancing)));}
export function dropletMass(radius){return 4/3*Math.PI*radius**3*ROOF.waterDensity;}
export function slidingForce(radius,slope){return dropletMass(radius)*ROOF.gravity*Math.sin(rad(slope));}
export function criticalRadius(slope,T,material='ptfe'){let low=.00001,high=.025;for(let i=0;i<45;i++){const mid=(low+high)/2;if(slidingForce(mid,slope)>retentionForce(mid,T,material))high=mid;else low=mid;}return high;}
export function estimateWindCooling(T,wind){return clamp((T-12)*.012*wind,-3,3);}
export function angleOfIncidence(direction,slope){return Math.acos(clamp(normalWind(1,direction)*Math.sin(rad(slope)),-1,1))*180/Math.PI;}
