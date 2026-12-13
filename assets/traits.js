const Traits=(()=>{
const F=typeof require==='function'?require('./flora'):Flora
const {abs,max,min,log2,hypot}=Math,C=F.clamp
function measure(g,z){
 let a=z.nodes,n=a.length-1,L=0,R=0,T=0,B=0,H=0,E=0,x=0,y=0,leaf=0,head=0,area=0,arc=0
 let count=new Uint16Array(n+1),size=new Uint32Array(n+1),order=new Uint8Array(n+1),eq=new Uint8Array(n+1),largest=new Uint32Array(n+1),light=new Set(),seen=new Set(),first=1,load=0,bif=0,bal=0,turn=0
 for(let i=1;i<=n;i++){
 let v=a[i],{p,s,t}=v;count[p]++;L=min(L,v.x);R=max(R,v.x);B=min(B,v.y);T=max(T,v.y)
 arc+=s;x+=v.x;y+=v.y;seen.add(t);turn+=abs(Math.sin(v.ang-a[p].ang))
 if(i<=(n>>1))H=max(H,v.y)
 if(count[p]>1)first=min(first,i/n)
 if(v.leaf){leaf++;let q=v.late?g.late[t]:g.rules[t],u=q.size*s;area+=u*u*(q.leaf===0?.08:.36)*(1+.2*v.margin)
 for(let j=Math.floor(v.x-u*.24);j<=Math.floor(v.x+u*.24);j++)light.add(j)}
 if(v.tip){head++;E+=v.y}
 }
 let orderMax=1
 for(let i=n;i>=0;i--){
 let p=a[i].p;size[i]++
 if(!count[i])order[i]=1
 else if(eq[i])order[i]++
 if(count[i]>1){bif++;bal+=(1-largest[i]/size[i])*count[i]/(count[i]-1)}
 orderMax=max(orderMax,order[i])
 if(i){largest[p]=max(largest[p],size[i]);size[p]+=size[i]
 if(order[p]<order[i]){order[p]=order[i];eq[p]=0}else if(order[p]===order[i])eq[p]=1
 load+=abs(a[i].x-a[p].x)*size[i]}
 }
 let W=R-L,D=T-B,M=max(.1,W,D),cells=[new Set(),new Set(),new Set()],match=0
 for(let v of a){
 let u=(v.x-(R+L)/2)/M+.5,b=(v.y-B)/M
 for(let j=0;j<3;j++){let K=8<<j;cells[j].add(min(K-1,Math.floor(u*K))*64+min(K-1,Math.floor(b*K)))}
 }
 for(let c of cells[1])if(cells[1].has(64*(15-(c>>6))+(c%64)))match++
 let cover=cells[1].size/256,box=log2(cells[2].size/cells[0].size)/2
 return {n,W,D,ratio:W/(W+D||1),height:T,below:-B/(D||1),lean:x/n/M,density:head/n,heads:head,leaf,area,types:seen.size,arc,order:orderMax,bif,balance:bal/(bif||1),dom:Math.max(...Array.from(count,(c,i)=>c>1?largest[i]/n:0)),
 cover,box,sym:match/cells[1].size,turn:turn/n,first,early:H/(T||1),end:E/(head||1)/M,
 light:light.size,load:load/n,eff:light.size/(1+.003*arc+.013*load/n+.0006*area)}
}
function features(t){
 return [t.ratio,C(t.density*6),C(t.cover*2.1),C(t.height/65),t.early,C(t.order/7),C(t.turn*3),C(t.light/55),C(t.first*6),C(t.load/13)]
}
function cells(t){
 let bin=(a,k)=>min(k-1,Math.floor(C(a)*k))
 return [bin(t.ratio,28)*24+bin(t.density*6,24),bin(t.light/55,28)*24+bin(t.load/13,24),bin(t.early,28)*24+bin(t.first*6,24),bin(t.robust,28)*24+bin(t.cover*2,24)]
}
const unseen=t=>[t.sym,t.balance,C(t.box/1.65),t.below,t.lean+.5].map((x,i)=>Math.min(5,Math.floor(C(x)*6))).join('')
return {measure,features,cells,unseen}
})()
if(typeof module!=='undefined')module.exports=Traits
