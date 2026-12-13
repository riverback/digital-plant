/* 04.5 | Each production replaces a live apex by an internode and typed successors.
   World coordinates y up, angles in radians from vertical. */
const Flora=(()=>{
const pi=Math.PI, tau=2*pi, {sin,cos,min,max,hypot,abs}=Math
const clamp=(x,a=0,b=1)=>max(a,min(x,b)), copy=g=>JSON.parse(JSON.stringify(g))
function random(seed){let x=seed|0;return ()=>{x=x+0x6D2B79F5|0;let t=Math.imul(x^x>>>15,x|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
const pick=(a,r)=>a[Math.floor(r()*a.length)],U=(r,a,b)=>a+(b-a)*r()
const leaves=['针叶','披针','卵圆','心形','掌裂','羽状','深切','波缘'], blooms=['无','单轮','螺瓣','伞序','穗序','复花','重瓣','果实']
const modes=['尺度递归','向空生长','节律叶序','边缘伸展','邻域信号']
const edge=(to,yaw=0,s=1,w=1)=>({to,yaw,s,w})
function rule(r,k,i){
 const angle=U(r,.23,1.48),to=(i+1)%k,side=edge(to,angle,U(r,.55,.98),U(r,.35,1))
 const out=[edge(i,U(r,-.18,.18),U(r,.87,1.02)),side]
 if(r()<.47)out.push({...side,yaw:-angle})
 if(i&&r()<.28)out.splice(1)
 if(r()<.14)out[0].to=to
 if(r()<.20&&out.length>1)out.shift()
 return {n:2+Math.floor(r()*9),curve:U(r,-.08,.08),lift:U(r,-.065,.19),noise:r()*.16,
 mirror:r()<.6,life:2+Math.floor(r()*14),leaf:r()<.23?-1:Math.floor(r()*8),size:U(r,2.5,8),flower:r()<.48?0:1+Math.floor(r()*7),out}
}
function genome(seed,k,mode){
 let r=random(seed);k=k||1+Math.floor(r()*6)
 return {seed,mode:mode??Math.floor(r()*5),depth:3+Math.floor(r()*7),strength:U(r,.32,1),freq:U(r,.35,2.65),phase:r()*tau,
 hue:Math.floor(r()*7),root:U(r,.16,.65),mature:U(r,.25,.82),rules:Array.from({length:k},(_,i)=>rule(r,k,i))}
}
const ops=['调参','插入','删除','复制枝','替换','改接','复制芽','异型','节律']
function mutate(base,r,which,returnInfo=false){
 let g=copy(base),a=g.rules,i=Math.floor(r()*a.length),q=a[i],es=q.out,j=Math.floor(r()*es.length),e=es[j],op=which??(r()<.46?0:1+Math.floor(8*r()))
 if((op===2&&es.length<2)||([1,3].includes(op)&&es.length>=5)||(op===6&&a.length>=6)||(op===5&&a.length===1))op=0
 if(op===0){
 let key=pick(['curve','lift','n','life','noise','size','yaw','s','w'],r)
 let t=['yaw','s','w'].includes(key)?e:q
 let [l,h]={curve:[-.34,.34],lift:[-.25,.4],n:[1,22],life:[1,48],noise:[0,.38],size:[1,15],yaw:[-3,3],s:[.34,1.1],w:[.16,1.4]}[key]
 t[key]=clamp(t[key]+U(r,-.24,.24)*(h-l),l,h);if(['life','n'].includes(key))t[key]=Math.round(t[key])
 }else if(op===1)es.push(edge(Math.floor(r()*a.length),U(r,-2,2),U(r,.5,1)))
 else if(op===2)es.splice(j,1)
 else if(op===3)es.push({...e,yaw:-e.yaw+U(r,-.4,.4)})
 else if(op===4)a[i]=rule(r,a.length,i)
 else if(op===5)e.to=(e.to+1+Math.floor(r()*(a.length-1)))%a.length
 else if(op===6){let d=copy(a[e.to]);if(g.late)g.late.push(copy(g.late[e.to]));e.to=a.length;a.push(d);d.curve+=U(r,-.12,.12);d.out[0].to=e.to;d.life=1+Math.floor(r()*10)}
 else if(op===7){q.leaf=Math.floor(r()*9)-1;q.flower=Math.floor(r()*8);q.mirror=!q.mirror;g.hue=Math.floor(r()*7)}
 else {g.mode=Math.floor(r()*5);g.freq=U(r,.24,3);g.strength=r();g.depth=2+Math.floor(r()*10)}
 g.root=clamp(g.root+U(r,-.06,.06),.08,.85);g.mature=clamp(g.mature+U(r,-.06,.06),.1,.95)
 return returnInfo?{g,op:ops[op],i,j}:g
}
function cross(base,donor,r,mode=0,idx=0){
 let g=copy(base),a=g.rules,b=donor.rules
 for(let i=0;i<a.length;i++){
 let d=copy(b[i%b.length])
 if(mode===1){for(let key of ['leaf','flower','size'])a[i][key]=d[key]}
 else if(mode===2?i===idx:i===0||r()<.5){d.out.forEach(e=>e.to%=a.length);a[i]=d}
 }
 if(mode!==2)g.hue=donor.hue
 if(mode===0){g.root=(base.root+donor.root)/2;g.mature=(base.mature+donor.mature)/2;g.freq=donor.freq}
 return g
}
// templates use the same interpreter as the search. n counts units, life counts internodes.
const titles=['翠羽蕨','塔尖花椰','赤珊瑚','金盏星盘','绯穗','涟叶','雾杉','青灯果','银河伞','夜曲','林隙','缠枝莲']
function specimen(i){
 let g=genome(2719+i,1);g.rules=[]
 const P=(n,life,curve,lift,leaf,flower,size,out,mirror=false,noise=.025)=>g.rules.push({n,life,curve,lift,leaf,flower,size,out,mirror,noise})
 const axis=(angle,s=.78,t=1,u=.96)=>[edge(0,0,u),edge(t,angle,s),edge(t,-angle,s)]
 const fork=(a,s,t)=>[edge(t,a,s),edge(t,-a,s)]
 const main=edge(0),cont=edge(1)
 Object.assign(g,{hue:[0,3,2,1,2,4,5,0,1,6,3,4][i],depth:7,strength:.8,mode:[0,0,1,2,2,3,4,1,0,4,1,3][i],freq:2.39996})
 switch(i){
 case 0:P(5,23,.009,0,-1,0,4,axis(1.16,.83,1,.964));P(4,8,-.025,.017,0,0,2.7,[edge(1,0,.94),...fork(1.16,.63,2)]);P(4,2,0,.02,1,0,2.6,[edge(2,0,.8)]);break
 case 1:for(let j=0;j<4;j++)P(4,11,.001,.034,0,0,1.8,[edge(j,0,.898),...fork(.79,.59,(j+1)%4)],false,.007);break
 case 2:P(11,1,0,0,-1,0,2,fork(.55,.97,1));P(9,13,.037,.017,-1,7,2.2,fork(.54,.89,1),false,.13);break
 case 3:P(10,5,.005,0,1,0,7,[main]);g.rules[0].out.push(edge(1,.02,.95));P(2,34,0,0,-1,0,2,[cont,edge(2,1,.9)],true);P(9,2,0,0,0,2,4,[edge(2)]);break
 case 4:P(7,16,-.005,.02,1,0,8,[main,edge(1,.66,.8)],true);P(5,3,.04,.07,2,4,7,[cont]);break
 case 5:P(8,10,.036,.03,7,6,10,[main,edge(1,1.25,.78)],true);P(6,5,-.046,.025,7,1,7,[edge(1,0,.9)]);break
 case 6:P(6,15,0,.08,-1,0,4,axis(1.66,.8,1,.967));P(4,6,.019,.04,0,0,3,[edge(1,0,.94),...fork(.89,.62,2)]);P(3,2,0,.02,0,0,2,[edge(2)]);break
 case 7:P(9,4,-.02,.04,2,7,5,axis(1,.97));P(8,5,.033,-.01,3,7,5,[edge(1,0,.97),edge(2,1.1,.83)],true);P(6,2,0,-.09,2,7,6,[edge(2)]);break
 case 8:P(12,4,.004,0,5,0,7,[main,edge(1,.79,.73)],true);P(10,2,0,.07,5,0,4,[cont,...Array.from({length:9},(_,j)=>edge(2,(j-4)*.36,.91))]);P(14,1,0,.01,-1,3,4,[edge(2)]);break
 case 9:P(7,7,.065,.005,-1,0,2,[main,edge(1,1,.85)],true);P(6,15,.097,0,0,2,4,[edge(1,0,.93),edge(2,.61,.68)]);P(4,3,-.19,0,1,7,3,[edge(2)]);break
 case 10:P(18,1,-.01,.01,-1,0,3,[...fork(.62,1,1),cont]);P(9,8,0,.04,2,0,3,[edge(1,.33,.96),edge(1,-.6,.92)],true,.088);break
 case 11:P(7,15,.09,.035,3,6,8,[edge(0,-.25),edge(1,1.4,.87)],true);P(5,6,-.13,.015,4,6,6,[edge(1,0,.96)]);break
 }
 return g
}
// Developmental graft: apply donor only after a specified fraction of the node budget.
function graft(base,donor,when){
 let g=copy(base);g.switchAt=when;g.late=base.rules.map((_,i)=>{
 let q=copy(donor.rules[i%donor.rules.length]);q.out.forEach(e=>e.to%=base.rules.length);return q})
 return g
}
function blend(base,donor,r,f){
 let g=copy(base),b=donor.rules
 g.rules.forEach((q,i)=>{
 let d=b[i%b.length],mix=(x,y)=>x+(y-x)*f
 for(let key of ['curve','lift','noise','size','n','life']){q[key]=mix(q[key],d[key]);if(key==='n'||key==='life')q[key]=Math.round(q[key])}
 for(let key of ['leaf','flower','mirror'])if(r()<f)q[key]=d[key]
 let a=q.out,edges=r()<f?copy(d.out):a
 edges.forEach((e,j)=>{
 let x=a[j%a.length],y=d.out[j%d.out.length]
 for(let key of ['yaw','s','w'])e[key]=mix(x[key],y[key])
 e.to=(r()<f?y.to:x.to)%g.rules.length
 })
 q.out=edges
 })
 for(let key of ['root','mature','strength','freq'])g[key]+=(donor[key]-g[key])*f
 if(f>.5){g.mode=donor.mode;g.hue=donor.hue}
 return g
}
function grow(g,N=640,seed=7){
 let r=random(seed),a=g.rules,mode=g.mode,S=g.strength
 let nodes=[{x:0,y:0,p:-1,t:0,d:0,b:0,s:1,ang:0,k:0,leaf:false,side:1}],heap=[],uid=0
 function add(h){
 h.id=uid++;let i=heap.length;heap.push(h)
 while(i){let j=(i-1)>>1;if(heap[j].time<=h.time)break;heap[i]=heap[j];i=j}heap[i]=h
 }
 function take(){
 let h=heap[0],f=heap.pop()
 if(heap.length){let i=0,j;while((j=2*i+1)<heap.length){if(j+1<heap.length&&heap[j+1].time<heap[j].time)j++
 if(heap[j].time>=f.time)break;heap[i]=heap[j];i=j}heap[i]=f}
 return h
 }
 add({t:0,p:0,ang:0,d:0,k:0,s:1,side:1,time:0,w:1})
 let field=new Map(),at=[],ix=(x,y)=>Math.floor(x/3)*100000+Math.floor(y/3)
 if(mode===1&&S){let z=random(seed+700);for(let j=0;j<68;j++){let f=tau*z(),v=37*Math.sqrt(z());at.push({x:v*cos(f),y:29+v*sin(f)})}}
 function colonize(){
 let tips=heap.slice(0,90)
 for(let h of tips){h.dx=h.dy=0}
 for(let c of at){if(c.dead)continue;let best=625,w
 for(let h of tips){let l=nodes[h.p],d=(l.x-c.x)**2+(l.y-c.y)**2;if(d<best){best=d;w=h}}
 if(best<7)c.dead=true
 else if(w){let l=nodes[w.p];w.dx+=(c.x-l.x)/Math.sqrt(best);w.dy+=(c.y-l.y)/Math.sqrt(best)}}
 for(let h of tips)if(h.dx||h.dy)h.ang+=S*.86*sin(Math.atan2(h.dx,h.dy)-h.ang)
 }
 let turns=0
 while(heap.length&&nodes.length<=N){
 if(at.length&&turns++%7===0)colonize()
 let h=take(),{p,t,ang,d,k,s,side,w,time}=h,late=g.late&&nodes.length-1>=g.switchAt*N,q=late?g.late[t]:a[t],last=nodes[p],n=q.n,signal=0
 if(mode===2)n=max(1,Math.round(n*(1+.46*S*sin(g.freq*k+g.phase))))
 for(let j=0;j<n&&nodes.length<=N;j++){
 ang+=side*q.curve-q.lift*sin(ang)+q.noise*(2*r()-1)
 if(mode===4&&S){
 let sample=b=>{
 let x=(last.x+4*sin(b))/3-.5,y=(last.y+4*cos(b))/3-.5,j=Math.floor(x),l=Math.floor(y),u=x-j,v=y-l
 let F=(i,k)=>field.get(i*100000+k)||0
 return (1-v)*((1-u)*F(j,l)+u*F(j+1,l))+v*((1-u)*F(j,l+1)+u*F(j+1,l+1))}
 signal=sample(ang);ang+=.28*S*Math.tanh((sample(ang-.66)-sample(ang+.66))*.55)
 }
 let x=last.x+s*sin(ang),y=last.y+s*cos(ang)
 if(mode===4){let id=ix(x,y);field.set(id,1+(field.get(id)||0))}
 time+=1/w
 if(j===0)last.tip=0
 let leaf=q.leaf>=0&&(j===n-1||((q.leaf===0||q.leaf===5)&&j%3===1))
 let margin=leaf&&mode===3?S*(1-Math.exp(-.65*(1+k+d))):0
 last={x,y,p,t,d,late,b:time,s,ang,k,leaf,margin,side:j%2?-side:side,signal,tip:0,rank:1};p=nodes.length;nodes.push(last)
 }
 last.tip=1
 for(let l=0;l<q.out.length;l++){
 let e=q.out[l],lateral=l>0||abs(e.yaw)>.31,next=lateral?d+1:d,age=lateral||e.to!==t?0:k+1
 let scale=s*e.s*(mode===0&&lateral?1-.18*S:1)
 if((!lateral&&k+1>=q.life)||next>g.depth||scale<.145||d+age>56)continue
 let dir=e.yaw*(q.mirror&&k%2?-1:1)
 if(mode===2&&lateral)dir+=S*1.33*sin(k*g.freq+g.phase+l*.29)
 if(mode===4&&lateral&&signal*S>4)continue
 let sw=dir<0?-1:dir>0&&lateral?1:side
 add({t:e.to,p,ang:ang+dir,d:next,k:age,s:min(1.35,scale),side:sw,time:time+(lateral?1.2:0),w:clamp(w*e.w,.18,1.6)})
 }
 }
 return {nodes,at,open:heap.length}
}
return {grow,graft,blend,random,genome,specimen,titles,mutate,cross,ops,copy,leaves,blooms,modes,clamp,pick,U}
})()
if(typeof module!=='undefined')module.exports=Flora
