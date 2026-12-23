const welcome = document.querySelector('#welcome');
const gardenScreen = document.querySelector('#garden-screen');
const finalScreen = document.querySelector('#final-screen');
const garden = document.querySelector('#garden');
const flowerLayer = document.querySelector('#garden-flowers');
const countLabel = document.querySelector('#flower-count');
const revealButton = document.querySelector('#reveal-button');
const hint = document.querySelector('#garden-hint');

let grown = 0;
let placements = [];
const initialFlowerCount = 6;
const flowersPerBunch = 3;
const revealAt = flowersPerBunch * 3;
const colors = [
  { outer:'#d97991', inner:'#f2a5ac', center:'#e9c774' },
  { outer:'#e6939a', inner:'#f8c0b5', center:'#e9bd68' },
  { outer:'#e59a78', inner:'#f4c19f', center:'#ebc96e' },
  { outer:'#c9768d', inner:'#e6a0aa', center:'#eed18a' }
];

document.querySelector('#open-garden').addEventListener('click', () => {
  welcome.classList.add('hidden');
  gardenScreen.classList.remove('hidden');
  // A few flowers are already here: the low stems sit on the grass, with lilies out on the pond.
  [[17,78,'lotus'],[44,68,'lotus'],[72,79,'lotus'],[30,66,'cosmos'],[86,72,'cosmos'],[56,87,'water']]
    .forEach(([x,y,type],i) => addFlower(x,y,type,i,true));
  updateCount();
});

garden.addEventListener('click', event => {
  if (grown >= revealAt) return;
  const bounds = garden.getBoundingClientRect();
  const x = Math.min(92,Math.max(8,((event.clientX-bounds.left)/bounds.width)*100));
  const y = Math.min(86,Math.max(48,((event.clientY-bounds.top)/bounds.height)*100));
  // Each tap makes a small bunch; all three flowers start their growing animation together.
  const bunch = [
    {dx:-7,dy:1},
    {dx:1,dy:-6},
    {dx:8,dy:2}
  ];
  bunch.forEach(({dx,dy}) => {
    const water = y > 72 && Math.random() < .3;
    const type = water ? 'water' : pick(['lotus','lotus','lotus','lotus','cosmos','cosmos','peony']);
    const [safeX,safeY] = choosePosition(x+dx+(Math.random()-.5)*5,y+dy+(Math.random()-.5)*5,type);
    addFlower(safeX,safeY,type,placements.length,false);
  });
  ripple(event.clientX-bounds.left,event.clientY-bounds.top);
  grown += flowersPerBunch;
  hint.classList.add('gone');
  updateCount();
  if (grown >= revealAt) revealButton.classList.remove('hidden');
});

function pick(list) { return list[Math.floor(Math.random()*list.length)]; }

// Try a few nearby points and choose the one farthest from existing stems.
// This keeps the garden loose and scattered without placing flowers on top of one another.
function choosePosition(x,y,type) {
  if (type === 'water') y = Math.max(53,Math.min(78,y));
  else y = Math.max(56,Math.min(90,y));
  let best = [x,y], bestScore = -1;
  for (let i=0;i<10;i++) {
    const candidateX = Math.min(94,Math.max(6,x+(Math.random()-.5)*15));
    const candidateY = Math.min(type==='water'?77:91,Math.max(type==='water'?53:55,y+(Math.random()-.5)*8));
    const score = placements.reduce((min,p) => Math.min(min,Math.hypot((candidateX-p.x)*.85,candidateY-p.y)),100);
    if (score > bestScore) { bestScore=score;best=[candidateX,candidateY]; }
  }
  return best;
}

function addFlower(x,y,type,index,initial) {
  const water = type === 'water';
  const size = water ? 92+Math.random()*14 : (type==='lotus'?100:type==='peony'?96:88)+Math.random()*18;
  const tilt = (Math.random()*20-10).toFixed(1)+'deg';
  const flower = document.createElement('div');
  flower.className = water ? 'water-flower' : 'flower'+(Math.random()>.55?' floaty':'');
  flower.style.left = `${x}%`; flower.style.top = `${y}%`;
  flower.style.setProperty('--size',`${size}px`); flower.style.setProperty('--tilt',tilt);
  flower.setAttribute('role','img'); flower.setAttribute('aria-label',`${type} flower`);
  if (water) flower.innerHTML = waterLilySvg();
  else {
    const warmOrange = {outer:'#e98248',inner:'#f6ad68',center:'#e9ce75'};
    const color = type==='cosmos' ? warmOrange : colors[(index+Math.floor(Math.random()*colors.length))%colors.length];
    flower.innerHTML = stemmedSvg(type,color);
  }
  flowerLayer.append(flower);
  placements.push({x,y});
  if (!initial) flower.animate([{filter:'saturate(.65)'},{filter:'saturate(1)'}],{duration:650});
}

