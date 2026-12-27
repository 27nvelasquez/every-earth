/* Every Earth: layout, camera, drawing and controls */
{
const VERSION='2026-12-26.7';
/* a phone holding an old copy swaps to the new one straight away, once */
fetch('version.txt?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.text():'').then(v=>{v=v.trim();if(!/^[\d.-]{8,20}$/.test(v)||v===VERSION)return;try{if(sessionStorage.getItem('every-earth.v')===v)return;sessionStorage.setItem('every-earth.v',v)}catch{return}location.reload()}).catch(()=>{});
const $=s=>document.querySelector(s),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const CALM=matchMedia('(prefers-reduced-motion:reduce)');

/* ---------- Titles, seasons and episodes ---------- */
const T={},S={},N={},BASE=[...STRANDS],NODES=[],MODE={eps:false,story:false};let EPS=null;
const fresh=()=>({tracks:[],home:null,x:0,y:0,z:0,k:0,cell:-1,img:null,big:null,asked:false,busy:false,tried:false,el:null,on:false,pop:0,px:0,py:0});
function when(d){const [y,m,a]=d.split('-').map(Number);return y+(m-1)/12+a/366}
TITLES.forEach(r=>{const [id,title,date,kind,art,dp,cast,desc]=r;T[id]={id,title,date,kind,art,dp,cast,desc,t:when(date),size:1,poster:'',...fresh()}});
const today=new Date(),NOW=today.getFullYear()+today.getMonth()/12+today.getDate()/366;
{let p='';for(const k of BASE[0].items.split(' ')){const t=T[k.replace('*','')];p=PHASES[t.id]||p;t.phase=p}}
/* a show opens out into season cards and episode cards; they borrow cast, links and universe from the show */
const parts={};
function split(t){if(parts[t.id])return parts[t.id];const plus=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};let last=t.date;const many=EPS[t.id].length>1;
  return parts[t.id]=EPS[t.id].map(z=>{const make=o=>Object.assign(Object.create(t),fresh(),o);let d=z.e.find(e=>e[2])?.[2]||plus(last,365);const first=d;
    const eps=z.e.map((e,i)=>{const known=!!e[2];d=e[2]||(i?plus(d,7):d);return make({id:`${t.id}.${z.n}.${e[0]}`,show:t,ep:true,sn:z.n,en:e[0],size:.62,title:e[1]||'Episode '+e[0],date:d,known,t:when(d)+i*.0004,poster:e[3]||'',desc:e[4]||t.desc,kind:'Episode',tag:`S${z.n} E${e[0]}`})});last=d;
    const node=make({id:`${t.id}.${z.n}`,show:t,season:true,sn:z.n,count:eps.length,date:first,t:when(first)-.0002,desc:z.n===1?t.desc:t.desc,tag:many?`Season ${z.n}`:`${eps.length} episodes`,...(z.p?{poster:z.p}:{poster:t.poster})});return{node,eps}})}
const act=id=>N[id]||N[id+'.1']||N[id+'.1.1']||null;
const keyOf=n=>{if(!MODE.story)return n.t;const h=n.show||n,q=STORY[h.id+'.'+(n.sn||1)]??STORY[h.id];return q===undefined?n.t:q+(n.ep?n.en*.0006+(h.id===n.id?0:.0001):0)};
function units(s){const E=MODE.eps&&EPS,U=[];
  for(const w of s.items.split(' ')){const star=w.endsWith('*'),id=star?w.slice(0,-1):w,m=id.match(/^(.+)\.(\d+)\.(\d+)$/);
    if(m){U.push({star,nodes:[split(T[m[1]]).find(z=>z.node.sn==m[2]).eps[m[3]-1]]});continue}
    const t=T[id];if(E&&EPS[id]){const P=split(t);if(star)U.push({star,nodes:[P[0].node]});else for(const q of P)U.push({nodes:[q.node,...q.eps]})}else U.push({star,nodes:[t]})}
  for(const u of U)for(const n of u.nodes)n.k=keyOf(n);
  let L;if(!E&&!MODE.story)L=U;else if(s.id==='mcu'&&!MODE.story)L=U.flatMap(u=>u.nodes.map(n=>({star:u.star,nodes:[n]}))).sort((a,b)=>a.nodes[0].k-b.nodes[0].k);else if(s.world)L=U;else L=U.sort((a,b)=>a.nodes[0].k-b.nodes[0].k);
  return L.flatMap(u=>u.nodes.map(n=>({n,star:u.star})))}
/* one strand per What If...? world, made the first time they are needed */
let worldList=null;
const worlds=()=>worldList||(worldList=WORLDS.map(([id,code,name,side,from,eps,note],i)=>({id,code,name,side,from:from||null,note,world:true,face:'whatif',fam:'mcu',color:['#8ff0d0','#7fe3f0','#a8f08f','#c7f28a','#8fd0ff','#b3e8d8'][i%6],items:eps.split(' ').map(e=>'what-if.'+e).join(' ')})));

/* ---------- Layout: x is release or story order, y is the lane, z is depth ---------- */
const mcu=BASE[0],GAP=1.55;let TAB=[],XMAX=1,YMAX=1,STEP=.16,FLAT=20;
const PRES={r:[[1966,0],[1985,7.5],[1998,21],[2008.34,46]],re:[[1966,0],[1985,44],[1998,104],[2008.34,150]],s:[[1888,0],[1943,5],[1966,9.5],[1985,16],[1998,26],[2010.2,46]],se:[[1888,0],[1943,9],[1966,17],[1985,52],[1998,108],[2010.2,150]]};
function xOf(t,B=TAB){if(t<=B[0][0])return B[0][1];for(let i=1;i<B.length;i++)if(t<=B[i][0]){const a=B[i-1],b=B[i];return lerp(a[1],b[1],(t-a[0])/(b[0]-a[0]||1))}return B.at(-1)[1]+(t-B.at(-1)[0])*3}
function yearAt(x){if(x<=TAB[0][1])return Math.floor(TAB[0][0]);for(let i=1;i<TAB.length;i++)if(x<=TAB[i][1]){const a=TAB[i-1],b=TAB[i];return Math.floor(lerp(a[0],b[0],(x-a[1])/(b[1]-a[1]||1))+.001)}return Math.floor(TAB.at(-1)[0])}
const trunkY=x=>(.62*Math.sin(x*.105)+.28*Math.sin(x*.26+1))*smooth(FLAT,FLAT+30,x),trunkZ=x=>.5*Math.sin(x*.16);
const pad=(a,b)=>.5*(a.size+b.size)+(a.ep&&b.ep?.22:a.ep||b.ep?.36:.55);
function build(){
  const E=!!(MODE.eps&&EPS),st=MODE.story;for(const n of NODES){n.tracks=[];n.home=null;if(n.el){n.el.classList.remove('on');n.on=false}}for(const s of STRANDS)if(s.el){s.el.classList.remove('on');s.on=false}
  NODES.length=0;for(const k in N)delete N[k];for(const k in S)delete S[k];
  let use=[...BASE];if(E&&EPS['what-if']){use=use.filter(s=>s.id!=='whatif').map(s=>s.id==='zombies'?{...s,base:s,items:'what-if.1.5 marvel-zombies',from:'ant-man-wasp',world2:true}:s);const at=use.findIndex(s=>s.id==='zombies');use.splice(at,0,...worlds())}
  STRANDS.length=0;STRANDS.push(...use);if(STRANDS[0]!==mcu)throw Error('trunk');
  STRANDS.forEach((s,i)=>{S[s.id]=s;s.i=i;const L=units(s);s.list=L.map(q=>q.n);for(const q of L){if(!q.star)q.n.home=s;q.n.tracks.push(s);q.n.fix=false}});
  for(const s of STRANDS)for(const n of s.list)if(n.home===s){n.i=NODES.length;NODES.push(n);N[n.id]=n}
  const PRE=PRES[(st?'s':'r')+(E?'e':'')],P0=PRE.at(-1);STEP=E?.22:.16;FLAT=P0[1]-26;
  for(let tries=0,wide=1;tries<9;tries++,wide*=1.12)if(place(E,st,PRE,P0,wide))break;
  /* the shape in the tree */
  const by=STRANDS.filter(s=>s!==mcu).sort((a,b)=>a.x0-b.x0);
  const first=s=>clamp((s.list.find(t=>t.home===s).x-s.x0)/(s.x1-s.x0)*.72,.05,.42);
  mcu.tree=[.72,0,0,0,0,.50,2.5];crown(mcu.tree,.50,.97);mcu.cl=first(mcu);
  by.forEach((s,r)=>{const q=(r+.5)/by.length,g=rng('tree'+s.id),th=lerp(1.98,.28,q)+.40*(g()-.5);s.tree=[.33+.36*q,r*2.39996,0,0,g()*6.28,th,0];crown(s.tree,th,.92+.16*g());s.cl=first(s)})}
function place(E,st,PRE,P0,wide){
  let p=null;for(const t of mcu.list){let x;if(st&&t.k<P0[0]-.01)x=Math.max(xOf(t.k,PRE),p?p.x+pad(p,t):0);else if(!p||p.k<P0[0]-.01&&t.k>=P0[0]-.01)x=Math.max(P0[1],p?p.x+pad(p,t):0);else x=p.x+pad(p,t)*wide+(E||st?0:.75*Math.max(0,t.t-p.t-.55));t.x=x;p=t}
  const f=mcu.list[0];TAB=PRE.filter(q=>q[0]<(st?P0[0]:f.k)-.001);for(const t of mcu.list)TAB.push([t.k,t.x]);TAB.sort((a,b)=>a[0]-b[0]);for(let i=1;i<TAB.length;i++)TAB[i][1]=Math.max(TAB[i][1],TAB[i-1][1]);
  for(const t of mcu.list){t.y=trunkY(t.x);t.z=trunkZ(t.x)}
  const lanes={'1':[],'-1':[]};let tails=0;XMAX=mcu.list.at(-1).x;YMAX=0;
  const start=s=>{if(!s.from||s.world&&!st)return null;const f=typeof s.from==='number'?null:(st&&s.id==='mtv'?act('first-avenger'):act(s.from));if(f)return{x:f.x,y:f.y,z:f.z};if(typeof s.from!=='number')return null;const x=xOf(s.from);return{x,y:trunkY(x),z:trunkZ(x)}};
  /* What If episodes that visit each other need places before their strands are drawn */
  const W=STRANDS.filter(s=>s.world||s.world2).flatMap(s=>s.list.filter(t=>t.home===s&&t.ep&&t.show.id==='what-if').map(t=>({t,s})));let c=-99;
  if(st)for(const {t,s} of W){const a=start(s);t.k=(t.sn===1&&t.en>7||t.sn>1&&['wi-82111','wi-91233','wi-72124','wi-37','wi-1093'].includes(s.id))?2023.83+t.sn*.004+t.en*.0003:a?-1:1888;t.from=a}
  W.sort((a,b)=>(a.t.k<0?0:a.t.k)-(b.t.k<0?0:b.t.k));for(const {t} of W){t.fix=true;if(st&&t.k<0)t.x=t.from.x+4.4;else if(st&&t.k<2020)t.x=xOf(t.k)+(t.k<1900?3+1.3*(t.en%4):2);else{c=Math.max(xOf(t.k),c+2.3);t.x=c}}
  for(const s of STRANDS){if(s===mcu)continue;const L=s.list,own=L.filter(t=>t.home===s),go=start(s);let q=null;
    for(const t of L){if(t.home!==s||t.fix){q=t;continue}let x=xOf(t.k);if(q)x=Math.max(x,q.x+pad(q,t));if(go)x=Math.max(x,go.x+3.6);t.x=x;q=t}
    for(let i=L.length-2;i>=0;i--){const t=L[i],n=L[i+1];if(t.home!==s||t.fix)continue;const lim=n.x-pad(t,n)-(E&&n.home===s?0:.35);if(t.x>lim)t.x=lim}
    if(go&&own[0].x<go.x+(s.world?1:3.1)-.01&&wide<2.6&&L.some(t=>t.home!==s))return false;
    const a=own[0].x-3.6,b=own.at(-1).x+2.6;let n=0;while((lanes[s.side][n]||[]).some(q=>a<q[1]&&b>q[0]))n++;(lanes[s.side][n]=lanes[s.side][n]||[]).push([a,b]);
    s.lane=s.side*(3.3+n*2.75);s.z=-.55*n-.9*rng(s.id)();const ph=s.i*1.7;XMAX=Math.max(XMAX,own.at(-1).x);
    own.forEach(t=>{t.y=s.lane+.3*Math.sin(t.x*.6+ph);t.z=s.z+.3*Math.sin(t.x*.4+ph)});
    const c=[],tl=()=>[s.side*(1.9+.17*(tails%7)),-2.4-.35*(tails%7)];
    if(go){c.push([go.x,go.y,go.z]);const d=own[0].x-go.x,far=Math.min(3+Math.abs(s.lane)*.8,d-4);if(d>8){const q=tl();tails++;c.push([go.x+3.4,trunkY(go.x+3.4)+q[0],q[1]],[own[0].x-far,trunkY(own[0].x-far)+q[0],q[1]])}else if(d>3)c.push([own[0].x-1.3,own[0].y,own[0].z])}
    else{const x=own[0].x-3.4-Math.abs(s.lane)*.95;c.push([x-3,trunkY(x-3),trunkZ(x-3)],[x,trunkY(x)+s.side*.1,trunkZ(x)],[own[0].x-1.2,own[0].y,own[0].z])}
    L.forEach((t,i)=>{const p=c.at(-1);if(t.home!==s&&i&&t.x-p[0]>8.5){const q=tl();tails++;if(L[i-1].home===s){c.push([p[0]+1.1,p[1],p[2]]);const w=Math.min(3.2+Math.abs(p[1]-q[0])*.75,t.x-p[0]-5);c.push([p[0]+w,trunkY(p[0]+w)+q[0],q[1]])}else c.push([p[0]+5,trunkY(p[0]+5)+s.side*3,-1.2]);if(t.x-c.at(-1)[0]>5.6)c.push([t.x-4.6,trunkY(t.x-4.6)+(L[i-1].home===s?q[0]:s.side*3),q[1]])}
      if(t.x>c.at(-1)[0]+.01)c.push([t.x,t.y,t.z])});
    const e=c.at(-1);s.open=L.at(-1).home===s;if(s.open)c.push([e[0]+1.3,e[1]+s.side*.1,e[2]],[e[0]+5.5,e[1]+s.side*1.5,e[2]-2]);
    s.lead=!!go;s.f=[spline(c,1),spline(c,2)];s.x0=c[0][0];s.x1=c.at(-1)[0];s.first=own[0].x}
  mcu.x0=-9;mcu.x1=mcu.list.at(-1).x+9;mcu.f=[trunkY,trunkZ];mcu.first=mcu.list[0].x;mcu.open=true;
  for(const s of STRANDS){s.n=Math.ceil((s.x1-s.x0)/STEP)+1;s.p=new Float32Array(s.n*4);
    for(let i=0;i<s.n;i++){const x=s.x0+i*STEP;let a=s.lead?1:smooth(s.x0,s.x0+3,x);if(s===mcu)a=smooth(-9,-3,x)*(.42+.58*smooth(mcu.first-6,mcu.first,x));if(s.open)a*=1-smooth(s.x1-(s===mcu?8:4.6),s.x1,x);
      s.p.set([x,s.f[0](x),s.f[1](x),a],i*4);YMAX=Math.max(YMAX,Math.abs(s.p[i*4+1]))}
    s.rgb=[1,3,5].map(i=>parseInt(s.color.slice(i,i+2),16)/255);s.a??=1;s.at??=1}
  return true}
/* monotone cubic: never overshoots a hotspot */
function spline(c,k){const n=c.length,d=[],m=[];for(let i=0;i<n-1;i++)d[i]=(c[i+1][k]-c[i][k])/(c[i+1][0]-c[i][0]);m[0]=0;m[n-1]=d[n-2];
  for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);let at=0;
  return x=>{if(x<c[at][0])at=0;let i=at;while(i<n-2&&x>c[i+1][0])i++;at=i;const h=c[i+1][0]-c[i][0],t=clamp((x-c[i][0])/h,0,1),t2=t*t,t3=t2*t;return c[i][k]*(2*t3-3*t2+1)+m[i]*h*(t3-2*t2+t)+c[i+1][k]*(3*t2-2*t3)+m[i+1]*h*(t3-t2)}}
