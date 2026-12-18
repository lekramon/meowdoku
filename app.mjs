import { makePuzzle, conflicts } from './engine.mjs';
const $ = id => document.getElementById(id);
const colors = ['#ffe0a6','#c7e6b5','#badbed','#f6c8cd','#ded1f4','#ffd0ad','#bce3d9','#f4eb9c'];
const seeds = {6:Array.from({length:36},(_,i)=>i+1),7:[1,2,3,4,5,7,8,9,10,11,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38],8:[2,9,11,18,28,29,32,37,39,45,48,50,53,59,70,71,83,88,90,91,95,97,104,110,111,116,122,127,133,136,139,142,144,145,156,159]};
const board=$('board'), storage='meowdoku-v1';
let n, seed, day, puzzle, cells, buttons, active, undo, mode='cat';
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
function save(){try{localStorage.setItem(storage,JSON.stringify({n,seed,day,cells,undo}));}catch{}}
function start(size,key,date='',saved=null){
 n=size;seed=key;day=date;puzzle=makePuzzle(n,seed);active=0;
 const valid=a=>Array.isArray(a)&&a.length===n*n&&a.every(v=>[0,1,2].includes(v));
 cells=valid(saved?.cells)?saved.cells:Array(n*n).fill(0);
 undo=Array.isArray(saved?.undo)?saved.undo.filter(valid).slice(-100):[];
 $('size').value=n;board.style.setProperty('--n',n);board.replaceChildren();
 buttons=puzzle.regions.map((r,i)=>{
  const b=document.createElement('button');b.type='button';b.className='cell';b.dataset.index=i;b.tabIndex=i===0?0:-1;
  b.style.setProperty('--color',colors[r]);
  if(i%n<n-1&&puzzle.regions[i+1]!==r)b.classList.add('right');
  if(i+n<n*n&&puzzle.regions[i+n]!==r)b.classList.add('bottom');
  board.append(b);return b;
 });
 $('mode').textContent=day?`Desafio do dia · ${day.split('-').slice(1).reverse().join('/')}`:'Jogo livre';
 draw();
}
function draw(message=''){
 const cats=cells.flatMap((v,i)=>v===1?[i]:[]),bad=conflicts(n,puzzle.regions,cats), won=cats.length===n&&bad.size===0;
 for(const [i,b] of buttons.entries()){
  const v=cells[i];b.classList.toggle('bad',bad.has(i));b.classList.toggle('marked',v===2);
  if(v===1){if(!b.firstElementChild){const img=new Image();img.src='./cat.svg';img.alt='';b.replaceChildren(img);}}
  else b.textContent=v===2?'×':'';
  b.setAttribute('aria-label',`Linha ${Math.floor(i/n)+1}, coluna ${i%n+1}, região ${puzzle.regions[i]+1}, ${v===1?'gato':v===2?'marcada':'vazia'}${bad.has(i)?', em conflito':''}`);
 }
 $('count').textContent=`${cats.length} de ${n} gatos`;
 $('status').textContent=won?'Resolvido! Todos os gatos encontraram seu lugar.':message|| (bad.size?'Os gatos com contorno vermelho estão em conflito.':'');
 $('undo').disabled=!undo.length;$('hint').disabled=won;save();
}
function selectCell(i,focus=false){buttons[active].tabIndex=-1;active=i;buttons[active].tabIndex=0;if(focus)buttons[active].focus();}
function change(i,v){undo.push([...cells]);if(undo.length>100)undo.shift();cells[i]=cells[i]===v?0:v;draw();}
function pick(size){const options=seeds[size].filter(s=>size!==n||s!==seed);return options[Math.floor(Math.random()*options.length)];}
function newGame(size){start(size,pick(size));}
function daily(){const date=today(), days=Math.floor(Date.parse(date)/86400000);if(day===date)return;start(7,seeds[7][days%seeds[7].length],date);}
function setMode(next){mode=next;$('cat').setAttribute('aria-pressed',String(mode==='cat'));$('mark').setAttribute('aria-pressed',String(mode==='mark'));}
board.addEventListener('click',e=>{const b=e.target.closest('.cell');if(b){const i=Number(b.dataset.index);selectCell(i);change(i,mode==='cat'?1:2);}});
board.addEventListener('contextmenu',e=>{const b=e.target.closest('.cell');if(b){e.preventDefault();const i=Number(b.dataset.index);selectCell(i,true);change(i,2);}});
board.addEventListener('keydown',e=>{const b=e.target.closest('.cell');if(!b)return;const i=Number(b.dataset.index);const moves={ArrowUp:i>=n?i-n:i,ArrowDown:i<n*(n-1)?i+n:i,ArrowLeft:i%n?i-1:i,ArrowRight:i%n<n-1?i+1:i};if(Object.hasOwn(moves,e.key)){e.preventDefault();selectCell(moves[e.key],true);}else if(e.key.toLowerCase()==='x'){e.preventDefault();change(i,2);}});
$('new').onclick=()=>newGame(n);$('daily').onclick=daily;$('size').onchange=e=>newGame(Number(e.target.value));$('cat').onclick=()=>setMode('cat');$('mark').onclick=()=>setMode('mark');
$('undo').onclick=()=>{if(undo.length){cells=undo.pop();draw('Última jogada desfeita.');}};
$('hint').onclick=()=>{const wrong=cells.findIndex((v,i)=>v===1&&!puzzle.solution.includes(i));if(wrong>=0){selectCell(wrong,true);draw(`Revise o gato na linha ${Math.floor(wrong/n)+1}, coluna ${wrong%n+1}.`);return;}const i=puzzle.solution.find(i=>cells[i]!==1);if(i!==undefined){change(i,1);selectCell(i,true);draw('A dica colocou um gato no lugar certo.');}};
let previous;try{previous=JSON.parse(localStorage.getItem(storage));}catch{}
if(previous&&seeds[previous.n]?.includes(previous.seed)&&(!previous.day||previous.day===today()))start(previous.n,previous.seed,previous.day,previous);else newGame(6);
