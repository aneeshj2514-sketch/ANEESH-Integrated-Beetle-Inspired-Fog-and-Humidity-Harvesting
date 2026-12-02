export const ROOF={width:3,length:3,capacityL:75,gravity:9.80665,waterDensity:997,baseHeight:1.55};
export const MATERIALS={silica:{name:'SiO₂ · Hydrophilic capture',contactAngle:35,advancing:48,receding:22,color:0x92e8ec},ptfe:{name:'PTFE · Hydrophobic drainage',contactAngle:112,advancing:123,receding:95,color:0x153e46}};
// Illustrative coating-specific inputs, NOT measured values. See MATERIAL_MODEL.md.
Object.assign(MATERIALS,{titania:{name:'TiO₂',contactAngle:20,advancing:32,receding:10,color:0xe3e7ef},polymer:{name:'Hydrophilic polymer',contactAngle:55,advancing:70,receding:40,color:0x86b4ed},pdms:{name:'PDMS',contactAngle:108,advancing:115,receding:85,color:0x506078},wax:{name:'Wax coating',contactAngle:100,advancing:115,receding:75,color:0x71654b}});
export const PHIL=['silica','titania','polymer'], PHOB=['ptfe','pdms','wax'];
export const DEFAULT={phil:"silica",phob:"ptfe",temperature:15,rh:98,fog:0.36,wind:3.4,direction:180,rain:0,slope:18,solar:210,efficiency:0.34};
export const PRESETS={fog:{label:'Coastal fog',temperature:15,rh:98,fog:.36,wind:3.4,direction:180,rain:0,slope:18,solar:210},dry:{label:'Hot & dry',temperature:39,rh:19,fog:0,wind:6.2,direction:155,rain:0,slope:18,solar:820},storm:{label:'Rainstorm',temperature:20,rh:99,fog:.08,wind:9.5,direction:210,rain:18,slope:18,solar:45},humid:{label:'Cool & humid',temperature:11,rh:96,fog:.14,wind:1.7,direction:180,rain:0,slope:18,solar:130},hotHumid:{label:'Hot & humid',temperature:35,rh:85,fog:0,wind:2.5,direction:180,rain:0,slope:18,solar:700}};
export const SPEEDS=[1,2,4,8,16,32,64,100];
