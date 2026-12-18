import test from 'node:test';
import assert from 'node:assert/strict';
import {makePuzzle, solve, conflicts} from '../engine.mjs';
test('30 tabuleiros reproduzíveis, com regiões conectadas e solução única',()=>{
 for(const n of [6,7,8]) for(let seed=1;seed<=10;seed++){
  const {regions,solution}=makePuzzle(n,seed);
  assert.deepEqual(makePuzzle(n,seed),{regions,solution});
  assert.equal(regions.length,n*n);
  assert.equal(conflicts(n,regions,solution).size,0);
  assert.deepEqual(solve(n,regions),[solution]);
  for(let k=0;k<n;k++){
   const part=regions.flatMap((v,i)=>v===k?[i]:[]); assert.ok(part.length);
   const seen=new Set([part[0]]);
   for(const a of seen) for(const b of part) if(Math.abs((a/n|0)-(b/n|0))+Math.abs(a%n-b%n)===1)seen.add(b);
   assert.equal(seen.size,part.length);
  }
 }
});
test('marca conflitos de coluna, linha, região e diagonal adjacente',()=>{
 const n=6, r=Array.from({length:n*n},(_,i)=>Math.floor(i/n)); r[14]=r[0];
 for(const b of [1, 12, 14, 7])assert.deepEqual([...conflicts(n,r,[0,b])],[0,b]);
 assert.equal(conflicts(n,r,[0,15]).size,0);
});
