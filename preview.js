/* 3D-style pizza on canvas. 1 inch = 11.8 px, so sizes are to scale. Every number below morphs toward the selected style. */
// Keep the interactive preview independent of the calculator and print view.
(function(){
var cv=$('cv'),ctx=cv.getContext('2d'),reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var STY={
 nap:{hc:.5,ti:.38,t:7,cw:.17,pan:0,c:[236,160,56],ic:[232,50,43],fry:0,char:1},
 ny:{hc:.26,ti:.3,t:5,cw:.075,pan:0,c:[226,150,52],ic:[255,226,96],fry:0,char:0},
 pan:{hc:.3,ti:.7,t:3,cw:.06,pan:1,c:[200,120,40],ic:[255,214,80],fry:1,char:0}
};
var V=null,T={},spin=0,vel=reduce?0:.28,drag=null;
var pools={m:{k:'m',it:[]},b:{k:'b',it:[]},p:{k:'p',it:[]}};
function mk(a,b,f){return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]}
function sh(c,f){return 'rgb('+[0,1,2].map(function(i){return Math.max(0,Math.min(255,Math.round(c[i]*f)))}).join(',')+')'}
function rings(m,sp,rot){var o=[{u:0,v:0,a:0}];for(var j=1;j<=m;j++)for(var i=0;i<6*j;i++){var th=i*6.2832/(6*j)+(rot?(j%2)*.5236:0);o.push({u:j*sp*Math.cos(th),v:j*sp*Math.sin(th),a:th,j:j,i:i})}return o}
function setTarget(){
  var S=STY[styles[st.p].k],k=styles[st.p].k;
  T={R:st.z*11.8/2,hc:S.hc,ti:S.ti,t:S.t,cw:S.cw,pan:S.pan,c:S.c,ic:S.ic,fry:S.fry,char:S.char};
  if(k==='ny'){
    var scale=[.68,1,1.6][st.t];
    T.t*=scale; T.ti*=scale; T.hc*=scale;
  }
  if(!V){V={R:T.R,hc:T.hc,ti:T.ti,t:T.t,cw:T.cw,pan:T.pan,c:T.c.slice(),ic:T.ic.slice(),fry:T.fry,char:T.char}}
  var rin=T.R-T.R*T.cw*.9,L={m:[],b:[],p:[]};
  if(k==='nap'){
    var x=rin-18,m=Math.max(0,Math.floor(x/28)),sp=m?x/m:0;
    rings(m,sp,false).forEach(function(q){
      if(q.j===undefined){L.b.push(q)}
      else if(q.j>=2&&q.i%q.j===1){L.b.push(q)}
      else L.m.push(q)});
  }else{
    var x2=rin-18-(k==='pan'?6:0),m2=Math.max(0,Math.floor(x2/29)),sp2=m2?x2/m2:0;
    L.p=rings(m2,sp2,k==='pan');
  }
  retarget(pools.m,L.m);retarget(pools.b,L.b);retarget(pools.p,L.p);
  cv.setAttribute('aria-label',st.z+' inch '+styles[st.p].n+' pizza');
}
function retarget(pl,list){
  for(var i=0;i<Math.max(list.length,pl.it.length);i++){
    if(!pl.it[i])pl.it[i]={u:0,v:0,s:0,ta:0,fresh:true};
    var it=pl.it[i];
    if(i<list.length){it.tu=list[i].u;it.tv=list[i].v;it.ta=list[i].a;it.ts=1;
      if(it.fresh||it.s<.02){it.u=it.tu;it.v=it.tv;it.fresh=false}}
    else it.ts=0;
  }
}
function step(dt){
  var k=reduce?1:1-Math.exp(-dt*7);
  ['R','t','cw','pan','fry','char','hc','ti'].forEach(function(n){V[n]+=(T[n]-V[n])*k});
  V.c=mk(V.c,T.c,k);V.ic=mk(V.ic,T.ic,k);
  for(var q in pools){pools[q].it.forEach(function(it){
    if(it.tu!==undefined&&it.ts){it.u+=(it.tu-it.u)*k;it.v+=(it.tv-it.v)*k}
    it.s+=(it.ts-it.s)*k})}
  if(!drag && !reduce){spin+=vel*dt}else{vel=0}
  if(!reduce&&!drag){vel+=(.28-vel)*Math.min(1,dt*.8)}
}
function ellp(x,y,r,K,fill){ctx.beginPath();ctx.ellipse(x,y,r,r*K,0,0,6.2832);ctx.fillStyle=fill;ctx.fill()}
function plane(cx,cy,K,fn){ctx.save();ctx.translate(cx,cy);ctx.scale(1,K);fn();ctx.restore()}
function render(now){
  var s=cv.width/300;ctx.setTransform(s,0,0,s,0,0);ctx.clearRect(0,0,300,215);
  var K=.59+(reduce?0:.04*Math.sin(now/1600)),cx=150,cy=101-7*V.pan;
  var R=V.R,tp=V.t,pan=Math.max(0,V.pan),R2=R+7*pan,tpan=18*pan,cyp=cy+3*pan,cw=Math.max(1,R*V.cw);
  // floor shadow
  plane(cx+4,cy+tpan+tp+6,K,function(){var g=ctx.createRadialGradient(0,0,R2*.5,0,0,R2*1.25);g.addColorStop(0,'rgba(40,18,8,.5)');g.addColorStop(1,'rgba(40,18,8,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R2*1.25,0,6.2832);ctx.fill()});
  // pan
  if(pan>.02){
    ctx.globalAlpha=Math.min(1,pan*1.4);
    var g=ctx.createLinearGradient(cx-R2,0,cx+R2,0);g.addColorStop(0,'#2e231d');g.addColorStop(.25,'#8a7261');g.addColorStop(.6,'#5a463a');g.addColorStop(1,'#2a1f19');
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(cx,cy+tpan,R2,R2*K,0,0,Math.PI);ctx.lineTo(cx-R2,cy);ctx.lineTo(cx+R2,cy);ctx.closePath();ctx.fill();
    plane(cx,cy,K,function(){var g2=ctx.createRadialGradient(-R2*.3,-R2*.3,0,0,0,R2);g2.addColorStop(0,'#a58c7a');g2.addColorStop(1,'#6a5547');ctx.fillStyle=g2;ctx.beginPath();ctx.arc(0,0,R2,0,6.2832);ctx.fill();ctx.strokeStyle='#3b2418';ctx.lineWidth=1.5;ctx.stroke();
      ctx.fillStyle='#2e231d';ctx.beginPath();ctx.arc(0,0,R2-4,0,6.2832);ctx.fill()});
    ctx.globalAlpha=1;
  }
  // pizza side
  var amp=styles[st.p].k==='nap'?.016:.007;
  function rb(th){var q=th+spin;return R*(1+amp*(Math.sin(5*q+1)+.6*Math.sin(9*q+2)))}
  if(tp>.4){
    var c=V.c,g3=ctx.createLinearGradient(cx-R,0,cx+R,0);g3.addColorStop(0,sh(c,.5));g3.addColorStop(.28,sh(c,.98));g3.addColorStop(.62,sh(c,.74));g3.addColorStop(1,sh(c,.4));
    ctx.fillStyle=g3;ctx.beginPath();var n=48,i;
    for(i=0;i<=n;i++){var th=Math.PI*i/n,r=rb(th);ctx.lineTo(cx+r*Math.cos(th),cyp+tp+r*Math.sin(th)*K)}
    for(i=n;i>=0;i--){var th2=Math.PI*i/n,r2=rb(th2);ctx.lineTo(cx+r2*Math.cos(th2),cyp+r2*Math.sin(th2)*K)}
    ctx.closePath();ctx.fill();
    ctx.strokeStyle=sh(c,.5);ctx.lineWidth=1;ctx.stroke();
  }
  var rin=Math.max(2,R-cw*.9);
  plane(cx,cyp,K,function(){
    var c=V.c,g=ctx.createRadialGradient(-R*.25,-R*.25,0,0,0,R);
    var a=Math.max(0,(R-cw)/R),b=(R-cw*.5)/R;
    g.addColorStop(0,sh(c,.85));g.addColorStop(a,sh(c,.8));g.addColorStop(b,sh(c,1.12));g.addColorStop(1,sh(c,.8));
    ctx.fillStyle=g;ctx.beginPath();for(var j=0;j<=96;j++){var tj=6.2832*j/96,rj=rb(tj-spin);ctx.lineTo(rj*Math.cos(tj),rj*Math.sin(tj))}ctx.closePath();ctx.fill();ctx.strokeStyle=sh(c,.62);ctx.lineWidth=1.4;ctx.stroke();
    ctx.lineCap='round';ctx.lineWidth=Math.max(1.5,cw*.32);ctx.strokeStyle='rgba(255,243,205,.42)';ctx.beginPath();ctx.arc(0,0,R-cw*.5,Math.PI*.98,Math.PI*1.62);ctx.stroke();ctx.strokeStyle='rgba(70,28,6,.28)';ctx.beginPath();ctx.arc(0,0,R-cw*.45,Math.PI*.05,Math.PI*.62);ctx.stroke();ctx.lineCap='butt';
    var ic=V.ic,g2=ctx.createRadialGradient(-rin*.35,-rin*.35,0,0,0,rin);g2.addColorStop(0,sh(ic,1.15));g2.addColorStop(.6,sh(ic,1));g2.addColorStop(1,sh(ic,.85));
    ctx.fillStyle=g2;ctx.beginPath();ctx.arc(0,0,rin,0,6.2832);ctx.fill();ctx.strokeStyle=sh(c,.65);ctx.lineWidth=1.2;ctx.stroke();
    if(V.fry>.02){ctx.strokeStyle='rgba(176,98,24,'+(.8*V.fry)+')';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,rin-3,0,6.2832);ctx.stroke()}
  });
  // leopard char
  if(V.char>.03){var n=Math.round(R/4.5);for(var i=0;i<n;i++){var an=i*2.39996+spin,rr=R-cw*(.2+.6*((i*37)%10)/10);
    ctx.globalAlpha=.8*V.char;ctx.beginPath();ctx.ellipse(cx+rr*Math.cos(an),cyp+rr*Math.sin(an)*K,2.4,2.4*K+.4,0,0,6.2832);ctx.fillStyle='#5b2f17';ctx.fill()}ctx.globalAlpha=1}
  // toppings, back to front
  var list=[],ca=Math.cos(spin),sa=Math.sin(spin);
  for(var q in pools){var pl=pools[q];pl.it.forEach(function(it,i){if(it.s<.02)return;
    var u=it.u,v=it.v,px=u*ca-v*sa,py=u*sa+v*ca;list.push({q:q,px:px,py:py,s:it.s*(1+py/R*.09),ta:it.ta})})}
  list.sort(function(a,b){var qa=a.q==='b'?1:0,qb=b.q==='b'?1:0;return qa-qb||a.py-b.py});
  list.forEach(function(o){var x=cx+o.px,y=cyp+o.py*K,r;
    if(o.q==='m'){r=9*o.s;ellp(x+3,y+4.5,r*1.05,K,'rgba(40,15,5,.28)');ellp(x+1,y+2.5,r,K,'#cdbb8c');ellp(x+.5,y+1.2,r,K,'#d8c9a0');var g=ctx.createRadialGradient(x-r*.3,y-r*.2,0,x,y,r);g.addColorStop(0,'#fffaf0');g.addColorStop(1,'#eadfbf');ellp(x,y,r,K,g)}
    else if(o.q==='p'){r=10.5*o.s;ellp(x+3.5,y+5.5,r*1.04,K,'rgba(40,15,5,.3)');ellp(x,y+3.2,r,K,'#5e110b');ellp(x,y+2,r,K,'#7e1a12');ellp(x,y+1,r,K,'#8f1c13');var g=ctx.createRadialGradient(x-r*.3,y-r*.3,0,x,y,r);g.addColorStop(0,'#d4503f');g.addColorStop(.7,'#b3281c');g.addColorStop(1,'#8f1c13');ellp(x,y,r,K,g);
      ellp(x-r*.3,y-r*.1,r*.18,K,'rgba(255,200,180,.6)');ellp(x+r*.35,y+r*.2,r*.14,K,'rgba(100,15,10,.7)')}
    else{r=o.s*1.25;ctx.save();ctx.translate(x,y+1);ctx.scale(1,K+.35);ctx.rotate(spin+o.ta+1.5708);ctx.scale(r,r);ctx.fillStyle='rgba(40,15,5,.28)';[[-6,-3,-.5],[6,-3,.5]].forEach(function(l){ctx.beginPath();ctx.ellipse(l[0]+1.5,l[1]+3,7,3.4,l[2],0,6.2832);ctx.fill()});
      ctx.fillStyle='#5f8f2f';ctx.strokeStyle='#3f6a1f';ctx.lineWidth=.8/r;
      [[-6,-3,-.5],[6,-3,.5]].forEach(function(l){ctx.beginPath();ctx.ellipse(l[0],l[1],7,3.4,l[2],0,6.2832);ctx.fillStyle='#5f8f2f';ctx.fill();ctx.stroke();ctx.beginPath();ctx.ellipse(l[0]-1,l[1]-1,4,1.3,l[2],0,6.2832);ctx.fillStyle='rgba(190,230,120,.5)';ctx.fill()});ctx.restore()}
  });
  // sheen
  plane(cx,cyp,K,function(){var g=ctx.createRadialGradient(-R*.4,-R*.45,0,-R*.4,-R*.45,R*1.1);g.addColorStop(0,'rgba(255,255,255,.2)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R,0,6.2832);ctx.fill()});
  measure(2*R/300);
}
/* ---------- real 3D with Three.js. Falls back to the 2D renderer above if WebGL or the library is unavailable. ---------- */
var GLok=false,G={},popAt=0;
function col(m,a){m.color.setRGB(a[0]/255,a[1]/255,a[2]/255);m.color.convertSRGBToLinear()}
function v2(x,y){return new THREE.Vector2(x,y)}
function swap(m,g){m.geometry.dispose();m.geometry=g;if(m.ol)m.ol.geometry=g}
function perturb(g,amp){var p=g.attributes.position;for(var i=0;i<p.count;i++){var x=p.getX(i),z=p.getZ(i),th=Math.atan2(z,x),f=1+amp*(Math.sin(5*th+1)+.6*Math.sin(9*th+2));p.setX(i,x*f);p.setZ(i,z*f)}p.needsUpdate=true;g.computeVertexNormals()}
function initGL(){
  if(!window.THREE)return false;
  try{
    var gc=$('gl');
    G.r=new THREE.WebGLRenderer({canvas:gc,antialias:true,alpha:true});
    G.r.setClearColor(0x000000,0);G.r.outputEncoding=THREE.sRGBEncoding;
    G.r.shadowMap.enabled=true;G.r.shadowMap.type=THREE.PCFSoftShadowMap;
    G.sc=new THREE.Scene();G.cam=new THREE.PerspectiveCamera(30,300/215,1,300);
    G.sc.add(new THREE.HemisphereLight(0xffffff,0x8a8a8a,.55));
    var dl=new THREE.DirectionalLight(0xffffff,.7);dl.position.set(-14,26,15);dl.castShadow=true;
    dl.shadow.mapSize.set(1024,1024);var c=dl.shadow.camera;c.left=-15;c.right=15;c.top=15;c.bottom=-15;c.near=5;c.far=90;dl.shadow.bias=-.0006;
    G.sc.add(dl);
    G.floor=new THREE.Mesh(new THREE.PlaneGeometry(120,120),new THREE.ShadowMaterial({opacity:.32,color:0x0a2a5a}));G.floor.rotation.x=-Math.PI/2;G.floor.receiveShadow=true;G.sc.add(G.floor);
    G.grp=new THREE.Group();G.sc.add(G.grp);
        G.grad=new THREE.DataTexture(new Uint8Array([120,120,120,255,200,200,200,255,255,255,255,255]),3,1,THREE.RGBAFormat);G.grad.minFilter=G.grad.magFilter=THREE.NearestFilter;G.grad.generateMipmaps=false;G.grad.needsUpdate=true;
    var M=function(hex,rough,extra){var o={color:new THREE.Color(hex).convertSRGBToLinear(),gradientMap:G.grad,side:THREE.DoubleSide};for(var k in extra||{})o[k]=extra[k];return new THREE.MeshToonMaterial(o)};
    G.mCrust=M(0xf2a93b);G.mInner=M(0xe8322b);G.mPan=M(0x8798ad);
    G.mFry=M(0xb06218,0,{transparent:true});G.mSpot=M(0x4a2410);
    G.mP=M(0xc1272d);G.mM=M(0xfffaf0);G.mB=M(0x3fae49);[G.mP,G.mM,G.mB].forEach(function(m){m.shadowSide=THREE.BackSide});
    G.mO=new THREE.MeshBasicMaterial({color:new THREE.Color(0x17130f).convertSRGBToLinear(),side:THREE.BackSide});
    G.mH=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55});
    var mesh=function(mat,ol){var m=new THREE.Mesh(new THREE.BufferGeometry(),mat);m.castShadow=true;m.receiveShadow=true;G.grp.add(m);if(ol){m.ol=new THREE.Mesh(m.geometry,G.mO);G.grp.add(m.ol)}return m};
    G.crust=mesh(G.mCrust,true);G.inner=mesh(G.mInner);G.pan=mesh(G.mPan,true);G.fry=mesh(G.mFry);G.fry.castShadow=false;
    G.spots=[];var sg=new THREE.SphereGeometry(1,8,6);
    for(var i=0;i<44;i++){var sp=new THREE.Mesh(sg,G.mSpot);sp.visible=false;G.grp.add(sp);G.spots.push(sp)}
    G.gp=new THREE.LatheGeometry([v2(0,0),v2(.9,0),v2(.9,.05),v2(.86,.1),v2(.7,.035),v2(0,.03)],28);G.gh=new THREE.CircleGeometry(.2,12).rotateX(-Math.PI/2);
    G.gm=new THREE.SphereGeometry(1,20,12);G.gl=new THREE.SphereGeometry(1,12,8);
    G.shine=new THREE.Mesh(new THREE.BufferGeometry(),G.mH);G.sc.add(G.shine);G.key='';
    return true;
  }catch(e){if(window.console)console.warn('3D unavailable, using 2D',e);return false}
}
function buildGeos(){
  var Rn=V.R/11.8,cwI=Math.max(.15,Rn*V.cw),hc=Math.max(.05,V.hc),t=Math.max(.1,V.ti),pan=Math.max(0,V.pan);
  var key=[Rn,cwI,hc,t,pan,V.fry].map(function(x){return x.toFixed(3)}).join();
  if(key===G.key)return;G.key=key;
  var pts=[v2(0,-t),v2(Rn,-t),v2(Rn,0)],cc=Rn-cwI/2,a;
  for(a=1;a<=12;a++){var an=Math.PI*a/12;pts.push(v2(cc+(cwI/2)*Math.cos(an),hc*Math.sin(an)))}
  var g=new THREE.LatheGeometry(pts,96);perturb(g,styles[st.p].k==='nap'?.016:.007);swap(G.crust,g);
  var rin=Rn-cwI*.9,ip=[];
  G.shine.geometry.dispose();G.shine.geometry=new THREE.TorusGeometry(Rn-cwI*.5,Math.max(.04,cwI*.1),4,18,Math.PI*.42).rotateZ(-Math.PI*.75-Math.PI*.21).rotateX(-Math.PI/2);G.shine.position.y=hc*.99+Math.max(.03,cwI*.05);
  for(a=0;a<=16;a++){var f=a/16;ip.push(v2(rin*f,.03+.045*(1-f*f)))}
  ip.push(v2(rin,-.05));ip.reverse();swap(G.inner,new THREE.LatheGeometry(ip,72));
  G.pan.visible=pan>.02;G.pan.ol.visible=pan>.02;G.crust.ol.scale.set(1+.24/Rn,1.45,1+.24/Rn);G.pan.ol.scale.set(1+.24/(Rn+.7),1.15,1+.24/(Rn+.7));
  if(pan>.02){var fl=-t-.05,top=-t+(hc+t+.3)*pan,R=Rn;
    swap(G.pan,new THREE.LatheGeometry([v2(0,fl),v2(R+.18,fl),v2(R+.5,top),v2(R+.62,top+.03),v2(R+.66,top),v2(R+.57,top-.02),v2(R+.28,fl+.03),v2(0,fl+.03)],72))}
  G.fry.visible=V.fry>.03;
  if(V.fry>.03){swap(G.fry,new THREE.RingGeometry(Math.max(.1,rin-.55),Math.max(.2,rin-.05),72,1).rotateX(-Math.PI/2));G.fry.position.y=.07;G.mFry.opacity=.8*Math.min(1,V.fry)}
  G.floor.position.y=-t-.07-(pan>.02?.05:0);
}
function topMesh(q){
  var m;
  if(q==='p'){m=new THREE.Mesh(G.gp,G.mP);var ol=new THREE.Mesh(G.gp,G.mO);ol.scale.set(1.22,1.8,1.22);m.add(ol);
    var hl=new THREE.Mesh(G.gh,G.mH);hl.position.set(-.3,.045,-.2);hl.scale.set(1.5,1,.8);m.add(hl)}
  else if(q==='m'){m=new THREE.Mesh(G.gm,G.mM);var o2=new THREE.Mesh(G.gm,G.mO);o2.scale.set(1.24,1.6,1.24);m.add(o2)}
  else{m=new THREE.Group();[-1,1].forEach(function(sg){var l=new THREE.Mesh(G.gl,G.mB);l.position.set(sg*.28,.03,-.45);l.rotation.y=sg*.4;l.scale.set(.36,.07,.78);l.castShadow=true;l.receiveShadow=true;
    var o3=new THREE.Mesh(G.gl,G.mO);o3.scale.set(1.28,2.2,1.12);l.add(o3);m.add(l)})}
  if(q!=='b'){m.castShadow=true;m.receiveShadow=true}
  G.grp.add(m);return m;
}
function render3d(now){
  buildGeos();
  var Rn=V.R/11.8,cwI=Math.max(.15,Rn*V.cw);
  col(G.mCrust,V.c);col(G.mInner,V.ic);
  G.grp.rotation.y=-spin;
  var i,q;
  for(q in pools){pools[q].it.forEach(function(it){
    if(it.s<.02){if(it.mesh)it.mesh.visible=false;return}
    if(!it.mesh)it.mesh=topMesh(q);
    var m=it.mesh,s=it.s;m.visible=true;
    if(q==='p'){m.position.set(it.u/11.8,.075,it.v/11.8);m.scale.set(s,s,s)}
    else if(q==='m'){m.position.set(it.u/11.8,.07+.17*s,it.v/11.8);m.scale.set(.76*s,.2*s,.76*s)}
    else{m.position.set(it.u/11.8,.07,it.v/11.8);m.scale.set(1.1*s,1.1*s,1.1*s);m.rotation.y=Math.atan2(-Math.cos(it.ta),-Math.sin(it.ta))}
  })}
  var n=Math.min(G.spots.length,Math.round(Rn*3.2)),cc=Rn-cwI/2;
  G.spots.forEach(function(sp,j){var vis=j<n&&V.char>.03;sp.visible=vis;if(!vis)return;
    var an=j*2.39996,rr=Rn-cwI*(.2+.6*((j*37)%10)/10),k=(rr-cc)/(cwI/2),y=V.hc*Math.sqrt(Math.max(0,1-k*k));
    sp.position.set(rr*Math.cos(an),y*.97,rr*Math.sin(an));sp.scale.set(.14*V.char,.06*V.char,.14*V.char)});
  var el=(38+(reduce?0:2.5*Math.sin(now/1600)))*Math.PI/180,d=Math.max(24,2.6*(Rn+1)+9);
  G.cam.position.set(0,d*Math.sin(el),d*Math.cos(el));G.cam.lookAt(0,0,0);
  var pr=Rn+(V.pan>.02?.7*V.pan:0),hc=V.hc,tt=V.ti;
  // pop + hover
  var e=(now-popAt)/520,pop=e<1?1+.12*Math.sin(e*Math.PI)*(1-e*.4):1;
  G.grp.scale.set(pop,pop,pop);G.grp.position.y=reduce?0:.16*Math.sin(now/700);
  // centre the whole pizza (pan included) in the frame
  G.cam.clearViewOffset();G.cam.updateProjectionMatrix();G.cam.updateMatrixWorld();
  var mnx=9,mxx=-9,mny=9,mxy=-9,pv=new THREE.Vector3(),k2,h2;
  for(k2=0;k2<24;k2++){var an2=k2*Math.PI/12;[hc+.3,-tt-.2].forEach(function(hh){pv.set(pr*Math.cos(an2),hh,pr*Math.sin(an2)).project(G.cam);if(pv.x<mnx)mnx=pv.x;if(pv.x>mxx)mxx=pv.x;if(pv.y<mny)mny=pv.y;if(pv.y>mxy)mxy=pv.y})}
  var ccx=(mnx+mxx)/2,ccy=(mny+mxy)/2;
  G.cam.setViewOffset(300,215,ccx*150,(.045-ccy)*107.5,300,215);G.cam.updateProjectionMatrix();
  var xl=new THREE.Vector3(-pr,0,0).project(G.cam).x,xr=new THREE.Vector3(pr,0,0).project(G.cam).x,dm=$('dim');
  measure((xr-xl)/2);
  G.r.render(G.sc,G.cam);
}
const gl=$('gl'),stage=cv.parentElement,motion=$('motion');
let width,visible=true,request=0,last=0;
function measure(fraction){
  const dim=$('dim'),size=Math.round(fraction*width)+'px';
  if(dim.style.width!==size)dim.style.width=size;
}
function use3d(on){
  GLok=on;
  cv.hidden=on;gl.hidden=!on;
  fit();
}
function fit(){
  const dpr=Math.min(2,window.devicePixelRatio||1);
  width=Math.min(stage.clientWidth,stage.clientHeight*300/215);
  cv.width=Math.round(width*dpr);cv.height=Math.round(width*dpr*215/300);
  if(G.r&&GLok){
    G.r.setPixelRatio(dpr);
    G.r.setSize(width,width*215/300,false);
    G.cam.aspect=300/215;G.cam.updateProjectionMatrix();
  }
  wake();
}
function wake(){
  if(!request && visible && !document.hidden) request=requestAnimationFrame(frame);
}
function frame(now){
  request=0;
  if(!visible||document.hidden)return;
  const dt=Math.min(.05,(now-last)/1000);
  if(!reduce && dt<.03){wake();return}
  last=now;
  step(dt);
  if(GLok){
    try{render3d(now)}
    catch{use3d(false);render(now)}
  }else render(now);
  if(!reduce)wake();
}
function syncMotion(){
  const title=reduce?'Play rotation':'Pause rotation';
  motion.hidden=false;motion.title=title;
  motion.setAttribute('aria-label',title);
  motion.innerHTML='<svg viewBox="0 0 20 20"><path d="'+(reduce?'M5 3v14l11-7z':'M5 4h3v12H5zM12 4h3v12h-3z')+'"/></svg>';
  wake();
}
motion.onclick=()=>{reduce=!reduce;vel=reduce?0:.28;popAt=-1000;syncMotion()};
const end=()=>{drag=null};
for(const canvas of [cv,gl]){
  canvas.onpointerdown=e=>{
    drag={x:e.clientX,t:performance.now()};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag)return;
    const dx=e.clientX-drag.x,now=performance.now(),dt=Math.max(.008,(now-drag.t)/1000);
    spin+=dx*.012;
    vel=reduce?0:Math.max(-6,Math.min(6,dx*.012/dt));
    drag={x:e.clientX,t:now};
    wake();
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=end;
}
window.updatePreview=()=>{
  setTarget();
  gl.setAttribute('aria-label',cv.getAttribute('aria-label'));
  $('dp').textContent=st.z+' in';
  popAt=reduce?-1000:performance.now();
  wake();
};
$('dim').style.left='50%';
$('dim').style.transform='translateX(-50%)';
window.addEventListener('resize',fit);
document.addEventListener('visibilitychange',wake);
gl.addEventListener('webglcontextlost',()=>use3d(false));
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;wake();
}).observe(stage);
if('ResizeObserver' in window)new ResizeObserver(fit).observe(stage);
syncMotion();
window.updatePreview();
use3d(initGL());
})();
