import { makePuzzle } from './engine.mjs';
import { play } from './play.mjs';
const $ = id => document.getElementById(id);
const colors = ['#ffe0a6','#c7e6b5','#badbed','#f6c8cd','#ded1f4','#ffd0ad','#bce3d9','#f4eb9c'];
const seeds = {6:Array.from({length:36},(_,i)=>i+1),7:[1,2,3,4,5,7,8,9,10,11,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38],8:[2,9,11,18,28,29,32,37,39,45,48,50,53,59,70,71,83,88,90,91,95,97,104,110,111,116,122,127,133,136,139,142,144,145,156,159]};
const board=$('board'), storage='meowdoku-v2';
let n, seed, day, puzzle, game, buttons, active, undo, tap;
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
function save(){try{localStorage.setItem(storage,JSON.stringify({n,seed,day,game}));}catch{}}
function start(size,key,date='',saved=null){
 n=size;seed=key;day=date;puzzle=makePuzzle(n,seed);active=0;tap=null;undo=[];
 const valid=s=>s && Array.isArray(s.cells)&&s.cells.length===n*n&&s.cells.every((v,i)=>[0,2].includes(v)||(v===1&&puzzle.solution.includes(i)))&&Number.isInteger(s.hearts)&&s.hearts>=0&&s.hearts<=3&&Array.isArray(s.mistakes)&&s.mistakes.every(i=>Number.isInteger(i)&&s.cells[i]===2&&!puzzle.solution.includes(i));
 game=valid(saved?.game)?saved.game:{cells:Array(n*n).fill(0),hearts:3,mistakes:[]};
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
function ended(){return !game.hearts || puzzle.solution.every(i=>game.cells[i]===1);}
function draw(message=''){
 const count=game.cells.filter(v=>v===1).length;
 for(const [i,b] of buttons.entries()){
  const v=game.cells[i];b.classList.toggle('bad',game.mistakes.includes(i));b.classList.toggle('marked',v===2);
  if(v===1){if(!b.firstElementChild){const img=new Image();img.src='./cat.svg';img.alt='';b.replaceChildren(img);}}
  else b.textContent=v===2?'×':'';
  b.setAttribute('aria-label',`Linha ${Math.floor(i/n)+1}, coluna ${i%n+1}, região ${puzzle.regions[i]+1}, ${v===1?'gato encontrado':game.mistakes.includes(i)?'palpite errado':v===2?'marcada':'vazia'}`);
 }
 $('count').textContent=`${count} de ${n} gatos`;
 $('hearts').textContent='♥'.repeat(game.hearts)+'♡'.repeat(3-game.hearts);
 $('hearts').setAttribute('aria-label',`${game.hearts} de 3 vidas`);
 $('status').textContent=count===n?'Resolvido! Todos os gatos encontraram seu lugar.':!game.hearts?'Suas vidas acabaram. Reinicie para tentar o mesmo tabuleiro.':message;
 $('undo').disabled=!undo.length||ended();$('hint').disabled=ended();save();
}
function selectCell(i,focus=false){buttons[active].tabIndex=-1;active=i;buttons[active].tabIndex=0;if(focus)buttons[active].focus();}
function change(i,action){
 const next=play(game,puzzle.solution,action,i);if(next===game)return;
 if(action==='mark') undo.push(i);else undo=[];
 const message=next.hearts<game.hearts?'Não há gato nessa casa. Você perdeu uma vida.':next.cells[i]===1?'Gato encontrado!':'';
 game=next;draw(message);
}
function pick(size){const options=seeds[size].filter(s=>size!==n||s!==seed);return options[Math.floor(Math.random()*options.length)];}
function newGame(size){start(size,pick(size));}
function daily(){const date=today(),days=Math.floor(Date.parse(date)/86400000);if(day!==date)start(7,seeds[7][days%seeds[7].length],date);}
let stroke=null, ignoreClick=false;
board.addEventListener('pointerdown',e=>{
 const cell=e.target.closest('.cell');
 if(!cell||!e.isPrimary||e.button!==0)return;
 ignoreClick=false;
 stroke={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,drag:false,seen:new Set()};
 cell.setPointerCapture(e.pointerId);
});
board.addEventListener('pointermove',e=>{
 if(stroke?.id!==e.pointerId)return;
 if(!stroke.drag&&Math.hypot(e.clientX-stroke.x,e.clientY-stroke.y)<9)return;
 stroke.drag=true;tap=null;
 const dx=e.clientX-stroke.lastX,dy=e.clientY-stroke.lastY;
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/12));
 for(let s=0;s<=steps;s++){
  const cell=document.elementFromPoint(stroke.lastX+dx*s/steps,stroke.lastY+dy*s/steps)?.closest('.cell');
  if(!cell||!board.contains(cell))continue;
  const i=Number(cell.dataset.index);if(stroke.seen.has(i))continue;
  stroke.seen.add(i);if(game.cells[i]===0)change(i,'mark');
 }
 stroke.lastX=e.clientX;stroke.lastY=e.clientY;
});
function finishStroke(e){
 if(stroke?.id!==e.pointerId)return;
 ignoreClick=stroke.drag;stroke=null;
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(type,finishStroke);
board.addEventListener('click',e=>{
 if(ignoreClick&&e.detail>0){ignoreClick=false;return;}
 const b=e.target.closest('.cell')||document.elementFromPoint(e.clientX,e.clientY)?.closest('.cell');
 if(!b||!board.contains(b))return;const i=Number(b.dataset.index);selectCell(i);
 const now=performance.now();
 if(e.detail>0&&tap?.i===i&&now-tap.at<=330){tap=null;change(i,'cat');}
 else {tap=e.detail>0?{i,at:now}:null;change(i,'mark');}
});
board.addEventListener('contextmenu',e=>{const b=e.target.closest('.cell');if(!b)return;e.preventDefault();tap=null;const i=Number(b.dataset.index);selectCell(i,true);change(i,'cat');});
board.addEventListener('keydown',e=>{const b=e.target.closest('.cell');if(!b)return;tap=null;const i=Number(b.dataset.index);const moves={ArrowUp:i>=n?i-n:i,ArrowDown:i<n*(n-1)?i+n:i,ArrowLeft:i%n?i-1:i,ArrowRight:i%n<n-1?i+1:i};if(Object.hasOwn(moves,e.key)){e.preventDefault();selectCell(moves[e.key],true);}else if(e.key.toLowerCase()==='g'||e.key.toLowerCase()==='x'){e.preventDefault();if(!e.repeat)change(i,e.key.toLowerCase()==='g'?'cat':'mark');}});
$('new').onclick=()=>newGame(n);$('daily').onclick=daily;$('size').onchange=e=>newGame(Number(e.target.value));$('restart').onclick=()=>start(n,seed,day);
$('undo').onclick=()=>{if(!undo.length||ended())return;tap=null;const next=play(game,puzzle.solution,'mark',undo.pop());if(next!==game){game=next;draw('Marcação desfeita.');}};
$('hint').onclick=()=>{
 tap=null;
 const cats=puzzle.solution.filter(i=>game.cells[i]===1);
 const i=game.cells.findIndex((v,i)=>!v&&cats.some(c=>Math.floor(c/n)===Math.floor(i/n)||c%n===i%n||puzzle.regions[c]===puzzle.regions[i]||(Math.abs(Math.floor(c/n)-Math.floor(i/n))===1&&Math.abs(c%n-i%n)===1)));
 if(i>=0){change(i,'exclude');selectCell(i,true);draw('Dica: esta casa conflita com um gato já encontrado.');return;}
 const next=puzzle.solution.find(i=>game.cells[i]!==1);
 if(next!==undefined){change(next,'cat');selectCell(next,true);draw('A dica revelou um gato.');}
};
let previous;try{previous=JSON.parse(localStorage.getItem(storage));}catch{}
if(previous&&seeds[previous.n]?.includes(previous.seed)&&(!previous.day||previous.day===today()))start(previous.n,previous.seed,previous.day,previous);else newGame(6);
