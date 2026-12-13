// The growth room shares a short accession URL or a self-contained program in the fragment.
function knownPlant(id) {
  if (Object.hasOwn(DB.items,id)) return sample(id);
  if (/^p([0-9]|10|11)$/.test(id)) return manual(Number(id.slice(1)));
}
function programOK(v){
  validate(v);
  const h=v.g;
  if(!Number.isInteger(h.depth)||h.depth<0||h.depth>64||Math.abs(v.seed)>2147483648||
      !Array.isArray(h.rules)||h.rules.concat(h.late||[]).some(q=>
        !Array.isArray(q.out)||q.out.some(e=>e.s>10||e.w>10)))throw Error();
  // Reconstruct numeric fields so links cannot pass arbitrary values to the editor or HTML.
  const keys=(o,names)=>Object.fromEntries(names.split(' ').map(k=>[k,o[k]]));
  const cleanRules=rules=>rules.map(q=>({
    ...keys(q,'n curve lift leaf flower size noise life'),mirror:!!q.mirror,
    out:q.out.map(e=>keys(e,'to yaw s w'))
  }));
  const program={...keys(h,'seed mode depth strength freq phase hue root mature'),rules:cleanRules(h.rules)};
  if(h.late)Object.assign(program,{late:cleanRules(h.late),switchAt:h.switchAt});
  return {label:'分享的植株',seed:v.seed,budget:v.budget,g:program};
}
function receivePlant() {
  const hash=location.hash;
  if(!hash.startsWith('#plant=') && !['','#grow'].includes(hash))return;
  const q=new URLSearchParams(location.search);
  const encoded=hash.startsWith('#plant=')?hash.slice(7):'';
  if(!encoded&&!q.has('id'))return;
  try{
    let v;
    if(encoded){
      if(encoded.length>26000)throw Error();
      v=programOK(JSON.parse(atob(encoded.replaceAll('-','+').replaceAll('_','/'))));
    }else{
      v=knownPlant(q.get('id'));
      if(!v)throw Error();
      if(q.has('seed'))v.seed=Number(q.get('seed'));
      if(q.has('n'))v.budget=Number(q.get('n'));
      validate(v);
      if(v.budget<16||Math.abs(v.seed)>2147483648)throw Error();
    }
    loadPlant(v);
    style=['ink','leaf','time','night'].indexOf(q.get('view'));
    if(style<0)style=1;
    channel=[0,1,2].includes(+q.get('channel'))?+q.get('channel'):0;
    if(q.has('step')&&/^\d+$/.test(q.get('step')))frame=Math.min(budget,+q.get('step'));
  }catch{note('无法载入这个链接，已保留当前植株')}
}
async function sharePlant(){
  let address;
  try{
    const u=new URL('./',location.href),s=u.searchParams;
    const idx=F.titles.indexOf(label),id=idx>=0?'p'+idx:label;
    const ref=knownPlant(id);
    if(ref&&JSON.stringify(ref.g)===JSON.stringify(g)){
      s.set('id',id);s.set('seed',seed);s.set('n',budget);
    }else{
      const v=programOK(current());
      const encoded=btoa(JSON.stringify({g:v.g,seed:v.seed,budget:v.budget})).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
      if(encoded.length>26000)throw Error();
      u.hash='plant='+encoded;
    }
    s.set('view',['ink','leaf','time','night'][style]);
    if(style===2)s.set('channel',channel);
    if(frame<+$('#step').max)s.set('step',frame);
    address=u.href;
  }catch{note('程序超出链接范围，可以导出程序文件');return}
  try{await navigator.clipboard.writeText(address);note('已复制这株植物的链接')}
  catch{window.prompt('复制这株植物的链接',address)}
}
