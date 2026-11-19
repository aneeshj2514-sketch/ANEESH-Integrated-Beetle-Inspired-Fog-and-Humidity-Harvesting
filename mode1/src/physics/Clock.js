import {SPEEDS} from '../data/constants.js';
export class Clock{constructor(){this.speed=1;this.paused=false;this.elapsed=0;this.accumulator=0;this.stepSize=1/30;}
 setSpeed(n){if(!SPEEDS.includes(n))throw Error('Invalid time multiplier');this.speed=n;}
 toggle(){this.paused=!this.paused;return this.paused;}
 reset(){this.elapsed=0;this.accumulator=0;}
 tick(realDt,step){if(this.paused)return;this.accumulator+=Math.min(realDt,.1)*this.speed;let n=0;while(this.accumulator>=this.stepSize&&n<350){step(this.stepSize);this.accumulator-=this.stepSize;this.elapsed+=this.stepSize;n++;}if(n===350)this.accumulator=Math.min(this.accumulator,this.stepSize*2);}
}
