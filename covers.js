/* Every Earth: title cards. paintCover(ctx, w, h, title) sets the title itself as the picture.
   Every timeline has its own lettering. Official posters, when there are any, load on top (see app.js). */
const PAL = {
ember:['#2a0d0a','#a3301a','#f0813a','#ffd9a0'],moss:['#0d1f14','#2f6b3c','#8fc25a','#eaf2b8'],aurora:['#0c1636','#2b5ea8','#46c7c0','#f7e7a1'],
flag:['#121d3a','#2f4c8c','#c4413c','#efe6d2'],steel:['#11171d','#3d5568','#8fa9b8','#f1d9a8'],night:['#0a0c1a','#2b2f63','#7d86d8','#f3d9e4'],
candy:['#2b0f3f','#d2386c','#ff9b42','#8ff5ea'],rust:['#21110c','#7d3a22','#c98a4b','#f3e2c0'],spell:['#1b0f24','#7a2b3e','#e2792f','#ffdf8a'],
primary:['#10193d','#c8322f','#4a7be0','#f6e9cf'],violet:['#170d2b','#4b2a80','#9b6ad6','#f3c76a'],rose:['#2a0e1d','#9c2f5b','#f07f8f','#ffe1c9'],
blood:['#14060a','#6d101d','#d12c33','#f2cdb3'],jade:['#06201c','#0f6a55','#4fc09a','#f2dfa0'],gold:['#1d1408','#7c5a17','#dda937','#fff0c4'],
moon:['#101218','#454b5a','#a9afbb','#f4f1e6'],retro:['#123540','#2f8791','#f2b84b','#f6ead0']};

/* timeline: [lettering, finish] */
const FACES = {
mcu:['Anton','metal'],defenders:['Staatliches','grit'],mtv:['Saira Stencil One','metal'],whatif:['Orbitron','neon'],zombies:['Creepster','grit'],
xmen:['Teko','metal'],revised:['Teko','metal'],legion:['Monoton','neon'],gifted:['Saira Stencil One','grit'],genx:['Permanent Marker','comic'],
raimi:['Alfa Slab One','metal'],webb:['Teko','grit'],sony:['Metal Mania','grit'],verse:['Permanent Marker','comic'],yfn:['Luckiest Guy','comic'],noir:['Limelight','deco'],
sm67:['Bangers','comic'],sm77:['Shrikhand','flat'],spec:['Luckiest Guy','comic'],usm:['Bangers','comic'],
f828:['Righteous','deco'],ff05:['Russo One','metal'],ff15:['Russo One','grit'],ff94:['Righteous','flat'],ffwgh:['Luckiest Guy','comic'],
xanim:['Bangers','comic'],nineties:['Bangers','comic'],evo:['Russo One','comic'],emhs:['Russo One','comic'],
blade:['Pirata One','grit'],dd03:['Cinzel','metal'],ghost:['Metal Mania','grit'],hulk03:['Alfa Slab One','metal'],hulktv:['Alfa Slab One','flat'],
pun89:['Black Ops One','grit'],pun04:['Black Ops One','grit'],pun08:['Black Ops One','neon'],howardd:['Shrikhand','flat'],cap90:['Alfa Slab One','flat'],fury98:['Special Elite','flat'],manthing:['Creepster','grit']};
const HEAVY={Teko:700,Orbitron:900,Cinzel:900};
/* the card lettering loads after the page is up, so it never holds up the first screen */
const faceSheet = typeof document==='undefined' ? null : new Promise(r=>{const l=document.createElement('link');l.rel='stylesheet';l.onload=l.onerror=r;l.href='https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Anton&family=Bangers&family=Black+Ops+One&family=Cinzel:wght@900&family=Creepster&family=Limelight&family=Luckiest+Guy&family=Metal+Mania&family=Monoton&family=Orbitron:wght@900&family=Permanent+Marker&family=Pirata+One&family=Righteous&family=Russo+One&family=Saira+Stencil+One&family=Shrikhand&family=Special+Elite&family=Staatliches&family=Teko:wght@700&display=swap';document.head.append(l)});
const faceReady = () => !faceSheet||!document.fonts ? Promise.resolve() : faceSheet.then(()=>Promise.all([...new Set(Object.values(FACES).map(f=>f[0]))].map(f=>document.fonts.load(`${HEAVY[f]||400} 40px "${f}"`).catch(()=>0))));

function rng(str){let h=2166136261;for(const c of str)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}}
function mix(a,b,t){const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}

