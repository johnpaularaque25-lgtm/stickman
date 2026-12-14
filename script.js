const cv=document.getElementById('c'),ctx=cv.getContext('2d'),btn=document.getElementById('replay');
const COL='#fff0f5',STAMP=6.95;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const seg=(t,a,b)=>clamp((t-a)/(b-a));
const ease=p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
const lerp=(a,b,p)=>a+(b-a)*p;
const win=(t,a,b,c,d)=>ease(seg(t,a,b))*(1-ease(seg(t,c,d)));
const mix=(A,B,w)=>[lerp(A[0],B[0],w),lerp(A[1],B[1],w)];
const backOut=p=>{const c=1.70158;return 1+(c+1)*Math.pow(p-1,3)+c*Math.pow(p-1,2)};
let W,H,dpr,u,maxS,sP,HXf,printX,printY,printW;
const stars=Array.from({length:90},()=>({x:Math.random(),y:Math.random()*.8,r:Math.random()*1.5+.4,p:Math.random()*6}));
let parts=[],FP={x:0,y:0},start,last,prevT,acc,accP;


function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    const rect = cv.getBoundingClientRect();

    W = rect.width;
    H = rect.height;

    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);

    // Responsive scaling for phones, tablets and computers
    u = Math.min(H / 620, W / 360);

    maxS = Math.min(4.2, W * .46 / (70 * u));
    sP = Math.min(1.6, H * .62 / (232 * u));

    HXf = W * (W < 600 ? .38 : .4);

    const pp = pose(STAMP);

    printX = pp.hx;
    printY = pp.hy + 10 * pp.S;
    printW = 6.5 * pp.S * 1.15;
}

