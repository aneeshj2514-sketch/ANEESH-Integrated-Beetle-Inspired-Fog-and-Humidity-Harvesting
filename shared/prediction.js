import {WaterEngine} from '../mode1/src/physics/WaterEngine.js';
import {HumidityEngine} from '../mode2/src/HumidityEngine.js';
export const HORIZON=10800;
export function predictFog(weather){const e=new WaterEngine();for(let t=0;t<HORIZON;t+=1)e.step(1,weather);return e.tankL;}
export function predictHumidity(weather,material,phase='auto',coolingMode='assisted'){const e=new HumidityEngine(material);e.reset(weather.temperature,weather.rh);e.coolingMode=coolingMode;for(let t=0;t<HORIZON;t+=2)e.step(2,weather,phase);return e.tank;}
export function predictIntegrated(weather,material,fraction){const fog=predictFog(weather)*28.8*fraction/9;const humidity=predictHumidity(weather,material)*28.8*(1-fraction)/9;return {fog,humidity,total:fog+humidity};}
// Cache by configuration, not live time; forecasts never mutate live engines.
export function cachedPrediction(fn){let key,value;return (...args)=>{const next=JSON.stringify(args);if(next!==key){value=fn(...args);key=next;}return value;};}
