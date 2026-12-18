export function conflicts(n, regions, cats) {
  const bad = new Set(), list = [...cats];
  for (let i=0;i<list.length;i++) for(let j=i+1;j<list.length;j++) {
    const a=list[i], b=list[j], dy=Math.abs(Math.floor(a/n)-Math.floor(b/n)), dx=Math.abs(a%n-b%n);
    if (!dx || !dy || regions[a]===regions[b] || (dx===1 && dy===1)) { bad.add(a); bad.add(b); }
  }
  return bad;
}
export function solve(n, regions, limit=2) {
  const results=[], cells=[];
  function visit(r, used, colors, prev) {
    if(r===n){results.push([...cells]);return;}
    for(let c=0;c<n && results.length<limit;c++) {
      const cell=r*n+c, b=1<<c, g=1<<regions[cell];
      if ((used&b)||(colors&g)||Math.abs(c-prev)<=1) continue;
      cells.push(cell);visit(r+1,used|b,colors|g,c);cells.pop();
    }
  }
  visit(0,0,0,-2);return results;
}
export function makePuzzle(n, seed) {
  if (![6,7,8].includes(n)) throw new RangeError('Tamanho inválido');
  let state=seed>>>0;
  const random=(max)=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/4294967296*max);};
  function shuffle(a){for(let i=a.length-1;i>0;i--){const j=random(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
  const range=Array.from({length:n},(_,i)=>i);
  const neighbors=Array.from({length:n*n},(_,i)=>[i>=n?i-n:-1,i<n*(n-1)?i+n:-1,i%n?i-1:-1,i%n<n-1?i+1:-1].filter(x=>x>=0));
  function place(cols=[],used=0){if(cols.length===n)return cols; for(const c of shuffle([...range])){if((used&(1<<c))||Math.abs(c-(cols.at(-1)??-2))<=1)continue;const found=place([...cols,c],used|(1<<c));if(found)return found;}return null;}
  for(let run=0;;run++) {
    const solution=place().map((c,r)=>r*n+c), regions=Array(n*n).fill(-1), palette=shuffle([...range]);
    solution.forEach((i,r)=>regions[i]=palette[r]);
    for(let todo=n*n-n;todo>0;todo--){const edges=[];for(let i=0;i<regions.length;i++)if(regions[i]>=0)for(const j of neighbors[i])if(regions[j]<0)edges.push([j,regions[i]]);const [j,k]=edges[random(edges.length)];regions[j]=k;}
    if(solve(n,regions).length===1) return {regions,solution};
  }
}