function pose(t){
  const ph=t*7.5;
  const amp=Math.max(win(t,-1,0,3.0,3.4),win(t,4.1,4.4,5.8,6.1),.7*win(t,7.5,7.7,8.4,8.8));
  const bob=Math.abs(Math.sin(ph))*4*amp;
  const G=H*.84,kS=maxS*u,aS=maxS*.8*u,pS=sP*u,mid=H*.42;
  let hx,hy,S;
  if(t<4.1){const p=1-Math.pow(1-seg(t,0,3.2),2);hx=lerp(-.12*W,W/2,p);S=u;hy=G-204*S}
  else if(t<6.0){const p=ease(seg(t,4.1,6.0));hx=W/2;S=lerp(u,aS,p);hy=lerp(G-204*u,mid,p)}
  else if(t<7.6){const q=ease(seg(t,6.0,6.9));hx=W/2;S=lerp(aS,kS,q)*(1+.035*win(t,6.8,6.95,7.1,7.4));hy=mid}
  else{const p=ease(seg(t,7.6,9.0));hx=lerp(W/2,HXf,p);S=lerp(kS,pS,p);hy=lerp(mid,G-204*pS,p)}
  const gy=hy+204*S;
  hy-=bob*S;
  const ga=t<4.1?1:t<5.2?1-ease(seg(t,4.1,5.2)):t<8?0:ease(seg(t,8,9));
  const sw=Math.sin(ph)*.7*amp;
  let L=[-.18+sw,-.18+sw+.25*amp],R=[.18-sw,.18-sw+.25*amp];
  R=mix(R,[2.5,2.5+Math.sin(t*14)*.55],win(t,3.2,3.45,3.95,4.15));
  const k=win(t,5.6,6.2,7.7,8.3);
  L=mix(L,[-1.9,-2.3],k);R=mix(R,[1.9,2.3],k);
  const idle=Math.sin(t*2)*.04,pb=ease(seg(t,8.6,9.0)),ex=ease(seg(t,9.9,10.7)),sy=Math.sin(t*3)*.05*ex;
  R=mix(R,mix([.35,-.5],[1.25+sy,1.45+sy],ex),pb);
  L=mix(L,[-.18+idle,-.22+idle],pb);
  return{t,hx,hy,S,gy,ga,ph,amp,L,R,pb,ex,
    closed:win(t,6.3,6.6,7.5,7.8),pucker:win(t,6.2,6.7,7.45,7.8),
    blush:ease(seg(t,6.8,7.6)),off:7*(1-ease(seg(t,2.8,3.4))),happy:ease(seg(t,8.4,9.2)),
    bloom:t<9.9?0:backOut(seg(t,9.9,10.9))};
}
function limb(ox,oy,a,b){const ex=ox+Math.sin(a)*38,ey=oy+Math.cos(a)*38;return[ex,ey,ex+Math.sin(b)*36,ey+Math.cos(b)*36]}
function lipsPath(w){ctx.beginPath();ctx.moveTo(-w,0);ctx.bezierCurveTo(-w*.55,-w*.62,-w*.2,-w*.62,0,-w*.3);ctx.bezierCurveTo(w*.2,-w*.62,w*.55,-w*.62,w,0);ctx.bezierCurveTo(w*.55,w*.75,-w*.55,w*.75,-w,0);ctx.closePath()}
function drawArm(a){ctx.beginPath();ctx.moveTo(0,40);ctx.lineTo(a[0],a[1]);ctx.lineTo(a[2],a[3]);ctx.stroke();ctx.beginPath();ctx.arc(a[2],a[3],3.4,0,7);ctx.fill()}
function drawFlower(x,y,b,t){
  if(b<=0)return;
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*2.4)*.07);ctx.scale(b,b);
  ctx.strokeStyle='#5ed17a';ctx.lineWidth=3.2;ctx.beginPath();ctx.moveTo(0,10);ctx.quadraticCurveTo(-7,-25,2,-62);ctx.stroke();
  ctx.fillStyle='#46c26a';
  for(const[lx,ly,r]of[[-3,-22,-2.4],[0,-40,-.7]]){ctx.save();ctx.translate(lx,ly);ctx.rotate(r);ctx.beginPath();ctx.ellipse(10,0,10,4.5,0,0,7);ctx.fill();ctx.restore()}
  ctx.translate(2,-62);
  for(let i=0;i<8;i++){ctx.save();ctx.rotate(i*Math.PI/4+Math.PI/8);ctx.fillStyle='#ff9fbf';ctx.beginPath();ctx.ellipse(0,-11,6,11,0,0,7);ctx.fill();ctx.restore()}
  for(let i=0;i<8;i++){ctx.save();ctx.rotate(i*Math.PI/4);ctx.fillStyle='#ff5c8a';ctx.beginPath();ctx.ellipse(0,-9.5,6.2,10.5,0,0,7);ctx.fill();ctx.restore()}
  ctx.fillStyle='#ffd34d';ctx.beginPath();ctx.arc(0,0,5.5,0,7);ctx.fill();
  ctx.fillStyle='#e89a1c';for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(Math.cos(i*1.256)*2.6,Math.sin(i*1.256)*2.6,.9,0,7);ctx.fill()}
  ctx.restore();
}
function drawMan(P,t){
  const{hx,hy,S,ph,amp}=P;
  ctx.save();ctx.translate(hx,hy);ctx.scale(S,S);
  ctx.lineWidth=5/(1+.12*(S/u-1));ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=COL;ctx.fillStyle=COL;
  const aL=limb(0,40,P.L[0],P.L[1]),aR=limb(0,40,P.R[0],P.R[1]);
  const behind=P.pb>.5&&P.ex<.25;
  if(behind)drawArm(aR);
  for(const s of[1,-1]){
    const th=-s*.1+s*Math.sin(ph)*.6*amp,fl=Math.max(0,s*Math.cos(ph))*.9*amp,sh=th-fl;
    const kx=Math.sin(th)*52,ky=100+Math.cos(th)*52,fx=kx+Math.sin(sh)*52,fy=ky+Math.cos(sh)*52;
    ctx.beginPath();ctx.moveTo(0,100);ctx.lineTo(kx,ky);ctx.lineTo(fx,fy);ctx.lineTo(fx+(s>0?-4:4)+3,fy);ctx.stroke();
  }
  ctx.beginPath();ctx.moveTo(0,22);ctx.lineTo(0,100);ctx.stroke();
  drawArm(aL);if(!behind)drawArm(aR);
  // head
  ctx.fillStyle='#2a174d';ctx.beginPath();ctx.arc(0,0,22,0,7);ctx.fill();ctx.stroke();
  const o=P.off;
  ctx.save();ctx.lineWidth*=.55;
  const blink=(t%3.4)<.12&&P.closed<.3;
  for(const ex of[-8,8]){
    if(P.closed>.5||P.happy>.6&&false){ctx.beginPath();ctx.arc(ex+o,-2,3.6,Math.PI,0);ctx.stroke()}
    else if(blink){ctx.beginPath();ctx.moveTo(ex+o-3,-4);ctx.lineTo(ex+o+3,-4);ctx.stroke()}
    else{ctx.fillStyle=COL;ctx.beginPath();ctx.arc(ex+o,-4,2.8,0,7);ctx.fill()}
  }
  ctx.globalAlpha=1-P.pucker;ctx.beginPath();ctx.arc(o,4,7+3*P.happy,.15*Math.PI,.85*Math.PI);ctx.stroke();
  ctx.restore();
  ctx.save();ctx.globalAlpha=.55*P.blush;ctx.fillStyle='#ff6996';
  for(const bx of[-14,14]){ctx.beginPath();ctx.ellipse(bx+o,5,4.4,2.6,0,0,7);ctx.fill()}
  ctx.restore();
  if(P.pucker>.01){ctx.save();ctx.globalAlpha=P.pucker;ctx.translate(o,10);lipsPath(6.5);ctx.fillStyle='#ff3d77';ctx.fill();ctx.restore()}
  if(P.pb>.5&&P.bloom>0){drawFlower(aR[2],aR[3]+3,P.bloom,t);
    FP.x=hx+(aR[2]+2)*S;FP.y=hy+(aR[3]+3-62*P.bloom)*S}
  ctx.restore();
}
function heart(x,y,s,rot,col,a){
  ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(s,s);ctx.globalAlpha=a;ctx.fillStyle=col;
  ctx.beginPath();ctx.moveTo(0,6);ctx.bezierCurveTo(-14,-4,-8,-16,0,-8);ctx.bezierCurveTo(8,-16,14,-4,0,6);ctx.fill();ctx.restore();
}
function addP(o){if(parts.length<260)parts.push(Object.assign({life:2,max:2,r:0},o))}
function burstHearts(x,y,n){for(let i=0;i<n;i++){const a=Math.random()*6.283,sp=(120+Math.random()*240)*u;
  addP({k:'h',x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-70*u,s:(.6+Math.random()*.9)*u,life:1.6+Math.random()*.9,max:2.5,r:(Math.random()-.5)*.8,c:Math.random()<.5?'#ff4d85':'#ff9dbd'})}}
