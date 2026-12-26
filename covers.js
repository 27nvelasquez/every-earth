/* Every Earth: abstract covers. paintCover(ctx, w, h, title) draws one from its "motif/palette". */
const PAL = {
ember:['#2a0d0a','#a3301a','#f0813a','#ffd9a0'],moss:['#0d1f14','#2f6b3c','#8fc25a','#eaf2b8'],aurora:['#0c1636','#2b5ea8','#46c7c0','#f7e7a1'],
flag:['#121d3a','#2f4c8c','#c4413c','#efe6d2'],steel:['#11171d','#3d5568','#8fa9b8','#f1d9a8'],night:['#0a0c1a','#23264f','#5a5fa8','#e05a55'],
candy:['#2b0f3f','#d2386c','#ff9b42','#5ee0d4'],rust:['#21110c','#7d3a22','#c98a4b','#f3e2c0'],spell:['#1b0f24','#7a2b3e','#e2792f','#ffdf8a'],
primary:['#10193d','#c8322f','#2e62c9','#f6e9cf'],violet:['#170d2b','#4b2a80','#9b6ad6','#f3c76a'],rose:['#2a0e1d','#9c2f5b','#f07f8f','#ffe1c9'],
blood:['#14060a','#6d101d','#d12c33','#f2cdb3'],jade:['#06201c','#0f6a55','#4fc09a','#f2dfa0'],gold:['#1d1408','#7c5a17','#dda937','#fff0c4'],
moon:['#101218','#454b5a','#a9afbb','#f4f1e6'],retro:['#123540','#2f8791','#f2b84b','#f6ead0']};

function rng(str){let h=2166136261;for(const c of str)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}}
function mix(a,b,t){const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}

