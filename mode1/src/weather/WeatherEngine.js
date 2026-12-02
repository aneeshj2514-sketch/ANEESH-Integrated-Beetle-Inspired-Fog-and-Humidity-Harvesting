import {DEFAULT,PRESETS} from '../data/constants.js';
import {clamp,dewPoint,rhFromVapour,saturationHpa} from '../physics/equations.js';
export class WeatherEngine{
 constructor(){this.state={...DEFAULT};this.manualFog=false;this.vapour=saturationHpa(DEFAULT.temperature)*DEFAULT.rh/100;}
 set(key,value){const s=this.state;if(key==='temperature'){s.temperature=value;s.rh=rhFromVapour(value,this.vapour);if(!this.manualFog)this.reconcileFog();}else if(key==='rh'){s.rh=value;this.vapour=saturationHpa(s.temperature)*value/100;if(!this.manualFog)this.reconcileFog();}else if(key==='fog'){s.fog=value;this.manualFog=true;}else s[key]=value;}
 reconcileFog(){// A simplified, explicitly parameterized fog-presence model, NOT a forecast.
 const s=this.state;const saturation=clamp((s.rh-94)/6,0,1);s.fog=clamp(.42*saturation*Math.exp(-Math.max(0,s.wind-8)/12),0,.7);}
 preset(name){const p=PRESETS[name];if(!p)return;this.state={...DEFAULT,phil:this.state.phil,phob:this.state.phob,...p};this.manualFog=false;this.vapour=saturationHpa(this.state.temperature)*this.state.rh/100;}
 get dew(){return dewPoint(this.state.temperature,this.state.rh);}
 get saturation(){return saturationHpa(this.state.temperature);}
 get vapourPressure(){return this.vapour;}
}
