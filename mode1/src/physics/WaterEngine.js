import {ROOF} from '../data/constants.js';
import {fogFluxKgS,rainFluxKgS,clamp,rad,drainageFactor} from './equations.js';
export class WaterEngine{
 constructor(){this.reset();}
 reset(){this.fogL=0;this.rainL=0;this.tankL=0;this.surfaceL=0;this.gutterL=0;this.pipeL=0;this.lostL=0;this.spilledL=0;this.rateFog=0;this.rateRain=0;this.flowGutter=0;this.flowPipe=0;this.flowTank=0;this.totalInput=0;}
 step(dt,w){const fog=fogFluxKgS(w)/ROOF.waterDensity*1000;const rain=rainFluxKgS(w)/ROOF.waterDensity*1000;this.rateFog=fog;this.rateRain=rain;const f=fog*dt,r=rain*dt;this.fogL+=f;this.rainL+=r;this.totalInput+=f+r;this.surfaceL+=f+r;
 // A compartment model: gravity changes residence time, and fog & rain share the same flow path.
 const slopeFactor=Math.max(.1,Math.sin(rad(w.slope)));const surfaceTau=clamp(13*drainageFactor(w)/slopeFactor,12,130);const gutterTau=7;const pipeTau=4;
 const moveSurface=Math.min(this.surfaceL,this.surfaceL*(1-Math.exp(-dt/surfaceTau)));this.surfaceL-=moveSurface;this.gutterL+=moveSurface;
 const moveGutter=Math.min(this.gutterL,this.gutterL*(1-Math.exp(-dt/gutterTau)));this.gutterL-=moveGutter;this.pipeL+=moveGutter;
 const movePipe=Math.min(this.pipeL,this.pipeL*(1-Math.exp(-dt/pipeTau)));this.pipeL-=movePipe;const accepted=Math.min(movePipe,Math.max(0,ROOF.capacityL-this.tankL));this.tankL+=accepted;this.spilledL+=movePipe-accepted;
 this.flowGutter=moveSurface/dt;this.flowPipe=moveGutter/dt;this.flowTank=accepted/dt;
 }
 get inTransit(){return this.surfaceL+this.gutterL+this.pipeL;}
 get balance(){return this.totalInput-this.inTransit-this.tankL-this.spilledL-this.lostL;}
 get efficiency(){return this.totalInput>0?this.tankL/this.totalInput:0;}
}
