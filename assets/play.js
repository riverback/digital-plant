'use strict';
const el = id=>document.getElementById(id);
const favorites = ['r0-1042','p9','r0-51','p7','p11','r0-36'];
const plants = [...Object.keys(collection), ...Array.from({length:12},(_,i)=>'p'+i)];
const shuffle = choices=>choices[Math.floor(Math.random()*choices.length)];
const seed=7;
const model = id=>{
  const manual = id.startsWith('p'), order=Number(id.slice(1));
  const g=manual?Flora.specimen(order):collection[id],budget=manual?1536:512;
  const z=Flora.grow(g,budget,seed);
  return {id,g,z,budget,n:z.nodes.length-1,label:manual?Flora.titles[order]:id};
};
function address(item,style=1){
  const url=new URL('grow/',location.href);
  url.search=new URLSearchParams({id:item.id,seed,n:item.budget,view:['ink','leaf','time','night'][style]});
  return url;
}
function thumb(item){
  const cv=document.createElement('canvas');
  cv.width=cv.height=360;
  Print.draw(cv.getContext('2d'),item.g,item.z,{style:1});
  return cv;
}
const cv=el('tree'),ctx=cv.getContext('2d'),time=el('time');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let item,step,style=1,playing=false,raf,toast;
function draw(){
  ctx.clearRect(0,0,cv.width,cv.height);
  Print.draw(ctx,item.g,item.z,{style,until:step});
  time.value=step;
  el('counter').textContent=step+' / '+item.n;
}
function play(on){
  cancelAnimationFrame(raf);
  playing=on;
  el('symbol').setAttribute('d',playing?'M8 4v16M16 4v16':'M6 4L19 12L6 20Z');
  el('play').setAttribute('aria-label',on?'暂停生长':step===item.n?'重播生长':'继续生长');
  if(!on)return;
  if(step>=item.n)step=0;
  const initial=step,start=performance.now();
  function advance(now){
    const next=Math.min(item.n,initial+Math.floor((now-start)*item.n/4100));
    if(step!==next){step=next;draw()}
    if(step<item.n)raf=requestAnimationFrame(advance);
    else play(false);
  }
  raf=requestAnimationFrame(advance);
}
function select(id){
  item=model(id);
  el('plant-name').textContent=item.label+'  ·  '+Flora.modes[item.g.mode];
  time.max=item.n;
  step=reduce?item.n:Math.ceil(item.n*.11);
  el('studio').href=address(item,style);
  for(const b of el('picks').children)b.setAttribute('aria-pressed',b.dataset.id===id);
  draw();play(!reduce);
}
for(const id of favorites){
  const v=model(id),b=document.createElement('button');
  b.dataset.id=id;b.setAttribute('aria-label',v.label);b.title=v.label;
  b.append(thumb(v));b.onclick=()=>select(id);el('picks').append(b);
}
for(const id of ['r0-8','r0-51','r0-66','r0-36','r0-1449','r0-772']){
  const v=model(id),a=document.createElement('a');
  a.href=address(v);a.append(thumb(v),id);el('band').append(a);
}
for(const b of document.querySelectorAll('[data-style]'))b.onclick=()=>{
  style=Number(b.dataset.style);
  for(const tab of b.parentNode.children)tab.setAttribute('aria-pressed',b===tab);
  el('viewer').classList.toggle('night',style===3);
  el('studio').href=address(item,style);draw();
};
el('shuffle').onclick=()=>select(shuffle(plants.filter(k=>k!==item.id)));
el('play').onclick=()=>play(!playing);
time.oninput=()=>{step=+time.value;play(false);draw()};
el('share').onclick=async()=>{
  const url=address(item,style);
  if(!playing&&step<item.n)url.searchParams.set('step',step);
  try{
    await navigator.clipboard.writeText(url.href);
    el('msg').textContent='已复制这株植物的链接';el('msg').hidden=false;
    clearTimeout(toast);toast=setTimeout(()=>el('msg').hidden=true,2300);
  }catch{window.prompt('复制链接',url.href)}
};
select(shuffle(favorites));
