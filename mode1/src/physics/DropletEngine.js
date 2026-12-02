import {criticalRadius,dropletMass,slidingForce,retentionForce,clamp,rad} from './equations.js';
// A mass-coupled REPRESENTATIVE droplet ensemble. Visual agents do not pretend to resolve every real droplet.
export class DropletEngine{
 constructor(count=220){this.count=count;this.reset();}
 reset(){this.droplets=Array.from({length:this.count},(_,i)=>this.newDroplet(i));this.nextId=this.count;this.events=[];}
 newDroplet(i){return {id:`D-${String(i+1).padStart(4,'0')}`,x:(Math.random()-.5)*2.85,z:(Math.random()-.5)*2.85,r:.00022+Math.random()*.00024,v:0,status:'pinned',material:Math.random()<.28?'silica':'ptfe',age:0,merges:0};}
 step(dt,w,water){const incoming=water.rateFog+water.rateRain;const drop=this.droplets;const volumePerDrop=incoming*dt/this.count/1000;for(let i=0;i<drop.length;i++){
 const d=drop[i];d.age+=dt;const oldVolume=4/3*Math.PI*d.r**3;const added=volumePerDrop*(.25+1.5*Math.random());d.r=Math.cbrt(3*(oldVolume+added)/(4*Math.PI));d.r=Math.min(d.r,.010);
 const material=d.material==='silica'?(w.phil||'silica'):(w.phob||'ptfe');const threshold=criticalRadius(w.slope,w.temperature,material);const downhill=slidingForce(d.r,w.slope)-retentionForce(d.r,w.temperature,material);
 if(d.r>=threshold&&downhill>0){d.status='sliding';const mass=dropletMass(d.r);const accel=clamp(downhill/mass,0,4);d.v=clamp(d.v+accel*dt*.1,0,.24);d.x-=d.v*dt;}
 else{d.status='pinned';d.v=0;}
 if(d.x<-1.48){this.events.push({type:'gutter',id:d.id});drop[i]=this.newDroplet(this.nextId++);}
 }
 // Approximate coalescence in surface cells. Conserve individual droplet volumes.
 const buckets=new Map();for(let i=0;i<drop.length;i++){const d=drop[i],key=`${Math.floor(d.x*16)},${Math.floor(d.z*16)}`;if(!buckets.has(key))buckets.set(key,i);else{const other=drop[buckets.get(key)];if(other&&other!==d&&Math.abs(other.x-d.x)<other.r+d.r+.01&&Math.abs(other.z-d.z)<other.r+d.r+.01){other.r=Math.cbrt(other.r**3+d.r**3);other.merges++;this.events.push({type:'merge',id:other.id});drop[i]=this.newDroplet(this.nextId++);}}}
 if(this.events.length>30)this.events.splice(0,this.events.length-30);
 }
 get(id){return this.droplets.find(d=>d.id===id)||null;}
}
