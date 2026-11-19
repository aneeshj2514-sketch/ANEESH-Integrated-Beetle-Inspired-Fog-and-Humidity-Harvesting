import './mode2.css';
import {createMode2} from './mode2.js';
const simulation=createMode2(document.getElementById('mode2root'));
simulation.show();
window.addEventListener('message',event=>{if(event.data?.type==='beetleback-visibility'){if(event.data.visible)simulation.show();else simulation.hide();}});
