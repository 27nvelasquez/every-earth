/* Every Earth: layout, camera, drawing and controls */
{
const VERSION='2026-12-26.6';
/* a phone holding an old copy swaps to the new one straight away, once */
fetch('version.txt?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.text():'').then(v=>{v=v.trim();if(!/^[\d.-]{8,20}$/.test(v)||v===VERSION)return;try{if(sessionStorage.getItem('every-earth.v')===v)return;sessionStorage.setItem('every-earth.v',v)}catch{return}location.reload()}).catch(()=>{});
const $=s=>document.querySelector(s),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const CALM=matchMedia('(prefers-reduced-motion:reduce)');

/* ---------- Data into objects ---------- */
const T={};TITLES.forEach((r,i)=>{const [id,title,date,kind,art,dp,cast,desc]=r;T[id]={id,title,date,kind,art,dp,cast,desc,i,tracks:[],t:when(date)}});
function when(d){const [y,m,a]=d.split('-').map(Number);return y+(m-1)/12+a/366}
const today=new Date(),NOW=today.getFullYear()+today.getMonth()/12+today.getDate()/366;
const S={};STRANDS.forEach((s,i)=>{S[s.id]=s;s.i=i;s.list=s.items.split(' ').map(k=>{const star=k.endsWith('*'),t=T[star?k.slice(0,-1):k];if(!star)t.home=s;t.tracks.push(s);return t})});
{let p='';for(const t of S.mcu.list){p=PHASES[t.id]||p;t.phase=p}}
const NODES=TITLES.map(r=>T[r[0]]).filter(t=>t.home);

/* ---------- Layout: x is release order, y is the lane, z is depth ---------- */
const mcu=S.mcu,PRE=[[1966,0],[1985,7.5],[1998,21],[2008.34,46]],GAP=1.55;
{let x=PRE[3][1],p=null;for(const t of mcu.list){if(p)x+=GAP+.75*Math.max(0,t.t-p.t-.55);t.x=x;p=t}}
const TAB=[...PRE.slice(0,3),...mcu.list.map(t=>[t.t,t.x])];
function xOf(t){for(let i=1;i<TAB.length;i++)if(t<=TAB[i][0]){const a=TAB[i-1],b=TAB[i];return lerp(a[1],b[1],(t-a[0])/(b[0]-a[0]||1))}return TAB.at(-1)[1]+(t-TAB.at(-1)[0])*3}
function yearAt(x){if(x<=0)return 1966;for(let i=1;i<TAB.length;i++)if(x<=TAB[i][1]){const a=TAB[i-1],b=TAB[i];return Math.floor(lerp(a[0],b[0],(x-a[1])/(b[1]-a[1]||1))+.001)}return 2027}
const trunkY=x=>(.62*Math.sin(x*.105)+.28*Math.sin(x*.26+1))*smooth(20,50,x),trunkZ=x=>.5*Math.sin(x*.16);
for(const t of mcu.list){t.y=trunkY(t.x);t.z=trunkZ(t.x)}
const XMAX=mcu.list.at(-1).x,lanes={'1':[],'-1':[]};let tails=0;
for(const s of STRANDS){if(s===mcu)continue;
  const L=s.list,own=L.filter(t=>t.home===s);let prev=-9;
  L.forEach((t,i)=>{if(t.home!==s){prev=t.x+.75;return}t.x=Math.max(xOf(t.t),prev+GAP);prev=t.x});
  for(let i=L.length-2;i>=0;i--)if(L[i].home===s&&L[i].x>L[i+1].x-GAP-.35)L[i].x=L[i+1].x-GAP-.35;
  const a=own[0].x-3.6,b=own.at(-1).x+2.6;let n=0;while((lanes[s.side][n]||[]).some(q=>a<q[1]&&b>q[0]))n++;(lanes[s.side][n]=lanes[s.side][n]||[]).push([a,b]);
  s.lane=s.side*(3.3+n*2.75);s.z=-.55*n-.9*rng(s.id)();const ph=s.i*1.7;
  own.forEach(t=>{t.y=s.lane+.3*Math.sin(t.x*.6+ph);t.z=s.z+.3*Math.sin(t.x*.4+ph)});
  /* control points */
  const c=[],from=s.from&&T[s.from],tl=()=>[s.side*(1.9+.17*(tails%7)),-2.4-.35*(tails%7)];
  if(from){c.push([from.x,from.y,from.z]);const d=own[0].x-from.x,reach=Math.min(3+Math.abs(s.lane)*.8,d-4);if(d>8){const q=tl();tails++;c.push([from.x+3.4,trunkY(from.x+3.4)+q[0],q[1]],[own[0].x-reach,trunkY(own[0].x-reach)+q[0],q[1]])}else if(d>3)c.push([own[0].x-1.3,own[0].y,own[0].z])}
  else{const x=own[0].x-3.4-Math.abs(s.lane)*.95;c.push([x-3,trunkY(x-3),trunkZ(x-3)],[x,trunkY(x)+s.side*.1,trunkZ(x)],[own[0].x-1.2,own[0].y,own[0].z])}
  L.forEach((t,i)=>{const p=c.at(-1);if(t.home!==s&&t.x-p[0]>8.5){const q=tl();tails++;if(L[i-1].home===s){c.push([p[0]+1.1,p[1],p[2]]);const w=Math.min(3.2+Math.abs(p[1]-q[0])*.75,t.x-p[0]-5);c.push([p[0]+w,trunkY(p[0]+w)+q[0],q[1]])}else c.push([p[0]+5,trunkY(p[0]+5)+s.side*3,-1.2]);if(t.x-c.at(-1)[0]>5.6)c.push([t.x-4.6,trunkY(t.x-4.6)+(L[i-1].home===s?q[0]:s.side*3),q[1]])}
    if(t.x>c.at(-1)[0]+.01)c.push([t.x,t.y,t.z])});
  const e=c.at(-1);s.open=L.at(-1).home===s;if(s.open)c.push([e[0]+1.3,e[1]+s.side*.1,e[2]],[e[0]+5.5,e[1]+s.side*1.5,e[2]-2]);
  s.c=c;s.f=[spline(c,1),spline(c,2)];s.x0=c[0][0];s.x1=c.at(-1)[0];s.first=own[0].x}
mcu.x0=-9;mcu.x1=XMAX+9;mcu.f=[trunkY,trunkZ];mcu.first=mcu.list[0].x;mcu.open=true;
/* monotone cubic: never overshoots a hotspot */
function spline(c,k){const n=c.length,d=[],m=[];for(let i=0;i<n-1;i++)d[i]=(c[i+1][k]-c[i][k])/(c[i+1][0]-c[i][0]);m[0]=d[0]*.0;m[n-1]=d[n-2];
  for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
  return x=>{let i=0;while(i<n-2&&x>c[i+1][0])i++;const h=c[i+1][0]-c[i][0],t=clamp((x-c[i][0])/h,0,1),t2=t*t,t3=t2*t;return c[i][k]*(2*t3-3*t2+1)+m[i]*h*(t3-2*t2+t)+c[i+1][k]*(3*t2-2*t3)+m[i+1]*h*(t3-t2)}}
const STEP=.16;let YMAX=0;
for(const s of STRANDS){s.n=Math.ceil((s.x1-s.x0)/STEP)+1;s.p=new Float32Array(s.n*4);
  for(let i=0;i<s.n;i++){const x=s.x0+i*STEP;let a=s.from?1:smooth(s.x0,s.x0+3,x);if(s===mcu)a=smooth(-9,-3,x)*(.42+.58*smooth(PRE[3][1]-6,PRE[3][1],x));if(s.open)a*=1-smooth(s.x1-(s===mcu?8:4.6),s.x1,x);
    s.p.set([x,s.f[0](x),s.f[1](x),a],i*4);YMAX=Math.max(YMAX,Math.abs(s.p[i*4+1]))}
  s.rgb=[1,3,5].map(i=>parseInt(s.color.slice(i,i+2),16)/255);s.a=s.at=1}
const at=(s,x)=>{x=clamp(x,s.x0,s.x1);return[x,s.f[0](x),s.f[1](x)]};

/* ---------- Camera ---------- */
const gl0=$('#gl'),cam={x:60,y:0,k:4,sx:0,sy:0,yaw:.3,pit:.1,ys:1},goal={sx:0,sy:0};let W=1,H=1,F=1000,flight=null,follow=null,vx=0,vy=0,rail=null;
/* Which layout: details at the side (landscape and big screens) or as a bottom sheet (portrait). A = space the bars and details take. */
let isSide=false,isShort=false,PW=0,SH=0;const A={t:112,b:140,l:0,r:0},isOpen=()=>document.body.classList.contains('open'),side=()=>isSide;
const VW=()=>W-A.l-A.r-(isOpen()&&isSide?PW:0),VH=()=>isOpen()&&!isSide?H-SH-A.st:H-A.t-A.b;
const kMin=()=>Math.min(W/(XMAX+22),(H-A.t-A.b)/(YMAX*2+2)),kMax=260,kRead=()=>clamp(Math.min(VW()*.21,VH()*.335),50,clamp(H*.145,112,190));
let cA=1,sA=0,cB=1,sB=0,cR=1,sR=0;
function stretch(){const m=clamp((H-A.t-A.b-50)/2/((YMAX+1)*kMin()),1,5),t=smooth(Math.log(kMin()*1.05),Math.log(46),Math.log(cam.k));cam.ys=lerp(m,1,t)}
function aim(){cA=Math.cos(cam.yaw);sA=Math.sin(cam.yaw);cB=Math.cos(cam.pit);sB=Math.sin(cam.pit)}
function proj(x,y,z,o){const X=x-cam.x,Y=(y-cam.y)*cam.ys,x1=X*cA-z*sA,z1=X*sA+z*cA,y1=Y*cB-z1*sB,z2=Y*sB+z1*cB,d=F/cam.k-z2;o.d=d;o.s=F/Math.max(d,.05);o.x=W/2+cam.sx+(x1*cR-y1*sR)*o.s;o.y=H/2+cam.sy-(x1*sR+y1*cR)*o.s;return o}
function fly(x,y,k,o={}){vx=vy=0;follow=null;const far=Math.hypot(x-cam.x,y-cam.y)*Math.min(k,cam.k)/W;if(CALM.matches){cam.x=x;cam.y=y;cam.k=k;flight=null;return o.done?.()}
  flight={x0:cam.x,y0:cam.y,k0:Math.log(cam.k),x,y,k:Math.log(k),b:o.flat?0:clamp(Math.log2(1+far)*.55,0,2.1),t:0,dur:o.dur||clamp(.65+Math.log2(1+far)*.42,.65,2.3),done:o.done}}
function sizeShift(){const on=isOpen();goal.sx=(A.l-A.r-(on&&isSide?PW-A.r:0))/2;goal.sy=on&&!isSide?(A.st-SH)/2-8:(A.t-A.b)/2-(on?10:0)}
function fit(titles,pad=1){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const t of titles){a=Math.min(a,t.x);b=Math.max(b,t.x);c=Math.min(c,t.y);d=Math.max(d,t.y)}
  const k=clamp(Math.min((VW()-40)/(b-a+3*pad),(H-A.t-A.b)/(d-c+3.4*pad)),kMin(),kRead());return[(a+b)/2,(c+d)/2,k]}

/* ---------- WebGL ---------- */
const cell=document.createElement('canvas');let gl,P={},B={},tex={},DPR=Math.min(devicePixelRatio||1,2),scale=1,atlasNext=0,atlasDone=false;
let CW=128,CH=192,COLS=16,AT=2048,AH=2048;
const PROJ=`uniform vec2 uRes,uCam,uShift,uRoll;uniform vec4 uRot;uniform float uD,uF,uY;
vec3 pj(vec3 p){vec2 q=(p.xy-uCam)*vec2(1.,uY);float x1=q.x*uRot.x-p.z*uRot.y,z1=q.x*uRot.y+p.z*uRot.x,y1=q.y*uRot.z-z1*uRot.w,z2=q.y*uRot.w+z1*uRot.z;float d=max(uD-z2,.2);return vec3(uRes*.5+uShift+vec2(x1*uRoll.x-y1*uRoll.y,-x1*uRoll.y-y1*uRoll.x)*uF/d,d);}`;
/* The opening: every timeline is also a thread of one great tree. Threads climb the trunk together, then arch out.
   uI: how far the tree has become the map, turn, root or branch, waviness. uK: start, 1/length, height it leaves the trunk, angle. uL: reach, top, spread, phase. uO: base and size. */
const TREE=`uniform vec4 uI,uK,uL,uO;
vec3 tree(float x){float e=clamp((x-uK.x)*uK.y,0.,1.),h,r,a=uK.w;
if(uI.z>.5){float k=pow(e,.85);h=.03-.17*k-.035*sin(e*6.+uL.w)*e;r=.030+uL.x*pow(e,1.3);a+=.55*sin(e*4.+uL.w)*e;}
else{float s=uK.z*.55,c=min(e/s,1.),k=clamp((e-s)/(1.-s),0.,1.),i=1.-k,y=uK.z*c,q=.014+.052*exp(-y*11.)+.012*sin(y*9.+uL.w);
h=(i*i*i+3.*i*i*k)*y+3.*i*i*k*.12+3.*i*k*k*(uL.y+.06)+k*k*k*(uL.y-.015);r=(i*i*i+3.*i*i*k)*q+3.*i*i*k*uL.x*.10+3.*i*k*k*uL.x*.56+k*k*k*uL.x;
a+=y*2.6+uL.z*k*sqrt(k)+.16*sin(k*9.+uL.w)*k;h+=.014*sin(k*13.+uL.w*2.)*k;}
a+=uI.y;return uO.xyz+uO.w*vec3(h,r*cos(a),r*sin(a));}
vec3 place(vec3 p){if(uI.x>=1.)return p;float e=clamp((p.x-uK.x)*uK.y,0.,1.);return mix(tree(p.x),p,smoothstep(0.,1.,clamp(uI.x*1.4-.4*e,0.,1.)));}`;
const GLSL={
bg:[`attribute vec2 a;varying vec2 p;void main(){p=a;gl_Position=vec4(a,0.,1.);}`,
`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 p;uniform sampler2D uN;uniform vec2 uAsp,uPan,uLook,uRoll;uniform float uT,uZ;uniform vec3 uEye;
/* a galaxy, far off, that is sometimes an eye */
vec3 eye(vec2 e){float s=sin(.22),k=cos(.22);e=vec2(e.x*k-e.y*s,e.x*s+e.y*k);float w=.60,x=e.x/w;if(abs(x)>1.25||abs(e.y)>.7)return vec3(0.);
float arch=max(0.,1.-x*x),up=.012+uEye.z*.27*arch,dn=.010+uEye.z*.19*arch,h=e.y>0.?up:dn;float fade=smoothstep(1.2,.55,abs(x));float d=abs(e.y)-h;
float n=texture2D(uN,vec2(e.x*1.7+uT*.004,e.y*2.6)).r,m=texture2D(uN,vec2(e.x*.8-uT*.003,e.y*5.)).g;
vec3 warm=vec3(1.,.70,.42),cool=vec3(.42,.86,.92);
vec3 c=warm*exp(-abs(d)*mix(26.,42.,uEye.z))*(.35+n)*.30*fade;c+=mix(cool,warm,.3)*exp(-max(d,0.)*9.)*(m*n)*.34*fade;
float in_=smoothstep(.015,-.03,d)*smoothstep(.02,.25,uEye.z);vec2 q=e-uLook-vec2(0.,.03);float r=length(q),a=abs(atan(q.x,q.y))*.1592;
float f=texture2D(uN,vec2(a*2.,r*.9-uT*.006)).b*.65+texture2D(uN,vec2(a*6.,r*2.2+.3)).r*.6;float ir=smoothstep(.215,.185,r)*smoothstep(.055,.085,r);
c+=in_*(mix(warm,cool,smoothstep(.08,.19,r))*ir*(.16+f*f*1.15)*.62+cool*exp(-abs(r-.205)*46.)*.20+vec3(1.,.95,.85)*exp(-length(q-vec2(-.05,.06))*60.)*.55+warm*smoothstep(.6,.2,abs(x))*n*.05);
c*=1.-in_*smoothstep(.085,.05,r)*.9;return c;}
void main(){vec2 q=p*uAsp*uZ;q=vec2(q.x*uRoll.x+q.y*uRoll.y,q.y*uRoll.x-q.x*uRoll.y);vec3 a=texture2D(uN,q*.21+uPan*.0032+vec2(uT*.0011,0.)).rgb,b=texture2D(uN,q*.37+uPan*.0061+vec2(.37,uT*.0016)).rgb;
float r=smoothstep(.42,.86,a.r*.62+b.g*.5),g=smoothstep(.40,.86,a.g*.6+b.b*.52),v=smoothstep(.42,.9,a.b*.7+b.r*.42);
vec3 c=vec3(.018,.034,.050)+vec3(.46,.15,.075)*r+vec3(.02,.27,.26)*g+vec3(.20,.085,.25)*v;c*=.35+.95*b.r*a.g*1.6;c*=1.-.34*dot(p,p)*.6;c+=eye(p*uAsp-uEye.xy)*.62;
gl_FragColor=vec4(c,1.);}`],
star:[`attribute vec4 a;uniform vec2 uPan,uAsp,uRoll;uniform float uT,uPx,uZ;varying float o;void main(){float d=.25+a.z*a.z;vec2 q=fract(a.xy-uPan*vec2(.0055,-.0055)*d)*2.4-1.2;q*=1.+uZ*d*.10;q*=mix(uAsp,vec2(max(uAsp.x,uAsp.y)),abs(uRoll.y));q=vec2(q.x*uRoll.x-q.y*uRoll.y,q.x*uRoll.y+q.y*uRoll.x)/uAsp;
gl_Position=vec4(q,0.,1.);gl_PointSize=(1.1+a.z*a.z*2.3)*uPx;o=(.28+.72*a.z)*(.72+.28*sin(uT*(.6+a.w*1.7)+a.w*40.));}`,
`precision mediump float;varying float o;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.95,.86)*o*smoothstep(1.,.1,r),1.);}`],
rib:[`attribute vec4 a;attribute vec4 b;${PROJ}${TREE}uniform float uW,uMin,uGrow;varying float v,u,o,hw;
void main(){vec3 p=pj(place(a.xyz)),q=pj(place(a.xyz+b.xyz*.12));vec2 t=q.xy-p.xy;t=t/max(length(t),.0001);hw=max(uW*uF/p.z,uMin);vec2 s=p.xy+vec2(-t.y,t.x)*b.w*hw;v=b.w;u=a.x;o=a.w*(1.-smoothstep(uGrow-3.,uGrow,a.x));if(uI.x<1.){float e=clamp((a.x-uK.x)*uK.y,0.,1.);o*=mix(uI.z>.5?1.:mix(uI.w,1.,smoothstep(uK.z*.50,uK.z*.55+.34,e)),1.,smoothstep(.25,.8,uI.x));o*=mix(1.-smoothstep(.86,1.,e),1.,smoothstep(.86,1.,uI.x));}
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
  if(gl.getParameter(gl.MAX_TEXTURE_SIZE)>=4096&&NODES.length<=147){CW=194;CH=292;COLS=21;AT=4096;AH=2048}cell.width=CW;cell.height=CH;
  for(const k in GLSL)P[k]=program(GLSL[k]);B.quad=vbuf(new Float32Array([-1,-1,1,-1,-1,1,1,1]));const g=rng('stars');B.star=vbuf(Float32Array.from({length:760*4},g));
  let n=0;for(const s of STRANDS){s.v0=n;n+=s.n*2}const d=new Float32Array(n*8);let j=0;
  for(const s of STRANDS)for(let i=0;i<s.n;i++){const a=i*4,m=Math.max(0,i-1)*4,q=Math.min(s.n-1,i+1)*4;let tx=s.p[q]-s.p[m],ty=s.p[q+1]-s.p[m+1],tz=s.p[q+2]-s.p[m+2];const l=Math.hypot(tx,ty,tz)||1;for(const e of[-1,1]){d.set([s.p[a],s.p[a+1],s.p[a+2],s.p[a+3],tx/l,ty/l,tz/l,e],j);j+=8}}
  B.rib=vbuf(d);B.spr=gl.createBuffer();tex.n=texture(256,256,noise(),gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);tex.a=texture(AT,AH,null);atlasNext=0;atlasDone=false;gl.disable(gl.DEPTH_TEST);return true}
const cellG=cell.getContext('2d',{willReadFrequently:true});
let facesIn=false;function feedAtlas(ms){if(atlasDone||!facesIn)return;const t0=performance.now();gl.bindTexture(gl.TEXTURE_2D,tex.a);while(atlasNext<NODES.length&&performance.now()-t0<ms){const t=order[atlasNext++];paintCover(cellG,CW,CH,t);gl.texSubImage2D(gl.TEXTURE_2D,0,t.i%COLS*CW,(t.i/COLS|0)*CH,gl.RGBA,gl.UNSIGNED_BYTE,cell);t.ready=true;if(t.art2)stamp(t)}
  if(atlasNext>=NODES.length){atlasDone=true;gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_NEAREST)}}
/* Posters, when the daily list has them: loaded a few at a time, nearest first, over the title cards */
const HOSTS=['https://image.tmdb.org/t/p/','https://media.themoviedb.org/t/p/'],SHOTS={listed:0,ok:0,bad:0,list:'waiting'};let queue=[],busy=0;
/* one picture: a second address if the first fails, then one more try a little later */
function picture(im,size,p,done,n=0){im.onload=()=>done(true);im.onerror=()=>n<3?setTimeout(()=>picture(im,size,p,done,n+1),n<1?0:1500*n):done(false);im.src=HOSTS[n%2]+size+p+(n>1?'?r='+n:'')}
function nextPoster(){while(busy<6&&queue.length){let i=0;queue.forEach((t,j)=>{if(Math.abs(t.x-cam.x)<Math.abs(queue[i].x-cam.x))i=j});const t=queue.splice(i,1)[0],im=new Image;busy++;im.crossOrigin='anonymous';
    picture(im,'w185',t.poster,ok=>{busy--;t.tried=true;if(ok){SHOTS.ok++;t.art2=im;if(t.ready)stamp(t);if(!t.big)refresh(t)}else SHOTS.bad++;nextPoster()})}}
let mips=0;function stamp(t){if(!t.art2)return;try{const k=Math.max(CW/t.art2.width,CH/t.art2.height);cellG.drawImage(t.art2,(CW-t.art2.width*k)/2,(CH-t.art2.height*k)/2,t.art2.width*k,t.art2.height*k);gl.bindTexture(gl.TEXTURE_2D,tex.a);gl.texSubImage2D(gl.TEXTURE_2D,0,t.i%COLS*CW,(t.i/COLS|0)*CH,gl.RGBA,gl.UNSIGNED_BYTE,cell);clearTimeout(mips);mips=setTimeout(()=>{gl.bindTexture(gl.TEXTURE_2D,tex.a);gl.generateMipmap(gl.TEXTURE_2D)},400)}catch(e){t.art2=null}}
/* Every thumbnail outside the map is a canvas too: poster if we have it (the map's copy first, then a sharper one), title card until then */
function face(v,w,t){v.dataset.t=t.id;v.width=w;v.height=Math.round(w*1.5);const g=v.getContext('2d'),im=t.big||t.art2;if(im)try{const k=Math.max(w/im.width,v.height/im.height);g.imageSmoothingQuality='high';g.drawImage(im,(w-im.width*k)/2,(v.height-im.height*k)/2,im.width*k,im.height*k)}catch{paintCover(g,w,v.height,t)}else paintCover(g,w,v.height,t);
  if(t.poster&&!t.big&&!t.asked){t.asked=true;const b=new Image;b.crossOrigin='anonymous';picture(b,'w342',t.poster,ok=>{if(ok){t.big=b;refresh(t)}else t.asked=false})}}
function refresh(t){document.querySelectorAll(`canvas[data-t="${t.id}"]`).forEach(v=>{if(v.width>1)face(v,v.width,t)})}
const getList=n=>fetch(LIVE+(n?'?r='+Date.now():'')).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).catch(e=>{if(n<2)return new Promise(r=>setTimeout(r,1200)).then(()=>getList(n+1));SHOTS.list='failed';throw e});
getList(0).then(d=>{if(!d?.t)return;SHOTS.list='loaded';for(const id in d.t){const t=T[id],v=d.t[id];if(!t)continue;if(/^\/[\w-]+\.(jpg|png)$/.test(v.p||'')){t.poster=v.p;SHOTS.listed++;queue.push(t)}if(v.w){const w={};for(const k of'sfrb')if(Array.isArray(v.w[k]))w[k]=v.w[k].filter(n=>typeof n==='string'&&n.length<40).slice(0,6);t.live=w}}t0live=isNaN(Date.parse(d.updated))?Date.now():d.updated;document.body.classList.add('live');$('#tmdb').src=$('#tmdb').dataset.src;nextPoster();if(track)paintAll()}).catch(e=>console.warn('Poster list:',e));
let t0live='';
const START='no-way-home',order=[...NODES].sort((a,b)=>Math.abs(a.x-T[START].x)-Math.abs(b.x-T[START].x));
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
for(const t of NODES){const e=t.el=el('div','tl',t.title);e.append(el('small','',t.t>NOW?'due '+t.date.slice(0,4):t.date.slice(0,4)));box.append(e)}
for(const s of STRANDS){const e=s.el=el('div','pill');e.style.borderColor=s.color;const b=el('b','',s.name);b.style.color=s.color;e.append(b,s.code);box.append(e)}
let seen=new Set;try{seen=new Set(JSON.parse(localStorage.getItem('every-earth.seen')||'[]'))}catch{}
const mark=()=>NODES.forEach(t=>t.el.classList.toggle('seen',seen.has(t.id)));mark();

/* ---------- Frame ---------- */
let cur=null,track=null,fam='all',grow=CALM.matches?999:-6,time=0,last=0,frame=0,vis=[],seenVx=0,idle=0,slow=0,running=true;
const pr={},SPR=new Float32Array(NODES.length*2*6*15);
/* ---------- The opening ---------- */
const intro={on:!CALM.matches,t:0,mix:0,leave:0,dur:3.1,skip:false,goal:null},TS=42,ease=x=>x<.5?4*x**3:1-(-2*x+2)**3/2;
{const by=STRANDS.filter(s=>s!==mcu).sort((a,b)=>a.x0-b.x0);mcu.tree=[.74,0,.10,.99,0,.1];by.forEach((s,r)=>{const q=(r+.5)/by.length,g=rng('tree'+s.id),th=lerp(1.98,.28,q)+.40*(g()-.5);s.tree=[.33+.36*q,r*2.39996,0,0,g()*6.28,th];crown(s.tree,th,.92+.16*g())})}
function crown(o,th,k){o[2]=Math.sin(th)*k;o[3]=.655+.345*Math.cos(th)*k}
const reach=()=>clamp(W/H*.80,.34,.56),turn=()=>.35+time*.13;
/* the same shape as in the shader, for the lights that sit on it */
function treeAt(s,x){const [h0,ph,R0,top,w]=s.tree,R=R0*reach(),e=clamp((x-s.x0)/(s.x1-s.x0),0,1),c=h0*.55,k=clamp((e-c)/(1-c),0,1),i=1-k,y=h0*Math.min(e/c,1),q=.014+.052*Math.exp(-y*11)+.012*Math.sin(y*9+w),A0=i*i*i+3*i*i*k;
  const h=A0*y+3*i*i*k*.12+3*i*k*k*(top+.06)+k*k*k*(top-.015)+.014*Math.sin(k*13+w*2)*k,r=A0*q+3*i*i*k*R*.10+3*i*k*k*R*.56+k*k*k*R,a=ph+y*2.6+.16*Math.sin(k*9+w)*k+turn();return[intro.x+TS*h,intro.y+TS*r*Math.cos(a),TS*r*Math.sin(a),e]}
function put(t){if(!intro.on)return[t.x,t.y,t.z];const p=treeAt(t.home,t.x),m=smooth(0,1,clamp(intro.mix*1.4-.4*p[3],0,1));return[lerp(p[0],t.x,m),lerp(p[1],t.y,m),lerp(p[2],t.z,m)]}
const loaded=()=>{const near=order.slice(0,8),p=SHOTS.list==='failed'?1:near.filter(t=>t.tried).length/near.length;return(facesIn?.15:0)+.45*atlasNext/NODES.length+(SHOTS.list==='waiting'?0:.1)+.3*p};
function opening(dt){const I=intro,G=I.goal;I.t+=dt;I.x=G.x-TS*.52;I.y=G.y;const done=loaded();$('#intro u').style.transform=`scaleX(${Math.max(done,Math.min(.9,I.t*.06)).toFixed(3)})`;
  if(!I.leave&&(I.skip&&facesIn||I.t>3.7&&done>.99||I.t>8)){I.leave=I.t;I.dur=I.skip?1.5:3.1;titleHome(I.dur)}
  const u=I.leave?clamp((I.t-I.leave)/I.dur,0,1):0,e=ease(u),port=H>W,k0=H*(port?.60:.70)/TS*(1+.05*Math.min(I.t,6)/6),k1=G.k();I.mix=u;
  const v=ease(clamp(u*1.12-.12,0,1)),a=Math.PI/2*(1-ease(clamp(u*1.15,0,1)));cR=Math.cos(a);sR=Math.sin(a);cam.k=Math.exp(lerp(Math.log(k0),Math.log(k1),v)-.35*Math.sin(Math.PI*e)**2);cam.x=lerp(I.x+TS*(port?.36:.40),G.x+G.dx(),v);cam.y=lerp(I.y,G.y+G.dy(),v);
  const far=1-smooth(8,55,cam.k),ys=1;stretch();cam.ys=lerp(ys,cam.ys,v);cam.yaw=lerp(-.16+.05*Math.sin(I.t*.4),.12+.2*far,v);cam.pit=lerp(0,.05+.16*far,v);cam.sx=goal.sx*v;cam.sy=goal.sy*v;vx=vy=seenVx=0;aim();grow=XMAX+20;
  if(u>=1){I.on=false;I.mix=1;cR=1;sR=0;step.x=cam.x;I.end?.()}}
/* the big title shrinks into its place at the top */
function titleHome(d){const b=$('#intro b'),h=$('#home'),A=b.getBoundingClientRect(),g=document.createRange();g.selectNodeContents(h);const Z=g.getBoundingClientRect(),k=Z.width/A.width;$('#intro').classList.add('go');
  b.animate?.([{transform:'none'},{transform:`translate(${(Z.left-A.left).toFixed(1)}px,${(Z.top-A.top).toFixed(1)}px) scale(${k.toFixed(4)})`}],{duration:d*620,delay:d*250,easing:'cubic-bezier(.65,0,.25,1)',fill:'both'})}
/* It opens when you stop moving, looks where you last touched, and blinks */
const eyeAt=()=>{const w=document.body.classList.contains('open'),m=Math.min(W,H),ax=W/m,ay=H/m,x=.14*Math.sin(cam.x*.007);return W>H?[(w?-.62:.13)*ax-x,(w?.42:-.40)*ay-cam.y*.003]:[-x,(w?.62:-.30)*ay-cam.y*.003]};
const gaze={px:null,py:0,open:0,x:0,y:0,tx:0,ty:0,next:5,shut:0};
function look(dt){const at=eyeAt(),e=gaze.px===null?1:1-Math.exp(-dt*1.6);gaze.px+=(at[0]-gaze.px)*e;gaze.py+=(at[1]-gaze.py)*e;const still=idle>3.2&&!flight;if(time>gaze.next){gaze.shut=.16;gaze.next=time+3.5+Math.random()*6;if(still&&Math.random()<.5){gaze.tx=(Math.random()-.5)*.2;gaze.ty=(Math.random()-.5)*.08}}
  gaze.shut-=dt;const want=still||cam.k<kMin()*1.6?(gaze.shut>0?.12:1):0;gaze.open+=(want-gaze.open)*(1-Math.exp(-dt*(gaze.shut>0?26:want?1.1:2.2)));const q=1-Math.exp(-dt*5);gaze.x+=(clamp(gaze.tx-seenVx*.05,-.13,.13)-gaze.x)*q;gaze.y+=(gaze.ty-gaze.y)*q}
const lookAt=(x,y)=>{gaze.tx=clamp((x/W-.5)*.36,-.13,.13);gaze.ty=clamp((.66-y/H)*.16,-.06,.05)};
function step(dt){look(dt);if(intro.on){opening(dt);for(const s of STRANDS)s.a=s.at;return}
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
  gl.uniform2f(p.u.uAsp,asp[0],asp[1]);gl.uniform2f(p.u.uPan,cam.x,cam.y);gl.uniform1f(p.u.uT,time);gl.uniform1f(p.u.uZ,1-.07*lz);gl.uniform3f(p.u.uEye,gaze.px+(intro.on?9:0),gaze.py,gaze.open);gl.uniform2f(p.u.uLook,gaze.x,gaze.y);gl.uniform2f(p.u.uRoll,cR,sR);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  p=P.star;gl.useProgram(p.p);gl.bindBuffer(gl.ARRAY_BUFFER,B.star);gl.enableVertexAttribArray(p.a.a);gl.vertexAttribPointer(p.a.a,4,gl.FLOAT,false,0,0);gl.uniform2f(p.u.uPan,cam.x,cam.y);gl.uniform1f(p.u.uT,time);gl.uniform1f(p.u.uPx,px);gl.uniform1f(p.u.uZ,lz);gl.uniform2f(p.u.uRoll,cR,sR);gl.uniform2f(p.u.uAsp,asp[0],asp[1]);gl.drawArrays(gl.POINTS,0,760);
  /* strands */
  p=P.rib;gl.useProgram(p.p);gl.bindBuffer(gl.ARRAY_BUFFER,B.rib);gl.enableVertexAttribArray(p.a.a);gl.enableVertexAttribArray(p.a.b);gl.vertexAttribPointer(p.a.a,4,gl.FLOAT,false,32,0);gl.vertexAttribPointer(p.a.b,4,gl.FLOAT,false,32,16);
  gl.uniform2f(p.u.uRes,W,H);gl.uniform2f(p.u.uCam,cam.x,cam.y);gl.uniform2f(p.u.uShift,cam.sx,cam.sy);gl.uniform4f(p.u.uRot,cA,sA,cB,sB);gl.uniform1f(p.u.uD,F/cam.k);gl.uniform1f(p.u.uF,F);gl.uniform1f(p.u.uY,cam.ys);gl.uniform1f(p.u.uT,time%3600);gl.uniform1f(p.u.uGrow,grow);
  gl.uniform2f(p.u.uRoll,cR,sR);gl.uniform4f(p.u.uI,1,0,0,0);if(intro.on)drawTree(p);
  const span=(W*.5+Math.abs(cam.sx))/cam.k*1.35+4,x0=cam.x-span,x1=cam.x+span;
  if(!intro.on)for(const s of STRANDS){if(s.a<.02||s.x1<x0||s.x0>x1)continue;const i0=clamp(Math.floor((x0-s.x0)/STEP),0,s.n-1),i1=clamp(Math.ceil((x1-s.x0)/STEP)+1,0,s.n);if(i1-i0<2)continue;
    const main=s===mcu;gl.uniform1f(p.u.uW,main?.56:.37);gl.uniform1f(p.u.uMin,main?5.5:3.1);gl.uniform1f(p.u.uA,s.a*(main?1:.86));gl.uniform1f(p.u.uPh,s.i*1.618);gl.uniform3fv(p.u.uCol,s.rgb);gl.drawArrays(gl.TRIANGLE_STRIP,s.v0+i0*2,(i1-i0)*2)}
  /* hotspots and covers */
  const I=intro.on,late=I?smooth(.72,1,intro.mix):1;vis.length=0;for(const t of NODES){if(!I&&(t.x<x0||t.x>x1||t.x>grow-1)){if(t.on)hide(t);continue}if(I){const q=put(t);proj(q[0],q[1],q[2],pr)}else proj(t.x,t.y,t.z,pr);if(pr.d<.6||pr.x<-160||pr.x>W+160||pr.y<-220||pr.y>H+220){if(t.on)hide(t);continue}
    let a=0;for(const s of t.tracks)if(s.a>a)a=s.a;t.px=pr.x;t.py=pr.y;t.s=pr.s;t.d=pr.d;t.al=a;if(I){const e=(t.x-t.home.x0)/(t.home.x1-t.home.x0);const c=t.home.tree[0]*.55;t.al=a*smooth(e-.05,e+.05,riseAt()-.05)*lerp(smooth(c+.12,c+.3,e),1,smooth(.3,.7,intro.mix));if(t.home===mcu)t.al*=lerp(.0,1,smooth(.3,.8,intro.mix));const g=smooth(0,1,late*1.9-Math.abs(t.px-W/2)/W*.9);t.pop=lerp(.62,1,g);t.gate=g}else{t.pop=(t.pop||0)+((t===cur?1.2:1)-(t.pop||0))*.14;t.gate=1}vis.push(t)}
  vis.sort((a,b)=>(a===cur)-(b===cur)||b.d-a.d);
  let n=0;const quad=(t,hw,hh,skew,uv,c,al,d)=>{for(const [x,y]of Q){SPR.set([t.px+x*hw,t.py+y*hh*(1+x*skew),1/(1+x*skew),x,y,uv?uv[0]+(x*.5+.5)*CW/AT:0,uv?uv[1]+(y*.5+.5)*CH/AH:0,c[0],c[1],c[2],al,d[0],d[1],d[2],d[3]],n*15);n++}};
  for(const t of vis){const w=t.s*1.02,pa=t.pa=smooth(19,28,w)*(t.ready?t.gate:0),joint=t.tracks.length>1,c=t===cur&&track?track.rgb:t.home.rgb;const hot=clamp(w*.62,joint?8:5.5,20)*(joint?1.35:1)*Math.min(1,t.pop);
    if(pa<.99)quad(t,hot,hot,0,null,c,t.al*(1-pa),[1,t.i*.37%1,1,w>7||joint?1:0]);
    if(pa>.01){const g=w*(t===cur?1.25:joint?1.12:.98);quad(t,g,g*1.2,0,null,c,t.al*pa*(t===cur?.95+.2*Math.sin(time*2.6):joint?.8:.42),[1,t.i*.37%1,0,t===cur||joint?.55:0])}}
  const glows=n;for(const t of vis)if(t.pa>.01){const w=t.s*.5*t.pop*(.72+.28*t.pa),bob=CALM.matches?0:Math.sin(time*.8+t.i*1.9)*t.s*.012;t.py+=bob;const c=t===cur&&track?track.rgb:t.home.rgb,due=t.t>NOW;t.hw=w;quad(t,w,w*1.5,clamp(-seenVx*.05+(t.px-W/2)/W*.05,-.14,.14),[(t.i%COLS)*CW/AT,(t.i/COLS|0)*CH/AH],c,t.pa*(.12+.88*smooth(.1,.9,t.al)),[1.6/w/px*1.2,t.i*.173%1,due?.62:cur&&t!==cur&&document.body.classList.contains('open')?.74:1,t===cur?1:t.tracks.length>1?.9:.55])}else t.hw=12;
  p=P.spr;gl.useProgram(p.p);gl.bindBuffer(gl.ARRAY_BUFFER,B.spr);gl.bufferData(gl.ARRAY_BUFFER,SPR.subarray(0,n*15),gl.DYNAMIC_DRAW);for(const [k,z,o]of[['a',3,0],['b',4,12],['c',4,28],['d',4,44]]){gl.enableVertexAttribArray(p.a[k]);gl.vertexAttribPointer(p.a[k],z,gl.FLOAT,false,60,o)}
  gl.uniform2f(p.u.uRes,W,H);gl.uniform1f(p.u.uT,time%3600);gl.bindTexture(gl.TEXTURE_2D,tex.a);gl.uniform1i(p.u.uX,0);gl.uniform1f(p.u.uMode,0);gl.drawArrays(gl.TRIANGLES,0,glows);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1f(p.u.uMode,1);gl.drawArrays(gl.TRIANGLES,glows,n-glows);
}
const riseAt=()=>1.12*(1-(1-clamp((intro.t-.15)/2.7,0,1))**2.2);
function drawTree(p){const I=intro,m=I.mix,rise=riseAt(),Rm=reach(),tr=turn(),fade=smooth(.10,.62,m),u=p.u;gl.uniform4f(u.uO,I.x,I.y,0,TS);gl.uniform1f(u.uT,time%3600);
  const C=[0,0,0,0],one=(s,c,root)=>{const [h0,ph,R,top,w,th]=s.tree,g=c*7.13+s.i*1.37,j=Math.sin(g)*.5+.5,j2=Math.sin(g*2.7+1)*.5+.5,j3=Math.sin(g*4.3+2)*.5+.5,main=s===mcu,L=s.x1-s.x0;
    const al=root?(1-smooth(0,.35,m))*.5:c?(1-fade)*.46:lerp(main?.55:.8,main?1:.86,fade);if(al<.01)return;C[2]=R;C[3]=top;if(c)crown(C,main?.25+1.3*j:clamp(th+(j2-.5)*.95,.04,1.95),.62+.42*j);
    gl.uniform4f(u.uI,m,tr,root?1:0,main?.20:c?.13:.26);gl.uniform4f(u.uK,s.x0,1/L,main&&c?.36+.3*j2:h0+(c?(j3-.5)*.05:0),ph+(root?c*1.9:main?c*2.39996:0));gl.uniform4f(u.uL,(root?.45+.75*j:C[2])*Rm,C[3],c&&!main?(j3-.5)*1.7:0,w+c*1.7);
    gl.uniform1f(u.uGrow,s.x0+rise*(L+4)*(root?1.1:1));const t=smooth(.2,.9,m);gl.uniform1f(u.uW,lerp(root||c?.12:main?.26:.22,main?.56:.37,t));gl.uniform1f(u.uMin,lerp(root||c?1.5:2.3,main?5.5:3.1,t));gl.uniform1f(u.uA,al);gl.uniform1f(u.uPh,s.i*1.618+c);
    const q=.45*(1-t);gl.uniform3f(u.uCol,lerp(s.rgb[0],.25,q),lerp(s.rgb[1],1,q),lerp(s.rgb[2],.55,q));gl.drawArrays(gl.TRIANGLE_STRIP,s.v0,s.n*2)};
  if(m<.36)for(const s of STRANDS)if(s.i%3!==2)one(s,1+s.i%3,true);
  if(fade<1)for(const s of STRANDS)for(let c=1;c<(s===mcu?14:6);c++)one(s,c,false);
  for(const s of STRANDS)one(s,0,false);gl.uniform4f(u.uI,1,0,0,0)}
const Q=[[-1,-1],[1,-1],[-1,1],[-1,1],[1,-1],[1,1]];
function hide(t){t.on=false;t.el.classList.remove('on')}
function labels(){
  for(const t of vis){const w=t.s,ok=w>52&&t.al>.5&&t.pa>.6;if(ok){const z=clamp(w/82,.8,1.6);t.el.style.transform=`translate(${t.px.toFixed(1)}px,${(t.py+t.hw*1.5+7).toFixed(1)}px) scale(${z.toFixed(3)})`}if(ok!==!!t.on){t.on=ok;t.el.classList.toggle('on',ok)}}
  const op=isOpen(),top=op&&!isSide?A.st+8:A.t,bot=H-(op&&!isSide?SH:A.b),right=W-(op&&isSide?PW+8:A.r),left=A.l+14,near=cam.k>30;
  const redo=frame%8===0;if(redo){placed.length=0;for(const t of vis)if(t.pa>.4&&t.al>.4)placed.push([t.px-t.hw,t.py-t.hw*1.5,t.px+t.hw,t.py+t.hw*1.5+(t.on?40*clamp(t.s/82,.8,1.6):0)])}
  const sx=(s,i)=>proj(s.p[i*4],s.p[i*4+1],s.p[i*4+2],pr).x;
  const spot=(s,[dx,m])=>{let lo=Math.max(0,Math.ceil((s.first-(near?1.1:.4)-s.x0)/STEP)),hi=s.n-1;const min=left+dx;if(sx(s,lo)<min){let a=lo,b=hi;while(a<b){const q=(a+b)>>1;sx(s,q)<min?a=q+1:b=q}lo=a}
    if(s.p[lo*4]>(s.open?s.x1-3.5:s.x1-1))return null;const x=Math.max(left-2,sx(s,lo)),y=pr.y+(m===2?12:m===1?-pr.s*.78-50:-56);s.pw=s.pw||s.el.offsetWidth;
    return x+s.pw<right-4&&y>top&&y<bot-46?[x,y,x+s.pw,y+46]:null};
  const clear=b=>b&&!placed.some(q=>b[0]<q[2]+6&&b[2]>q[0]-6&&b[1]<q[3]+5&&b[3]>q[1]-5);
  for(const s of pillOrder(redo)){let b=null;if(s.a>.5&&grow>s.first){if(redo){s.ok=false;for(const c of s.cand?[s.cand,...SPOTS]:SPOTS){b=spot(s,c);if(clear(b)){s.cand=c;s.ok=true;placed.push(b);break}}}else if(s.ok)b=spot(s,s.cand)}
    const on=!!(b&&s.ok);if(on){s.bx=b;s.el.style.transform=`translate(${b[0].toFixed(1)}px,${b[1].toFixed(1)}px)`}if(on!==!!s.on){s.on=on;s.el.classList.toggle('on',on)}}
}
const placed=[],SPOTS=[[0,1],[0,0],[0,2],[130,0],[130,2],[250,0],[250,2]];let pillList=STRANDS;function pillOrder(redo){if(redo)pillList=[...STRANDS].sort((a,b)=>(b===track)-(a===track)||(b===mcu)-(a===mcu)||(b.on?1:0)-(a.on?1:0)||b.list.length-a.list.length);return pillList}
let focus=mcu,shownYear=0;
function dock(){const y=yearAt(cam.x);if(y!==shownYear)$('#year').textContent=shownYear=y;
  let best=null,bd=1e9;for(const s of STRANDS){if(s.a<.5||cam.x<s.first-3||cam.x>s.x1-(s.open?3:0))continue;const d=Math.abs(at(s,cam.x)[1]-cam.y)+(s===mcu?-.3:0)+(s.list.some(t=>t.home===s&&Math.abs(t.x-cam.x)<5)?0:3);if(d<bd){bd=d;best=s}}
  if(track&&document.body.classList.contains('open'))best=track;if(best&&best!==focus){focus=best;$('#where b').textContent=best.code;$('#where span').textContent=best.name;tint(best)}
  const m=mini.getBoundingClientRect?miniW:0,w=clamp(W/cam.k/(XMAX+16)*m,10,m);view.style.width=w.toFixed(1)+'px';view.style.transform=`translateX(${clamp((cam.x+6)/(XMAX+16)*m-w/2,0,m-w).toFixed(1)}px)`}
const tint=s=>document.documentElement.style.setProperty('--c',s.color);
function loop(now){if(!running)return;requestAnimationFrame(loop);const raw=(now-last)/1000;idle+=raw;if(idle>15&&!flight&&frame%2&&raw<.02){frame++;return}last=now;const dt=Math.min(raw,.05);frame++;
  if(!CALM.matches)time+=dt;step(intro.on?Math.min(raw,.1):dt);feedAtlas(intro.on?7:grow<XMAX?5:9);draw();if(!intro.on)labels();if(frame%6===0)dock();
  /* drop resolution before dropping frames */
  if(raw<.2&&idle<14&&(atlasDone||frame>400)){slow=slow*.95+raw*.05;if(slow>.0235&&scale>.55&&frame>90){scale*=.84;slow=.016;resize()}}}

/* ---------- Mini map ---------- */
const mini=$('#mini'),view=$('#view');let miniW=300;
function drawMini(){const c=mini.firstElementChild,w=miniW=mini.clientWidth,h=mini.clientHeight,g=c.getContext('2d');c.width=w*2;c.height=h*2;g.scale(2,2);g.lineCap='round';
  for(const s of[...STRANDS].reverse()){g.strokeStyle=s.color;g.lineWidth=s===mcu?2.2:1;for(let i=0;i<s.n-6;i+=6){g.globalAlpha=s.p[i*4+3]*(s.at<.5?.13:s===mcu?1:.72);g.beginPath();for(const j of[i,i+6])g.lineTo((s.p[j*4]+6)/(XMAX+16)*w,h/2-s.p[j*4+1]/(YMAX+1)*(h/2-3));g.stroke()}}}
const scrub=e=>{const r=mini.getBoundingClientRect();flight=null;vx=vy=0;const x=clamp((e.clientX-r.left)/r.width*(XMAX+16)-6,0,XMAX);follow={x,y:at(focus.first<=x&&focus.x1>=x?focus:mcu,x)[1]}};
mini.onpointerdown=e=>{mini.setPointerCapture(e.pointerId);scrub(e);wake()};mini.onpointermove=e=>{if(mini.hasPointerCapture(e.pointerId)){scrub(e);wake()}};mini.onpointerup=()=>setTimeout(()=>{if(!document.body.classList.contains('open'))follow=null},260);

/* ---------- Touch, mouse, keys ---------- */
const ptr=new Map;let moved=0,pinch=null,trail=[];
function wake(){idle=0;$('#hint').classList.add('off')}
const near2=()=>{let b=null,d=1e9;for(const s of STRANDS){if(s.a<.5||cam.x<s.first-2||cam.x>s.x1)continue;const q=Math.abs(at(s,cam.x)[1]-cam.y);if(q<d){d=q;b=s}}return d<2.2?b:null};
gl0.onpointerdown=e=>{gl0.setPointerCapture(e.pointerId);if(!ptr.size){moved=0;trail=[];rail=null}ptr.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});lookAt(e.clientX,e.clientY);flight=null;vx=vy=0;pinch=null;if(grow<XMAX+10)grow=XMAX+12;wake()};
gl0.onpointermove=e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;moved=Math.max(moved,Math.hypot(p.x-p.x0,p.y-p.y0));if(moved<7)return;follow=null;idle=0;
  if(ptr.size===1){if(rail===null)rail=Math.abs(p.x-p.x0)>Math.abs(p.y-p.y0)*1.5&&cam.k>42?near2()||false:false;
    cam.x-=dx/cam.k;if(rail){const y=at(rail,cam.x)[1];cam.y+=(y-cam.y)*.16-dy/cam.k*.25}else cam.y+=dy/cam.k/cam.ys;trail.push([performance.now(),dx,dy]);if(trail.length>8)trail.shift()}
  else{const [a,b]=[...ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;if(pinch){zoomAt(mx,my,d/pinch.d);cam.x-=(mx-pinch.mx)/cam.k;cam.y+=(my-pinch.my)/cam.k/cam.ys}pinch={d,mx,my}}};
const up=e=>{const p=ptr.get(e.pointerId);if(!p)return;ptr.delete(e.pointerId);pinch=null;if(ptr.size)return;const n=performance.now();
  if(moved<7&&e.type==='pointerup'){tap(e.clientX,e.clientY,n);return}
  const r=trail.filter(q=>n-q[0]<110);if(r.length>1&&!document.body.classList.contains('open')||r.length>1){const t=Math.max(.016,(n-r[0][0])/1000);vx=clamp(-r.reduce((a,q)=>a+q[1],0)/t/cam.k,-60,60);vy=rail?0:clamp(r.reduce((a,q)=>a+q[2],0)/t/cam.k/cam.ys,-40,40);if(CALM.matches)vx=vy=0}};
gl0.onpointerup=up;gl0.onpointercancel=up;
/* the page itself never zooms: only the map does, by pinching */
for(const k of['gesturestart','gesturechange','dblclick'])document.addEventListener(k,e=>e.preventDefault(),{passive:false});
function zoomAt(x,y,f){const k=clamp(cam.k*f,kMin()*.8,kMax*1.1),ox=(x-W/2-cam.sx),oy=(y-H/2-cam.sy);cam.x+=ox/cam.k-ox/k;cam.y-=(oy/cam.k-oy/k)/cam.ys;cam.k=k;stretch()}
gl0.addEventListener('wheel',e=>{e.preventDefault();wake();flight=follow=null;vx=vy=0;const u=e.deltaMode?18:1;if(e.ctrlKey||(!e.deltaX&&Math.abs(e.deltaY)>=40&&!e.shiftKey))zoomAt(e.clientX,e.clientY,Math.exp(-e.deltaY*u*(e.ctrlKey?.011:.0016)));else{cam.x+=(e.deltaX+(e.shiftKey?e.deltaY:0))*u/cam.k;if(!e.shiftKey)cam.y-=e.deltaY*u/cam.k/cam.ys}},{passive:false});
function hit(x,y){for(let i=vis.length-1;i>=0;i--){const t=vis[i];if(t.al>.4&&t.pa>.5&&Math.abs(x-t.px)<t.hw+5&&y>t.py-t.hw*1.5-5&&y<t.py+t.hw*1.5+(t.on?34:5))return t}
  let b=null,d=26;for(const t of vis)if(t.al>.4){const q=Math.hypot(x-t.px,y-t.py)-(t.tracks.length>1?4:0);if(q<d){d=q;b=t}}return b}
function tap(x,y,n){for(const s of STRANDS)if(s.on&&x>s.bx[0]&&x<s.bx[2]&&y>s.bx[1]&&y<s.bx[3])return select(s.list.find(t=>t.home===s),s);
  const t=hit(x,y);if(t)return select(t);
  if(document.body.classList.contains('open'))shut()}
gl0.addEventListener('mousemove',e=>{lookAt(e.clientX,e.clientY);if(!ptr.size)gl0.style.cursor=hit(e.clientX,e.clientY)?'pointer':''});
addEventListener('keydown',e=>{if(intro.on){intro.skip=true;return}if(!$('#add').hidden){if(e.key==='Escape')askClose();return}if(e.target.matches('input'))return e.key==='Escape'&&panel(null);wake();const open=document.body.classList.contains('open');
  if(e.key==='Escape')$('#listP').hidden&&$('#aboutP').hidden?shut():panel(null);
  else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const d=e.key==='ArrowRight'?1:-1;if(open){e.preventDefault();go(d)}else fly(cam.x+d*W/cam.k*.4,cam.y,cam.k,{flat:1,dur:.4})}
  else if(!open&&(e.key==='ArrowUp'||e.key==='ArrowDown'))fly(cam.x,cam.y+(e.key==='ArrowUp'?1:-1)*H/cam.k*.25,cam.k,{flat:1,dur:.4});
  else if(e.key==='+'||e.key==='=')$('#zIn').click();else if(e.key==='-')$('#zOut').click();else if(e.key==='/'){e.preventDefault();$('#bSearch').click()}
  else if(e.key==='Enter'&&e.target===gl0){const t=hit(W/2+cam.sx,H/2+cam.sy)||vis.slice().sort((a,b)=>Math.hypot(a.px-W/2,a.py-H/2)-Math.hypot(b.px-W/2,b.py-H/2))[0];t&&select(t)}});
const zoomBtn=f=>{wake();fly(cam.x,cam.y,clamp(cam.k*f,kMin(),kMax),{flat:1,dur:.4})};$('#zIn').onclick=()=>zoomBtn(1.9);$('#zOut').onclick=()=>zoomBtn(1/1.9);
$('#home').onclick=()=>{wake();setFam('all');shut();fly((XMAX+6)/2,0,kMin(),{flat:1,dur:1.5})};
{const f=$('#fams');for(const [id,n]of FAMILIES){const b=el('button','',n);b.dataset.f=id;b.setAttribute('aria-pressed',id==='all');b.onclick=()=>{wake();shut();setFam(id);b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});
    if(id==='all')return fly((XMAX+6)/2,0,kMin(),{flat:1,dur:1.4});const l=NODES.filter(t=>t.home.fam===id);const v=fit(l);fly(v[0],v[1],v[2],{flat:1,dur:1.4})};f.append(b)}}
function setFam(id){fam=id;for(const s of STRANDS)s.at=id==='all'||s.fam===id?1:.1;document.querySelectorAll('#fams button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===id));drawMini()}

/* ---------- Details ---------- */
const car=$('#car'),sheet=$('#sheet');let quiet=0,idx=0,paintT=0;
const fmt=t=>{if(t.id==='ff-1994')return'Made in 1993 and 1994';const [y,m,d]=t.date.split('-').map(Number),s=new Date(y,m-1,d).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}).replaceAll(' ','\u00a0');return t.t>NOW?'Due '+s:s};
function select(t,s,o={}){wake();s=s||(track&&t.tracks.includes(track)&&document.body.classList.contains('open')?track:t.home);if(fam!=='all'&&s.at<.5)setFam('all');
  const opened=document.body.classList.contains('open');cur=t;document.body.classList.add('open');sheet.classList.add('on');sizeShift();if(!opened&&side())drawMini();
  if(s!==track||!opened||!car.children.length){track=s;buildCar()}focus=null;tint(s);idx=s.list.indexOf(t);center(idx,opened&&!o.jump);details();
  fly(t.x,t.y,kRead(),{});try{history.replaceState(null,'','#'+t.id)}catch{}if(!opened)$('#ttl').focus({preventScroll:true});$('#scroll').scrollTop=0}
function shut(){if(!document.body.classList.contains('open'))return;document.body.classList.remove('open');sheet.classList.remove('on');cur=track=null;follow=null;sizeShift();if(side())drawMini();try{history.replaceState(null,'','#')}catch{}gl0.focus({preventScroll:true});if(readyAt&&!asked)ask()}
function buildCar(){car.replaceChildren(...track.list.map((t,i)=>{const b=el('button');b.append(el('canvas'));b.setAttribute('aria-label',t.title);b.onclick=()=>{if(i!==idx)go(i-idx)};return b}))}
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
function places(t,future){const L=t.live,W=WHERE[t.id];if(!L&&!W)return[];const q=encodeURIComponent(t.title.replace(/[*]/g,'')),box=el('div');box.id='where2';
  const row=(name,list)=>{if(!list.length)return;const d=el('div','svc'),u=el('div');d.append(el('b','',name),u);for(const c of new Set(list)){const v=SERVICES[c],a=el('a','',v?v[0]:c);a.href=v?v[1].replace('Q',q):'https://www.justwatch.com/us/search?q='+q;a.target='_blank';a.rel='noopener';u.append(a)}box.append(d)};
  const own=t.dp?c=>c!=='disney':()=>true,code=n=>NAMES[n]||n,pick=k=>(L?(L[k]||[]).map(code):(W[k]||'').split(' ').filter(Boolean)).filter(own);
  row('Stream',pick('s'));row('Free with ads',pick('f'));const rent=pick('r'),buy=pick('b');if(rent.length&&rent.length===buy.length&&rent.every(c=>buy.includes(c)))row('Rent or buy',rent);else{row('Rent',rent);row('Buy',buy)}if(W?.n&&!(L&&(L.s||L.f||L.r||L.b)))box.prepend(el('p','',W.n));
  if(!box.children.length)return[];if(!future&&box.querySelector('.svc')){const m=el('p','fine',L?`US options from JustWatch, updated ${new Date(t0live).toLocaleDateString('en-US',{month:'long',day:'numeric'})}. `:'US options, checked December 26, 2026. '),a=el('a','','See every option');a.href='https://www.justwatch.com/us/search?q='+q;a.target='_blank';a.rel='noopener';m.append(a);box.append(m)}
  return[el('h3','','Where to watch'),box]}
function details(){const t=cur,s=track,n=s.list.length;const k=$('#track');k.replaceChildren(el('b','',s.name),`${s.code}${n>1?`, ${idx+1} of ${n}`:''}`);
  $('#ttl').textContent=t.title;$('#meta').replaceChildren(...[t.kind,fmt(t),t.phase].filter(Boolean).map((x,i,a)=>el('span','',x+(i<a.length-1?' · ':''))));$('#prev').disabled=idx===0;$('#next').disabled=idx===n-1;
  const I=$('#info'),h=x=>el('h3','',x),q=encodeURIComponent(t.title.replace(/[*]/g,'')+(t.kind==='Movie'?' '+t.date.slice(0,4):''));I.className='';void I.offsetWidth;I.className='fade';const w=el('div');w.id='watch';
  const link=(x,u,k='')=>{const a=el('a',k,x);a.href=u;a.target='_blank';a.rel='noopener';w.append(a)},future=t.t>NOW;
  if(t.dp)link('Watch on Disney+','https://www.disneyplus.com/browse/entity-'+t.dp,'go');if(WHERE[t.id]?.t)link('Find showtimes','https://www.google.com/search?q='+encodeURIComponent(t.title)+'+showtimes','go');
  link(t.id==='ff-1994'?'Look it up on YouTube':'Trailer','https://www.youtube.com/results?search_query='+q+(t.id==='ff-1994'?'':'%20trailer'));
  const sb=el('button');sb.id='seen';const sl=()=>{const y=seen.has(t.id);sb.textContent=y?'Seen it':'Mark as seen';sb.setAttribute('aria-pressed',y)};sl();sb.onclick=()=>{seen.has(t.id)?seen.delete(t.id):seen.add(t.id);sl();mark();try{localStorage.setItem('every-earth.seen',JSON.stringify([...seen]))}catch{}};if(!future)w.append(sb);
  const pl=places(t,future),out=[el('p','',t.desc),...(t.dp?[w,...pl]:[...pl,w]),h('Cast'),el('p','',t.cast)];
  if(CROSS[t.id]){const [note,ids]=CROSS[t.id],d=el('div','links');for(const id of ids.split(' ')){const o=T[id],b=el('button'),x=el('span','',o.title);x.append(el('small','',`${o.home.code}, ${o.date.slice(0,4)}`));b.append(thumb(o,46,69),x);b.onclick=()=>select(o,null,{jump:1});d.append(b)}out.push(h('Where it crosses over'),el('p','',note),d)}
  const oth=t.tracks.filter(x=>x!==s);out.push(h('This universe'),el('p','',s.note));if(oth.length){const d=el('div','links');for(const o of oth){const b=el('button'),i=el('i'),x=el('span','',o.name);i.style.background=o.color;x.append(el('small','',o.code));b.append(i,x);b.onclick=()=>select(t,o,{jump:1});d.append(b)}out.push(h('Follow another timeline from here'),d)}
  I.replaceChildren(...out)}
{let y0=null;const g=$('#grab');g.onpointerdown=e=>{if(side()||e.target.closest('button'))return;y0=e.clientY;g.setPointerCapture(e.pointerId);sheet.style.transition='none'};g.onpointermove=e=>{if(y0!==null)sheet.style.setProperty('transform',`translateY(${Math.max(0,e.clientY-y0)}px)`,'important')};g.onpointerup=g.onpointercancel=e=>{if(y0===null)return;const d=e.clientY-y0;y0=null;sheet.style.transition='';sheet.style.removeProperty('transform');if(d>80)shut()}}

/* ---------- List and about ---------- */
let back=null;
function panel(id){for(const p of['listP','aboutP'])$('#'+p).hidden=p!==id;if(id){back=back||document.activeElement;if(id==='listP'){list();$('#q').focus()}else $('#'+id+' [data-shut]').focus()}else{back?.focus?.({preventScroll:true});back=null}}
$('#bSearch').onclick=()=>panel('listP');$('#bAbout').onclick=()=>{$('#status').textContent=`Version ${VERSION}. Poster list ${SHOTS.list}, ${SHOTS.ok} of ${SHOTS.listed} posters loaded${SHOTS.bad?`, ${SHOTS.bad} failed`:''}.`;panel('aboutP')};document.querySelectorAll('[data-shut]').forEach(b=>b.onclick=()=>panel(null));
$('#count').textContent=`${NODES.length} movies, shows and specials across ${STRANDS.length} timelines.`;
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’'.:,*!?-]/g,' ').replace(/ +/g,' ');
function list(){const q=norm($('#q').value).trim(),out=[];for(const s of STRANDS){const sm=q&&norm(s.name+' '+s.code).includes(q),L=s.list.filter(t=>!q||sm||norm(t.title+' '+t.cast+' '+t.date.slice(0,4)).includes(q));if(!L.length)continue;const e=el('section'),h=el('h3','',s.name);h.style.color=s.color;h.append(el('small','',s.code));const u=el('ul');
    for(const t of L){const li=el('li'),b=el('button','',t.title);b.append(el('small','',(seen.has(t.id)?'seen · ':'')+t.date.slice(0,4)));b.onclick=()=>{back=null;panel(null);select(t,s,{jump:1})};li.append(b);u.append(li)}e.append(h,el('p','',s.note),u);out.push(e)}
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
  const open=id=>{const t=T[id];if(t&&t!==cur)select(t,null,{jump:1})};addEventListener('hashchange',()=>open(location.hash.slice(1)));
  const hint=()=>{$('#hint').classList.remove('off');setTimeout(()=>$('#hint').classList.add('off'),6500)},reveal=()=>{document.body.classList.remove('intro');setTimeout(()=>$('#intro').remove(),900)};
  const begin=st=>{const h=st?.id||location.hash.slice(1),t=T[h]||T[START];if(st?.q)$('#q').value=st.q;const k=()=>clamp(Math.min(VW()*.16,VH()*.19),54,110),dx=()=>-(W>H?1:.4),dy=()=>-(isShort?1.1:1.5);
    if(st)intro.on=false;intro.goal={x:t.x,y:t.y,k,dx,dy};intro.end=()=>{reveal();idle=0;T[h]?(readyAt=performance.now(),open(h)):ask(hint)};$('#intro').onpointerdown=()=>{intro.skip=true};
    if(!intro.on){grow=XMAX+12;cam.x=t.x+dx();cam.y=t.y+dy();cam.k=k();const t0=performance.now(),w=()=>{if(facesIn&&atlasDone||performance.now()-t0>4000||st){reveal();T[h]?(readyAt=performance.now(),open(h)):ask(hint)}else setTimeout(w,120)};w()}};
  self.claude?.hot?.snapshot?.(()=>({id:cur?.id,q:$('#q').value}));self.claude?.hot?.ready?self.claude.hot.ready(begin):begin(self.claude?.hot?.data);
  Promise.race([faceReady(),new Promise(r=>setTimeout(r,3500))]).then(()=>{facesIn=true;if(track)paintAll()});let late=false;setTimeout(()=>{late=true},3400);faceReady().then(()=>{if(late){atlasNext=0;atlasDone=false;if(track)paintAll()}});
  requestAnimationFrame(t=>{last=t;loop(t)});
  self.everyEarth={cam,T,S,select,fly,NODES,STRANDS,gaze,intro,SHOTS,stats:()=>({scale,slow,grow,vis:vis.length}),hold(t,dt){running=false;time=t??time;frame++;step(dt??(t===undefined?.05:0));if(dt)time+=dt;feedAtlas(50);draw();if(!intro.on)labels();if(frame%8===0)dock()}};
}
}
/* keeps a copy for offline use, on the live site only */
if("serviceWorker"in navigator&&/github\.io$|^localhost$/.test(location.hostname))navigator.serviceWorker.register("sw.js").catch(()=>{});
