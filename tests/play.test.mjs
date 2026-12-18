import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from '../play.mjs';
const solution=[0,3];
const empty=()=>({cells:[0,0,0,0],hearts:3,mistakes:[]});
test('marking is free and reversible; correct cats stay and wrong guesses consume a heart only once',()=>{
 let s=empty(); s=play(s,solution,'mark',0); assert.equal(s.cells[0],2);
 s=play(s,solution,'mark',0); assert.equal(s.cells[0],0); assert.equal(s.hearts,3);
 s=play(s,solution,'cat',0); assert.equal(s.cells[0],1);
 assert.equal(play(s,solution,'mark',0),s);
 s=play(s,solution,'cat',1); assert.equal(s.hearts,2); assert.equal(s.cells[1],2);
 assert.equal(play(s,solution,'cat',1),s);
});
test('no moves after the final heart or after winning',()=>{
 const s={...empty(),hearts:1}; const lost=play(s,solution,'cat',1);
 assert.equal(lost.hearts,0); assert.equal(play(lost,solution,'cat',0),lost);
 const won=play(play(empty(),solution,'cat',0),solution,'cat',3);
 assert.equal(play(won,solution,'mark',2),won);
});
