import {predictHumidity,cachedPrediction} from '../../shared/prediction.js';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {PRESETS,SPEEDS} from './constants.js';
import {HumidityEngine,dewPoint,saturationPa,SORBENTS} from './HumidityEngine.js';

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function createMode2(host){
 const forecast=cachedPrediction(predictHumidity);
 const panel=document.createElement('div');panel.id='mode2Panel';panel.innerHTML=`<div class="m2left"><div class="eyebrow">02 / HUMIDITY HARVESTING</div><h2>Atmospheric controls</h2><label class="heading">WEATHER SCENARIO</label><select id="m2preset"><option value="fog">Coastal fog</option><option value="dry">Hot and dry</option><option value="storm">Rainstorm</option><option value="humid">Cool and humid</option><option value="hotHumid" selected>Hot and humid</option><option value="custom">Custom</option></select><label class="heading">SORBENT · MODEL ASSUMPTIONS</label><select id="sorbent">${Object.entries(SORBENTS).map(([k,v])=>`<option value="${k}">${v.name}</option>`).join('')}</select><p class="smallnote">Material changes reset the trial. Parameters are illustrative.</p><div id="m2sliders"></div><div class="heading">VISUALISATION LAYERS</div><div class="m2checks"><label><input type="checkbox" id="m2fogshow" checked> Fog droplets</label><label><input type="checkbox" id="m2rainshow" checked> Rain</label><label><input type="checkbox" id="m2windshow" checked> Wind vectors</label><label><input type="checkbox" id="m2heatshow" checked> Heat and infrared</label><label><input type="checkbox" id="m2vshow" checked> Water-vapour tracers</label><label><input type="checkbox" id="m2labels" checked> Component labels</label></div><div class="heading">DAY / NIGHT</div><select id="m2cycle"><option value="auto">Automatic solar cycle (1 day / 60 min simulated)</option><option value="day">Hold daytime (12:00)</option><option value="night">Hold nighttime (00:00)</option></select><div class="heading" style="margin-top:16px">SIMULATION SPEED</div><div class="speed-grid" id="m2speeds"></div><div class="button-grid"><button id="m2pause" class="primary">Ⅱ Pause</button><button id="m2reset">↻ Reset</button></div><p class="smallnote">Fixed day/night holds the solar phase while simulation time advances. Weather, heat transfer and water collection remain dynamic.</p></div><div class="m2center"><div id="m2view"></div><div class="m2overlay"><span>SLOPED ROOF · 2 m SORBENT · DUAL RADIATIVE FILMS · COLD CHAMBER</span><span id="m2clock">00:00:00</span></div><div class="m2legend"><b style="color:#f5bd60">● Amber:</b> sunlight / heat &nbsp; <b style="color:#ff6b63">● Red:</b> vapour (visualised) &nbsp; <b style="color:#318dff">● Blue:</b> liquid &nbsp; <b style="color:#c09aff">● Violet:</b> infrared &nbsp; <b style="color:#b0a5ff">● Violet:</b> insulation &nbsp; <b style="color:#d6e6f0">● Silver:</b> conductor</div></div><div class="m2right"><div class="eyebrow">02 / LIVE THERMODYNAMICS</div><h2>Water from humidity</h2><div class="bigmetric"><div class="heading">WATER IN TANK</div><div class="bigvalue"><span id="m2tank">0.000</span><small>L</small></div></div><div class="bigmetric"><div class="heading">PREDICTED WATER COLLECTED IN 3 HOURS</div><div class="bigvalue"><span id="m2prediction3h">0.000</span><small>L</small></div><p class="smallnote">Fresh trial · fixed weather · selected solar cycle (auto: 3 model days)</p></div><div class="section stats" id="m2readings"></div><details class="section equations"><summary>▸ Physics and limitations</summary><p>Water vapour pressure e = RH × eₛ(T); dew point follows the inverse saturation equation. Sorbent moisture relaxes toward a temperature- and RH-dependent equilibrium using a simplified illustrative isotherm. Solar heat and sky radiative exchange change temperatures. Desorbed vapour enters the closed chamber and condenses only when its partial pressure exceeds saturation pressure at the condenser. Mass is conserved across sorbent, chamber vapour, liquid and tank. Thermal coefficients and sorbent kinetics are placeholders requiring experimental calibration. The condenser temperature follows an idealised bounded cooling model; this is not a prediction of an experimentally verified passive rooftop. Vent exchange and latent heat are included; no computational fluid dynamics or spectrally resolved sky model is claimed.</p></details></div>`;host.append(panel);
 const $=id=>panel.querySelector('#'+id);let s={temperature:35,rh:85,fog:0,wind:2.5,direction:0,rain:0,solar:700},phase='auto',speed=1,paused=false,elapsed=0;
 const params=[['temperature','Air temperature','°C',-5,50,.5],['rh','Relative humidity','%',0,100,1],['fog','Fog liquid water content','g/m³',0,1,.01],['wind','Wind speed','m/s',0,20,.1],['direction','Wind heading','°',0,360,1],['rain','Rainfall intensity','mm/h',0,60,.5],['solar','Solar irradiance','W/m²',0,1000,10]];
 $('m2sliders').innerHTML=params.map(([k,l,u,min,max,step])=>`<div class="slider"><label>${l}<output id="m2v${k}"></output></label><input data-m2="${k}" type="range" min="${min}" max="${max}" step="${step}"/><div class="bounds"><span>${min}${u}</span><span>${max}${u}</span></div></div>`).join('');
 function sync(){for(const [k,,u] of params){const input=panel.querySelector(`[data-m2="${k}"]`);input.value=s[k];$('m2v'+k).textContent=Number(s[k]).toFixed(k==='fog'?2:k==='wind'?1:0)+' '+u;}}
 sync();panel.querySelectorAll('[data-m2]').forEach(x=>x.oninput=()=>{s[x.dataset.m2]=+x.value;$('m2preset').value='custom';sync();});
 $('m2preset').onchange=e=>{const p=PRESETS[e.target.value];if(p){for(const k of Object.keys(s))if(k in p)s[k]=p[k];sync();}};
 $('m2cycle').onchange=e=>phase=e.target.value;
 $('m2speeds').innerHTML=SPEEDS.map(n=>`<button data-m2speed="${n}" class="${n===1?'active':''}">${n}×</button>`).join('');$('m2speeds').onclick=e=>{const b=e.target.closest('[data-m2speed]');if(!b)return;speed=+b.dataset.m2speed;panel.querySelectorAll('[data-m2speed]').forEach(x=>x.classList.toggle('active',x===b));};
 $('m2pause').onclick=()=>{paused=!paused;$('m2pause').textContent=paused?'▶ Resume':'Ⅱ Pause';};
 const engine=new HumidityEngine();
 let visualClock=0;
 function reset(){engine.reset(s.temperature,s.rh);visualClock=0;}$('m2reset').onclick=reset;$('sorbent').onchange=()=>{engine.material=$('sorbent').value;reset();};reset();
 const scene=new THREE.Scene();scene.background=new THREE.Color('#0a1d28');const camera=new THREE.PerspectiveCamera(42,1,.1,100);camera.position.set(7,5,9);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,2));$('m2view').append(renderer.domElement);
 const orbit=new OrbitControls(camera,renderer.domElement);orbit.target.set(0,.6,0);orbit.enableDamping=true;orbit.update();scene.add(new THREE.HemisphereLight(0xd9f4ff,0x273b47,2.3));const light=new THREE.DirectionalLight(0xffe4ac,2.8);light.position.set(-4,9,6);scene.add(light);
 const mat=(color,opacity=1,metalness=.1)=>new THREE.MeshStandardMaterial({color,transparent:opacity<1,opacity,metalness,roughness:.43,side:THREE.DoubleSide,depthWrite:opacity===1});
 function box(x,y,z,w,h,d,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);scene.add(o);return o;}
 // Roof geometry: a single fixed 14-degree sloped, 6 m x 3.3 m roof.
 // X axis runs downhill to the right; the shell is translucent only for the cutaway.
 const tilt=14*Math.PI/180, roofY=x=>2.58-Math.tan(tilt)*x;
 const glass=mat(0x70cfe8,.105,.05), frameMat=mat(0x6d9aa8,1,.65), steel=mat(0x99c3cb,1,.75);
 const silica=mat(0xe2b66f,1,.05), radiator=mat(0x3bbad0,1,.55), copper=mat(0xc87b45,1,.83);
 const solarMat=mat(0x303b44,1,.35), vaporMat=new THREE.MeshBasicMaterial({color:0xff5b50,transparent:true,opacity:.8,depthWrite:false});
 const dropMat=new THREE.MeshPhysicalMaterial({color:0x257bff,transparent:true,opacity:.82,roughness:.08,metalness:0,clearcoat:1,depthWrite:false});
 const glowMat=new THREE.MeshBasicMaterial({color:0xffbe54,transparent:true,opacity:.78,depthWrite:false});
 const irMat=new THREE.MeshBasicMaterial({color:0xb39aff,transparent:true,opacity:.82,depthWrite:false});
 function box(x,y,z,w,h,d,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);scene.add(o);return o;}
 function beam(a,b,r,m){const v=new THREE.Vector3(...a),q=new THREE.Vector3(...b),dir=q.clone().sub(v);const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,dir.length(),10),m);o.position.copy(v.add(q).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());scene.add(o);return o;}
 function slopedPanel(x,width,z,depth,thick,material,yOffset=0){const o=box(x,roofY(x)+yOffset,z,width,thick,depth,material);o.rotation.z=-tilt;return o;}
 // Physically separate hot absorber/sorbent and cold radiator/condenser zones.
 // Silica occupies the middle 2 metres; radiative emitters flank it on both sides.
 const deck=box(0,.43,0,6.15,.12,3.5,frameMat);
 const chamberFloor=box(0,.65,0,5.85,.055,3.18,steel);
 // Sloping chamber shell; framed glazing reveals the complete inner volume.
 slopedPanel(0,6.1,0,3.43,.045,glass,.22);
 for(const z of [-1.73,1.73]){
   beam([-3,.52,z],[-3,roofY(-3)+.21,z],.055,frameMat);
   beam([3,.52,z],[3,roofY(3)+.21,z],.055,frameMat);
   beam([-3,roofY(-3)+.23,z],[3,roofY(3)+.23,z],.055,frameMat);
   // No translucent side partition: the cutaway stays visually unobstructed.
 }
 // Rear wall only; open front and both ends provide a clear interior cutaway.
 const rearWall=box(0,1.15,1.72,5.92,1.05,.11,mat(0x8777c8,1,.12));
 for(let i=0;i<21;i++)box(-2.8+i*.28,1.15,1.795,.022,.9,.02,mat(0xaca0e0));
 // Structural legs connect all the way to the sloping roof.
 for(const x of [-2.82,2.82])for(const z of [-1.48,1.48])beam([x,-1.92,z],[x,roofY(x)+.1,z],.075,frameMat);
 // The 2 m silica gel region has textured granules and a dark solar absorber.
 slopedPanel(0,1.96,0,3.16,.105,solarMat,.05);
 slopedPanel(0,1.94,0,3.08,.07,silica,.16);
 const granules=[];const beadGeo=new THREE.IcosahedronGeometry(.044,1);
 for(let i=0;i<640;i++){
   const x=-.91+Math.random()*1.82,z=-1.45+Math.random()*2.9;
   const g=new THREE.Mesh(beadGeo,silica.clone());g.position.set(x,roofY(x)+.22+Math.random()*.06,z);g.scale.setScalar(.6+Math.random()*.75);scene.add(g);granules.push(g);
 }
 // Sky-facing radiative film, thermally conductive aluminium and copper coupling.
 const filmParts=[], conductorParts=[];
 for(const x of [-2.01,2.01]){
   filmParts.push(slopedPanel(x,1.92,0,3.16,.055,radiator,.17));
   conductorParts.push(slopedPanel(x,1.91,0,3.1,.09,steel,.065));
   for(let j=0;j<11;j++){
     const z=-1.36+j*.27;
     beam([x-.84,roofY(x-.84)-.05,z],[x+.84,roofY(x+.84)-.05,z],.022,copper);
   }
 }
 // Under-roof cold chamber: a shallow enclosed collection cavity.
 // Chamber is hollow: do NOT add a transparent solid box through its interior.
 // Exposed cross-section of insulation is on the back wall only.
 // No full-width floating slab or obstructing fin array in the cutaway.
 // The two side condenser strips are mounted under their respective metal conductors.
 for(const x of [-2.02,2.02]) slopedPanel(x,1.80,0,2.90,.038,steel,-.045);
 // Central hot vapour duct is thermally separated from the condenser zone.
 // Curved vapour-transfer ducts replace the obstructing flat transparent partitions.
 const tubeMat=mat(0xa4aeb9,.42,.55);
 function curvedTube(points,r=.082){const path=new THREE.CatmullRomCurve3(points.map(q=>new THREE.Vector3(...q)));const tube=new THREE.Mesh(new THREE.TubeGeometry(path,64,r,12,false),tubeMat);scene.add(tube);return path;}
 const tubePaths=[];for(const z of [-.92,0,.92]){
   tubePaths.push(curvedTube([[0,roofY(0)-.07,z],[0,1.92,z],[.52,1.58,z],[1.45,1.34,z],[2.15,1.17,z]],.075));
   tubePaths.push(curvedTube([[0,roofY(0)-.07,z],[0,1.92,z],[-.52,1.58,z],[-1.45,1.34,z],[-2.15,1.17,z]],.075));
 }
 const vents=[];for(let j=0;j<7;j++)vents.push(box(-.83,roofY(-.83)+.36,-1.58+j*.52,.22,.035,.17,steel));
 // Drain tray slopes gently right, with a visible gutter, downpipe and tank.
 const tray=box(0,.64,0,5.7,.035,2.94,mat(0x528b9d,.6,.45));tray.rotation.z=-.07;
 const gutter=box(2.91,.57,0,.21,.19,3.15,steel);
 beam([2.91,.55,0],[3.47,.55,0],.075,steel);
 beam([3.47,.55,0],[3.47,-1.05,0],.075,steel);
 const tank=box(3.47,-1.25,0,1.08,.86,1.16,mat(0x7ec7e3,.2));
 const tankWater=box(3.47,-1.64,0,.96,.03,1.04,dropMat);
 const base=box(0,-1.81,0,9,.09,6,mat(0x16323f));const grid=new THREE.GridHelper(9,18,0x315a65,0x203c48);grid.position.y=-1.75;scene.add(grid);
 // Independent scientific overlays: visible heat paths, invisible-vapour tracer particles,
 // radiative emission and condensate. All animation intensities follow engine outputs.
 const solarWaves=[],heatWaves=[],irWaves=[];
 function tracer(m,r=.035){const o=new THREE.Mesh(new THREE.SphereGeometry(r,8,6),m);scene.add(o);return o;}
 for(let i=0;i<36;i++){
   const x=-.9+(i%9)*.225,z=-1.1+Math.floor(i/9)*.7;
   const d=tracer(glowMat,.035);solarWaves.push({o:d,x,z,t:Math.random()});
 }
 for(let i=0;i<44;i++){
   const x=i%2===0?-2.05:2.05,z=-1.35+(i%11)*.27;
   const d=tracer(glowMat,.026);heatWaves.push({o:d,x,z,t:Math.random()});
 }
 for(let i=0;i<48;i++){
   const x=i%2===0?-2.05:2.05,z=-1.3+(i%12)*.24;
   const d=tracer(irMat,.027);irWaves.push({o:d,x,z,t:Math.random()});
 }
 const dots=[];
 for(let i=0;i<190;i++){
   const d=tracer(vaporMat,.024);const t=Math.random();dots.push({o:d,t,seed:Math.random(),z:-1.36+Math.random()*2.72,side:i%2?-1:1});
 }
 const condenserDrops=[];
 for(let i=0;i<150;i++){
   const x=-2.72+(i%25)*.225,z=-1.28+Math.floor(i/25)*.5;
   const d=tracer(dropMat,.026);d.position.set(x,1.12,z);condenserDrops.push({o:d,x,z,t:Math.random()});
 }
 // Environmental effects: wind, fog droplets and rain are distinct from water vapour.
 const fogMat=new THREE.MeshBasicMaterial({color:0x7199ff,transparent:true,opacity:.42,depthWrite:false});
 const rainMat=new THREE.MeshBasicMaterial({color:0x397cff,transparent:true,opacity:.78,depthWrite:false});
 const windMat=new THREE.LineBasicMaterial({color:0xe3e9f0,transparent:true,opacity:.62});
 const envFog=[],envRain=[],envWind=[];
 for(let i=0;i<260;i++){const o=new THREE.Mesh(new THREE.SphereGeometry(.012+Math.random()*.018,6,5),fogMat);scene.add(o);envFog.push({o,x:(Math.random()-.5)*10,y:.6+Math.random()*4.3,z:(Math.random()-.5)*5.8,seed:Math.random()});}
 for(let i=0;i<160;i++){const o=new THREE.Mesh(new THREE.CylinderGeometry(.005,.005,.24,4),rainMat);scene.add(o);envRain.push({o,x:(Math.random()-.5)*8.5,y:.5+Math.random()*5,z:(Math.random()-.5)*5.2,seed:Math.random()});}
 for(let i=0;i<34;i++){const geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0),new THREE.Vector3(.42,0,0)]);const o=new THREE.Line(geo,windMat);scene.add(o);envWind.push({o,x:(Math.random()-.5)*8,y:1.2+Math.random()*3.1,z:(Math.random()-.5)*4.8,seed:Math.random()});}
 const tubeTracers=[];for(let i=0;i<72;i++){const o=new THREE.Mesh(new THREE.SphereGeometry(.027,8,6),vaporMat);scene.add(o);tubeTracers.push({o,path:tubePaths[i%tubePaths.length],offset:Math.random()});}
 // Labels follow the corresponding roof zones rather than floating in a separate legend.
 const labelCanvas=(label,sub,color)=>{const c=document.createElement('canvas');c.width=640;c.height=130;const ctx=c.getContext('2d');ctx.fillStyle='#071b24d9';ctx.fillRect(0,0,640,130);ctx.fillStyle=color;ctx.fillRect(0,0,9,130);ctx.font='bold 38px sans-serif';ctx.fillText(label,26,53);ctx.fillStyle='#b6dce6';ctx.font='25px sans-serif';ctx.fillText(sub,26,97);const tex=new THREE.CanvasTexture(c);const m=new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false});const sp=new THREE.Sprite(m);sp.scale.set(2.0,.41,1);scene.add(sp);return sp;};
 const allLabels=[];function mark(label,sub,color,x,y,z,scale=1.0){const a=labelCanvas(label,sub,color);a.position.set(x,y,z);a.scale.multiplyScalar(scale);allLabels.push(a);return a;}
 const labelLeft=labelCanvas('RADIATIVE FILM','SKY-FACING COOLING', '#6e95ff');labelLeft.position.set(-2.05,roofY(-2.05)+.8,-1.8);
 const labelMid=labelCanvas('SORBENT · 2 m','SOLAR ADSORBER', '#f3bd6b');labelMid.position.set(0,roofY(0)+.8,-1.8);
 const labelRight=labelCanvas('RADIATIVE FILM','SKY-FACING COOLING', '#6e95ff');labelRight.position.set(2.05,roofY(2.05)+.8,-1.8);
 allLabels.push(labelLeft,labelMid,labelRight);
 mark('ALUMINIUM CONDUCTOR','METAL LAYER BELOW FILM','#d6e6f0',-2.05,roofY(-2.05)-.12,-1.77,.64);
 mark('ALUMINIUM CONDUCTOR','METAL LAYER BELOW FILM','#d6e6f0',2.05,roofY(2.05)-.12,-1.77,.64);
 mark('INSULATED REAR WALL','REDUCES HEAT LEAKAGE','#b0a5ff',0,1.23,1.92,.85);
 mark('CURVED VAPOUR TUBES','GEL → CONDENSATION ZONES','#ff6b63',0,1.65,-1.94,.84);
 mark('CONDENSATION CHAMBER','HOLLOW · OPEN CUTAWAY','#318dff',-1.35,.79,-1.85,.8);
 mark('DRAINAGE GUTTER','LIQUID WATER ONLY','#318dff',2.95,.72,-1.38,.57);
 mark('COLLECTION TANK','MEASURED WATER VOLUME','#318dff',3.48,-1.18,-.70,.58);
 mark('SOLAR ABSORBER','HEATS SORBENT','#f5bd60',0,3.18,0,.75);
 camera.position.set(8,5.5,10);orbit.target.set(.1,1.05,0);orbit.update();
 let last=performance.now(),shown=0,active=false;
 function dashboard(){const e=engine;$('m2prediction3h').textContent=forecast(s,e.material,phase,e.coolingMode).toFixed(3);const rows=[['Operating phase',e.phase.toUpperCase()],['Time of day',String(Math.floor(e.hour)).padStart(2,'0')+':'+String(Math.floor((e.hour%1)*60)).padStart(2,'0')],['Ambient dew point',Number.isFinite(dewPoint(s.temperature,s.rh))?dewPoint(s.temperature,s.rh).toFixed(1)+' °C':'None (0% RH)'],[SORBENTS[e.material].name+' temperature',e.gelT.toFixed(1)+' °C'],['Condenser temperature',e.condT.toFixed(1)+' °C'],[SORBENTS[e.material].name+' loading',(e.loading*1000).toFixed(1)+' g/kg'],['Sorbent equilibrium',(e.eq*1000).toFixed(1)+' g/kg'],['Moisture adsorbed',(e.ambientAdsorbed*1000).toFixed(2)+' g'],['Vapour in chamber',(e.vapor*1000).toFixed(2)+' g'],['Condensation condition',e.partial>saturationPa(e.condT)?'Condensation possible':'Condensation not possible'],['Liquid in transit',(e.liquid*1000).toFixed(2)+' g'],['Solar input',e.solarPower.toFixed(0)+' W'],['Net sky radiation',e.radiativePower.toFixed(0)+' W']];$('m2readings').innerHTML='<div class="heading">THERMAL / MASS READINGS</div>'+rows.map(([a,b])=>`<div class="stat"><span>${a}</span><b>${b}</b></div>`).join('');$('m2tank').textContent=e.tank.toFixed(3);$('m2clock').textContent=new Date(e.time*1000).toISOString().slice(11,19)+' · '+speed+'× · '+e.phase.toUpperCase();}
 function frame(now){requestAnimationFrame(frame);if(!active){last=now;return;}const dt=Math.min((now-last)/1000,.08);last=now;if(!paused){let remaining=dt*speed;while(remaining>0){const step=Math.min(remaining,2);engine.step(step,s,phase);remaining-=step;}visualClock+=dt;}
 const e=engine;
 const solarStrength=clamp(e.solar/900,0,1),heatStrength=clamp(Math.max(0,e.gelT-s.temperature)/45,0,1);
 solarWaves.forEach(({o,x,z,t})=>{o.visible=solarStrength>.01;const f=(visualClock*.46+t)%1;o.position.set(x,roofY(x)+1.65-f*1.36,z);o.scale.setScalar(.6+solarStrength*.9);o.material.opacity=.2+.75*solarStrength;});
 heatWaves.forEach(({o,x,z,t})=>{o.visible=heatStrength>.02;const f=(visualClock*.22+t)%1;o.position.set(x,1.13+f*(roofY(x)-1.18),z);o.material.opacity=(.2+.6*heatStrength)*(1-f*.6);});
 irWaves.forEach(({o,x,z,t})=>{o.visible=e.radiativePower>0;const f=(visualClock*.33+t)%1;o.position.set(x,roofY(x)+.28+f*1.15,z);o.material.opacity=.75*(1-f);});
 const vaporVisible=clamp(Math.floor(e.vapor*45000),0,dots.length);
 dots.forEach(({o,t,seed,z,side},i)=>{
   o.visible=i<vaporVisible;
   const f=(visualClock*(.05+Math.min(.2,e.lastDesorption*450))+t)%1;
   // Vapor is represented as tracers: from warm sorbent through the hollow cavity
   // toward the cooler chamber walls, not as physically visible steam.
   o.position.set(side*(.12+f*2.45),1.86-.65*f+.10*Math.sin(f*13+seed*6),z+.07*Math.sin(visualClock+seed*7));
 });
 const dropVisible=clamp(Math.floor(e.condensed*32000),0,condenserDrops.length);
 condenserDrops.forEach(({o,x,z,t},i)=>{
   o.visible=i<dropVisible;
   const f=(visualClock*.065+t)%1;
   o.position.set(x+f*.25,1.105-.44*f,z);o.scale.setScalar(.35+1.7*f);
 });
 // Weather effects follow the live Mode 2 controls, including heading and wind speed.
 const windRad=s.direction*Math.PI/180,wx=Math.cos(windRad),wz=Math.sin(windRad);
 const fogAmount=clamp(s.fog/.7,0,1),rainAmount=clamp(s.rain/35,0,1);
 const fogOn=$('m2fogshow').checked,rainOn=$('m2rainshow').checked,windOn=$('m2windshow').checked;
 envFog.forEach(({o,x,y,z,seed},i)=>{o.visible=fogOn&&i<Math.round(envFog.length*fogAmount);const t=visualClock*(.12+s.wind*.055)+seed*8;o.position.set(((x+wx*t+6)%12+12)%12-6,y+.08*Math.sin(t+seed*15),((z+wz*t+4)%8+8)%8-4);});
 envRain.forEach(({o,x,y,z,seed},i)=>{o.visible=rainOn&&i<Math.round(envRain.length*rainAmount);const t=visualClock*(1.9+s.rain*.065)+seed*8;o.position.set(x+wx*(t%5)*.22, .45+((y-t)%5+5)%5,z+wz*(t%5)*.22);o.rotation.z=-wx*.18;o.rotation.x=wz*.18;});
 envWind.forEach(({o,x,y,z,seed})=>{o.visible=windOn&&s.wind>.05;const t=visualClock*(.22+s.wind*.12)+seed*7;o.position.set(((x+wx*t+5)%10+10)%10-5,y,((z+wz*t+4)%8+8)%8-4);o.rotation.y=-windRad;o.scale.x=.5+s.wind*.07;});
 const tubeCount=Math.round(clamp(e.vapor*10000,0,tubeTracers.length));
 tubeTracers.forEach(({o,path,offset},i)=>{o.visible=$('m2vshow').checked&&i<tubeCount;const f=(visualClock*.12+offset)%1;o.position.copy(path.getPoint(f));o.material.opacity=.25+.55*(1-f);});
 dots.forEach(({o})=>{o.visible=o.visible&&$('m2vshow').checked;});
 for(const a of [...solarWaves,...heatWaves,...irWaves])a.o.visible=a.o.visible&&$('m2heatshow').checked;
 for(const a of allLabels)a.visible=$('m2labels').checked;
 const waterHeight=clamp(e.tank/.22,0,1)*.7;
 tankWater.scale.y=Math.max(.02,waterHeight/.03);
 tankWater.position.y=-1.64+waterHeight/2;
 vents.forEach(v=>v.rotation.z=e.phase==='adsorption'?.5:0);
 granules.forEach(g=>g.material.color.setHSL(.085+.035*e.loading/SORBENTS[e.material].capacity,.52,.46+.13*e.loading/SORBENTS[e.material].capacity));
 orbit.update();const w=$('m2view').clientWidth,h=$('m2view').clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.render(scene,camera);}shown+=dt;if(shown>.2){shown=0;dashboard();}}
 requestAnimationFrame(frame);dashboard();return {show(){active=true;panel.style.display='grid';last=performance.now();},hide(){active=false;panel.style.display='none';}};
}