/* Grounds: light only, no pictures. Drawn in a 200 x 300 space. */
const GROUND = {
metal(g,R,C){fill(g,C[0],mix(C[0],C[1],.8),C[0]);rays(g,100,330,26,C[2],.10,R,.5);glow(g,100,168,190,mix(C[1],C[2],.55),.62);dust(g,R,C[3],60)},
grit(g,R,C){fill(g,mix(C[0],'#000000',.35),mix(C[0],C[1],.5),mix(C[0],'#000000',.45));glow(g,60+R()*80,120+R()*60,170,mix(C[1],C[2],.35),.6);g.lineCap='round';for(let i=0;i<70;i++){const x=R()*230,y=R()*300,l=16+R()*60;g.strokeStyle=R()<.3?C[2]:C[1];g.globalAlpha=.05+R()*.16;g.lineWidth=.5+R()*1.6;g.beginPath();g.moveTo(x,y);g.lineTo(x-l*.3,y+l);g.stroke()}g.globalAlpha=1},
comic(g,R,C){g.fillStyle=C[1];g.fillRect(0,0,200,300);const a=R()*6;for(let i=0;i<14;i+=1){if(i%2)continue;g.fillStyle=mix(C[1],C[2],.55);tri(g,100,150,a+i*.4488,a+(i+1)*.4488,300)}g.fillStyle=C[0];for(let y=0;y<26;y++)for(let x=0;x<18;x++){const d=(y/26)**2*5.6;if(d>.5){g.globalAlpha=.55;g.beginPath();g.arc(x*12+(y%2)*6,y*12,d,0,6.284);g.fill()}}g.globalAlpha=1},
neon(g,R,C){fill(g,C[0],mix(C[0],C[1],.45),mix(C[0],'#000000',.4));glow(g,100,150,170,C[1],.8);g.strokeStyle=C[2];g.lineWidth=1;for(let i=0;i<9;i++){g.globalAlpha=.09+.03*i;g.beginPath();g.moveTo(0,212+i*i*1.3+i*2);g.lineTo(200,212+i*i*1.3+i*2);g.stroke()}for(let i=-7;i<=7;i++){g.globalAlpha=.22;g.beginPath();g.moveTo(100+i*9,212);g.lineTo(100+i*46,300);g.stroke()}g.globalAlpha=1},
deco(g,R,C){fill(g,C[0],mix(C[0],C[1],.65),C[0]);for(let i=0;i<13;i++){g.fillStyle=i%2?mix(C[1],C[2],.25):mix(C[0],C[1],.45);g.globalAlpha=.75;tri(g,100,318,-Math.PI+i*.2417,-Math.PI+(i+1)*.2417,360)}g.globalAlpha=1;g.strokeStyle=C[2];g.lineWidth=2;g.strokeRect(9,9,182,282);g.lineWidth=.8;g.strokeRect(14,14,172,272)},
flat(g,R,C){g.fillStyle=mix(C[1],C[0],.2);g.fillRect(0,0,200,300);for(let i=0;i<4;i++){g.fillStyle=[C[2],mix(C[2],C[1],.5),C[1],mix(C[1],C[0],.55)][i];g.beginPath();g.moveTo(0,214+i*22);g.lineTo(200,172+i*22);g.lineTo(200,300);g.lineTo(0,300);g.fill()}}
};
function fill(g,a,b,c){const f=g.createLinearGradient(0,0,0,300);f.addColorStop(0,a);f.addColorStop(.55,b);f.addColorStop(1,c);g.fillStyle=f;g.fillRect(0,0,200,300)}
function glow(g,x,y,r,c,a){const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,c+'00');g.globalAlpha=a;g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2);g.globalAlpha=1}
function tri(g,x,y,a,b,r){g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);g.lineTo(x+Math.cos(b)*r,y+Math.sin(b)*r);g.fill()}
function rays(g,x,y,n,c,al,R){g.fillStyle=c;for(let i=0;i<n;i++){g.globalAlpha=al*R();const a=-2.6+R()*2.05;tri(g,x,y,a,a+.03+R()*.09,420)}g.globalAlpha=1}
function dust(g,R,c,n){g.fillStyle=c;for(let i=0;i<n;i++){g.globalAlpha=.1+R()*.5;const s=.5+R()*1.4;g.fillRect(R()*200,R()*300,s,s)}g.globalAlpha=1}

/* Break a title into lines that each fill the card's width, choosing the break that fills it best.
   Little words step back between two rules; one long word may split where it is already two words. */