/* Every motif draws in a 200 x 300 space. g: context, R: random, C: palette dark to light */
const MOTIF = {
dunes(g,R,C){const sx=50+R()*100,sy=70+R()*40;disc(g,sx,sy,30+R()*16,C[3]);
  for(let i=0;i<6;i++){const y=135+i*28,a=9+R()*15,f=.012+R()*.016,p=R()*7;g.fillStyle=mix(C[2],C[0],i/5.5);hill(g,x=>y+a*Math.sin(x*f+p)+5*Math.sin(x*f*2.7+p));
    g.fillStyle=mix(C[1],C[0],i/6);g.globalAlpha=.5;hill(g,x=>y+13+a*Math.sin(x*f+p+.55)+7*Math.sin(x*f*2.7+p+1));g.globalAlpha=1}},
city(g,R,C){disc(g,140-R()*80,85+R()*30,34,C[3],.9);
  for(let l=0;l<3;l++){let x=-8;while(x<205){const w=16+R()*(22-l*2),h=70+R()*95-l*22+(2-l)*26,y=300-h;g.fillStyle=mix(C[2-(l>0)],C[0],l*.42+.1);g.fillRect(x,y,w,h);
      g.fillStyle=mix(C[1],C[0],l*.4+.45);g.fillRect(x+w*.66,y,w*.34,h);
      if(l){g.fillStyle=C[3];for(let yy=y+7;yy<296;yy+=9)for(let xx=x+4;xx<x+w-5;xx+=6)if(R()<.2)g.fillRect(xx,yy,2.6,4)}x+=w+(R()<.3?5:0)}}},
shards(g,R,C){const cx=70+R()*60,cy=110+R()*70,n=17;let a=R()*6;for(let i=0;i<n;i++){const b=a+(.6+R())*6.283/n*.98,r=110+R()*210,r2=60+R()*240;g.fillStyle=[C[1],C[2],mix(C[1],C[0],.5),mix(C[2],C[3],.35),mix(C[0],C[1],.3)][i%5];
    poly(g,[[cx,cy],[cx+Math.cos(a)*r,cy+Math.sin(a)*r],[cx+Math.cos(b)*r2,cy+Math.sin(b)*r2]]);g.globalAlpha=.3;g.fillStyle=C[0];poly(g,[[cx,cy],[cx+Math.cos((a+b)/2)*r,cy+Math.sin((a+b)/2)*r],[cx+Math.cos(b)*r2,cy+Math.sin(b)*r2]]);g.globalAlpha=1;a=b}
  glow(g,cx,cy,60,C[3])},
waves(g,R,C){disc(g,60+R()*80,72,26+R()*14,C[3]);const p=R()*7;for(let i=0;i<11;i++){const y=104+i*19,a=5+i*1.1;g.fillStyle=mix([C[2],C[1]][i%2],C[0],i/14);hill(g,x=>y+a*Math.sin(x*.034+p+i*.85)+a*.4*Math.sin(x*.08-i))}},
orbit(g,R,C){dots(g,R,C[3],50);const x=70+R()*70,y=165+R()*50,r=54+R()*22,t=-.5+R()*.4;g.save();g.translate(x,y);g.rotate(t);g.strokeStyle=C[2];g.lineWidth=2.4;
  for(const k of[1.55,1.95,2.5]){g.beginPath();g.ellipse(0,0,r*k,r*k*.26,0,Math.PI,6.284);g.stroke()}g.restore();
  ball(g,x,y,r,C[2],C[1],C[0]);g.save();g.translate(x,y);g.rotate(t);g.strokeStyle=C[3];for(const k of[1.55,1.95,2.5]){g.lineWidth=k==1.95?5:2.4;g.beginPath();g.ellipse(0,0,r*k,r*k*.26,0,0,Math.PI);g.stroke()}g.restore();
  ball(g,30+R()*140,45+R()*40,9+R()*9,C[3],C[2],C[0]);ball(g,20+R()*160,262,5+R()*7,C[2],C[1],C[0])},
beams(g,R,C){let x=-6,i=0;while(x<206){const w=9+R()*22,top=20+R()*150;const f=g.createLinearGradient(0,top,0,300);f.addColorStop(0,[C[2],C[3],C[1]][i%3]);f.addColorStop(1,C[0]);g.fillStyle=f;g.globalAlpha=.92;g.fillRect(x,top,w,300-top);g.globalAlpha=.35;g.fillStyle=C[0];g.fillRect(x+w*.68,top,w*.32,300-top);g.globalAlpha=1;x+=w+(R()<.35?6:0);i++}
  glow(g,100,300,150,C[2],.5)},
vortex(g,R,C){const cx=80+R()*40,cy=130+R()*40,o=R()*6,d=R()<.5?1:-1;for(let k=0;k<9;k++){g.fillStyle=[C[1],mix(C[1],C[0],.55),C[2]][k%3];g.beginPath();const s=o+k*6.283/9;for(let i=0;i<=40;i++){const r=4+i*i*.17,a=s+d*i*.085;g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r*1.1)}for(let i=40;i>=0;i--){const r=4+i*i*.17,a=s+d*i*.085+.45;g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r*1.1)}g.fill()}glow(g,cx,cy,58,C[3])},
peaks(g,R,C){disc(g,60+R()*80,78,24+R()*14,C[3],.95);for(let l=0;l<4;l++){const n=3+l,base=170+l*42;for(let i=0;i<n;i++){const x=(i+.5+R()*.5-.25)*200/n,h=130-l*18+R()*34,w=78-l*6,c=mix(C[2],C[0],l/3.6);g.fillStyle=mix(c,C[3],.22);poly(g,[[x,base-h*.62],[x-w,base+90],[x+w*.18,base+90]]);g.fillStyle=mix(c,C[0],.38);poly(g,[[x,base-h*.62],[x+w*.18,base+90],[x+w,base+90]])}}},
static(g,R,C){const s=20,p=[mix(C[0],C[1],.35),C[1],C[2],C[0],mix(C[1],C[2],.5),C[3]];for(let y=0;y<15;y++){const sh=R()<.3?(R()-.5)*30:0;for(let x=-2;x<12;x++){const d=Math.hypot(x-4.5,y-6.5)/7;g.fillStyle=p[Math.min(5,Math.floor(R()*R()*4+(1-d)*2.4))]||C[0];g.fillRect(x*s+sh,y*s,s+.6,s+.6)}}
  g.fillStyle=C[0];g.globalAlpha=.3;for(let y=0;y<300;y+=5)g.fillRect(0,y,200,1.8);g.globalAlpha=1},
