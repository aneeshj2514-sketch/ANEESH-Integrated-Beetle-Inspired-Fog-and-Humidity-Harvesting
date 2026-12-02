import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {ROOF,MATERIALS} from '../data/constants.js';
import {rad,clamp} from '../physics/equations.js';
const rand=(a,b)=>a+Math.random()*(b-a);
const physical=(color,roughness=.35,metalness=.05)=>new THREE.MeshPhysicalMaterial({color,roughness,metalness,clearcoat:.55,clearcoatRoughness:.15});
export class World{
 constructor(host,{onSelect}={}){this.host=host;this.onSelect=onSelect;this.scene=new THREE.Scene();this.scene.background=new THREE.Color(0x07151f);this.scene.fog=new THREE.FogExp2(0x0c202b,.017);this.camera=new THREE.PerspectiveCamera(51,1,.002,160);this.camera.position.set(5.5,4.3,6.7);this.renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.35;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(this.renderer.domElement);this.controls=new OrbitControls(this.camera,this.renderer.domElement);this.controls.enableDamping=true;this.controls.dampingFactor=.075;this.controls.target.set(0,.6,0);this.controls.minDistance=.015;this.controls.maxDistance=25;this.scene.add(new THREE.HemisphereLight(0xc3edff,0x182f33,2.3));const sun=new THREE.DirectionalLight(0xfff3db,3.8);sun.position.set(-4,10,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-8;sun.shadow.camera.right=8;sun.shadow.camera.top=8;sun.shadow.camera.bottom=-8;this.scene.add(sun);const fill=new THREE.PointLight(0x1baecf,35,18);fill.position.set(4,3,-2);this.scene.add(fill);this.root=new THREE.Group();this.scene.add(this.root);this.createScene();this.createParticles();this.createDroplets();this.createBeetle();this.setSlope(18);this.compare=false;this.microscopic=false;this.selectedId=null;this.selectedMesh=null;this.clickStart=null;this.raycaster=new THREE.Raycaster();this.pointer=new THREE.Vector2();this.renderer.domElement.addEventListener('pointerdown',e=>{this.clickStart={x:e.clientX,y:e.clientY};});this.renderer.domElement.addEventListener('pointerup',e=>{if(!this.clickStart||Math.hypot(e.clientX-this.clickStart.x,e.clientY-this.clickStart.y)>5)return;this.pick(e);});this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(host);this.resize();}
 add(geo,mat,parent=this.root,pos=[0,0,0]){const mesh=new THREE.Mesh(geo,mat);mesh.position.set(...pos);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
 cylinderBetween(a,b,r,mat,segments=24,parent=this.root){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b);const d=B.clone().sub(A);const mesh=this.add(new THREE.CylinderGeometry(r,r,d.length(),segments),mat,parent,A.clone().add(B).multiplyScalar(.5).toArray());mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return mesh;}
 createScene(){const floor=this.add(new THREE.PlaneGeometry(160,160),physical(0x0b2028,.94),this.scene,[0,-.72,0]);floor.rotation.x=-Math.PI/2;const grid=new THREE.GridHelper(28,56,0x24434b,0x19313a);grid.position.y=-.715;grid.material.transparent=true;grid.material.opacity=.25;this.scene.add(grid);
 const frame=physical(0x657d87,.24,.83),dark=physical(0x19333b,.54,.45),teal=physical(0x0d5963,.26,.36);
 // Adjustable structural supports: their tops follow the sloping roof corners.
 this.roofSupports=[];
 for(const x of [-1.45,1.45])for(const z of [-1.43,1.43]){
   const post=this.cylinderBetween([x,-.65,z],[x,1.15,z],.035,frame);
   this.roofSupports.push({post,localX:x,localZ:z});
   this.add(new THREE.CylinderGeometry(.085,.09,.07,24),dark,this.root,[x,-.65,z]);
 }
 this.pivot=new THREE.Group();this.pivot.position.y=1.25;this.root.add(this.pivot);
 this.add(new THREE.BoxGeometry(3.08,.11,3.08),frame,this.pivot,[0,-.075,0]);this.substrate=this.add(new THREE.BoxGeometry(3,.015,3),physical(0x123640,.24,.24),this.pivot,[0,-.011,0]);
 // Raised hydrophilic silica caps on a lower-wetting PTFE-like substrate.
 const bumpGeometry=new THREE.SphereGeometry(.0115,14,10);const count=112*112;this.bumpCount=count;const bumps=new THREE.InstancedMesh(bumpGeometry,physical(MATERIALS.silica.color,.21),count);const dummy=new THREE.Object3D();let index=0;for(let ix=0;ix<112;ix++)for(let iz=0;iz<112;iz++){dummy.position.set(-1.485+ix*2.97/111,.007,-1.485+iz*2.97/111);dummy.scale.set(1,.46,1);dummy.updateMatrix();bumps.setMatrixAt(index++,dummy.matrix);}bumps.instanceMatrix.needsUpdate=true;bumps.castShadow=false;this.pivot.add(bumps);this.bumps=bumps;
 // Fine, metallic edge trims and corner braces.
 for(const z of [-1.54,1.54])this.add(new THREE.BoxGeometry(3.18,.07,.028),frame,this.pivot,[0,.02,z]);
 this.add(new THREE.BoxGeometry(.025,.055,3.16),frame,this.pivot,[1.54,.015,0]);
 // Open-top half-cylinder gutter, spanning the left edge.
 this.gutterAssembly=new THREE.Group();this.root.add(this.gutterAssembly);
 const troughMat=new THREE.MeshStandardMaterial({color:0x7c9ca6,metalness:.8,roughness:.2,side:THREE.DoubleSide});
 const trough=this.add(new THREE.CylinderGeometry(.135,.135,3.28,48,1,true,Math.PI,Math.PI),troughMat,this.gutterAssembly);trough.rotation.x=Math.PI/2;
 for(const z of [-1.63,1.63]){const cap=this.add(new THREE.TorusGeometry(.136,.013,10,48,Math.PI),frame,this.gutterAssembly,[0,0,z]);cap.rotation.z=Math.PI/2;}
 // Downspout and connected delivery tube are rebuilt to follow the roof angle.
 this.pipeGroup=new THREE.Group();this.root.add(this.pipeGroup);
 this.pipeSegments=[];
 this.tankGroup=new THREE.Group();this.tankGroup.position.set(-2.1,-.08,2.25);this.root.add(this.tankGroup);
 const glass=new THREE.MeshPhysicalMaterial({color:0xa4e8f7,transparent:true,opacity:.19,roughness:.04,metalness:.04,side:THREE.DoubleSide,depthWrite:false,clearcoat:1});this.add(new THREE.CylinderGeometry(.53,.53,1.2,96,1,true),glass,this.tankGroup);this.add(new THREE.CylinderGeometry(.55,.55,.045,96),frame,this.tankGroup,[0,-.61,0]);this.add(new THREE.TorusGeometry(.53,.027,12,96),frame,this.tankGroup,[0,.6,0]).rotation.x=Math.PI/2;this.add(new THREE.TorusGeometry(.53,.014,12,96),frame,this.tankGroup,[0,-.57,0]).rotation.x=Math.PI/2;
 const waterMat=new THREE.MeshPhysicalMaterial({color:0x16c7e8,transparent:true,opacity:.77,roughness:.06,metalness:.1,clearcoat:1,depthWrite:false});this.waterMesh=this.add(new THREE.CylinderGeometry(.504,.504,1,96),waterMat,this.tankGroup,[0,-.5,0]);this.waterTop=this.add(new THREE.CircleGeometry(.505,96),new THREE.MeshPhysicalMaterial({color:0x62e9f7,transparent:true,opacity:.75,roughness:.06,side:THREE.DoubleSide}),this.tankGroup,[0,-.49,0]);this.waterTop.rotation.x=-Math.PI/2;
 // Graduation lines around transparent tank.
 for(let i=1;i<6;i++){const line=this.add(new THREE.TorusGeometry(.535,.0035,6,96),physical(0x89c6d3,.5),this.tankGroup,[0,-.6+i*.2,0]);line.rotation.x=Math.PI/2;}
 // Water glints in gutter, pipe and splash at inlet.
 this.gutterWater=this.add(new THREE.CylinderGeometry(.09,.09,3.05,24,1,true,0,Math.PI),waterMat,this.gutterAssembly,[0,-.04,0]);this.gutterWater.rotation.x=Math.PI/2;
 // Water visible inside the downspout only while pipe water is in transit.
 this.pipeWater=this.add(new THREE.CylinderGeometry(.025,.025,1,18),waterMat,this.pipeGroup);
 this.pipeWater.visible=false;
 // Small metal legend plate on front support.
 this.add(new THREE.BoxGeometry(1.15,.22,.028),dark,this.root,[.25,-.4,1.56]);
 }
 // Connect two points with a cylinder; updates an existing segment without creating new geometry.
 setTubeSegment(mesh,a,b){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),delta=B.clone().sub(A);
   mesh.position.copy(A).add(B).multiplyScalar(.5);
   mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.clone().normalize());
   mesh.scale.y=delta.length();
 }
 setSlope(deg){
   this.slope=deg;const angle=rad(deg);this.pivot.rotation.z=angle;
   // Roof corner anchors are derived from the same transform as the roof mesh.
   this.pivot.updateWorldMatrix(true,false);
   for(const support of this.roofSupports){
     const roofCorner=this.pivot.localToWorld(new THREE.Vector3(support.localX,-.12,support.localZ));
     this.setTubeSegment(support.post,[roofCorner.x,-.65,roofCorner.z],[roofCorner.x,roofCorner.y,roofCorner.z]);
   }
   const gutterX=-1.55*Math.cos(angle),edgeY=1.25-1.55*Math.sin(angle);
   this.gutterAssembly.position.set(gutterX,edgeY-.09,0);
   // Water leaves the gutter at its tank-facing end, then flows down and across
   // a connected, visibly continuous tube into the tank's top opening.
   const inlet=[gutterX,edgeY-.13,1.58];
   const tankEntryY=clamp(edgeY-.34,this.tankGroup.position.y-.35,this.tankGroup.position.y+.45);
   const down=[gutterX,tankEntryY+.07,1.58];
   const elbow=[this.tankGroup.position.x+.45,down[1],this.tankGroup.position.z];
   const outlet=[this.tankGroup.position.x+.45,tankEntryY,this.tankGroup.position.z];
   const route=[[inlet,down],[down,elbow],[elbow,outlet]];
   const frameMat=physical(0x657d87,.24,.83);
   while(this.pipeSegments.length<route.length){
     const mesh=this.add(new THREE.CylinderGeometry(.066,.066,1,28),frameMat,this.pipeGroup);
     this.pipeSegments.push(mesh);
   }
   route.forEach(([a,b],i)=>this.setTubeSegment(this.pipeSegments[i],a,b));
   this.setTubeSegment(this.pipeWater,[gutterX,edgeY-.18,1.58],[gutterX,down[1]+.04,1.58]);
 }

 createParticles(){this.fogCount=7500;this.rainCount=2600;const create=(count,color,size,opacity)=>{const p=new Float32Array(count*3);for(let i=0;i<count;i++){p[i*3]=rand(-6,6);p[i*3+1]=rand(.1,5);p[i*3+2]=rand(-6,6);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const o=new THREE.Points(g,new THREE.PointsMaterial({color,size,transparent:true,opacity,depthWrite:false,sizeAttenuation:true}));this.scene.add(o);return o;};this.fog=create(this.fogCount,0xc9f6ff,.017,.5);this.rain=create(this.rainCount,0x87d9ff,.013,.7);}
 createDroplets(){this.dropletMeshes=[];const geo=new THREE.SphereGeometry(1,28,20);const mat=new THREE.MeshPhysicalMaterial({color:0x91ecff,metalness:0,roughness:.035,transmission:.5,thickness:.3,ior:1.333,clearcoat:1});for(let i=0;i<220;i++){const m=this.add(geo,mat,this.pivot);m.userData.index=i;m.castShadow=false;this.dropletMeshes.push(m);}this.selectionRing=this.add(new THREE.TorusGeometry(.035,.003,8,64),new THREE.MeshBasicMaterial({color:0xffd07c,transparent:true,opacity:.95}),this.pivot);this.selectionRing.visible=false;this.selectionRing.rotation.x=-Math.PI/2;}
 createBeetle(){
  this.beetleGroup=new THREE.Group();this.beetleGroup.position.set(3.7,.65,0);this.root.add(this.beetleGroup);
  // Procedural, non-photographic desert-beetle-inspired shell: mottled cuticle and raised patches.
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#27332c';ctx.fillRect(0,0,512,512);
  let seed=74121;const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<13500;i++){const x=random()*512,y=random()*512,r=.4+random()*4;
   ctx.fillStyle=random()>.5?'rgba(165,145,98,.14)':'rgba(4,13,13,.22)';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
  for(let i=0;i<450;i++){const x=random()*512,y=random()*512,r=2+random()*7;
   ctx.fillStyle='rgba(173,162,118,.20)';ctx.beginPath();ctx.ellipse(x,y,r,r*.65,random()*Math.PI,0,Math.PI*2);ctx.fill();}
  const cuticle=new THREE.CanvasTexture(canvas);cuticle.colorSpace=THREE.SRGBColorSpace;cuticle.wrapS=cuticle.wrapT=THREE.RepeatWrapping;
  const shell=new THREE.MeshPhysicalMaterial({map:cuticle,color:0x9ea997,roughness:.76,metalness:.03,clearcoat:.18});
  const dark=physical(0x182521,.8,.04),joint=physical(0x5d5941,.62,.1),patch=physical(0x8f8a60,.88,.01);
  const body=this.add(new THREE.SphereGeometry(.48,64,48),dark,this.beetleGroup,[0,.26,0]);body.scale.set(1,.54,1.57);
  // Two textured elytra with a visible central seam.
  for(const [start,material] of [[0,shell],[Math.PI,shell]]){
   const wing=this.add(new THREE.SphereGeometry(.465,64,48,start,Math.PI),material,this.beetleGroup,[0,.38,.05]);wing.scale.set(1,.54,1.55);
  }
  this.cylinderBetween([0,.655,-.63],[0,.655,.71],.007,dark,10,this.beetleGroup);
  const head=this.add(new THREE.SphereGeometry(.245,48,32),shell,this.beetleGroup,[0,.23,-.83]);head.scale.set(1,.68,.84);
  for(const side of [-1,1]){
   const eye=this.add(new THREE.SphereGeometry(.065,20,16),physical(0x070f11,.1,.2),this.beetleGroup,[side*.19,.29,-.99]);eye.scale.set(.6,.85,1);
   for(let i=0;i<3;i++){const z=-.53+i*.52;this.cylinderBetween([side*.35,.25,z],[side*(.57+i*.045),.035,z+(i-1)*.19],.032,dark,12,this.beetleGroup);this.cylinderBetween([side*(.57+i*.045),.035,z+(i-1)*.19],[side*(.74+i*.04),-.16,z+(i-1)*.23],.019,joint,12,this.beetleGroup);}
   this.cylinderBetween([side*.14,.25,-.97],[side*.29,.43,-1.2],.012,joint,10,this.beetleGroup);
  }
  // Raised patches are visible at macro scale; these are illustrative, not species-verified microstructures.
  const count=3100,geo=new THREE.SphereGeometry(.012,8,6),dots=new THREE.InstancedMesh(geo,patch,count),dummy=new THREE.Object3D();
  for(let i=0;i<count;i++){const a=random()*Math.PI*2,t=Math.acos(-.1+random()*.98);
   const x=.468*Math.sin(t)*Math.cos(a),z=.05+.725*Math.sin(t)*Math.sin(a),y=.38+.257*Math.cos(t);
   dummy.position.set(x,y,z);dummy.scale.set(.7+random()*.8,.35+random()*.7,.7+random()*.8);dummy.updateMatrix();dots.setMatrixAt(i,dummy.matrix);
  }dots.instanceMatrix.needsUpdate=true;this.beetleGroup.add(dots);
  const plinth=this.add(new THREE.CylinderGeometry(.94,1.02,.12,80),physical(0x1e4a51,.25,.45),this.beetleGroup,[0,-.26,0]);plinth.castShadow=false;
  // Visible animated condensation, coalescence and gravity-guided runoff on the shell.
  // These drops are a qualitative illustration, NOT a calibrated biological capture rate.
  this.beetleDrops=[];const water=new THREE.MeshPhysicalMaterial({color:0x9ceaff,roughness:.045,metalness:0,transparent:true,opacity:.9,clearcoat:1,transmission:.22,thickness:.25,depthWrite:false});
  const dropGeo=new THREE.SphereGeometry(1,16,12);
  for(let i=0;i<130;i++){const mesh=this.add(dropGeo,water,this.beetleGroup);mesh.castShadow=false;
   this.beetleDrops.push({mesh,phase:random(),x:(random()-.5)*.76,z:(random()-.5)*1.22,scale:.006+random()*.007});}
  this.beetleStream=this.add(new THREE.SphereGeometry(1,14,10),water,this.beetleGroup,[0,.12,-1.08]);this.beetleStream.visible=false;
  this.beetleGroup.visible=false;
 }
 updateBeetle(dt,w){
  if(!this.compare)return;
  const active=w.fog>.002,rate=clamp(w.fog*1.5,0,1);
  this.beetleTime=(this.beetleTime||0)+dt;
  for(const d of this.beetleDrops){
   const m=d.mesh;if(!active){m.visible=false;continue;}
   // Accumulation -> coalescence -> downhill travel toward the beetle's head.
   const cycle=(d.phase+this.beetleTime*(.035+.10*rate))%1;
   const z=d.z*(1-cycle)+(-.97)*cycle;
   const x=d.x*(1-cycle*.86);
   const norm=Math.min(.98,(x/.47)**2+((z-.05)/.76)**2);
   const y=.38+.255*Math.sqrt(Math.max(.02,1-norm));
   const radius=d.scale*(.65+2.3*cycle);
   m.position.set(x,y+.006,z);m.scale.set(radius,radius*.75,radius);m.visible=true;
  }
  const bead=(Math.sin(this.beetleTime*2.8)+1)*.5;
  this.beetleStream.visible=active;this.beetleStream.position.set(0,.13,-1.11);this.beetleStream.scale.set(.012+bead*.012,.015+bead*.022,.015+bead*.012);
 }
 setCompare(enabled){this.compare=enabled;this.beetleGroup.visible=enabled;this.camera.position.set(enabled?8:5.5,enabled?4.4:4.3,enabled?9:6.7);this.controls.target.set(enabled?1.5:0,.55,0);}
 setMicro(enabled){this.microscopic=enabled;if(enabled){this.camera.position.set(.2,1.4,.24);this.controls.target.set(0,1.24,0);this.controls.minDistance=.005;}else{this.camera.position.set(5.5,4.3,6.7);this.controls.target.set(0,.6,0);this.controls.minDistance=.015;}}
 focus(){this.camera.position.set(this.compare?8:5.5,4.3,this.compare?9:6.7);this.controls.target.set(this.compare?1.5:0,.6,0);}
 pick(e){const r=this.renderer.domElement.getBoundingClientRect();this.pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);this.raycaster.setFromCamera(this.pointer,this.camera);const hits=this.raycaster.intersectObjects(this.dropletMeshes.filter(m=>m.visible));if(hits.length){const d=hits[0].object.userData.droplet;this.selectedId=d.id;this.onSelect?.(d);}}
 update(dt,w,water,droplets){this.updateParticles(dt,w);this.updateDroplets(droplets);this.updateBeetle(dt,w);const fraction=clamp(water.tankL/ROOF.capacityL,0,1);const h=Math.max(.003,1.1*fraction);this.waterMesh.scale.y=h;this.waterMesh.position.y=-.58+h/2;this.waterTop.position.y=-.58+h;this.gutterWater.visible=water.gutterL>1e-6;this.pipeWater.visible=water.pipeL>1e-6;this.gutterWater.material.opacity=clamp(.25+water.gutterL*10,.25,.8);}
 updateParticles(dt,w){const dx=Math.cos(rad(w.direction))*w.wind*.14*dt,dz=Math.sin(rad(w.direction))*w.wind*.14*dt;const fog=this.fog.geometry.attributes.position;for(let i=0;i<this.fogCount;i++){const k=i*3;fog.array[k]+=dx;fog.array[k+2]+=dz;fog.array[k+1]+=Math.sin(i*17.3)*.0004*dt;if(fog.array[k]>6)fog.array[k]=-6;if(fog.array[k]<-6)fog.array[k]=6;if(fog.array[k+2]>6)fog.array[k+2]=-6;if(fog.array[k+2]<-6)fog.array[k+2]=6;}fog.needsUpdate=true;this.fog.material.opacity=clamp(w.fog*1.25,0,.85);this.fog.visible=w.fog>.002;
 const rain=this.rain.geometry.attributes.position;for(let i=0;i<this.rainCount;i++){const k=i*3;rain.array[k]+=.22*dx;rain.array[k+2]+=.22*dz;rain.array[k+1]-=dt*(3.5+i%7*.19);if(rain.array[k+1]<-.5){rain.array[k+1]=5;rain.array[k]=rand(-6,6);rain.array[k+2]=rand(-6,6);}}rain.needsUpdate=true;this.rain.material.opacity=clamp(w.rain/22,0,.85);this.rain.visible=w.rain>.01;}
 updateDroplets(engine){for(let i=0;i<this.dropletMeshes.length;i++){const m=this.dropletMeshes[i],d=engine.droplets[i];m.userData.droplet=d;const visibleRadius=clamp(d.r*12,.007,.047);m.scale.set(visibleRadius,visibleRadius*.65,visibleRadius);m.position.set(d.x,.02+visibleRadius*.65,d.z);m.visible=true;}const chosen=engine.get(this.selectedId);if(chosen){this.selectionRing.visible=true;this.selectionRing.position.set(chosen.x,.025,chosen.z);this.selectionRing.scale.setScalar(clamp(chosen.r*380, .8,3));}else{this.selectionRing.visible=false;}}
 followSelected(engine){const d=engine.get(this.selectedId);if(!d)return;const p=this.pivot.localToWorld(new THREE.Vector3(d.x,.03,d.z));this.controls.target.lerp(p,.12);this.camera.position.lerp(p.clone().add(new THREE.Vector3(.25,.18,.25)),.07);}
 resize(){const w=this.host.clientWidth,h=this.host.clientHeight;if(!w||!h)return;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h,false);}
 render(){this.controls.update();this.renderer.render(this.scene,this.camera);}
 getTriangleEstimate(){const bumpTris=112*112*14*10*2;const beetleTris=5200*8*6*2;const dropletTris=220*28*20*2;return {bumpTris,beetleTris,dropletTris,total:bumpTris+beetleTris+dropletTris};}
}