const at=(s,x)=>{x=clamp(x,s.x0,s.x1);return[x,s.f[0](x),s.f[1](x)]};
function crown(o,th,k){o[2]=Math.sin(th)*k;o[3]=.655+.345*Math.cos(th)*k}
build();

/* ---------- Camera ---------- */
const gl0=$('#gl'),cam={x:60,y:0,k:4,sx:0,sy:0,yaw:.3,pit:.1,ys:1},goal={sx:0,sy:0};let W=1,H=1,F=1000,flight=null,follow=null,vx=0,vy=0,rail=null;
/* Which layout: details at the side (landscape and big screens) or as a bottom sheet (portrait). A = space the bars and details take. */
let isSide=false,isShort=false,PW=0,SH=0;const A={t:112,b:140,l:0,r:0},isOpen=()=>document.body.classList.contains('open'),side=()=>isSide;
const VW=()=>W-A.l-A.r-(isOpen()&&isSide?PW:0),VH=()=>isOpen()&&!isSide?H-SH-A.st:H-A.t-A.b;
const kMin=()=>Math.min(W/(XMAX+22),(H-A.t-A.b)/(YMAX*2+2)),kMax=260,kRead=()=>clamp(Math.min(VW()*.21,VH()*.335),50,clamp(H*.145,112,190));
let cA=1,sA=0,cB=1,sB=0,cR=1,sR=0;
function stretch(){const m=clamp((H-A.t-A.b-50)/2/((YMAX+1)*kMin()),1,14),t=smooth(Math.log(kMin()*1.05),Math.log(46),Math.log(cam.k));cam.ys=lerp(m,1,t)}
function aim(){cA=Math.cos(cam.yaw);sA=Math.sin(cam.yaw);cB=Math.cos(cam.pit);sB=Math.sin(cam.pit)}
function proj(x,y,z,o){const X=x-cam.x,Y=(y-cam.y)*cam.ys,x1=X*cA-z*sA,z1=X*sA+z*cA,y1=Y*cB-z1*sB,z2=Y*sB+z1*cB,d=F/cam.k-z2;o.d=d;o.s=F/Math.max(d,.05);o.x=W/2+cam.sx+(x1*cR-y1*sR)*o.s;o.y=H/2+cam.sy-(x1*sR+y1*cR)*o.s;return o}
function fly(x,y,k,o={}){vx=vy=0;follow=null;const far=Math.hypot(x-cam.x,y-cam.y)*Math.min(k,cam.k)/W;if(CALM.matches){cam.x=x;cam.y=y;cam.k=k;flight=null;return o.done?.()}
  flight={x0:cam.x,y0:cam.y,k0:Math.log(cam.k),x,y,k:Math.log(k),b:o.flat?0:clamp(Math.log2(1+far)*.55,0,2.1),t:0,dur:o.dur||clamp(.65+Math.log2(1+far)*.42,.65,2.3),done:o.done}}
function sizeShift(){const on=isOpen();goal.sx=(A.l-A.r-(on&&isSide?PW-A.r:0))/2;goal.sy=on&&!isSide?(A.st-SH)/2-8:(A.t-A.b)/2-(on?10:0)}
function fit(titles,pad=1){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const t of titles){a=Math.min(a,t.x);b=Math.max(b,t.x);c=Math.min(c,t.y);d=Math.max(d,t.y)}
  const k=clamp(Math.min((VW()-40)/(b-a+3*pad),(H-A.t-A.b)/(d-c+3.4*pad)),kMin(),kRead());return[(a+b)/2,(c+d)/2,k]}

/* ---------- WebGL ---------- */
let SPR=null;
let gl,P={},B={},tex={},DPR=Math.min(devicePixelRatio||1,2),scale=1;
const CW=192,CH=288;let COLS=21,AT=4096,AH=2048,cells=[],want=[];const cell=[0,1,2,3].map(l=>{const c=document.createElement('canvas');c.width=CW>>l;c.height=CH>>l;return c}),cellG=cell.map((c,l)=>{const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';return g});
const PROJ=`uniform vec2 uRes,uCam,uShift,uRoll;uniform vec4 uRot;uniform float uD,uF,uY;
vec3 pj(vec3 p){vec2 q=(p.xy-uCam)*vec2(1.,uY);float x1=q.x*uRot.x-p.z*uRot.y,z1=q.x*uRot.y+p.z*uRot.x,y1=q.y*uRot.z-z1*uRot.w,z2=q.y*uRot.w+z1*uRot.z;float d=max(uD-z2,.2);return vec3(uRes*.5+uShift+vec2(x1*uRoll.x-y1*uRoll.y,-x1*uRoll.y-y1*uRoll.x)*uF/d,d);}`;
/* The opening: every timeline is also a thread of one great tree. Threads climb the trunk together, then arch out.
   uI: how far the tree has become the map, turn, root or branch, waviness. uK: start, 1/length, height it leaves the trunk, angle. uL: reach, top, spread, phase. uO: base and size. */
const TREE=`uniform vec4 uI,uK,uL,uO;
vec3 tree(float x){float e=clamp((x-uK.x)*uK.y,0.,1.),h,r,a=uK.w;
if(uI.z>.5){float k=pow(e,.85);h=.03-.17*k-.035*sin(e*6.+uL.w)*e;r=.030+uL.x*pow(e,1.3);a+=.55*sin(e*4.+uL.w)*e;}
else{float s=uO.z,c=min(e/s,1.),k=clamp((e-s)/(1.-s),0.,1.),i=1.-k,y=uK.z*c,q=.014+.052*exp(-y*11.)+.012*sin(y*9.+uL.w);
h=(i*i*i+3.*i*i*k)*y+3.*i*i*k*.12+3.*i*k*k*(uL.y+.06)+k*k*k*(uL.y-.015);r=(i*i*i+3.*i*i*k)*q+3.*i*i*k*uL.x*.10+3.*i*k*k*uL.x*.56+k*k*k*uL.x;
a+=y*2.6+uL.z*k*sqrt(k)+.16*sin(k*9.+uL.w)*k;h+=.014*sin(k*13.+uL.w*2.)*k;}
a+=uI.y;return vec3(uO.xy,0.)+uO.w*vec3(h,r*cos(a),r*sin(a));}
vec3 place(vec3 p){if(uI.x>=1.)return p;float e=clamp((p.x-uK.x)*uK.y,0.,1.);return mix(tree(p.x),p,smoothstep(0.,1.,clamp(uI.x*1.4-.4*e,0.,1.)));}`;
const GLSL={
bg:[`attribute vec2 a;varying vec2 p;void main(){p=a;gl_Position=vec4(a,0.,1.);}`,
`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 p;uniform sampler2D uN;uniform vec2 uAsp,uPan,uRoll;uniform float uT,uZ;
void main(){vec2 q=p*uAsp*uZ;q=vec2(q.x*uRoll.x+q.y*uRoll.y,q.y*uRoll.x-q.x*uRoll.y);vec3 a=texture2D(uN,q*.21+uPan*.0032+vec2(uT*.0011,0.)).rgb,b=texture2D(uN,q*.37+uPan*.0061+vec2(.37,uT*.0016)).rgb;
float r=smoothstep(.42,.86,a.r*.62+b.g*.5),g=smoothstep(.40,.86,a.g*.6+b.b*.52),v=smoothstep(.42,.9,a.b*.7+b.r*.42);
vec3 c=vec3(.018,.034,.050)+vec3(.46,.15,.075)*r+vec3(.02,.27,.26)*g+vec3(.20,.085,.25)*v;c*=.35+.95*b.r*a.g*1.6;c*=1.-.34*dot(p,p)*.6;
gl_FragColor=vec4(c,1.);}`],
star:[`attribute vec4 a;uniform vec2 uPan,uAsp,uRoll;uniform float uT,uPx,uZ;varying float o;void main(){float d=.25+a.z*a.z;vec2 q=fract(a.xy-uPan*vec2(.0055,-.0055)*d)*2.4-1.2;q*=1.+uZ*d*.10;q*=mix(uAsp,vec2(max(uAsp.x,uAsp.y)),abs(uRoll.y));q=vec2(q.x*uRoll.x-q.y*uRoll.y,q.x*uRoll.y+q.y*uRoll.x)/uAsp;
gl_Position=vec4(q,0.,1.);gl_PointSize=(1.1+a.z*a.z*2.3)*uPx;o=(.28+.72*a.z)*(.72+.28*sin(uT*(.6+a.w*1.7)+a.w*40.));}`,
`precision mediump float;varying float o;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.95,.86)*o*smoothstep(1.,.1,r),1.);}`],
rib:[`attribute vec4 a;attribute vec4 b;${PROJ}${TREE}uniform float uW,uMin,uGrow;varying float v,u,o,hw;
void main(){vec3 p=pj(place(a.xyz)),q=pj(place(a.xyz+b.xyz*.12));vec2 t=q.xy-p.xy;t=t/max(length(t),.0001);hw=max(uW*uF/p.z,uMin);vec2 s=p.xy+vec2(-t.y,t.x)*b.w*hw;v=b.w;u=a.x;o=a.w*(1.-smoothstep(uGrow-3.,uGrow,a.x));if(uI.x<1.){float e=clamp((a.x-uK.x)*uK.y,0.,1.);o*=mix(uI.z>.5?1.:mix(uI.w,1.,smoothstep(uO.z*.9,uO.z+.34,e)),1.,smoothstep(.25,.8,uI.x));o*=mix(1.-smoothstep(.86,1.,e),1.,smoothstep(.86,1.,uI.x));}
gl_Position=vec4((s.x/uRes.x*2.-1.)*p.z,(1.-s.y/uRes.y*2.)*p.z,0.,p.z);}`,
`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying float v,u,o,hw;uniform vec3 uCol;uniform float uT,uA,uPh,uGrow;
float ln(float d,float k){return pow(k/(abs(d)+k),1.7);}
void main(){float e=1.-v*v;e*=e;float n=smoothstep(7.,24.,hw);
float f1=v-.40*sin(u*1.05+uPh+uT*.42)*sin(u*.31+uPh*2.1),f2=v-.44*sin(u*.77-uPh*1.7-uT*.31),f3=v-.27*sin(u*1.83+uT*.55+uPh*3.3);
float l=ln(f1,.030)*.75+ln(f2,.022)*.55+ln(f3,.018)*.5;float c=ln(v,mix(.26,.055,n));
float q=fract(u*.031-uT*.055+uPh*.37),z=exp(-(1.-q)*26.)*smoothstep(1.,.984,q);float br=.82+.18*sin(u*.55-uT*.9+uPh);
vec3 k=uCol*(exp(-v*v*7.)*mix(.30,.20,n)+l*n*.62+c*.95)*br+vec3(1.,.96,.88)*(c*c*.55+l*l*n*.10);
k+=mix(uCol,vec3(1.),.6)*z*(c*1.7+exp(-v*v*10.)*.35);
k+=vec3(1.,.93,.8)*exp(-abs(u-uGrow+2.)*1.4)*c*2.;
gl_FragColor=vec4(k*e*o*uA,1.);}`],
spr:[`attribute vec3 a;attribute vec4 b;attribute vec4 c;attribute vec4 d;uniform vec2 uRes;varying vec4 vb,vc,vd;void main(){vb=b;vc=c;vd=d;gl_Position=vec4((a.x/uRes.x*2.-1.)*a.z,(1.-a.y/uRes.y*2.)*a.z,0.,a.z);}`,
`precision mediump float;varying vec4 vb,vc,vd;uniform sampler2D uX;uniform float uT,uMode;
void main(){vec2 l=vb.xy;
if(uMode<.5){float r=length(l),s=vd.x,p=vd.y;float g=exp(-r*r*5.)*.5*s;float core=smoothstep(.27,.15,r)*vd.z;float w=fract(uT*.32+p);float ring=smoothstep(.055,.0,abs(r-.26-.55*w))*(1.-w)*vd.w;
float rim=smoothstep(.045,.0,abs(r-.40))*vd.z*.9;float ed=smoothstep(1.,.8,r);gl_FragColor=vec4((vc.rgb*(g+rim+ring*.9)+mix(vc.rgb,vec3(1.),.72)*core)*ed*vc.a,1.);}
else{vec2 h=vec2(1.,1.5),q=abs(l*h)-(h-.13);float ds=length(max(q,0.))+min(max(q.x,q.y),0.)-.13;float aa=vd.x;float m=1.-smoothstep(-2.*aa,0.,ds);vec3 t=texture2D(uX,vb.zw).rgb;
float sw=fract(uT*.07+vd.y)*6.-1.5;float sh=smoothstep(.30,.0,abs(l.x*.8+l.y*.5-sw+1.))*.15;t+=sh;t=mix(t,vc.rgb,smoothstep(-.075,-.02,ds)*vd.w);t*=vd.z;float al=m*vc.a;gl_FragColor=vec4(t*al,al);}}`]};
function program([v,f]){const p=gl.createProgram();for(const [t,s] of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
  gl.linkProgram(p);const r={p,u:{},a:{}};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const u=gl.getActiveUniform(p,i).name;r.u[u]=gl.getUniformLocation(p,u)}for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES);i<n;i++){const u=gl.getActiveAttrib(p,i).name;r.a[u]=gl.getAttribLocation(p,u)}return r}