bloom(g,R,C){const cx=100,cy=135+R()*30,o=R()*3;for(const [n,len,wd,c,al] of[[9,150,34,C[1],.9],[9,112,26,C[2],.85],[7,72,20,mix(C[2],C[3],.55),.9]]){for(let i=0;i<n;i++){g.save();g.translate(cx,cy);g.rotate(o+i*6.283/n+(n==7?.3:0));g.globalAlpha=al;g.fillStyle=c;petal(g,len,wd);g.globalAlpha=.28;g.fillStyle=C[0];g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(wd,-len*.5,0,-len);g.lineTo(0,0);g.fill();g.restore()}}g.globalAlpha=1;disc(g,cx,cy,11,C[3])},
split(g,R,C){const k=60+R()*50,f=R()<.5;g.save();if(f){g.translate(200,0);g.scale(-1,1)}for(const s of[0,1]){g.save();g.beginPath();s?poly0(g,[[0,150+k],[200,150-k],[200,300],[0,300]]):poly0(g,[[0,0],[200,0],[200,150-k],[0,150+k]]);g.clip();g.fillStyle=s?C[0]:C[1];g.fillRect(0,0,200,300);
    for(let i=-14;i<16;i++){g.fillStyle=s?mix(C[2],C[0],.25+.05*(i%4)):mix(C[1],C[0],.35);const x=i*26;s?poly(g,[[x,300],[x+13,300],[x+213,0],[x+200,0]]):poly(g,[[x,0],[x+13,0],[x+113,300],[x+100,300]])}
    disc(g,s?138:62,s?208:92,34,s?C[2]:C[3]);g.restore()}g.strokeStyle=C[3];g.lineWidth=3;g.beginPath();g.moveTo(0,150+k);g.lineTo(200,150-k);g.stroke();g.restore()},