function burstSparks(x,y,n){for(let i=0;i<n;i++){const a=Math.random()*6.283,sp=(60+Math.random()*180)*u;
  addP({k:'s',x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,s:(1.5+Math.random()*2.5)*u,life:.9+Math.random()*.7,max:1.6})}}
function pop(txt,t,a,b,x,y,size,rot,col){
  if(t<a||t>b)return;
  const sc=backOut(seg(t,a,a+.3)),q=1-seg(t,b-.3,b);
  ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(sc,sc);ctx.globalAlpha=q;
  ctx.font=`800 ${size}px 'Trebuchet MS','Segoe UI',system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.lineJoin='round';ctx.lineWidth=size*.2;ctx.strokeStyle='rgba(70,10,70,.75)';ctx.strokeText(txt,0,0);
  ctx.fillStyle=col;ctx.fillText(txt,0,0);ctx.restore();
}
function draw(t,dt){
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#140b2e');bg.addColorStop(.6,'#2c1450');bg.addColorStop(1,'#4a1d5c');
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  const mg=ctx.createRadialGradient(W*.82,H*.16,0,W*.82,H*.16,130*u);mg.addColorStop(0,'rgba(255,225,240,.35)');mg.addColorStop(1,'rgba(255,225,240,0)');
  ctx.fillStyle=mg;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#ffe9f2';ctx.beginPath();ctx.arc(W*.82,H*.16,20*u,0,7);ctx.fill();
  for(const s of stars){ctx.globalAlpha=.35+.55*Math.abs(Math.sin(t*1.6+s.p));ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(s.x*W,s.y*H,s.r*u,0,7);ctx.fill()}
  ctx.globalAlpha=1;
  const P=pose(t);
  if(P.ga>.01){
    ctx.save();ctx.globalAlpha=P.ga;
    const g=ctx.createLinearGradient(0,P.gy,0,P.gy+H*.3);g.addColorStop(0,'#5b2a73');g.addColorStop(1,'#2a1245');
    ctx.fillStyle=g;ctx.fillRect(0,P.gy,W,H);ctx.fillStyle='rgba(255,255,255,.2)';ctx.fillRect(0,P.gy,W,2);
    ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(P.hx,P.gy+6*P.S,46*P.S,7*P.S,0,0,7);ctx.fill();ctx.restore();
  }
  drawMan(P,t);
  if(prevT<STAMP&&t>=STAMP)burstHearts(printX,printY,18);
  if(prevT<10&&t>=10)burstSparks(FP.x,FP.y,26);
  if(t>10.9){
    acc+=dt;accP+=dt;
    if(acc>.45){acc=0;addP({k:'h',x:FP.x+(Math.random()-.5)*30*u,y:FP.y-10*u,vx:(Math.random()-.5)*30*u,vy:-(55+Math.random()*50)*u,s:(.5+Math.random()*.6)*u,life:3,max:3,r:(Math.random()-.5)*.5,c:Math.random()<.5?'#ff4d85':'#ff9dbd'})}
    if(accP>1){accP=0;addP({k:'p',x:FP.x,y:FP.y,vx:(Math.random()-.5)*40*u,vy:20*u,s:(3+Math.random()*2)*u,life:4,max:4,r:Math.random()*6})}
  }
  for(const p of parts){
    p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.k==='h'){p.vy-=10*u*dt;p.x+=Math.sin(p.life*4)*12*u*dt}
    else if(p.k==='s'){p.vx*=.96;p.vy*=.96}
    else{p.vy+=8*u*dt;p.x+=Math.sin(p.life*3+p.r)*20*u*dt;p.r+=dt*2}
    const a=clamp(p.life/p.max*2.2);
    if(p.k==='h')heart(p.x,p.y,p.s,p.r,p.c,a);
    else if(p.k==='s'){ctx.globalAlpha=a*(.6+.4*Math.sin(p.life*30));ctx.fillStyle='#ffe58a';ctx.beginPath();ctx.arc(p.x,p.y,p.s,0,7);ctx.fill()}
    else{ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.globalAlpha=a;ctx.fillStyle='#ff8fb3';ctx.beginPath();ctx.ellipse(0,0,p.s*1.6,p.s,0,0,7);ctx.fill();ctx.restore()}
    ctx.globalAlpha=1;
  }
  parts=parts.filter(p=>p.life>0);
  // glass: fog, ripple, lipstick print
  const fa=win(t,6.4,6.9,7.4,9.5)*.38;
  if(fa>.005){const r=maxS*u*55,fg=ctx.createRadialGradient(printX,printY,0,printX,printY,r);fg.addColorStop(0,`rgba(255,255,255,${fa})`);fg.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=fg;ctx.fillRect(printX-r,printY-r,r*2,r*2)}
  if(t>STAMP){
    const age=t-STAMP;
    if(age<.95){const pr=age/.95;ctx.strokeStyle=`rgba(255,255,255,${(1-pr)*.6})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(printX,printY,lerp(20*u,260*u,ease(pr)),0,7);ctx.stroke()}
    const al=age<2.5?.95:lerp(.95,.45,seg(age,2.5,9)),sc=1+.2*Math.max(0,1-age/.18);
    ctx.save();ctx.globalAlpha=al;ctx.translate(printX,printY);ctx.rotate(-.1);ctx.scale(sc,sc);
    ctx.shadowColor='rgba(255,60,120,.8)';ctx.shadowBlur=18*u;ctx.fillStyle='#ff3d77';lipsPath(printW);ctx.fill();ctx.shadowBlur=0;
    ctx.strokeStyle='rgba(120,0,50,.6)';ctx.lineWidth=printW*.07;ctx.beginPath();ctx.moveTo(-printW*.95,0);ctx.quadraticCurveTo(0,printW*.14,printW*.95,0);ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.3)';ctx.beginPath();ctx.ellipse(-printW*.3,printW*.32,printW*.28,printW*.08,-.2,0,7);ctx.fill();ctx.restore();
  }
  const fs=Math.min(54,W*.12);
  pop('Hi! 👋',t,3.2,4.1,P.hx+85*u,P.hy-10*u,34*u,.08,'#fff');
  pop('mwah! 💋',t,7.1,8.4,W/2,Math.max(50,H*.13),Math.min(60,W*.14),-.07,'#ffb3cf');
  pop('For you ♥',t,10.9,1e9,W*.5,H*.13+Math.sin(t*2)*4,fs,Math.sin(t*1.5)*.03,'#fff');
  const gl=ctx.createLinearGradient(0,0,W,H);gl.addColorStop(0,'rgba(255,255,255,.07)');gl.addColorStop(.3,'rgba(255,255,255,0)');gl.addColorStop(.75,'rgba(255,255,255,0)');gl.addColorStop(1,'rgba(255,255,255,.04)');
  ctx.fillStyle=gl;ctx.fillRect(0,0,W,H);
  if(t>12.5)btn.classList.add('show');
}
function reset(){start=performance.now();last=start;prevT=-1;acc=0;accP=0;parts=[];btn.classList.remove('show')}
function frame(now){
  const t=(now-start)/1000,dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
  draw(t,dt);prevT=t;requestAnimationFrame(frame);
}
btn.addEventListener('click',reset);
addEventListener('resize',resize);
resize();reset();requestAnimationFrame(frame);