function noise(){const n=256,d=new Uint8Array(n*n*4),g=rng('deep field'),lat=[0,1,2].map(()=>[4,8,16,32,64].map(m=>Float32Array.from({length:m*m},g)));
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(let c=0;c<3;c++){let v=0,a=.52;lat[c].forEach((L,o)=>{const m=4<<o,fx=x/n*m,fy=y/n*m,ix=fx|0,iy=fy|0,u=fx-ix,w=fy-iy,s=u*u*(3-2*u),t=w*w*(3-2*w),jx=(ix+1)%m,jy=(iy+1)%m;v+=a*lerp(lerp(L[iy*m+ix],L[iy*m+jx],s),lerp(L[jy*m+ix],L[jy*m+jx],s),t);a*=.52});d[(y*n+x)*4+c]=clamp((v-.12)*245,0,255);d[(y*n+x)*4+3]=255}return d}
function texture(w,h,data,min){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,min||gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t}
const vbuf=(d,u)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,u||gl.STATIC_DRAW);return b};
function initGL(){gl=gl0.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)return false;
  const big=gl.getParameter(gl.MAX_TEXTURE_SIZE)>=4096;AT=big?4096:2048;AH=big&&Math.min(innerWidth,innerHeight)>700?4096:2048;COLS=AT/CW|0;
  for(const k in GLSL)P[k]=program(GLSL[k]);B.quad=vbuf(new Float32Array([-1,-1,1,-1,-1,1,1,1]));const g=rng('stars');B.star=vbuf(Float32Array.from({length:760*4},g));
  ribbons();B.spr=gl.createBuffer();tex.n=texture(256,256,noise(),gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);tex.a=texture(AT,AH,null,gl.LINEAR_MIPMAP_NEAREST);gl.generateMipmap(gl.TEXTURE_2D);
  for(const c of cells)if(c.t)c.t.cell=-1;cells=Array.from({length:COLS*(AH/CH|0)},()=>({t:null,used:-9}));gl.disable(gl.DEPTH_TEST);return true}
function ribbons(){let n=0;for(const s of STRANDS){s.v0=n;n+=s.n*2}const d=new Float32Array(n*8);let j=0;
  for(const s of STRANDS)for(let i=0;i<s.n;i++){const a=i*4,m=Math.max(0,i-1)*4,q=Math.min(s.n-1,i+1)*4,p=s.p;let tx=p[q]-p[m],ty=p[q+1]-p[m+1],tz=p[q+2]-p[m+2];const l=Math.hypot(tx,ty,tz)||1;for(let e=-1;e<2;e+=2){d[j]=p[a];d[j+1]=p[a+1];d[j+2]=p[a+2];d[j+3]=p[a+3];d[j+4]=tx/l;d[j+5]=ty/l;d[j+6]=tz/l;d[j+7]=e;j+=8}}
  if(B.rib)gl.deleteBuffer(B.rib);B.rib=vbuf(d);SPR=new Float32Array(NODES.length*18*15)}
let facesIn=false;
/* The sheet holds the covers near the screen. A cover that has been off screen longest gives up its place. */
function seat(t){let b=null;for(const c of cells){if(!c.t){b=c;break}if(c.used<frame-3&&(!b||c.used<b.used))b=c}if(!b)return false;if(b.t){b.t.cell=-1;b.t.img=null}b.t=t;b.used=frame;t.cell=cells.indexOf(b);return true}
function stamp(t){if(t.cell<0)return;try{paintCard(cellG[0],CW,CH,t,t.img)}catch{t.img=null;paintCard(cellG[0],CW,CH,t,null)}gl.bindTexture(gl.TEXTURE_2D,tex.a);const x=t.cell%COLS*CW,y=(t.cell/COLS|0)*CH;
  for(let l=0;l<4;l++){if(l)cellG[l].drawImage(cell[l-1],0,0,CW>>l,CH>>l);gl.texSubImage2D(gl.TEXTURE_2D,l,x>>l,y>>l,gl.RGBA,gl.UNSIGNED_BYTE,cell[l])}}
function feed(ms){if(!facesIn)return;const t0=performance.now();want.sort((a,b)=>Math.abs(a.px-W/2)-Math.abs(b.px-W/2));for(const t of want){if(performance.now()-t0>ms)break;if(t.cell>=0||!seat(t))continue;stamp(t);ask4(t)}want.length=0}
function ask4(t){if(t.poster&&!t.img&&!t.busy){t.busy=true;queue.push(t);nextPoster()}}
/* Posters, when the daily list has them: a few at a time, nearest first, over the title cards */
const HOSTS=['https://image.tmdb.org/t/p/','https://media.themoviedb.org/t/p/'],SHOTS={listed:0,ok:0,bad:0,list:'waiting'};let queue=[],busy=0;
/* one picture: a second address if the first fails, then one more try a little later */
function picture(im,size,p,done,n=0){im.onload=()=>done(true);im.onerror=()=>n<3?setTimeout(()=>picture(im,size,p,done,n+1),n<1?0:1500*n):done(false);im.src=HOSTS[n%2]+size+p+(n>1?'?r='+n:'')}
function nextPoster(){while(busy<6&&queue.length){let i=0;queue.forEach((t,j)=>{if(Math.abs(t.x-cam.x)<Math.abs(queue[i].x-cam.x))i=j});const t=queue.splice(i,1)[0];if(t.cell<0){t.busy=false;continue}const im=new Image;busy++;im.crossOrigin='anonymous';
    picture(im,t.ep?'w300':'w185',t.poster,ok=>{busy--;t.busy=false;if(!t.tried){t.tried=true;ok?SHOTS.ok++:SHOTS.bad++}if(ok){if(t.cell>=0){t.img=im;stamp(t)}if(!t.big)refresh(t)}nextPoster()})}}
/* Every thumbnail outside the map is a canvas too: poster if we have it (the map's copy first, then a sharper one), title card until then */
function face(v,w,t){v.dataset.t=t.id;v.width=w;v.height=Math.round(w*1.5);const g=v.getContext('2d'),im=t.big||t.img;try{paintCard(g,w,v.height,t,im)}catch{paintCard(g,w,v.height,t,null)}
  if(t.poster&&!t.big&&!t.asked){t.asked=true;const b=new Image;b.crossOrigin='anonymous';picture(b,t.ep?'w300':'w342',t.poster,ok=>{if(ok){t.big=b;refresh(t)}else t.asked=false})}}
function refresh(t){document.querySelectorAll(`canvas[data-t="${t.id}"]`).forEach(v=>{if(v.width>1)face(v,v.width,t)})}
const getList=n=>fetch(LIVE+(n?'?r='+Date.now():'')).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).catch(e=>{if(n<2)return new Promise(r=>setTimeout(r,1200)).then(()=>getList(n+1));SHOTS.list='failed';throw e});
getList(0).then(d=>{if(!d?.t)return;SHOTS.list='loaded';for(const id in d.t){const t=T[id],v=d.t[id];if(!t)continue;if(/^\/[\w-]+\.(jpg|png)$/.test(v.p||'')){t.poster=v.p;SHOTS.listed++}if(v.w){const w={};for(const k of'sfrb')if(Array.isArray(v.w[k]))w[k]=v.w[k].filter(n=>typeof n==='string'&&n.length<40).slice(0,6);t.live=w}}t0live=isNaN(Date.parse(d.updated))?Date.now():d.updated;document.body.classList.add('live');$('#tmdb').src=$('#tmdb').dataset.src;for(const c of cells)if(c.t)ask4(c.t);if(track)paintAll()}).catch(e=>console.warn('Poster list:',e));
let t0live='';
const START='no-way-home',near8=()=>{const g=tree.goal||act(START);return[...NODES].sort((a,b)=>Math.abs(a.x-g.x)+Math.abs(a.y-g.y)-Math.abs(b.x-g.x)-Math.abs(b.y-g.y)).slice(0,8)};
let was='';
function measure(){const cs=getComputedStyle($('#safe')),n=v=>parseFloat(v)||0,B=document.body.classList;W=gl0.clientWidth||innerWidth;H=gl0.clientHeight||innerHeight;
  isSide=W>H?W>=520:W>=1000;isShort=H<500&&W>H;const roomy=Math.min(W,H)>=600;B.toggle('side',isSide);B.toggle('short',isShort);B.toggle('roomy',roomy);
  const R=document.documentElement.style;R.setProperty('--cw',(isShort?H<350?84:98:roomy?Math.min(210,Math.max(160,H*.17)):H<620?108:128)+'px');R.setProperty('--sh',roomy?'57%':'68%');const huge=W>=2200&&H>=1000,z=huge?1.25:1;B.toggle('huge',huge);R.setProperty('--pw',W>1700?'480px':'clamp(280px,42vw,430px)');
  A.st=n(cs.paddingTop);A.l=n(cs.paddingLeft);A.r=n(cs.paddingRight);A.t=(isShort?56:112)*z+A.st;A.b=(isShort?66:138)*z+n(cs.paddingBottom);PW=W>1700?480*z:clamp(W*.42,280,430);SH=H*(roomy?.57:.68)}