function stemmedSvg(type,color) {
  const specs = { lotus:{count:9},cosmos:{count:8},peony:{count:11} };
  const s = specs[type] || specs.lotus;
  const petals = Array.from({length:s.count},(_,i) => {
    const angle = i*360/s.count + (Math.random()*5-2.5);
    const fill = i%3===0?color.outer:color.inner;
    let shape;
    if (type==='cosmos') {
      // Narrow, slightly wobbly petals make the orange flower read like a cosmos.
      shape = 'M35 40 C29 35 28 26 34 17 Q37 21 37 24 C43 29 41 36 35 40Z';
    } else if (type==='peony') {
      shape = 'M35 42 C27 39 25 31 29 25 Q33 26 35 21 Q38 25 42 23 C46 31 43 39 35 42Z';
    } else {
      shape = 'M35 41 C29 36 25 27 35 15 C44 26 42 35 35 41Z';
    }
    const wobble = (Math.random()*4-2).toFixed(1);
    return `<path class="petal" d="${shape}" fill="${fill}" stroke="#b96078" stroke-width=".8" stroke-linejoin="round" transform="rotate(${angle} 35 40) translate(${wobble} 0)"/>`;
  }).join('');
  const inner = type==='lotus' ? Array.from({length:6},(_,i)=>`<path class="petal inner-petal" d="M35 40 Q29 33 35 23 Q41 33 35 40Z" fill="${i%2?'#f4b2b3':'#ef9dac'}" stroke="#c86f83" stroke-width=".7" transform="rotate(${i*60+4} 35 40)"/>`).join('') :
    type==='peony' ? Array.from({length:5},(_,i)=>`<path class="petal inner-petal" d="M35 40 Q29 34 35 27 Q42 34 35 40Z" fill="${i%2?'#f6c0b6':'#ed9baa'}" stroke="#c86f83" stroke-width=".7" transform="rotate(${i*72+5} 35 40)"/>`).join('') : '';
  // Stem strokes draw themselves; petal paths open in two loose layers from the centre.
  return `<svg viewBox="0 0 70 100" aria-hidden="true">
    <path class="stem" d="M35 38 Q31 60 35 96" fill="none"/>
    <path class="leaf" d="M34 68 Q17 56 14 67 Q20 78 34 72Z" style="--leaf-angle:-8deg"/>
    <path class="leaf" d="M35 82 Q52 68 58 78 Q53 89 36 87Z" style="--leaf-angle:8deg"/>
    <g>${petals}${inner}<circle class="center" cx="35" cy="37" r="5.5" fill="${color.center}" stroke="#bd8961" stroke-width="1"/><circle class="center" cx="33" cy="35" r="1" fill="#fff0bd"/><circle class="center" cx="38" cy="38" r="1" fill="#fff0bd"/></g>
  </svg>`;
}

function waterLilySvg() {
  return `<svg viewBox="0 0 100 60" aria-hidden="true">
   <ellipse cx="51" cy="44" rx="43" ry="10" fill="#779072" stroke="#617a69" stroke-width="1.5"/>
   <path d="M51 44L82 37" stroke="#b87984" stroke-width="3"/>
   <g class="water-petals" fill="#e28b9d" stroke="#ba687c" stroke-width="1">
    <path d="M50 42Q22 34 37 12Q47 17 50 42Z"/><path d="M50 42Q37 16 53 7Q61 20 50 42Z"/>
    <path d="M50 42Q54 14 70 16Q71 30 50 42Z"/><path d="M50 42Q71 23 80 34Q70 43 50 42Z"/>
    <path d="M50 42Q29 27 24 38Q36 45 50 42Z"/><path d="M50 42Q44 30 52 20Q60 31 50 42Z" fill="#f0b2b6"/>
   </g><circle cx="52" cy="38" r="4" fill="#e5c26f"/>
  </svg>`;
}

function ripple(x,y) { const el=document.createElement('i');el.className='ripple';el.style.left=x+'px';el.style.top=y+'px';garden.append(el);el.addEventListener('animationend',()=>el.remove()); }
function updateCount() { const total=initialFlowerCount+grown; countLabel.textContent=`${total} flowers`; }

revealButton.addEventListener('click', () => {
  gardenScreen.classList.add('hidden'); finalScreen.classList.remove('hidden');
});
document.querySelector('#again-button').addEventListener('click', () => {
  finalScreen.classList.add('hidden'); gardenScreen.classList.remove('hidden');
});