rain(g,R,C){disc(g,60+R()*80,96,44+R()*14,C[2]);g.fillStyle=mix(C[0],C[1],.45);let x=0;while(x<200){const w=18+R()*30;g.fillRect(x,196+R()*44,w+1,110);x+=w}g.lineCap='round';for(let i=0;i<120;i++){const a=R()*230,b=R()*300,l=12+R()*34;g.strokeStyle=R()<.25?C[3]:mix(C[2],C[1],R());g.globalAlpha=.25+R()*.6;g.lineWidth=.8+R()*1.5;g.beginPath();g.moveTo(a,b);g.lineTo(a-l*.32,b+l);g.stroke()}g.globalAlpha=1},
steps(g,R,C){const s=24;for(let r=0;r<13;r++)for(let c=-1;c<6;c++){const x=c*s*1.74+(r%2)*s*.87,y=70+r*s*.86-R()*46;const t=R();g.fillStyle=t<.12?C[3]:mix(C[2],C[1],R()*.8);poly(g,[[x,y],[x+s*.87,y+s*.5],[x,y+s],[x-s*.87,y+s*.5]]);g.fillStyle=mix(C[1],C[0],.35);poly(g,[[x-s*.87,y+s*.5],[x,y+s],[x,y+s*4],[x-s*.87,y+s*3.5]]);g.fillStyle=mix(C[1],C[0],.72);poly(g,[[x+s*.87,y+s*.5],[x,y+s],[x,y+s*4],[x+s*.87,y+s*3.5]])}},
tunnel(g,R,C){const cx=80+R()*40,cy=125+R()*50,tw=(R()<.5?-1:1)*(.08+R()*.08);for(let i=0;i<13;i++){const k=1-i/13,w=300*k*k+8,h=430*k*k+12;g.save();g.translate(100+(cx-100)*(i/12),150+(cy-150)*(i/12));g.rotate(tw*i);g.fillStyle=i==12?C[3]:[C[1],C[0],C[2],mix(C[0],C[1],.4)][i%4];g.fillRect(-w/2,-h/2,w,h);g.restore()}glow(g,cx,cy,64,C[3])},
leaf(g,R,C){disc(g,60+R()*80,100,38,C[3],.9);for(let l=0;l<3;l++)for(let i=0;i<9;i++){const x=R()*200,h=130+R()*130-l*26,b=(R()-.5)*60,w=7+l*3+R()*6;g.fillStyle=mix([C[2],C[1]][i%2],C[0],l*.36+.06);g.beginPath();g.moveTo(x-w,302);g.quadraticCurveTo(x-w*.5,300-h*.5,x+b,300-h);g.quadraticCurveTo(x+w*1.3,300-h*.5,x+w,302);g.fill()}},
smoke(g,R,C){for(let i=0;i<20;i++){const x=R()*200,y=60+R()*240,r=34+R()*52;const c=[C[1],C[2],C[0],mix(C[0],C[1],.5)][i%4];const f=g.createRadialGradient(x-r*.3,y-r*.4,r*.1,x,y,r);f.addColorStop(0,c);f.addColorStop(.7,mix(c,C[0],.35));f.addColorStop(1,c+'00');g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2)}glow(g,70+R()*60,90+R()*30,46,C[3],.95);disc(g,60+R()*80,96,9,C[3])}
};
function disc(g,x,y,r,c,a=1){g.globalAlpha=a;g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,6.284);g.fill();g.globalAlpha=1}
function ball(g,x,y,r,a,b,c){disc(g,x,y,r,b);g.save();g.beginPath();g.arc(x,y,r,0,6.284);g.clip();disc(g,x-r*.32,y-r*.3,r*.92,a);g.globalAlpha=.35;g.fillStyle=c;for(let i=-2;i<3;i++)g.fillRect(x-r,y+i*r*.42,r*2,r*(.08+.05*(i&1)));g.globalAlpha=1;g.restore()}
function glow(g,x,y,r,c,a=.95){const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(.25,c+'aa');f.addColorStop(1,c+'00');g.globalAlpha=a;g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2);g.globalAlpha=1}
function poly0(g,p){g.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1]);g.closePath()}
function poly(g,p){g.beginPath();poly0(g,p);g.fill()}
function hill(g,f){g.beginPath();g.moveTo(-2,302);for(let x=-2;x<=206;x+=4)g.lineTo(x,f(x));g.lineTo(206,302);g.fill()}
function petal(g,l,w){g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(w,-l*.5,0,-l);g.quadraticCurveTo(-w,-l*.5,0,0);g.fill()}
function dots(g,R,c,n){g.fillStyle=c;for(let i=0;i<n;i++){g.globalAlpha=.2+R()*.7;const s=.6+R()*1.5;g.fillRect(R()*200,R()*300,s,s)}g.globalAlpha=1}

let GRAIN;
function paintCover(g,w,h,t){
  const [m,p]=t.art.split('/'),C=PAL[p],R=rng(t.id);
  if(!GRAIN){GRAIN=document.createElement('canvas');GRAIN.width=GRAIN.height=128;const c=GRAIN.getContext('2d'),d=c.createImageData(128,128);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}c.putImageData(d,0,0)}
  g.save();g.scale(w/200,h/300);g.beginPath();g.rect(0,0,200,300);g.clip();
  let f=g.createLinearGradient(0,0,0,300);f.addColorStop(0,mix(C[0],C[1],.15));f.addColorStop(.6,mix(C[0],C[1],.75));f.addColorStop(1,C[0]);g.fillStyle=f;g.fillRect(0,0,200,300);
  MOTIF[m](g,R,C);
  f=g.createLinearGradient(0,0,120,300);f.addColorStop(0,'rgba(255,245,225,.13)');f.addColorStop(.45,'rgba(255,245,225,0)');f.addColorStop(1,'rgba(0,0,0,.34)');g.fillStyle=f;g.fillRect(0,0,200,300);
  g.globalAlpha=.13;g.globalCompositeOperation='overlay';for(let y=0;y<300;y+=100)for(let x=0;x<200;x+=100)g.drawImage(GRAIN,x,y,100,100);
  g.restore();
}
