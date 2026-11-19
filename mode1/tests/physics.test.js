import test from 'node:test';import assert from 'node:assert/strict';
import {dewPoint,fogFluxKgS,rainFluxKgS,criticalRadius} from '../src/physics/equations.js';import {WaterEngine} from '../src/physics/WaterEngine.js';import {DEFAULT} from '../src/data/constants.js';
test('dew point equals temperature at saturation',()=>assert.ok(Math.abs(dewPoint(20,100)-20)<1e-8));
test('no fog flux when fog off',()=>assert.equal(fogFluxKgS({...DEFAULT,fog:0}),0));
test('wind direction changes capture',()=>assert.ok(fogFluxKgS({...DEFAULT,direction:180})>fogFluxKgS({...DEFAULT,direction:0})));
test('rainfall independent of fog',()=>assert.ok(rainFluxKgS({...DEFAULT,fog:0,rain:10})>0));
test('critical sliding radius decreases with slope',()=>assert.ok(criticalRadius(40,15)<criticalRadius(5,15)));
test('water compartments conserve mass',()=>{const e=new WaterEngine();for(let i=0;i<2000;i++)e.step(.1,{...DEFAULT,rain:14});assert.ok(Math.abs(e.balance)<1e-8);assert.ok(e.tankL>0);});