function resize(){const old=cam.k<=kMin()*1.12&&was;measure();F=1.3*Math.max(W,H*.8);const r=DPR*scale,cw=Math.round(W*r),ch=Math.round(H*r);if(gl0.width!==cw||gl0.height!==ch){gl0.width=cw;gl0.height=ch}
  sizeShift();drawMini();const now=[W>H,isSide,isShort,Math.round(W/60)].join();if(now===was)return;const first=!was;was=now;if(first)return;STRANDS.forEach(s=>s.pw=0);
  if(isOpen()&&track){flight=null;center(idx,false);requestAnimationFrame(()=>track&&center(idx,false));follow={x:cur.x,y:cur.y,k:kRead()}}else if(old){flight=null;cam.k=kMin();cam.x=(XMAX+6)/2;cam.y=0}else if(cam.k>42&&!flight)cam.k=clamp(cam.k,46,kMax)}

/* ---------- Labels that sit over the canvas ---------- */
const box=$('#labels');
function tag(t){if(t.el)return t.el;const e=t.el=el('div',t.ep?'tl ep':'tl',t.ep?t.tag:t.title),y=t.date.slice(0,4);if(!t.ep)e.append(el('small','',t.season?t.tag:t.t>NOW?'due '+y:y));if(seen.has(t.id))e.classList.add('seen');box.append(e);return e}
function pill(s){if(s.el)return s.el;const e=s.el=el('div','pill');e.style.borderColor=s.color;const b=el('b','',s.name);b.style.color=s.color;e.append(b,s.code);box.append(e);return e}
let seen=new Set;try{seen=new Set(JSON.parse(localStorage.getItem('every-earth.seen')||'[]'))}catch{}
const mark=()=>NODES.forEach(t=>t.el?.classList.toggle('seen',seen.has(t.id)));

/* ---------- Frame ---------- */
let cur=null,track=null,fam='all',grow=CALM.matches?999:-6,time=0,last=0,frame=0,vis=[],seenVx=0,idle=0,slow=0,running=true;
const pr={};
/* ---------- The tree: the opening, a view of its own, and the way from one arrangement to the next ----------
   grow: the opening, and the loading screen. stay: looking at the tree. unfold and fold: between tree and map. */
const TS=42,ease=x=>x<.5?4*x**3:1-(-2*x+2)**3/2,off={x:0,y:0};
const tree={on:!CALM.matches,ph:'grow',first:true,t:0,u:0,mix:0,dur:3.1,spin:.35,sv:0,zoom:1,zt:1,px:0,py:0,gate:0,goal:null,x:0,y:0,skip:false,then:null,end:null};
const reach=()=>clamp(W/H*.80,.34,.56);
/* the same shape as in the shader, for the lights that sit on it */
function treeAt(s,x){const [h0,ph,R0,top,w,,sp]=s.tree,R=R0*reach(),e=clamp((x-s.x0)/(s.x1-s.x0),0,1),c=s.cl,k=clamp((e-c)/(1-c),0,1),i=1-k,y=h0*Math.min(e/c,1),q=.014+.052*Math.exp(-y*11)+.012*Math.sin(y*9+w),A0=i*i*i+3*i*i*k;
  const h=A0*y+3*i*i*k*.12+3*i*k*k*(top+.06)+k*k*k*(top-.015)+.014*Math.sin(k*13+w*2)*k,r=A0*q+3*i*i*k*R*.10+3*i*k*k*R*.56+k*k*k*R,a=ph+y*2.6+sp*k*Math.sqrt(k)+.16*Math.sin(k*9+w)*k+tree.spin;return[tree.x+TS*h,tree.y+TS*r*Math.cos(a),TS*r*Math.sin(a),e]}
function put(t){const p=treeAt(t.home,t.x),m=smooth(0,1,clamp(tree.mix*1.4-.4*p[3],0,1));return[lerp(p[0],t.x,m),lerp(p[1],t.y,m),lerp(p[2],t.z,m),p[3]]}
/* where the map will be when the tree opens out; the sky keeps still when that changes */
function aimAt(g){const ox=tree.x,oy=tree.y,had=!!tree.goal;tree.goal=g;tree.x=g.x-TS*.52;tree.y=g.y;if(had){off.x+=ox-tree.x;off.y+=oy-tree.y}}
let nearList=null;const loaded=()=>{nearList=nearList||near8();const p=SHOTS.list==='failed'?1:nearList.filter(t=>t.tried||!t.poster&&SHOTS.list==='loaded').length/nearList.length,q=nearList.filter(t=>t.cell>=0).length/nearList.length;return(facesIn?.2:0)+.35*q+(SHOTS.list==='waiting'?0:.1)+.35*p};
function treeStep(dt){const I=tree,G=I.goal;I.t+=dt;if(!ptr.size){I.spin+=dt*.13+I.sv*dt;I.sv*=Math.exp(-dt*2.2)}I.zoom+=(I.zt-I.zoom)*(1-Math.exp(-dt*9));I.gate+=((I.ph==='stay'?1:0)-I.gate)*(1-Math.exp(-dt*6));
  if(I.ph==='grow'){for(const t of(nearList||near8()))if(t.cell<0)want.push(t);const done=loaded();const bar=$('#intro u');if(bar)bar.style.transform=`scaleX(${Math.max(done,Math.min(.9,I.t*.06)).toFixed(3)})`;
    if((I.skip&&facesIn||I.t>3.7&&done>.99||I.t>8)&&!I.hold){I.ph='unfold';I.u=0;I.dur=I.skip?1.5:3.1;titleHome(I.dur)}}
  else if(I.ph==='unfold')I.u=Math.min(1,I.u+dt/I.dur);else if(I.ph==='fold'){I.u=Math.max(0,I.u-dt/I.dur);if(I.u<=0){I.ph='stay';I.zt=I.zoom=1;I.px=I.py=0;const f=I.then;I.then=null;f?.()}}
  const u=I.u,e=ease(u),port=H>W,first=I.first,v=ease(clamp(u*1.12-.12,0,1)),a=Math.PI/2*(1-ease(clamp(u*1.15,0,1)));I.mix=u;cR=Math.cos(a);sR=Math.sin(a);
  const k0=first?H*(port?.60:.70)/TS*(1+.05*Math.min(I.t,6)/6):Math.min((H-A.t-A.b)*.97/(1.27*TS),W*1.12/(2*reach()*TS))*I.zoom,k1=G.k(),c=first?(port?.36:.40):lerp(.45,.74,smooth(1,2.6,I.zoom));
  cam.k=Math.exp(lerp(Math.log(k0),Math.log(k1),v)-.35*Math.sin(Math.PI*e)**2);cam.x=lerp(I.x+TS*(c+I.px),G.x+G.dx(),v);cam.y=lerp(I.y+TS*I.py,G.y+G.dy(),v);
  const far=1-smooth(8,55,cam.k);stretch();cam.ys=lerp(1,cam.ys,v);cam.yaw=lerp(-.16+.05*Math.sin(I.t*.4),.12+.2*far,v);cam.pit=lerp(0,.05+.16*far,v);const f=first?v:1;cam.sx=goal.sx*f;cam.sy=goal.sy*f;vx=vy=seenVx=0;aim();grow=XMAX+20;
  if(u>=1&&I.ph==='unfold'){I.on=false;I.first=false;I.mix=1;cR=1;sR=0;step.x=cam.x;document.body.classList.remove('morph');const f=I.end;I.end=null;f?.()}}