const SPLIT={THUNDERBOLTS:'THUNDER BOLTS',WANDAVISION:'WANDA VISION',IRONHEART:'IRON HEART',VISIONQUEST:'VISION QUEST',DAREDEVIL:'DARE DEVIL',DEADPOOL:'DEAD POOL',HAWKEYE:'HAWK EYE',DOOMSDAY:'DOOMS DAY',ENDGAME:'END GAME',HOMECOMING:'HOME COMING','SPIDER-MAN':'SPIDER- MAN','SPIDER-NOIR':'SPIDER- NOIR','ANT-MAN':'ANT- MAN','MAN-THING':'MAN- THING'};
const SMALL=/^(THE|AND|OF|IN|A|&|TO|BY|AT)$/;
function setTitle(g,t,font){
  let kick='',main=t.title.replace(/\*/g,'');const c=main.indexOf(': ');if(c>0){kick=main.slice(0,c);main=main.slice(c+2)}
  main=main.toUpperCase();if(SPLIT[main])main=SPLIT[main];else if(/^(ULTIMATE|THE SPECTACULAR|THE AMAZING) SPIDER-MAN/.test(main))main=main.replace('SPIDER-MAN','SPIDER- MAN');
  const W=main.split(' '),n=W.length,box=172,maxH=kick?186:216;let best=null;
  g.font=font(100);const m=s=>{const q=g.measureText(s),l=q.actualBoundingBoxLeft||0;return{w:Math.max(1,(q.actualBoundingBoxRight||q.width)+l),l,a:q.actualBoundingBoxAscent||72,d:Math.max(0,q.actualBoundingBoxDescent||0)}};
  for(let b=0;b<1<<n-1;b++){const L=[[W[0]]];for(let i=1;i<n;i++)b>>i-1&1?L.push([W[i]]):L.at(-1).push(W[i]);if(L.length>6)continue;
    if(L.some((w,i)=>w.length>1&&w.some((x,j)=>x.endsWith('-')&&j<w.length-1)))continue;
    const R=L.map(w=>{const s=w.join(' '),q=m(s),tiny=w.every(x=>SMALL.test(x)),k=tiny?Math.min((s==='&'?40:22)/(q.a+q.d),box*.7/q.w):Math.min(box/q.w,118/(q.a+q.d));return{s,k,q,tiny,h:(q.a+q.d)*k}});
    const gap=9,H=R.reduce((a,r)=>a+r.h,0)+gap*(L.length-1),z=Math.min(1,maxH/H),big=R.filter(r=>!r.tiny).map(r=>r.h);if(!big.length)continue;
    const lo=Math.min(...big),hi=Math.max(...big);let score=R.reduce((a,r)=>a+(r.tiny?0:r.h*r.q.w*r.k),0)*z*z*(lo/hi)**.55;
    if(!best||score>best.score)best={score,R,z,H:H*z,gap:gap*z}}
  /* short of the card's height: draw the letters taller, like condensed poster type */
  best.y=Math.min(1.75,Math.max(1,(kick?150:172)/best.H));best.H*=best.y;best.gap*=best.y>1.2?1.15:1;
  return{kick:kick.toUpperCase(),best,m}}
const INK = {
metal(g,C,y,h){const f=g.createLinearGradient(0,y,0,y+h);f.addColorStop(0,'#fffaf0');f.addColorStop(.46,C[3]);f.addColorStop(.52,mix(C[2],C[1],.25));f.addColorStop(1,mix(C[3],'#ffffff',.25));return f},
grit(g,C,y,h){const f=g.createLinearGradient(0,y,0,y+h);f.addColorStop(0,mix(C[3],'#ffffff',.2));f.addColorStop(1,mix(C[2],C[3],.5));return f},
comic(g,C){return C[3]},neon(g,C){return mix(C[3],'#ffffff',.45)},deco(g,C,y,h){const f=g.createLinearGradient(0,y,0,y+h);f.addColorStop(0,'#fff8e4');f.addColorStop(1,C[2]);return f},flat(g,C){return C[3]}};

