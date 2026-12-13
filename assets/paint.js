/* Canvas botanical plates. All organ anchors are nodes of an actual rewrite. */
const Print=(()=>{
const F=typeof require==='function'?require('./flora'):Flora
const {abs,sin,cos,PI,min,max,hypot,sqrt}=Math,tau=2*PI
const palettes=[['#134339','#46845a','#bdd377','#fff6c7','#f59035','#ba2e22'],
['#1e5456','#668652','#c5c05d','#fff4ba','#ffb628','#aa421e'],
['#254c4e','#648767','#bcc18a','#ffc8ae','#ef513f','#870d35'],
['#16473e','#579551','#c2da65','#ffffdb','#ffda77','#b47024'],
['#20484d','#448a7c','#9bbd8c','#ffdedb','#db7494','#882853'],
['#193e47','#427676','#a7bd9a','#effad3','#82bad3','#2f5d81'],
['#16394c','#3b7682','#91c0aa','#ffcca2','#e68154','#ac4153']]
const inks=['#007766','#d3522a','#4359a6','#c59120','#95266e','#4098a5']
function draw(c,g,z,opt={}){
 let {x=0,y=0,w=c.canvas.width,h=c.canvas.height,style=1,until=z.nodes.length-1,small=false,fit=false,showField=false,channel=0}=opt
 let a=z.nodes,N=min(a.length-1,until),L=0,R=0,T=0,B=0,pal=palettes[g.hue],art=style===3
 let sz=new Uint32Array(N+1),kids=new Uint16Array(N+1)
 for(let i=N;i>0;i--){sz[i]++;sz[a[i].p]+=sz[i];kids[a[i].p]++}
 for(let i=1;i<=(fit?N:a.length-1);i++){
 let v=a[i],q=v.late?g.late[v.t]:g.rules[v.t],m=(v.leaf||q.flower&&v.tip?q.size*v.s*1.16:1)
 L=min(L,v.x-m);R=max(R,v.x+m);T=max(T,v.y+m);B=min(B,v.y-m)
 }
 let sc=.92*min(w/(R-L||1),h/(T-B||1)),px=1/sc
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x+w/2-sc*(L+R)/2,y+h/2+sc*(T+B)/2);c.scale(sc,-sc)
 function line(x1,y1,x2,y2,color,d){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.lineWidth=d;c.strokeStyle=color;c.stroke()}
 function dot(x,y,r,fill){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill()}
 function grad(y,len,...cols){let a=c.createLinearGradient(0,y,0,y+len);cols.forEach((v,i)=>a.addColorStop(i/(cols.length-1),v));return a}
 c.lineCap='round';c.lineJoin='round'
 if(style===2&&showField){
 if(g.mode===1)for(let v of z.at)dot(v.x,v.y,.38,v.dead?'#aa806454':'#ff8e33')
 if(g.mode===4)for(let i=1;i<=N;i+=3){let v=a[i];dot(v.x,v.y,3,'#ab4c3310')}
 }
 for(let i=1;i<=N;i++){
 let v=a[i],p=a[v.p],d=max(.66*px,.085+.76*sqrt(sz[i]/max(1,N))+.045*v.s)
 let color=style===2?(channel===1?'hsl('+(179-163*i/N)+',65%,40%)':channel===2?'hsl('+(210-min(200,(v.signal||0)*34))+',74%,42%)':inks[v.t]):art?'hsl('+(168+95*i/N+v.t*25)+',68%,70%)':style===0?'#25434a':sz[i]>N*.21?'#5c5033':pal[0]
 line(p.x,p.y,v.x,v.y,color,style===0||style===2||art?max(.88*px,d*.63):d)
 if(style===1&&d*sc>2.6)line(p.x-d*.14,p.y,v.x-d*.14,v.y,sz[i]>N*.21?'#ada36a':pal[1],d*.34)
 if(style===0&&kids[i]>1)dot(v.x,v.y,max(1.24*px,.21),'#e26532')
 if(style===2&&!kids[i])dot(v.x,v.y,2.3*px,color)
 }
 if(style===1||art){
 let r,lc
 function blade(shape,l,b,margin,mid,flip,detail){
 // curved midrib, two margins with independently sampled serrations and veins
 let bend=flip*.13*l,vein=[]
 function P(u,s){let f=Math.pow(max(0,sin(PI*u)),shape===2?.66:.94)
 if(shape===3)f=Math.pow(max(0,sin(PI*u)),.55)*(1.6-u)
 if(shape===6)f*=.66+.34*cos(10*PI*u)
 if(shape===7)f*=1+.19*sin(7*PI*u)
 let d=1+margin*.22*sin(11*PI*u+.5*s)+.045*sin(27*PI*u)
 return [bend*u*u+s*b*f*d,l*u-(shape===3?.48*b*f*(1-u)**4:0)]}
 c.beginPath();c.moveTo(0,0)
 let segments=small&&!margin?10:28
 for(let s of [1,-1])for(let j=0;j<=segments;j++){let u=s===1?j/segments:1-j/segments;c.lineTo(...P(u,s))}
 c.closePath()
 c.fillStyle=art?'#122f38':small?mid:grad(0,l,pal[0],mid,lc)
 c.fill();c.lineWidth=max(.35*px,.008*l);c.strokeStyle=art?mid:pal[0];c.stroke()
 if(detail){c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(0,l*.5,bend,l);c.strokeStyle=art?mid:'#ece8a6b5';c.lineWidth=max(.32*px,l*.014);c.stroke()
 if(!small&&l*sc>15)for(let s of [-1,1])for(let j=1;j<7;j++){let u=j*.125,[xx,yy]=P(u+.13,s*.88);c.beginPath();c.moveTo(bend*u*u,l*u);c.quadraticCurveTo(xx*.73,yy-l*.12,xx,yy);c.lineWidth=max(.24*px,.006*l);c.stroke()}}
 }
 function foliage(v,q,i,side){
 let len=q.size*v.s*(.7+r()*.34),f=q.leaf
 if(len*sc<.68)return
 lc=pal[2];let mid=art?'hsl('+(143+i/N*119)+',72%,67%)':r()<.17?pal[2]:pal[1]
 c.save();c.translate(v.x,v.y);c.rotate(-v.ang-side*(.61+.62*r()))
 line(0,0,0,len*.16,art?mid:pal[0],max(px*.5,.023*len));c.translate(0,len*.14)
 if(f===5||f===4){let n=f===4?2:3
 if(f===5)line(0,0,0,.85*len,mid,.028*len)
 for(let j=-n;j<=n;j++){c.save();if(f===5)c.translate(0,j?len*(.78-abs(j)*.19):.7*len);c.rotate(f===5?Math.sign(j)*.96:j*.43)
 blade(1,len*(f===4?.78-abs(j)*.1:.36),len*(f===4?.135:.074),v.margin,mid,side,!small);c.restore()}
 }else blade(f,len,len*[.048,.138,.265,.347,0,0,.26,.25][f],v.margin,mid,side,true)
 c.restore()
 }
 function flower(x,y,b,n,style){
 if(b*sc<.8)return
 c.save();c.translate(x,y)
 let hi=art?'#ffdda0':pal[3],mi=art?'#ff8458':pal[4],lo=art?'#d15e80':pal[5]
 if(style===7){dot(0,0,b*.67,lo);dot(-b*.06,b*.09,b*.54,mi);dot(-b*.2,b*.27,.135*b,hi);dot(0,-b*.55,.12*b,pal[0])}
 else{
 let fill=small?mi:grad(0,b,lo,mi,hi)
 for(let j=0;j<n;j++){let u=(n-j)/n;c.rotate(style===2?2.39996:tau/(style===6?8.4:n))
 let l=b*(.89+.16*r())*(style===6||style===2?.31+.69*u:1),d=l*(style===2?.18:.38)
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-d*.54,l*.29,-d*1.55,l,0,l);c.bezierCurveTo(d*1.4,l,d*.64,l*.31,0,0)
 c.fillStyle=fill;c.fill();c.strokeStyle=art?hi:lo;c.lineWidth=max(.26*px,b*.009);c.stroke()
 if(!small&&b*sc>9)line(0,.11*l,0,.84*l,hi,max(.29*px,b*.014))}
 dot(0,0,b*.235,lo);for(let j=0;j<13;j++)dot(.052*b*sqrt(j)*sin(2.4*j),.052*b*sqrt(j)*cos(2.4*j),.038*b,hi)
 }
 c.restore()
 }
 for(let i=1;i<=N;i++){
 let v=a[i],q=v.late?g.late[v.t]:g.rules[v.t];r=F.random(i*13+g.seed)
 if(v.leaf){foliage(v,q,i,v.side);if(q.leaf===0)foliage(v,q,i,-v.side)}
 }
 for(let i=1;i<=N;i++){
 let v=a[i],q=v.late?g.late[v.t]:g.rules[v.t],f=q.flower
 if(!f||!v.tip||kids[i]||i+2>N&&N<a.length-1)continue
 r=F.random(i+g.seed);let b=q.size*v.s*.61
 c.save();c.translate(v.x,v.y);c.rotate(-v.ang)
 if(f===3||f===4||f===5){
 for(let j=-4;j<=4;j++){let X=b*(f===4?.29*(j%2?1:-1):sin(j*.37)),Y=b*(f===4?(j+4)*.19:cos(j*.37))
 line(0,0,X,Y,art?pal[2]:pal[0],max(.45*px,b*.026))
 if(f===5){for(let k=-2;k<=2;k++)flower(X+b*.21*sin(k*1.2),Y+b*.21*cos(k*1.2),b*.14,5,1)}
 else flower(X,Y,b*.31,5,1)}
 }else flower(0,0,b,f===2?23:f===6?19:5,f)
 c.restore()
 }
 }
 c.restore()
}
return {draw,inks,palettes}
})()