const still=()=>0,here=()=>{const k=cam.k;return{x:cam.x,y:cam.y,k:()=>k,dx:still,dy:still}};
/* close the map into the tree; then() runs once it has closed */
function fold(then,dur=1.9){flight=follow=null;vx=vy=0;for(const s of STRANDS)if(s.on){s.on=false;s.el.classList.remove('on')}for(const t of vis)if(t.on)hide(t);if(!tree.on)aimAt(here());tree.on=true;tree.first=false;tree.ph='fold';tree.u=CALM.matches?0:1;tree.dur=dur;tree.then=then;document.body.classList.add('morph')}
function unfold(g,end,dur=2.3){if(g)aimAt(g);for(const s of STRANDS)if(s.on){s.on=false;s.el.classList.remove('on')}for(const t of vis)if(t.on)hide(t);tree.on=true;tree.ph='unfold';tree.u=CALM.matches?1:0;tree.dur=dur;tree.end=end;document.body.classList.add('morph');document.body.classList.remove('tree');treeKey()}
const inTree=()=>tree.on&&tree.ph==='stay'&&!tree.then,busyTree=()=>tree.on&&!inTree();
function treeKey(){const on=document.body.classList.contains('tree'),b=$('#bTree');b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Back to the map':'See it as a tree')}
function showTree(){if(tree.on)return;shut();document.body.classList.add('tree');treeKey();fold(()=>document.body.classList.remove('morph'))}
/* back to the map, at a title if one was tapped */
function hideTree(t,s){if(!inTree())return;const back=tree.goal,g=t?{x:t.x,y:t.y,k:kRead,dx:still,dy:still}:back;unfold(g,()=>{if(t)select(t,s)})}

/* ---------- Which arrangement: movies and shows or every episode, release or story order ---------- */
const same=t=>N[t.id]||(t.show?N[t.show.id]:null)||act(t.id)||act((t.show||t).id)||act(START);
const loadEps=()=>EPS?Promise.resolve(EPS):fetch(EPISODES).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(d=>{const e={};for(const id in d.e){const z=d.e[id];if(T[id]&&Array.isArray(z)&&z.length)e[id]=z.filter(q=>Array.isArray(q.e)&&q.e.length).map(q=>({n:+q.n,p:okPic(q.p),e:q.e.map(x=>[+x[0],String(x[1]).slice(0,120),/^\d{4}-\d\d-\d\d$/.test(x[2])?x[2]:'',okPic(x[3]),String(x[4]||'').slice(0,400)])}))}return EPS=e});
const okPic=p=>/^\/[\w-]+\.(jpg|png)$/.test(p||'')?p:'';
function rebuild(){for(const c of cells)if(c.t){c.t.cell=-1;c.t.img=null;c.t=null}want.length=0;nearList=null;build();ribbons();focus=null;pillList=STRANDS;for(const s of STRANDS)s.at=s.a=fam==='all'||s.fam===fam?1:.1;drawMini();mark();choices()}
let choosing=false;
async function arrange(m){if(choosing||busyTree()||m.eps===MODE.eps&&m.story===MODE.story)return;choosing=true;const old={...MODE},say=x=>$('#optN').textContent=x;
  try{if(m.eps&&!EPS){say('Loading every episode...');await loadEps()}}catch{say('The episode list did not load. Check your connection and try again.');choosing=false;return}
  Object.assign(MODE,m);choices();try{localStorage.setItem('every-earth.view',JSON.stringify(MODE))}catch{}
  const seat0=cur||NODES.reduce((a,b)=>Math.hypot(b.x-cam.x,(b.y-cam.y)*2)<Math.hypot(a.x-cam.x,(a.y-cam.y)*2)?b:a),k=clamp(cam.k,56,96);shut();
  if(inTree()){rebuild();const t=same(seat0);aimAt({x:t.x,y:t.y,k:tree.goal.k,dx:still,dy:still});choosing=false;return}
  fold(()=>{rebuild();const t=same(seat0);unfold({x:t.x,y:t.y,k:()=>k,dx:still,dy:still},()=>{choosing=false},1.9)},1.3)}
function choices(){document.querySelectorAll('#opts [data-eps]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.eps==='1')===MODE.eps));document.querySelectorAll('#opts [data-story]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.story==='1')===MODE.story));
  $('#optN').textContent=(MODE.eps?'Every season and episode sits among the movies, and each What If...? world gets its own timeline. ':'')+(MODE.story?'Left to right is when things happen. The main timeline follows Disney+’s timeline order; other universes run in their own order.':'Left to right is when things came out.');
  $('#bView').classList.toggle('lit',MODE.eps||MODE.story)}
/* the big title shrinks into its place at the top */
function titleHome(d){const b=$('#intro b'),h=$('#home');if(!b)return;const A=b.getBoundingClientRect(),g=document.createRange();g.selectNodeContents(h);const Z=g.getBoundingClientRect(),k=Z.width/A.width;$('#intro').classList.add('go');
  b.animate?.([{transform:'none'},{transform:`translate(${(Z.left-A.left).toFixed(1)}px,${(Z.top-A.top).toFixed(1)}px) scale(${k.toFixed(4)})`}],{duration:d*620,delay:d*250,easing:'cubic-bezier(.65,0,.25,1)',fill:'both'})}
function step(dt){if(tree.on){treeStep(dt);for(const s of STRANDS)s.a+=(s.at-s.a)*(1-Math.exp(-dt*6));return}
  if(flight){const f=flight;f.t=Math.min(1,f.t+dt/f.dur);const e=f.t<.5?4*f.t**3:1-(-2*f.t+2)**3/2;cam.x=lerp(f.x0,f.x,e);cam.y=lerp(f.y0,f.y,e);cam.k=Math.exp(lerp(f.k0,f.k,e)-f.b*Math.sin(Math.PI*e)**2);if(f.t>=1){flight=null;f.done?.()}}
  else if(follow){const q=1-Math.exp(-dt*11);cam.x+=(follow.x-cam.x)*q;cam.y+=(follow.y-cam.y)*q;if(follow.k)cam.k+=(follow.k-cam.k)*q}
  else if(!ptr.size){if(Math.abs(vx)+Math.abs(vy)>.01){cam.x+=vx*dt;cam.y+=vy*dt;const q=Math.exp(-dt*2.6);vx*=q;vy*=q}
    if(rail&&Math.abs(vx)>.02){const y=at(rail,cam.x)[1];cam.y+=(y-cam.y)*(1-Math.exp(-dt*4))}}
  const q=1-Math.exp(-dt*14);if(!ptr.size&&!flight){const lx=clamp(cam.x,-2,XMAX+3),ly=clamp(cam.y,-YMAX,YMAX);cam.x+=(lx-cam.x)*q;cam.y+=(ly-cam.y)*q;const lk=clamp(cam.k,kMin()*.92,kMax);cam.k+=(lk-cam.k)*q}
  const w=1-Math.exp(-dt*7);cam.sx+=(goal.sx-cam.sx)*w;cam.sy+=(goal.sy-cam.sy)*w;
  const v=dt?(cam.x-(step.x??cam.x))*cam.k/W/dt:0;step.x=cam.x;seenVx+=(clamp(v,-2.5,2.5)-seenVx)*(1-Math.exp(-dt*5));
  const far=1-smooth(8,55,cam.k);cam.yaw=.12+.2*far-(CALM.matches?0:seenVx*.085);cam.pit=.05+.16*far;stretch();aim();
  if(grow<XMAX+12)grow+=dt*(grow<20?70:62);for(const s of STRANDS)s.a+=(s.at-s.a)*(1-Math.exp(-dt*6));
}
function draw(){
  const px=DPR*scale;gl.viewport(0,0,gl0.width,gl0.height);gl.disable(gl.BLEND);const asp=[W/Math.min(W,H),H/Math.min(W,H)],lz=Math.log2(cam.k/60);
  let p=P.bg;gl.useProgram(p.p);gl.bindBuffer(gl.ARRAY_BUFFER,B.quad);gl.enableVertexAttribArray(p.a.a);gl.vertexAttribPointer(p.a.a,2,gl.FLOAT,false,0,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex.n);gl.uniform1i(p.u.uN,0);
  gl.uniform2f(p.u.uAsp,asp[0],asp[1]);gl.uniform2f(p.u.uPan,cam.x+off.x,cam.y+off.y);gl.uniform1f(p.u.uT,time);gl.uniform1f(p.u.uZ,1-.07*lz);gl.uniform2f(p.u.uRoll,cR,sR);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  p=P.star;gl.useProgram(p.p);gl.bindBuffer(gl.ARRAY_BUFFER,B.star);gl.enableVertexAttribArray(p.a.a);gl.vertexAttribPointer(p.a.a,4,gl.FLOAT,false,0,0);gl.uniform2f(p.u.uPan,cam.x+off.x,cam.y+off.y);gl.uniform1f(p.u.uT,time);gl.uniform1f(p.u.uPx,px);gl.uniform1f(p.u.uZ,lz);gl.uniform2f(p.u.uRoll,cR,sR);gl.uniform2f(p.u.uAsp,asp[0],asp[1]);gl.drawArrays(gl.POINTS,0,760);
  /* strands */
  p=P.rib;gl.useProgram(p.p);gl.bindBuffer(gl.ARRAY_BUFFER,B.rib);gl.enableVertexAttribArray(p.a.a);gl.enableVertexAttribArray(p.a.b);gl.vertexAttribPointer(p.a.a,4,gl.FLOAT,false,32,0);gl.vertexAttribPointer(p.a.b,4,gl.FLOAT,false,32,16);
  gl.uniform2f(p.u.uRes,W,H);gl.uniform2f(p.u.uCam,cam.x,cam.y);gl.uniform2f(p.u.uShift,cam.sx,cam.sy);gl.uniform4f(p.u.uRot,cA,sA,cB,sB);gl.uniform1f(p.u.uD,F/cam.k);gl.uniform1f(p.u.uF,F);gl.uniform1f(p.u.uY,cam.ys);gl.uniform1f(p.u.uT,time%3600);gl.uniform1f(p.u.uGrow,grow);
  gl.uniform2f(p.u.uRoll,cR,sR);gl.uniform4f(p.u.uI,1,0,0,0);if(tree.on)drawTree(p);
  const span=(W*.5+Math.abs(cam.sx))/cam.k*1.35+4,x0=cam.x-span,x1=cam.x+span;
  if(!tree.on)for(const s of STRANDS){if(s.a<.02||s.x1<x0||s.x0>x1)continue;const i0=clamp(Math.floor((x0-s.x0)/STEP),0,s.n-1),i1=clamp(Math.ceil((x1-s.x0)/STEP)+1,0,s.n);if(i1-i0<2)continue;
    const main=s===mcu;gl.uniform1f(p.u.uW,main?.56:.37);gl.uniform1f(p.u.uMin,main?5.5:3.1);gl.uniform1f(p.u.uA,s.a*(main?1:.86));gl.uniform1f(p.u.uPh,s.i*1.618);gl.uniform3fv(p.u.uCol,s.rgb);gl.drawArrays(gl.TRIANGLE_STRIP,s.v0+i0*2,(i1-i0)*2)}
  /* hotspots and covers */
  const I=tree.on,late=I?smooth(.72,1,tree.mix):1,up=I?(tree.first&&tree.ph==='grow'?riseAt():9):0,lit=smooth(.3,.7,tree.mix);vis.length=0;for(const t of NODES){let e=0;if(!I&&(t.x<x0||t.x>x1||t.x>grow-1)){if(t.on)hide(t);continue}if(I){const q=put(t);e=q[3];proj(q[0],q[1],q[2],pr)}else proj(t.x,t.y,t.z,pr);if(pr.d<.6||pr.x<-160||pr.x>W+160||pr.y<-220||pr.y>H+220){if(t.on)hide(t);continue}
    let a=0;for(const s of t.tracks)if(s.a>a)a=s.a;t.px=pr.x;t.py=pr.y;t.s=pr.s*t.size;t.d=pr.d;t.al=a;
    if(I){const c=t.home.cl;t.al=a*smooth(e-.05,e+.05,up-.05)*lerp(smooth(c+.02,c+.10,e),1,lit);const g=Math.max(tree.gate,smooth(0,1,late*1.9-Math.abs(t.px-W/2)/W*.9));t.pop=lerp(.62,1,g);t.gate=g}else{t.pop+=((t===cur?1.2:1)-t.pop)*.14;t.gate=1}vis.push(t)}
  vis.sort((a,b)=>(a===cur)-(b===cur)||b.d-a.d);
  let j=0,n=0;const quad=(t,hw,hh,skew,u0,v0,c,al,d0,d1,d2,d3)=>{for(let i=0;i<6;i++){const x=Q[i][0],y=Q[i][1],m=1+x*skew;SPR[j]=t.px+x*hw;SPR[j+1]=t.py+y*hh*m;SPR[j+2]=1/m;SPR[j+3]=x;SPR[j+4]=y;SPR[j+5]=u0+(x*.5+.5)*CW/AT;SPR[j+6]=v0+(y*.5+.5)*CH/AH;SPR[j+7]=c[0];SPR[j+8]=c[1];SPR[j+9]=c[2];SPR[j+10]=al;SPR[j+11]=d0;SPR[j+12]=d1;SPR[j+13]=d2;SPR[j+14]=d3;j+=15}n+=6};
  for(const t of vis){const w=t.s*1.02,need=t.ep?smooth(17,24,w):smooth(19,28,w);if(need*t.gate>.01){if(t.cell>=0)cells[t.cell].used=frame;else want.push(t)}const pa=t.pa=need*(t.cell>=0?t.gate:0),joint=t.tracks.length>1,c=t===cur&&track?track.rgb:t.home.rgb;const lo=I?lerp(joint?3.4:t.ep?1.7:2.7,joint?8:t.ep?3.6:5.5,lit):joint?8:t.ep?3.6:5.5,hot=clamp(w*.62,lo,20)*(joint?1.35:1)*Math.min(1,t.pop);
    if(pa<.99)quad(t,hot,hot,0,0,0,c,t.al*(1-pa),1,t.i*.37%1,1,(w>7&&!t.ep||joint)&&(!I||lit>.9)?1:0);
    if(pa>.01){const g=w*(t===cur?1.25:joint?1.12:.98);quad(t,g,g*1.2,0,0,0,c,t.al*pa*(t===cur?.95+.2*Math.sin(time*2.6):joint?.8:t.ep?.3:.42),1,t.i*.37%1,0,t===cur||joint?.55:0)}}
  const glows=n;for(const t of vis)if(t.pa>.01){const w=t.s*.5*t.pop*(.72+.28*t.pa),bob=CALM.matches?0:Math.sin(time*.8+t.i*1.9)*t.s*.012;t.py+=bob;const c=t===cur&&track?track.rgb:t.home.rgb,due=t.t>NOW;t.hw=w;quad(t,w,w*1.5,clamp(-seenVx*.05+(t.px-W/2)/W*.05,-.14,.14),(t.cell%COLS)*CW/AT,(t.cell/COLS|0)*CH/AH,c,t.pa*(.12+.88*smooth(.1,.9,t.al)),1.6/w/px*1.2,t.i*.173%1,due?.62:cur&&t!==cur&&document.body.classList.contains('open')?.74:1,t===cur?1:t.tracks.length>1?.9:t.ep?.4:.55)}else t.hw=12;
  p=P.spr;gl.useProgram(p.p);gl.bindBuffer(gl.ARRAY_BUFFER,B.spr);gl.bufferData(gl.ARRAY_BUFFER,SPR.subarray(0,n*15),gl.DYNAMIC_DRAW);for(const [k,z,o]of[['a',3,0],['b',4,12],['c',4,28],['d',4,44]]){gl.enableVertexAttribArray(p.a[k]);gl.vertexAttribPointer(p.a[k],z,gl.FLOAT,false,60,o)}
  gl.uniform2f(p.u.uRes,W,H);gl.uniform1f(p.u.uT,time%3600);gl.bindTexture(gl.TEXTURE_2D,tex.a);gl.uniform1i(p.u.uX,0);gl.uniform1f(p.u.uMode,0);gl.drawArrays(gl.TRIANGLES,0,glows);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1f(p.u.uMode,1);gl.drawArrays(gl.TRIANGLES,glows,n-glows);
}
const riseAt=()=>1.12*(1-(1-clamp((tree.t-.15)/2.7,0,1))**2.2);
function drawTree(p){const I=tree,m=I.mix,rise=I.first&&I.ph==='grow'?riseAt():9,Rm=reach(),fade=smooth(.10,.62,m),u=p.u,many=STRANDS.length>48;
  const C=[0,0,0,0],one=(s,c,root)=>{if(s.a<.02)return;const [h0,ph,R,top,w,th,sp]=s.tree,g=c*7.13+s.i*1.37,j=Math.sin(g)*.5+.5,j2=Math.sin(g*2.7+1)*.5+.5,j3=Math.sin(g*4.3+2)*.5+.5,main=s===mcu,L=s.x1-s.x0;
    const al=s.a/(1+.34*(I.first?0:I.zoom-1)*(1-m))*(root?(1-smooth(0,.35,m))*.5:c?(1-fade)*(many?.38:.46):lerp(main?.72:many?.60:.8,main?1:.86,fade));if(al<.01)return;C[2]=R;C[3]=top;if(c)crown(C,main?.25+1.3*j:clamp(th+(j2-.5)*.95,.04,1.95),.62+.42*j);
    gl.uniform4f(u.uO,I.x,I.y,main&&c?.30:s.cl,TS);gl.uniform4f(u.uI,m,I.spin,root?1:0,main?.24:c?.13:.26);gl.uniform4f(u.uK,s.x0,1/L,main&&c?.36+.3*j2:h0+(c?(j3-.5)*.05:0),ph+(root?c*1.9:main?c*2.39996:0));gl.uniform4f(u.uL,(root?.45+.75*j:C[2])*Rm,C[3],c?main?0:(j3-.5)*1.7:sp,w+c*1.7);
    gl.uniform1f(u.uGrow,rise>8?1e6:s.x0+rise*(L+4)*(root?1.1:1));const t=smooth(.2,.9,m),z=I.first?1:Math.sqrt(clamp(I.zoom,1,3.5));gl.uniform1f(u.uW,lerp(root||c?.12:main?.26:.22,main?.56:.37,t));gl.uniform1f(u.uMin,lerp((root||c?1.5:main?3:2.3)*z,main?5.5:3.1,t));gl.uniform1f(u.uA,al);gl.uniform1f(u.uPh,s.i*1.618+c);
    const q=(main?.12:.45)*(1-t);gl.uniform3f(u.uCol,lerp(s.rgb[0],.25,q),lerp(s.rgb[1],1,q),lerp(s.rgb[2],.55,q));gl.drawArrays(gl.TRIANGLE_STRIP,s.v0,s.n*2)};
  if(m<.36)for(const s of STRANDS)if(s.i%3!==2)one(s,1+s.i%3,true);
  if(fade<1)for(const s of STRANDS)for(let c=1;c<(s===mcu?12:many?4:6);c++)one(s,c,false);
  for(const s of STRANDS)one(s,0,false);gl.uniform4f(u.uI,1,0,0,0)}
const Q=[[-1,-1],[1,-1],[-1,1],[-1,1],[1,-1],[1,1]];
function hide(t){t.on=false;t.el?.classList.remove('on')}
function labels(){
  for(const t of vis){const w=t.s/t.size,ok=w>(t.ep?56:52)&&t.al>.5&&t.pa>.6;if(ok){const z=clamp(w/82,.8,1.6);tag(t).style.transform=`translate(${t.px.toFixed(1)}px,${(t.py+t.hw*1.5+7).toFixed(1)}px) scale(${z.toFixed(3)})`}if(ok!==!!t.on){t.on=ok;tag(t).classList.toggle('on',ok)}}
  if(tree.on)return treePills();
  const op=isOpen(),top=op&&!isSide?A.st+8:A.t,bot=H-(op&&!isSide?SH:A.b),right=W-(op&&isSide?PW+8:A.r),left=A.l+14,near=cam.k>30;
  const redo=frame%8===0;if(redo){placed.length=0;for(const t of vis)if(t.pa>.4&&t.al>.4)placed.push([t.px-t.hw,t.py-t.hw*1.5,t.px+t.hw,t.py+t.hw*1.5+(t.on?(t.ep?18:40)*clamp(t.s/t.size/82,.8,1.6):0)])}
  const sx=(s,i)=>proj(s.p[i*4],s.p[i*4+1],s.p[i*4+2],pr).x;
  const spot=(s,[dx,m])=>{let lo=Math.max(0,Math.ceil((s.first-(near?1.1:.4)-s.x0)/STEP)),hi=s.n-1;const min=left+dx;if(sx(s,lo)<min){let a=lo,b=hi;while(a<b){const q=(a+b)>>1;sx(s,q)<min?a=q+1:b=q}lo=a}
    if(s.p[lo*4]>(s.open?s.x1-3.5:s.x1-1))return null;const x=Math.max(left-2,sx(s,lo)),y=pr.y+(m===2?12:m===1?-pr.s*.78-50:-56);s.pw=s.pw||pill(s).offsetWidth;
    return x+s.pw<right-4&&y>top&&y<bot-46?[x,y,x+s.pw,y+46]:null};
  const clear=b=>b&&!placed.some(q=>b[0]<q[2]+6&&b[2]>q[0]-6&&b[1]<q[3]+5&&b[3]>q[1]-5);
  for(const s of pillOrder(redo)){let b=null;if(s.a>.5&&grow>s.first){if(redo){s.ok=false;for(const c of s.cand?[s.cand,...SPOTS]:SPOTS){b=spot(s,c);if(clear(b)){s.cand=c;s.ok=true;placed.push(b);break}}}else if(s.ok&&s.cand)b=spot(s,s.cand)}
    const on=!!(b&&s.ok);if(on){s.bx=b;pill(s).style.transform=`translate(${b[0].toFixed(1)}px,${b[1].toFixed(1)}px)`}if(on!==!!s.on){s.on=on;s.el.classList.toggle('on',on)}}
}
/* universe names at the branch tips, only on the side facing you */
function treePills(){const redo=frame%10===0,top=A.t+4,bot=H-A.b-6,max=W<600?7:isShort?9:16;let got=0;if(redo)placed.length=0;
  for(const s of redo?[...STRANDS].sort((a,b)=>(b.on?1:0)-(a.on?1:0)||(b===mcu)-(a===mcu)||b.list.length-a.list.length):STRANDS){if(!redo&&!s.ok){continue}const q=treeAt(s,s.x0+(s.x1-s.x0)*(s===mcu?.97:.88));proj(q[0],q[1],q[2],pr);pill(s);s.pw=s.pw||s.el.offsetWidth;const right=pr.x>W/2,x=clamp(right?pr.x+10:pr.x-10-s.pw,A.l+8,W-A.r-s.pw-8),y=clamp(pr.y-34,top+1,bot-48),b=[x,y,x+s.pw,y+46];
    let on=s.a>.5&&q[2]>-TS*.02&&y>top&&y+46<bot&&pr.x>0&&pr.x<W;if(redo){on=on&&got<max&&!placed.some(p=>b[0]<p[2]+5&&b[2]>p[0]-5&&b[1]<p[3]+5&&b[3]>p[1]-5);if(on){placed.push(b);got++}}s.ok=on;if(on){s.bx=b;s.el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`}if(on!==!!s.on){s.on=on;s.el.classList.toggle('on',on)}}}
const placed=[],SPOTS=[[0,1],[0,0],[0,2],[130,0],[130,2],[250,0],[250,2]];let pillList=STRANDS;function pillOrder(redo){if(redo)pillList=[...STRANDS].sort((a,b)=>(b===track)-(a===track)||(b===mcu)-(a===mcu)||(b.on?1:0)-(a.on?1:0)||b.list.length-a.list.length);return pillList}
let focus=mcu,shownYear=0;
function dock(){if(tree.on)return;const y=yearAt(cam.x);if(y!==shownYear)$('#year').textContent=shownYear=y;
  let best=null,bd=1e9;for(const s of STRANDS){if(s.a<.5||cam.x<s.first-3||cam.x>s.x1-(s.open?3:0))continue;const d=Math.abs(at(s,cam.x)[1]-cam.y)+(s===mcu?-.3:0)+(s.list.some(t=>t.home===s&&Math.abs(t.x-cam.x)<5)?0:3);if(d<bd){bd=d;best=s}}
  if(track&&document.body.classList.contains('open'))best=track;if(best&&best!==focus){focus=best;$('#where b').textContent=best.code;$('#where span').textContent=best.name;tint(best)}
  const m=mini.getBoundingClientRect?miniW:0,w=clamp(W/cam.k/(XMAX+16)*m,10,m);view.style.width=w.toFixed(1)+'px';view.style.transform=`translateX(${clamp((cam.x+6)/(XMAX+16)*m-w/2,0,m-w).toFixed(1)}px)`}
const tint=s=>document.documentElement.style.setProperty('--c',s.color);
function loop(now){if(!running)return;requestAnimationFrame(loop);const raw=(now-last)/1000;idle+=raw;if(idle>15&&!flight&&frame%2&&raw<.02){frame++;return}last=now;const dt=Math.min(raw,.05);frame++;
  if(!CALM.matches)time+=dt;step(tree.on?Math.min(raw,.1):dt);draw();feed(tree.on&&!inTree()?7:9);if(!busyTree())labels();if(frame%6===0)dock();
  /* drop resolution before dropping frames */
  if(raw<.2&&idle<14&&frame>200){slow=slow*.95+raw*.05;if(slow>.0235&&scale>.55&&frame>90){scale*=.84;slow=.016;resize()}}}

/* ---------- Mini map ---------- */
const mini=$('#mini'),view=$('#view');let miniW=300;
function drawMini(){const c=mini.firstElementChild,w=miniW=mini.clientWidth,h=mini.clientHeight,g=c.getContext('2d');c.width=w*2;c.height=h*2;g.scale(2,2);g.lineCap='round';
  for(const s of[...STRANDS].reverse()){g.strokeStyle=s.color;g.lineWidth=s===mcu?2.2:1;for(let i=0;i<s.n-6;i+=6){g.globalAlpha=s.p[i*4+3]*(s.at<.5?.13:s===mcu?1:.72);g.beginPath();for(const j of[i,i+6])g.lineTo((s.p[j*4]+6)/(XMAX+16)*w,h/2-s.p[j*4+1]/(YMAX+1)*(h/2-3));g.stroke()}}}
const scrub=e=>{const r=mini.getBoundingClientRect();flight=null;vx=vy=0;const x=clamp((e.clientX-r.left)/r.width*(XMAX+16)-6,0,XMAX);follow={x,y:at(focus.first<=x&&focus.x1>=x?focus:mcu,x)[1]}};
mini.onpointerdown=e=>{mini.setPointerCapture(e.pointerId);scrub(e);wake()};mini.onpointermove=e=>{if(mini.hasPointerCapture(e.pointerId)){scrub(e);wake()}};mini.onpointerup=()=>setTimeout(()=>{if(!document.body.classList.contains('open'))follow=null},260);

/* ---------- Touch, mouse, keys ---------- */
const ptr=new Map;let moved=0,pinch=null,trail=[];
function wake(){idle=0;$('#hint').classList.add('off')}
function options(on){$('#opts').hidden=!on;$('#bView').setAttribute('aria-expanded',on);if(on)choices()}
const near2=()=>{let b=null,d=1e9;for(const s of STRANDS){if(s.a<.5||cam.x<s.first-2||cam.x>s.x1)continue;const q=Math.abs(at(s,cam.x)[1]-cam.y);if(q<d){d=q;b=s}}return d<2.2?b:null};
gl0.onpointerdown=e=>{gl0.setPointerCapture(e.pointerId);if(!ptr.size){moved=0;trail=[];rail=null}ptr.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});flight=null;vx=vy=0;pinch=null;if(grow<XMAX+10)grow=XMAX+12;wake()};
gl0.onpointermove=e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;moved=Math.max(moved,Math.hypot(p.x-p.x0,p.y-p.y0));if(moved<7)return;follow=null;idle=0;
  if(tree.on){if(!inTree())return;const kk=cam.k*TS;if(ptr.size===1){tree.spin-=dx*.0075/Math.sqrt(tree.zoom);tree.px=clamp(tree.px+dy/kk,-.62,.62);trail.push([performance.now(),dx,dy]);if(trail.length>8)trail.shift()}else{const [a,b]=[...ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)tree.zt=tree.zoom=clamp(tree.zoom*d/pinch.d,1,9);pinch={d}}return}
  if(ptr.size===1){if(rail===null)rail=Math.abs(p.x-p.x0)>Math.abs(p.y-p.y0)*1.5&&cam.k>42?near2()||false:false;
    cam.x-=dx/cam.k;if(rail){const y=at(rail,cam.x)[1];cam.y+=(y-cam.y)*.16-dy/cam.k*.25}else cam.y+=dy/cam.k/cam.ys;trail.push([performance.now(),dx,dy]);if(trail.length>8)trail.shift()}
  else{const [a,b]=[...ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;if(pinch){zoomAt(mx,my,d/pinch.d);cam.x-=(mx-pinch.mx)/cam.k;cam.y+=(my-pinch.my)/cam.k/cam.ys}pinch={d,mx,my}}};
const up=e=>{const p=ptr.get(e.pointerId);if(!p)return;ptr.delete(e.pointerId);pinch=null;if(ptr.size)return;const n=performance.now();
  if(moved<7&&e.type==='pointerup'){tap(e.clientX,e.clientY,n);return}
  if(tree.on){const r=trail.filter(q=>n-q[0]<110);if(r.length>1)tree.sv=clamp(-r.reduce((a,q)=>a+q[1],0)/Math.max(.016,(n-r[0][0])/1000)*.0075/Math.sqrt(tree.zoom),-6,6);return}
  const r=trail.filter(q=>n-q[0]<110);if(r.length>1&&!document.body.classList.contains('open')||r.length>1){const t=Math.max(.016,(n-r[0][0])/1000);vx=clamp(-r.reduce((a,q)=>a+q[1],0)/t/cam.k,-60,60);vy=rail?0:clamp(r.reduce((a,q)=>a+q[2],0)/t/cam.k/cam.ys,-40,40);if(CALM.matches)vx=vy=0}};
gl0.onpointerup=up;gl0.onpointercancel=up;
/* the page itself never zooms: only the map does, by pinching */
for(const k of['gesturestart','gesturechange','dblclick'])document.addEventListener(k,e=>e.preventDefault(),{passive:false});
function zoomAt(x,y,f){const k=clamp(cam.k*f,kMin()*.8,kMax*1.1),ox=(x-W/2-cam.sx),oy=(y-H/2-cam.sy);cam.x+=ox/cam.k-ox/k;cam.y-=(oy/cam.k-oy/k)/cam.ys;cam.k=k;stretch()}
gl0.addEventListener('wheel',e=>{e.preventDefault();wake();flight=follow=null;vx=vy=0;const u=e.deltaMode?18:1;if(tree.on){if(inTree()){if(e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))tree.spin+=(e.deltaX||e.deltaY)*u*.004;else tree.zt=clamp(tree.zt*Math.exp(-e.deltaY*u*(e.ctrlKey?.011:.0016)),1,9)}return}if(e.ctrlKey||(!e.deltaX&&Math.abs(e.deltaY)>=40&&!e.shiftKey))zoomAt(e.clientX,e.clientY,Math.exp(-e.deltaY*u*(e.ctrlKey?.011:.0016)));else{cam.x+=(e.deltaX+(e.shiftKey?e.deltaY:0))*u/cam.k;if(!e.shiftKey)cam.y-=e.deltaY*u/cam.k/cam.ys}},{passive:false});
function hit(x,y){for(let i=vis.length-1;i>=0;i--){const t=vis[i];if(t.al>.4&&t.pa>.5&&Math.abs(x-t.px)<t.hw+5&&y>t.py-t.hw*1.5-5&&y<t.py+t.hw*1.5+(t.on?34:5))return t}
  let b=null,d=26;for(const t of vis)if(t.al>.4){const q=Math.hypot(x-t.px,y-t.py)-(t.tracks.length>1?4:0);if(q<d){d=q;b=t}}return b}
function tap(x,y,n){if(busyTree())return;for(const s of STRANDS)if(s.on&&x>s.bx[0]&&x<s.bx[2]&&y>s.bx[1]&&y<s.bx[3])return select(s.list.find(t=>t.home===s),s);
  const t=hit(x,y);if(t)return select(t);
  if(document.body.classList.contains('open'))shut()}
gl0.addEventListener('mousemove',e=>{if(!ptr.size)gl0.style.cursor=hit(e.clientX,e.clientY)?'pointer':''});
addEventListener('keydown',e=>{if(tree.on&&tree.ph==='grow'){tree.skip=true;return}if(!$('#opts').hidden&&e.key==='Escape'){options(false);return}if(inTree()&&!e.target.matches('input,button')){if(e.key==='Escape')return hideTree();if(e.key==='ArrowLeft'||e.key==='ArrowRight'){tree.sv=e.key==='ArrowRight'?-1.6:1.6;return}}if(!$('#add').hidden){if(e.key==='Escape')askClose();return}if(e.target.matches('input'))return e.key==='Escape'&&panel(null);wake();const open=document.body.classList.contains('open');
  if(e.key==='Escape')$('#listP').hidden&&$('#aboutP').hidden?shut():panel(null);
  else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const d=e.key==='ArrowRight'?1:-1;if(open){e.preventDefault();go(d)}else fly(cam.x+d*W/cam.k*.4,cam.y,cam.k,{flat:1,dur:.4})}
  else if(!open&&(e.key==='ArrowUp'||e.key==='ArrowDown'))fly(cam.x,cam.y+(e.key==='ArrowUp'?1:-1)*H/cam.k*.25,cam.k,{flat:1,dur:.4});
  else if(e.key==='+'||e.key==='=')$('#zIn').click();else if(e.key==='-')$('#zOut').click();else if(e.key==='/'){e.preventDefault();$('#bSearch').click()}
  else if(e.key==='Enter'&&e.target===gl0){const t=hit(W/2+cam.sx,H/2+cam.sy)||vis.slice().sort((a,b)=>Math.hypot(a.px-W/2,a.py-H/2)-Math.hypot(b.px-W/2,b.py-H/2))[0];t&&select(t)}});
const zoomBtn=f=>{wake();if(tree.on){if(inTree())tree.zt=clamp(tree.zt*f,1,9);return}fly(cam.x,cam.y,clamp(cam.k*f,kMin(),kMax),{flat:1,dur:.4})};$('#zIn').onclick=()=>zoomBtn(1.9);$('#zOut').onclick=()=>zoomBtn(1/1.9);
$('#home').onclick=()=>{wake();setFam('all');if(tree.on){if(inTree())unfold({x:(XMAX+6)/2,y:0,k:kMin,dx:still,dy:still});return}shut();fly((XMAX+6)/2,0,kMin(),{flat:1,dur:1.5})};
{const f=$('#fams');for(const [id,n]of FAMILIES){const b=el('button','',n);b.dataset.f=id;b.setAttribute('aria-pressed',id==='all');b.onclick=()=>{wake();shut();setFam(id);if(tree.on){b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});return}b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});
    if(id==='all')return fly((XMAX+6)/2,0,kMin(),{flat:1,dur:1.4});const l=NODES.filter(t=>t.home.fam===id);const v=fit(l);fly(v[0],v[1],v[2],{flat:1,dur:1.4})};f.append(b)}}
function setFam(id){fam=id;for(const s of STRANDS)s.at=id==='all'||s.fam===id?1:.1;document.querySelectorAll('#fams button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===id));drawMini()}

/* ---------- Details ---------- */
const car=$('#car'),sheet=$('#sheet');let quiet=0,idx=0,paintT=0;
const fmt=t=>{if(t.id==='ff-1994')return'Made in 1993 and 1994';if(t.ep&&!t.known)return'Date not announced';const [y,m,d]=t.date.split('-').map(Number),s=new Date(y,m-1,d).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}).replaceAll(' ','\u00a0');return t.t>NOW?'Due '+s:s};
function select(t,s,o={}){if(!t)return;if(tree.on){if(inTree())hideTree(t,s);return}wake();s=s||(track&&t.tracks.includes(track)&&document.body.classList.contains('open')?track:t.home);if(fam!=='all'&&s.at<.5)setFam('all');
  const opened=document.body.classList.contains('open');cur=t;document.body.classList.add('open');sheet.classList.add('on');sizeShift();if(!opened&&side())drawMini();
  if(s!==track||!opened||!car.children.length){track=s;buildCar()}focus=null;tint(s);idx=s.list.indexOf(t);center(idx,opened&&!o.jump);details();
  fly(t.x,t.y,kRead(),{});try{history.replaceState(null,'','#'+t.id)}catch{}if(!opened)$('#ttl').focus({preventScroll:true});$('#scroll').scrollTop=0}
function shut(){if(!document.body.classList.contains('open'))return;document.body.classList.remove('open');sheet.classList.remove('on');cur=track=null;follow=null;sizeShift();if(side())drawMini();try{history.replaceState(null,'','#')}catch{}gl0.focus({preventScroll:true});if(readyAt&&!asked)ask()}
function buildCar(){car.replaceChildren(...track.list.map((t,i)=>{const b=el('button',t.ep?'ep':''),v=el('canvas');v.width=v.height=1;b.append(v);b.setAttribute('aria-label',t.show?`${t.show.title}, ${t.tag}${t.ep?', '+t.title:''}`:t.title);b.onclick=()=>{if(i!==idx)go(i-idx)};return b}))}
const pitch=()=>car.children.length>1?car.children[1].offsetLeft-car.children[0].offsetLeft:1;
function center(i,smoothly){quiet=performance.now()+(smoothly?700:160);car.scrollTo({left:i*pitch(),behavior:smoothly&&!CALM.matches?'smooth':'instant'});paintNear()}
function paintNear(){const p=pitch(),c=car.scrollLeft/p,w=Math.round((parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cw'))||128)*Math.min(devicePixelRatio||1,2.5));[...car.children].forEach((b,i)=>{const d=Math.abs(i-c),v=b.firstChild;if(d<4.5){if(v.width!==w||!v.dataset.t)face(v,w,track.list[i]);const k=Math.min(d,1.6);b.style.transform=`scale(${(1-k*.1).toFixed(3)})`;b.style.opacity=(1-k*.28).toFixed(2)}else if(d>9&&v.width!==1)v.width=v.height=1})}
function paintAll(){[...car.children].forEach(b=>b.firstChild.width=1);paintNear();details()}
car.onscroll=()=>{if(!track)return;paintNear();if(performance.now()<quiet)return;wake();const L=track.list,p=clamp(car.scrollLeft/pitch(),0,L.length-1),i=Math.floor(p),a=L[i],b=L[Math.min(i+1,L.length-1)],x=lerp(a.x,b.x,p-i);flight=null;follow={x,y:p===i?a.y:at(track,x)[1],k:kRead()};
  const n=Math.round(p);if(n!==idx){idx=n;cur=L[n];clearTimeout(paintT);paintT=setTimeout(()=>{details();try{history.replaceState(null,'','#'+cur.id)}catch{}},90)}};
function go(d){const n=clamp(idx+d,0,track.list.length-1);if(n===idx)return;select(track.list[n],track)}
$('#prev').onclick=()=>go(-1);$('#next').onclick=()=>go(1);$('#close').onclick=shut;
function thumb(t,w,h){const x=el('div','th'),c=el('canvas');face(c,w*3,t);x.append(c);return x}
/* Stream, free, rent and buy, right in the sheet. Live data wins over the built-in list. */
const NAMES={'Disney Plus':'disney','Amazon Prime Video':'prime','Amazon Video':'prime','Google Play Movies':'google','Apple TV Store':'apple','Apple TV':'apple','Fandango At Home':'fandango','Netflix':'netflix','Hulu':'hulu','HBO Max':'hbomax','MGM Plus':'mgmplus','MGM+':'mgmplus','Starz':'starz','AMC+':'amcplus','fuboTV':'fubo','YouTube TV':'youtubetv','YouTube':'youtube','YouTube Free':'youtube','Tubi TV':'tubi','Plex':'plex','The Roku Channel':'roku','The CW':'cw'};
function places(t,future){const L=t.live,W=WHERE[(t.show||t).id];if(!L&&!W)return[];const q=encodeURIComponent((t.show||t).title.replace(/[*]/g,'')),box=el('div');box.id='where2';
  const row=(name,list)=>{if(!list.length)return;const d=el('div','svc'),u=el('div');d.append(el('b','',name),u);for(const c of new Set(list)){const v=SERVICES[c],a=el('a','',v?v[0]:c);a.href=v?v[1].replace('Q',q):'https://www.justwatch.com/us/search?q='+q;a.target='_blank';a.rel='noopener';u.append(a)}box.append(d)};
  const own=t.dp?c=>c!=='disney':()=>true,code=n=>NAMES[n]||n,pick=k=>(L?(L[k]||[]).map(code):(W[k]||'').split(' ').filter(Boolean)).filter(own);
  row('Stream',pick('s'));row('Free with ads',pick('f'));const rent=pick('r'),buy=pick('b');if(rent.length&&rent.length===buy.length&&rent.every(c=>buy.includes(c)))row('Rent or buy',rent);else{row('Rent',rent);row('Buy',buy)}if(W?.n&&!(L&&(L.s||L.f||L.r||L.b)))box.prepend(el('p','',W.n));
  if(!box.children.length)return[];if(!future&&box.querySelector('.svc')){const m=el('p','fine',L?`US options from JustWatch, updated ${new Date(t0live).toLocaleDateString('en-US',{month:'long',day:'numeric'})}. `:'US options, checked December 26, 2026. '),a=el('a','','See every option');a.href='https://www.justwatch.com/us/search?q='+q;a.target='_blank';a.rel='noopener';m.append(a);box.append(m)}
  return[el('h3','','Where to watch'),box]}
function details(){const t=cur,s=track,n=s.list.length;const k=$('#track');k.replaceChildren(el('b','',s.name),`${s.code}${n>1?`, ${idx+1} of ${n}`:''}`);
  $('#ttl').textContent=t.title;$('#meta').replaceChildren(...(t.ep?[`${t.show.title}, season ${t.sn}, episode ${t.en}`,fmt(t)]:t.season?[t.tag.startsWith('Season')?t.tag:t.kind,`${t.count} episodes`,fmt(t),SETIN[t.id==='loki.1'||t.sn===1?t.show.id:'']]:[t.kind,fmt(t),t.phase,SETIN[t.id]]).filter(Boolean).map((x,i,a)=>el('span','',x+(i<a.length-1?' · ':''))));$('#prev').disabled=idx===0;$('#next').disabled=idx===n-1;
  const I=$('#info'),h=x=>el('h3','',x),q=encodeURIComponent((t.show||t).title.replace(/[*]/g,'')+(t.kind==='Movie'?' '+t.date.slice(0,4):''));I.className='';void I.offsetWidth;I.className='fade';const w=el('div');w.id='watch';
  const link=(x,u,k='')=>{const a=el('a',k,x);a.href=u;a.target='_blank';a.rel='noopener';w.append(a)},future=t.t>NOW;
  if(t.dp)link('Watch on Disney+','https://www.disneyplus.com/browse/entity-'+t.dp,'go');if(WHERE[(t.show||t).id]?.t)link('Find showtimes','https://www.google.com/search?q='+encodeURIComponent(t.title)+'+showtimes','go');
  link(t.id==='ff-1994'?'Look it up on YouTube':'Trailer','https://www.youtube.com/results?search_query='+q+(t.id==='ff-1994'?'':'%20trailer'));
  const sb=el('button');sb.id='seen';const sl=()=>{const y=seen.has(t.id);sb.textContent=y?'Seen it':'Mark as seen';sb.setAttribute('aria-pressed',y)};sl();sb.onclick=()=>{seen.has(t.id)?seen.delete(t.id):seen.add(t.id);sl();mark();try{localStorage.setItem('every-earth.seen',JSON.stringify([...seen]))}catch{}};if(!future)w.append(sb);
  const pl=places(t,future),out=[el('p','',t.desc),...(t.dp?[w,...pl]:[...pl,w]),h('Cast'),el('p','',t.cast)];
  const cx=CROSS[t.show?(t.sn===1&&!t.ep?t.show.id:''):t.id];if(cx){const [note,ids]=cx,d=el('div','links');for(const id of ids.split(' ')){const o=act(id);if(!o||o===t)continue;const b=el('button'),x=el('span','',o.title);x.append(el('small','',`${o.home.code}, ${o.date.slice(0,4)}`));b.append(thumb(o,46,69),x);b.onclick=()=>select(o,null,{jump:1});d.append(b)}out.push(h('Where it crosses over'),el('p','',note),d)}
  const oth=t.tracks.filter(x=>x!==s);out.push(h('This universe'),el('p','',s.note));if(oth.length){const d=el('div','links');for(const o of oth){const b=el('button'),i=el('i'),x=el('span','',o.name);i.style.background=o.color;x.append(el('small','',o.code));b.append(i,x);b.onclick=()=>select(t,o,{jump:1});d.append(b)}out.push(h('Follow another timeline from here'),d)}
  I.replaceChildren(...out)}
{let y0=null;const g=$('#grab');g.onpointerdown=e=>{if(side()||e.target.closest('button'))return;y0=e.clientY;g.setPointerCapture(e.pointerId);sheet.style.transition='none'};g.onpointermove=e=>{if(y0!==null)sheet.style.setProperty('transform',`translateY(${Math.max(0,e.clientY-y0)}px)`,'important')};g.onpointerup=g.onpointercancel=e=>{if(y0===null)return;const d=e.clientY-y0;y0=null;sheet.style.transition='';sheet.style.removeProperty('transform');if(d>80)shut()}}

/* ---------- List and about ---------- */
let back=null;
function panel(id){for(const p of['listP','aboutP'])$('#'+p).hidden=p!==id;if(id){back=back||document.activeElement;if(id==='listP'){list();$('#q').focus()}else $('#'+id+' [data-shut]').focus()}else{back?.focus?.({preventScroll:true});back=null}}
$('#bSearch').onclick=()=>panel('listP');$('#bAbout').onclick=()=>{tally();$('#status').textContent=`Version ${VERSION}. Poster list ${SHOTS.list}, ${SHOTS.ok} of ${SHOTS.listed} posters loaded${SHOTS.bad?`, ${SHOTS.bad} failed`:''}.`;panel('aboutP')};document.querySelectorAll('[data-shut]').forEach(b=>b.onclick=()=>panel(null));
const tally=()=>{const e=NODES.filter(t=>t.ep).length;$('#count').textContent=e?`${NODES.filter(t=>!t.show).length} movies and specials and ${e.toLocaleString('en-US')} episodes across ${STRANDS.length} timelines.`:`${NODES.length} movies, shows and specials across ${STRANDS.length} timelines.`};
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’'.:,*!?-]/g,' ').replace(/ +/g,' ');
function list(){const q=norm($('#q').value).trim(),out=[];let room=220;for(const s of STRANDS){const sm=q&&norm(s.name+' '+s.code).includes(q),L=s.list.filter(t=>t.ep?q.length>1&&room>0&&norm(t.title+' '+t.show.title+' '+t.tag).includes(q)&&room-->0:!q||sm||norm(t.title+' '+t.cast+' '+t.date.slice(0,4)).includes(q));if(!L.length)continue;const e=el('section'),h=el('h3','',s.name);h.style.color=s.color;h.append(el('small','',s.code));const u=el('ul');
    for(const t of L){const li=el('li'),b=el('button','',t.season&&t.tag.startsWith('Season')?`${t.title}, ${t.tag.toLowerCase()}`:t.title);b.append(el('small','',(seen.has(t.id)?'seen · ':'')+(t.ep?`${t.show.title.length<22?t.show.title+' ':''}${t.tag}`:t.date.slice(0,4))));b.onclick=()=>{back=null;panel(null);select(t,s,{jump:1})};li.append(b);u.append(li)}e.append(h,el('p','',s.note),u);out.push(e)}
  $('#list').replaceChildren(...(out.length?out:[el('p','','Nothing matches that. Try a title, an actor, or a number like 828.')]))}
$('#q').oninput=list;

/* ---------- Add to Home Screen: asked when it is open in a browser, never inside the installed app ---------- */
const INST='every-earth.install',UA=navigator.userAgent,touchMac=/Macintosh/.test(UA)&&navigator.maxTouchPoints>1,isIPad=/iPad/.test(UA)||touchMac,isIOS=/iPhone|iPod/.test(UA)||isIPad,isAnd=/Android/.test(UA),isPhone=isIOS||isAnd;
const asApp=()=>navigator.standalone===true||['standalone','fullscreen','minimal-ui','window-controls-overlay'].some(m=>matchMedia(`(display-mode:${m})`).matches);
let prompt=null,asked=false,after=null,readyAt=0;const canAsk='onbeforeinstallprompt'in window;
const never=()=>{try{return localStorage.getItem(INST)==='never'}catch{return false}},stop=()=>{try{localStorage.setItem(INST,'never')}catch{}};
const ICON={share:'<path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/>',plus:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>',dots:'<path d="M5 12v.01M12 12v.01M19 12v.01" stroke-width="3.4"/>',menu:'<path d="M12 5v.01M12 12v.01M12 19v.01" stroke-width="3.4"/>'};
/* a step is words with {icon} where the browser shows that button */
function howTo(){const v=+(UA.match(/Version\/(\d+)/)||[])[1]||0,share='Tap Share {share}',add='Scroll down and tap Add to Home Screen {plus}',end='Tap Add';
  if(isIOS){if(/CriOS|FxiOS|EdgiOS/.test(UA))return['Tap Share {share} by the address bar or in the menu',add,end];if(!/Safari\//.test(UA))return['Open this page in Safari',share,add];if(!isIPad&&v>=26)return['Tap {dots} beside the address bar, then Share {share}',add,end];return[share,add,end]}
  if(isAnd)return['Open the browser menu {menu}','Tap Add to Home screen, or Install'];
  if(/Macintosh/.test(UA)&&/Version\/\d+.*Safari\//.test(UA)&&v>=17)return['In the menu bar, choose File, then Add to Dock','Click Add'];
  return['Open this page in Chrome or Edge','Click Install when this pop-up appears there']}
function fillAsk(){const d=$('#add'),place=isPhone?'Home Screen':/Macintosh/.test(UA)&&!canAsk&&/Version\//.test(UA)?'Dock':'desktop';$('#addT').textContent=`Add Every Earth to your ${place}`;$('#addP').textContent=isPhone?'It opens full screen, from its own icon.':'It opens in its own window, from its own icon.';$('#addGo').hidden=!prompt;$('#addNo').textContent=prompt?'Not now':'Got it';$('#addNo').className=prompt?'':'go';$('#addGo').textContent=isPhone?'Add it now':'Install';
  const ol=$('#addS');ol.hidden=!!prompt;ol.replaceChildren(...howTo().map(t=>{const li=el('li'),x=el('span');t.split(/\{(\w+)\}/).forEach((q,i)=>{if(i%2){const g=document.createElementNS('http://www.w3.org/2000/svg','svg');g.setAttribute('viewBox','0 0 24 24');g.setAttribute(...(q==='dots'||q==='menu'?['aria-label','the three dots']:['aria-hidden','true']));if(q==='dots'||q==='menu')g.setAttribute('role','img');g.innerHTML=ICON[q];x.append(g)}else x.append(q)});li.append(x);return li}))}
function askOpen(){asked=true;fillAsk();$('#add').hidden=false;document.body.classList.add('asking');$('#add>div').focus({preventScroll:true})}
function askClose(){if($('#add').hidden)return;$('#add').hidden=true;document.body.classList.remove('asking');gl0.focus({preventScroll:true});after?.();after=null}
/* wait for a quiet moment: the opening is over and no title is open */
function ask(then){after=then||null;readyAt=readyAt||performance.now();if(asked||asApp()||never()||self!==top||canAsk&&!prompt){const f=after;after=null;f?.();return}setTimeout(()=>{if(asked)return;if(isOpen()||document.body.classList.contains('asking'))return;askOpen()},700)}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;$('#bAdd').hidden=false;if(!$('#add').hidden)fillAsk();else if(readyAt&&!isOpen())ask()});
addEventListener('appinstalled',()=>{stop();prompt=null;askClose()});
$('#addGo').onclick=async()=>{const e=prompt;if(!e)return;prompt=null;try{await e.prompt();const c=await e.userChoice;if(c?.outcome==='accepted')stop()}catch{}askClose()};
$('#addNo').onclick=askClose;$('#addX').onclick=()=>{stop();askClose()};$('#add').onclick=e=>{if(e.target===$('#add'))askClose()};
$('#bAdd').hidden=asApp()||self!==top||canAsk;$('#bAdd').onclick=()=>{panel(null);askOpen()};

/* ---------- Start ---------- */
let ok=false;try{ok=initGL()}catch(e){console.error(e)}
if(!ok){document.body.classList.remove('intro');$('#intro').remove();list();$('#listP').hidden=false;document.querySelectorAll('[data-shut]')[0].hidden=true;$('#q').placeholder='Search (the map needs WebGL, so here is the list)'}
else{
  resize();new ResizeObserver(()=>{resize();if(running)draw()}).observe(gl0);addEventListener('orientationchange',()=>setTimeout(resize,250));cam.k=kMin();cam.x=(XMAX+6)/2;aim();
  gl0.addEventListener('webglcontextlost',e=>{e.preventDefault();running=false});gl0.addEventListener('webglcontextrestored',()=>{initGL();resize();running=true;last=performance.now();requestAnimationFrame(loop)});
  document.addEventListener('visibilitychange',()=>{const r=!document.hidden;if(r&&!running){running=true;last=performance.now();requestAnimationFrame(loop)}else running=r});
  const open=id=>{const t=act(id);if(t&&t!==cur)select(t,null,{jump:1})};addEventListener('hashchange',()=>open(location.hash.slice(1)));
  const hint=()=>{$('#hint').classList.remove('off');setTimeout(()=>$('#hint').classList.add('off'),6500)},reveal=()=>{document.body.classList.remove('intro');setTimeout(()=>$('#intro')?.remove(),900)};
  $('#bTree').onclick=()=>{wake();options(false);tree.on?hideTree():showTree()};$('#treeBack').onclick=()=>hideTree();
  document.querySelectorAll('#opts [data-eps],#opts [data-story]').forEach(b=>b.onclick=()=>{wake();arrange({eps:b.dataset.eps?b.dataset.eps==='1':MODE.eps,story:b.dataset.story?b.dataset.story==='1':MODE.story})});$('#bView').onclick=()=>options($('#opts').hidden);addEventListener('pointerdown',e=>{if(!$('#opts').hidden&&!e.target.closest('#opts,#bView'))options(false)},true);choices();
  const begin=st=>{const want0=st?.id||location.hash.slice(1),deep=/^[a-z0-9-]+\.\d/.test(want0);let save={};try{save=JSON.parse(localStorage.getItem('every-earth.view')||'{}')||{}}catch{}if(st?.q)$('#q').value=st.q;
    const go=()=>{const h=act(want0),t=h||act(START),end=()=>{reveal();idle=0;h?(readyAt=performance.now(),open(want0)):ask(hint)};nearList=null;
      if(!tree.on||st){tree.on=false;tree.first=false;grow=XMAX+12;cam.x=t.x-(W>H?1:.4);cam.y=t.y-(isShort?1.1:1.5);cam.k=clamp(Math.min(VW()*.16,VH()*.19),54,110);const t0=performance.now(),w=()=>{if(facesIn||performance.now()-t0>4000||st)end();else setTimeout(w,120)};w();return}
      aimAt({x:t.x,y:t.y,k:()=>clamp(Math.min(VW()*.16,VH()*.19),54,110),dx:()=>-(W>H?1:.4),dy:()=>-(isShort?1.1:1.5)});tree.end=end};
    $('#intro').onpointerdown=()=>{tree.skip=true};MODE.story=!!save.story;MODE.eps=!!(save.eps||deep);
    if(MODE.story&&!MODE.eps)rebuild();go();if(MODE.eps){MODE.eps=false;tree.hold=true;Promise.race([loadEps(),new Promise((_,n)=>setTimeout(()=>n(Error('slow')),7000))]).then(()=>{MODE.eps=true;rebuild();go()}).catch(()=>{rebuild()}).finally(()=>{tree.hold=false;choices()})}};
  self.claude?.hot?.snapshot?.(()=>({id:cur?.id,q:$('#q').value}));self.claude?.hot?.ready?self.claude.hot.ready(begin):begin(self.claude?.hot?.data);
  Promise.race([faceReady(),new Promise(r=>setTimeout(r,3500))]).then(()=>{facesIn=true;if(track)paintAll()});let late=false;setTimeout(()=>{late=true},3400);faceReady().then(()=>{if(late){for(const c of cells)if(c.t)stamp(c.t);if(track)paintAll()}});
  requestAnimationFrame(t=>{last=t;loop(t)});
  self.everyEarth={cam,T,S,select,fly,NODES,STRANDS,N,MODE,tree,arrange,showTree,hideTree,SHOTS,stats:()=>({scale,slow,grow,vis:vis.length}),hold(t,dt){running=false;time=t??time;frame++;step(dt??(t===undefined?.05:0));if(dt)time+=dt;draw();feed(50);if(!busyTree())labels();if(frame%8===0)dock()}};
}
}
/* keeps a copy for offline use, on the live site only */
if("serviceWorker"in navigator&&/github\.io$|^localhost$/.test(location.hostname))navigator.serviceWorker.register("sw.js").catch(()=>{});