let GRAIN;
function paintCover(g,w,h,t){
  const C=PAL[t.art.split('/')[1]],R=rng(t.id),[face,fin]=FACES[t.home?.face||t.home?.id]||FACES.mcu,font=s=>`${HEAVY[face]||400} ${s}px "${face}","Sofia Sans Extra Condensed",Impact,sans-serif`;
  if(!GRAIN){GRAIN=document.createElement('canvas');GRAIN.width=GRAIN.height=128;const c=GRAIN.getContext('2d'),d=c.createImageData(128,128);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=Math.random()*255;d.data[i+3]=255}c.putImageData(d,0,0)}
  g.save();g.scale(w/200,h/300);g.beginPath();g.rect(0,0,200,300);g.clip();GROUND[fin](g,R,C);
  g.globalAlpha=.10;g.globalCompositeOperation='overlay';for(let y=0;y<300;y+=100)for(let x=0;x<200;x+=100)g.drawImage(GRAIN,x,y,100,100);g.globalAlpha=1;g.globalCompositeOperation='source-over';
  g.textAlign='left';g.textBaseline='alphabetic';g.lineJoin='round';
  const {kick,best,m}=setTitle(g,t,font),tilt=fin==='comic'?-.055:0;let kh=0,kq,kk;
  if(kick){g.font=font(100);kq=m(kick);kk=Math.min(150/kq.w,24/(kq.a+kq.d));kh=(kq.a+kq.d)*kk+11}
  let y=142-(best.H+kh)/2;if(tilt){g.translate(100,150);g.rotate(tilt);g.scale(.96,.96);g.translate(-100,-150)}
  const put=(s,q,k,top,ink,lead,sy=1)=>{g.save();g.translate(100-(q.w*k)/2+q.l*k,top+q.a*k*sy);g.scale(k,k*sy);g.font=font(100);const u=1/k;
    if(fin==='neon'){g.shadowColor=C[2];g.shadowBlur=14*w/200;g.fillStyle=C[2];g.fillText(s,0,0);g.shadowBlur=5*w/200}
    else if(fin==='comic'){g.strokeStyle=C[0];g.lineWidth=(lead?9:6)*u;g.strokeText(s,2.5*u,3.5*u);g.strokeText(s,0,0)}
    else{g.fillStyle=mix(C[0],'#000000',.55);for(let i=lead?5:2;i>0;i--)g.fillText(s,i*.35*u,i*u)}
    g.fillStyle=ink;g.fillText(s,0,0);g.restore()};
  if(kick){put(kick,kq,kk,y,fin==='comic'?C[2]:mix(C[2],C[3],.55),0);y+=kh}
  for(const r of best.R){const k=r.k*best.z,hh=r.h*best.z*best.y,ink=INK[fin](g,C,-r.q.a,r.q.a+r.q.d);put(r.s,r.q,r.tiny?k*Math.sqrt(best.y):k,y,ink,!r.tiny,r.tiny?Math.sqrt(best.y):best.y);
    if(r.tiny){const x=r.q.w*k*Math.sqrt(best.y)/2+9;g.fillStyle=mix(C[2],C[3],.5);g.fillRect(16,y+hh/2-1,84-x,2);g.fillRect(100+x,y+hh/2-1,84-x,2)}y+=hh+best.gap}
  if(tilt)g.setTransform(w/200,0,0,h/300,0,0);
  g.font='600 13px "Hanken Grotesk",system-ui,sans-serif';g.textAlign='center';g.fillStyle=fin==='comic'||fin==='flat'?C[3]:mix(C[3],C[2],.3);if(fin==='comic'){g.fillStyle=C[0];g.beginPath();g.roundRect(78,269,44,21,10.5);g.fill();g.fillStyle=C[3]}g.fillText(t.date.slice(0,4),100,fin==='deco'?276:284);
  g.restore();
}

/* An episode: its own picture on top, number and name below */
function paintEpisode(g,w,h,t,im){
  const c=t.home.color,deep=mix(c,'#070b10',.86);g.save();g.scale(w/200,h/300);g.fillStyle=deep;g.fillRect(0,0,200,300);const H=166;
  if(im){const k=Math.max(200/im.width,H/im.height),x=(200-im.width*k)/2,y=(H-im.height*k)/2;g.save();g.beginPath();g.rect(0,0,200,H);g.clip();g.imageSmoothingQuality='high';g.drawImage(im,x,y,im.width*k,im.height*k);g.restore()}
  else{const f=g.createLinearGradient(0,0,200,H);f.addColorStop(0,mix(c,'#070b10',.35));f.addColorStop(1,mix(c,'#070b10',.78));g.fillStyle=f;g.fillRect(0,0,200,H)}
  const f=g.createLinearGradient(0,H-50,0,H);f.addColorStop(0,deep+'00');f.addColorStop(1,deep);g.fillStyle=f;g.fillRect(0,H-50,200,51);
  g.textAlign='left';g.textBaseline='alphabetic';g.fillStyle=c;g.font='800 50px "Sofia Sans Extra Condensed",Impact,sans-serif';g.fillText('S'+t.sn+' E'+t.en,14,H+34);
  g.fillStyle='#f6eee0';g.font='600 27px "Sofia Sans Extra Condensed",Impact,sans-serif';const W=t.title.replace(/^What If\.\.\. ?/,'').split(' '),L=[''];
  for(const q of W){const n=(L.at(-1)+' '+q).trim();if(g.measureText(n).width>172&&L.at(-1))L.push(q);else L[L.length-1]=n}
  L.slice(0,3).forEach((l,i)=>g.fillText(i===2&&L.length>3?l+'...':l,14,H+66+i*27,174));g.restore();
}
function paintCard(g,w,h,t,im){
  if(t.ep)return paintEpisode(g,w,h,t,im);
  if(!im)return paintCover(g,w,h,t);
  const k=Math.max(w/im.width,h/im.height);g.imageSmoothingQuality='high';g.drawImage(im,(w-im.width*k)/2,(h-im.height*k)/2,im.width*k,im.height*k);
}
