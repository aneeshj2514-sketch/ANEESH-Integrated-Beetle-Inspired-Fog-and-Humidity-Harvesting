// Lumped, mass-conserving sorption/thermal model. Coefficients are explicitly illustrative.
export const saturationPa = T => 610.94*Math.exp(17.625*T/(T+243.04));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const dewPoint=(T,rh)=>{if(rh<=0)return -Infinity;const g=Math.log(rh/100)+17.625*T/(243.04+T);return 243.04*g/(17.625-g);};
export class HumidityEngine {
 constructor(){this.reset(35,85);}
 reset(T=35,rh=85){this.time=0;this.gelT=T;this.condT=T;this.loading=.06;this.vapor=0;this.liquid=0;this.tank=0;this.ambientAdsorbed=0;this.desorbed=0;this.condensed=0;this.vented=0;this.solarPower=0;this.radiativePower=0;this.condensationPower=0;this.partial=0;this.eq=0;this.phase='adsorption';this.hour=6;this.solar=0;this.cycleMode='auto';this.initialWater=3*this.loading;this.lastCondensation=0;this.lastDesorption=0;this.assistHeatRemoved=0;this.coolingMode='assisted';}
 step(dt,weather,cycleMode='auto'){
  if(!(dt>0))return;
  this.time+=dt;this.cycleMode=cycleMode;
  this.hour=cycleMode==='day'?12:cycleMode==='night'?0:(6+this.time/150)%24;
  const dayFactor=cycleMode==='day'?1:cycleMode==='night'?0:Math.max(0,Math.sin(Math.PI*(this.hour-6)/12));
  this.solar=weather.solar*dayFactor;
  const ambient=weather.temperature, RH=clamp(weather.rh/100,0,1), massGel=3, volume=1.6;
  const gelCapacity=17000,condCapacity=11500,latent=2.45e6;
  // Heating and passive heat exchange. A radiative panel must exchange with sky AND ambient.
  this.solarPower=this.solar*2.45*.75;
  const skyK=Math.max(170,ambient+273.15-(8+7*(1-RH)));
  this.radiativePower=.93*5.670374419e-8*3.5*((this.condT+273.15)**4-skyK**4);
  const convCond=(5+2*weather.wind)*3.5*(ambient-this.condT);
  const coupling=1.5*(this.gelT-this.condT);
  // Open vents for adsorption, closed for regeneration; use temperature as switching signal.
  const regenerate=this.solar>130 && this.gelT>ambient+4;
  this.phase=regenerate?'regeneration':'adsorption';
  this.eq=clamp(.34*RH*Math.exp(-.018*(this.gelT-25)),0,.34);
  // Sorption isotherm with kinetic relaxation. During regeneration, vapour cannot be
  // taken from the sealed chamber as if it were an infinite atmospheric reservoir.
  let dq=clamp((this.eq-this.loading)*dt/(regenerate?1500:2600),-this.loading,.34-this.loading);
  if(regenerate && dq>0)dq=0;
  if(!regenerate && dq<0)dq=0;
  const change=dq*massGel;
  this.loading+=dq;
  this.lastDesorption=0;
  if(change>0)this.ambientAdsorbed+=change;
  if(change<0){this.vapor-=change;this.desorbed-=change;this.lastDesorption=-change/dt;}
  // Desorption consumes heat; adsorption releases heat.
  const sorptionHeat=change*latent;
  this.gelT+=((this.solarPower+14*(ambient-this.gelT)-coupling)*dt+sorptionHeat)/gelCapacity;
  // Chamber contains desorbed vapour only, plus explicitly modelled ambient infiltration.
  // Open vents allow the chamber to equilibrate with ambient vapour pressure.
  const chamberT=(this.gelT+this.condT)/2;
  const vaporToPa=m=>m*461.5*(chamberT+273.15)/volume;
  const ambientMass=(RH*saturationPa(ambient))*volume/(461.5*(ambient+273.15));
  if(!regenerate){const exchange=(ambientMass-this.vapor)*(1-Math.exp(-dt/120));this.vapor+=exchange;this.vented-=exchange;}
  this.partial=vaporToPa(this.vapor);
  const satCond=saturationPa(this.condT);
  // Condensation requires supersaturation and is heat-transfer limited. Latent heat
  // warms the condenser, which can then suppress further condensation.
  const surplus=Math.max(0,(this.partial-satCond)*volume/(461.5*(chamberT+273.15)));
  // Condensation is limited both by vapour available above saturation and
  // by the finite heat-rejection capacity of the condenser. This prevents
  // unrealistic instantaneous collection spikes at large simulation speeds.
  const potential=surplus*(1-Math.exp(-dt/110));
  const maximumCondensationHeat=450; // W; modelled thermal cooling capacity
  const thermalLimit=maximumCondensationHeat*dt/latent;
  const removed=Math.min(this.vapor,potential,thermalLimit);
  this.vapor-=removed;this.liquid+=removed;this.condensed+=removed;
  this.lastCondensation=removed/dt;
  this.condensationPower=removed*latent/dt;
  this.condT+=((convCond+coupling-this.radiativePower)*dt+removed*latent)/condCapacity;
  // Idealised, bounded condenser temperature regulation.
  this.assistHeatRemoved=0;
  if(this.coolingMode==='assisted' && this.vapor>1e-9){
   const chamberPressure=vaporToPa(this.vapor);
   const a=Math.log(Math.max(1e-9,chamberPressure)/610.94);
   const chamberDew=243.04*a/(17.625-a);
   const minimumCondenser=12; // °C: equipment design floor, not a physical constant
   const target=Math.max(minimumCondenser,Math.min(ambient,chamberDew-1.5));
   if(this.condT>target){
    const maximumThermalPower=450; // W of heat removed at full output
    const heatRemoved=Math.min((this.condT-target)*condCapacity,maximumThermalPower*dt);
    this.condT-=heatRemoved/condCapacity;
    this.assistHeatRemoved=heatRemoved;
   }
  }
  const drain=this.liquid*(1-Math.exp(-dt/75));this.liquid-=drain;this.tank+=drain;
  this.partial=vaporToPa(this.vapor);
 }
 get balance(){return this.initialWater+this.ambientAdsorbed-this.vented-(3*this.loading+this.vapor+this.liquid+this.tank);}
}
