{
const $=id=>document.getElementById(id);
const wrap=$('w'),fxc=$('fx'),g=fxc.getContext('2d'),toastEl=$('toast');
const COL=['#a3a8b3','#3b82f6','#ef4444','#f5b301'],DK=['#5f6570','#1e40af','#991b1b','#a16207'],LT=['#d4d7dd','#93c5fd','#fca5a5','#fde68a'];
const TC=[0xd8d3cb,0x1458f0,0xe51e1e,0xf5a300];
const UT={s:{hp:1,pw:1,dmg:1,val:1,sp:1,sz:.11},k:{hp:3,pw:3,dmg:3,val:3,sp:.75,sz:.15},t:{hp:8,pw:2,dmg:6,val:5,sp:.6,sz:.28}};
const uty=t=>t.kind==='arm'?'k':t.kind==='gar'?'t':'s';
const sendIv=t=>(t.kind==='gar'?4.2:t.kind==='arm'?SEND[lv(t)]*2.2:SEND[lv(t)]*(t.kind==='barr'?.55:1))*(t.o===1?.92**S.up.prod:1);
const BW=10,BD=16,RANGE=2.7,SNIPR=3.4,SPEED=2.1,MAXC=50,SEND=[.6,.46,.36];
let W=0,H=0;

/* ---------------- sound ---------------- */
{{SOUND}}
SFX.clash=()=>{const n=performance.now();if(n-(SFX._c||0)<70)return;SFX._c=n;noise(.06,.12,1800);tone(300+Math.random()*200,.05,'square',.03)};
SFX.mg=()=>{const n=performance.now();if(n-(SFX._m||0)<60)return;SFX._m=n;noise(.04,.1,2600)};
SFX.gate=()=>{const n=performance.now();if(n-lastGate<90)return;lastGate=n;tone(880+Math.random()*120,.06,'sine',.05)};
let lastGate=0;

/* ---------------- save ---------------- */
let S={lvl:1,coins:0,up:{start:0,prod:0,speed:0,recruit:0},stars:{},goal:{},st:{games:0,wins:0,losses:0,cap:0,lost:0,sent:0,mult:0,bestStreak:0,fastest:0,boss:0,coins:0,time:0,ab:0,hist:[],survBest:0,survGames:0},daily:{last:'',day:0},ach:{},seen:{}};
try{const j=JSON.parse(localStorage.getItem('towerlink-save')||'null');if(j)S=Object.assign(S,j,{goal:j.goal||{},up:Object.assign(S.up,j.up||{}),st:Object.assign(S.st,j.st||{}),daily:Object.assign(S.daily,j.daily||{}),ach:j.ach||{},seen:j.seen||{}})}catch(e){}
function addCoins(n){S.coins+=n;S.st.coins+=n}
let lc={cap:0,sent:0,mult:0,ab:0},spd=1,mode='camp',wave=0,waveT=0,goal=null,PADS=[];
const NAME=['','You','Red','Yellow'];
const eab={};
const AB={freeze:{cd:30,dur:3.5,lv:2},boost:{cd:25,dur:6,lv:2},shield:{cd:35,dur:5,lv:3}};
const ab={};function resetAb(){for(const k in AB)ab[k]={cd:0,t:0};for(const o of[2,3])eab[o]={boost:{t:0,cd:12},shield:{t:0,cd:20}}}resetAb();
let lvl=S.lvl;
function save(){S.lvl=lvl;try{localStorage.setItem('towerlink-save',JSON.stringify(S))}catch(e){}}

/* ---------------- state ---------------- */
let T=[],U=[],L=[],GATES=[],WALLS=[],shots=[],fx=[],state='play',drag=null,cut=null,sel=null,msg=null;
let aiT=0,aiInt=3,aiDelay=0,boss=false,playT=0,lostAny=false,combo=0,lastCap=-9,shake=0,streak=0,time=0,curves=false;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rng=s=>()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
const lv=t=>t.c>=25?2:t.c>=10?1:0;
const maxL=t=>lv(t)+1;
const outs=i=>L.filter(l=>l.a===i);
const W3=t=>({x:(t.x-.5)*BW,z:(t.y-.5)*BD});
const wd=(i,j)=>{const a=W3(T[i]),b=W3(T[j]);return Math.hypot(a.x-b.x,a.z-b.z)};

/* ---------------- path maths ---------------- */
function segX(a,b,c,d){const rx=b.x-a.x,rz=b.z-a.z,sx=d.x-c.x,sz=d.z-c.z,den=rx*sz-rz*sx;if(Math.abs(den)<1e-9)return null;
  const t=((c.x-a.x)*sz-(c.z-a.z)*sx)/den,u=((c.x-a.x)*rz-(c.z-a.z)*rx)/den;return t>=0&&t<=1&&u>=0&&u<=1?t:null}
function psd(p,a,b){const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1,k=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l));return Math.hypot(p.x-a.x-dx*k,p.z-a.z-dz*k)}
function mkPath(pts){
  const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].z-pts[i-1].z));
  const p={pts,cum,len:cum[cum.length-1],cross:[]};
  for(const gt of GATES){let d=null;
    for(let i=1;i<pts.length&&d===null;i++){const h=segX(pts[i-1],pts[i],gt.p1,gt.p2);if(h!==null)d=cum[i-1]+h*(cum[i]-cum[i-1])}
    if(d===null)for(let i=1;i<pts.length-1;i++)if(psd(pts[i],gt.p1,gt.p2)<.35){d=cum[i];break}
    if(d!==null)p.cross.push({d,f:gt.f,gt})}
  p.cross.sort((a,b)=>a.d-b.d);return p;
}
function at(p,d){d=Math.max(0,Math.min(p.len,d));let i=1;while(i<p.cum.length-1&&p.cum[i]<d)i++;
  const s=p.cum[i]-p.cum[i-1]||1,k=(d-p.cum[i-1])/s,a=p.pts[i-1],b=p.pts[i];return{x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,ang:Math.atan2(b.z-a.z,b.x-a.x)}}
const blocked=pts=>WALLS.some(w=>pts.some((q,i)=>i&&segX(pts[i-1],q,w.p1,w.p2)!==null));
function smooth(p){for(let k=0;k<2;k++){const q=[p[0]];for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];q.push({x:a.x*.75+b.x*.25,z:a.z*.75+b.z*.25},{x:a.x*.25+b.x*.75,z:a.z*.25+b.z*.75})}q.push(p[p.length-1]);p=q}return p}

/* ---------------- 3D setup ---------------- */
THREE.ColorManagement.legacyMode=false;
let R3;
try{R3=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){$('err').style.display='grid'}
R3.setPixelRatio(Math.min(1.75,devicePixelRatio||1));
R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;
R3.outputEncoding=THREE.sRGBEncoding;R3.toneMapping=THREE.ACESFilmicToneMapping;R3.toneMappingExposure=1.15;
wrap.prepend(R3.domElement);
const scene=new THREE.Scene(),SKY=0x2a211c;scene.background=new THREE.Color(SKY);scene.fog=new THREE.Fog(SKY,30,70);
const cam=new THREE.PerspectiveCamera(36,1,.1,300);let camBase=new THREE.Vector3();
const hemi=new THREE.HemisphereLight(0xcfdcff,0x4a3424,.3);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffdcaa,1.45);sun.position.set(-7,18,9);sun.castShadow=true;
const small=Math.min(innerWidth,innerHeight)<700;
sun.shadow.mapSize.set(small?1024:2048,small?1024:2048);
Object.assign(sun.shadow.camera,{left:-14,right:14,top:16,bottom:-16,near:1,far:60});
sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;
scene.add(sun);
const fill=new THREE.DirectionalLight(0x9fb8ff,.35);fill.position.set(8,6,-6);scene.add(fill);
const ANI=R3.capabilities.getMaxAnisotropy();
{const pm=new THREE.PMREMGenerator(R3),es=new THREE.Scene(),sg=new THREE.SphereGeometry(50,32,16),cols=[],pos=sg.attributes.position,lo=new THREE.Color(0x241a14),hi=new THREE.Color(0x6f7f99);
  for(let i=0;i<pos.count;i++){const c=lo.clone().lerp(hi,(pos.getY(i)/50+1)/2);cols.push(c.r,c.g,c.b)}
  sg.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));es.add(new THREE.Mesh(sg,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
  const lm=new THREE.MeshBasicMaterial({color:0xffffff});lm.color.multiplyScalar(1.6);
  for(const[x,y,z,q]of[[-20,30,15,14],[25,20,-10,9],[0,40,0,16],[10,12,30,10]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(q,q),lm);m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)}
  scene.environment=pm.fromScene(es,.03).texture;pm.dispose()}

function ctex(size,draw,srgb=true,rep=1){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=ANI;return t}
const wrapDraw=(s,x,y,f)=>{for(const dx of[-s,0,s])for(const dy of[-s,0,s])f(x+dx,y+dy)};

function dirt(mode,seed,base,dark,light){return(b,s)=>{const r=rng(seed);
  b.fillStyle=mode?'#808080':base;b.fillRect(0,0,s,s);
  for(let i=0;i<900;i++){const x=r()*s,y=r()*s,rad=3+r()**3*60,e=.4+r()*.6,up=r()>.5,a=.05+r()*.1;
    b.fillStyle=mode?(up?`rgba(255,255,255,${a})`:`rgba(0,0,0,${a})`):(up?light(a):dark(a));
    wrapDraw(s,x,y,(X,Y)=>{b.beginPath();b.ellipse(X,Y,rad,rad*e,0,0,7);b.fill()})}
  for(let i=0;i<30;i++){let x=r()*s,y=r()*s;b.strokeStyle=mode?'rgba(0,0,0,.6)':'rgba(30,20,14,.45)';b.lineWidth=1+r()*1.5;b.beginPath();b.moveTo(x,y);for(let k=0;k<6;k++){x+=(r()-.5)*50;y+=(r()-.5)*50;b.lineTo(x,y)}b.stroke()}
  for(let i=0;i<1500;i++){const x=r()*s,y=r()*s,rad=1+r()**2*4,c=r();
    wrapDraw(s,x,y,(X,Y)=>{if(mode){b.fillStyle='rgba(255,255,255,.75)';b.beginPath();b.ellipse(X,Y,rad,rad*.75,0,0,7);b.fill()}
      else{b.fillStyle='rgba(0,0,0,.35)';b.beginPath();b.ellipse(X+1,Y+1.2,rad,rad*.75,0,0,7);b.fill();
        b.fillStyle=c<.33?'#7a6a5b':c<.66?'#5f5145':'#8b7d6e';b.beginPath();b.ellipse(X,Y,rad,rad*.75,0,0,7);b.fill()}})}
}}
const DIRT=[17,'#6e5643',a=>`rgba(40,28,20,${a})`,a=>`rgba(160,128,96,${a})`];
const GRASS=[29,'#4f4a2e',a=>`rgba(30,40,20,${a})`,a=>`rgba(120,140,70,${a})`];
const dirtMap=ctex(1024,dirt(0,...DIRT),true,2.4),dirtBump=ctex(1024,dirt(1,...DIRT),false,2.4);
const grassMap=ctex(1024,dirt(0,...GRASS),true,10),grassBump=ctex(1024,dirt(1,...GRASS),false,10);
function brick(mode){return(b,s)=>{const r=rng(5),rows=8,bh=s/rows;
  b.fillStyle=mode?'#000':'#8d8a86';b.fillRect(0,0,s,s);
  for(let y=0;y<rows;y++){const off=y%2?s/12:0;for(let x=-1;x<6;x++){const v=200+r()*45|0;
    b.fillStyle=mode?`rgb(${v},${v},${v})`:`rgb(${v},${v-4},${v-10})`;const X=x*s/6+off+2,Y=y*bh+2;
    b.beginPath();b.roundRect?b.roundRect(X,Y,s/6-4,bh-4,3):b.rect(X,Y,s/6-4,bh-4);b.fill();
    if(!mode)for(let k=0;k<6;k++){b.fillStyle=`rgba(0,0,0,${r()*.08})`;b.fillRect(X+r()*s/7,Y+r()*bh*.7,3+r()*6,2+r()*4)}}}
}}
const stoneMap=ctex(256,brick(0),true),stoneBump=ctex(256,brick(1),false);stoneMap.repeat.set(3,1);stoneBump.repeat.set(3,1);
const roadTex=ctex(128,(b,s)=>{b.fillStyle='#fff';b.fillRect(0,0,s,s);b.fillStyle='rgba(0,0,0,.25)';
  b.beginPath();b.moveTo(s*.2,s*.15);b.lineTo(s*.62,s*.5);b.lineTo(s*.2,s*.85);b.lineTo(s*.38,s*.85);b.lineTo(s*.8,s*.5);b.lineTo(s*.38,s*.15);b.fill();
  b.fillStyle='rgba(255,255,255,.5)';b.fillRect(0,0,s,s*.08);b.fillRect(0,s*.92,s,s*.08)});
roadTex.wrapT=THREE.ClampToEdgeWrapping;

const std=o=>new THREE.MeshStandardMaterial(o);
const M={
  base:std({color:0x9a928a,map:stoneMap,bumpMap:stoneBump,bumpScale:.04,roughness:.92}),
  wall:std({color:0x8a8178,map:stoneMap,bumpMap:stoneBump,bumpScale:.05,roughness:.95}),
  door:std({color:0x3b2616,roughness:.8}),
  win:std({color:0x1a120c,emissive:0xffa640,emissiveIntensity:1.1}),
  wood:std({color:0x5a3d26,roughness:.75}),
  metal:std({color:0x2d2d33,metalness:.85,roughness:.35}),
  rail:std({color:0x9a9aa3,metalness:.9,roughness:.3}),
  rock:std({color:0x5a5260,envMapIntensity:.3,roughness:.95,flatShading:true,bumpMap:grassBump,bumpScale:.04}),
  crystal:std({color:0xb46cff,emissive:0x7c2cff,emissiveIntensity:.75,roughness:.12,metalness:.1,transparent:true,opacity:.9}),
  leaf:std({color:0x2f5a33,roughness:.9,flatShading:true}),
  skin:std({color:0xf0c9a0,roughness:.6}),
};
const SHARED=new Set(Object.values(M));
const sh=m=>{m.castShadow=m.receiveShadow=true;return m};
const A=(p,geo,mat,x=0,y=0,z=0)=>{const m=sh(new THREE.Mesh(geo,mat));m.position.set(x,y,z);p.add(m);return m};
const teamMat=()=>std({map:stoneMap,bumpMap:stoneBump,bumpScale:.045,roughness:.8,metalness:.02});

/* board, surroundings, rails */
let boardTop,groundMat;
{
  const side=std({color:0x4a382b,map:dirtMap,roughness:1});
  const top=boardTop=std({map:dirtMap,bumpMap:dirtBump,bumpScale:.06,roughness:.97});
  const board=new THREE.Mesh(new THREE.BoxGeometry(BW+1.6,.6,BD+1.6),[side,side,top,side,side,side]);
  board.position.y=-.3;board.receiveShadow=true;scene.add(board);
  const gm=new THREE.Mesh(new THREE.PlaneGeometry(140,140),(groundMat=std({map:grassMap,bumpMap:grassBump,bumpScale:.08,roughness:1,color:0xbfb4a0})));
  gm.rotation.x=-Math.PI/2;gm.position.y=-.6;gm.receiveShadow=true;scene.add(gm);
  for(const zz of[-(BD/2+1.9),BD/2+1.9]){
    for(const dz of[-.36,.36])A(scene,new THREE.BoxGeometry(70,.08,.07),M.rail,0,-.48,zz+dz);
    const sl=new THREE.InstancedMesh(new THREE.BoxGeometry(.2,.07,1.05),M.wood,110),d=new THREE.Object3D();
    for(let i=0;i<110;i++){d.position.set(-33+i*.6,-.55,zz);d.rotation.y=(Math.sin(i*7.3)*.04);d.updateMatrix();sl.setMatrixAt(i,d.matrix)}
    sl.receiveShadow=true;sl.castShadow=true;scene.add(sl);
  }
  const r=rng(7);
  const spot=m=>{for(;;){const x=(r()-.5)*34,z=(r()-.5)*44;if(Math.abs(x)<BW/2+m&&Math.abs(z)<BD/2+m)continue;if(Math.abs(Math.abs(z)-(BD/2+1.9))<1.1&&Math.abs(x)<30)continue;return[x,z]}};
  const rockG=new THREE.DodecahedronGeometry(1,0);
  for(let i=0;i<46;i++){const[x,z]=spot(1.4),s=.35+r()**2*1.9,m=A(scene,rockG,M.rock,x,-.6+s*.35,z);m.scale.set(s*(.8+r()*.5),s*(.6+r()*.5),s*(.8+r()*.5));m.rotation.set(r()*3,r()*3,r()*3);
    if(r()<.4){const cg=new THREE.OctahedronGeometry(.18,0);for(let k=0;k<4;k++){const c=A(scene,cg,M.crystal,x+(r()-.5)*s,-.5+s*.4,z+(r()-.5)*s);c.scale.set(1,2.2+r()*2,1);c.rotation.set((r()-.5)*.9,r()*3,(r()-.5)*.9)}}}
  const tr=new THREE.CylinderGeometry(.08,.13,.7,7),c1=new THREE.ConeGeometry(.75,1.1,8),c2=new THREE.ConeGeometry(.58,.95,8),c3=new THREE.ConeGeometry(.4,.8,8);
  for(let i=0;i<22;i++){const[x,z]=spot(2.2),s=.8+r()*.7,gp=new THREE.Group();gp.position.set(x,-.6,z);gp.scale.setScalar(s);gp.rotation.y=r()*6;
    A(gp,tr,M.wood,0,.35,0);A(gp,c1,M.leaf,0,1.0,0);A(gp,c2,M.leaf,0,1.55,0);A(gp,c3,M.leaf,0,2.05,0);scene.add(gp)}
  const bg=new THREE.CylinderGeometry(.27,.27,.62,16);
  for(let i=0;i<10;i++){const[x,z]=spot(1.3);A(scene,bg,M.wood,x,-.29,z);if(r()<.6)A(scene,bg,M.wood,x+.58,-.29,z+.1)}
}

/* shared geometry */
const G={
  base:new THREE.CylinderGeometry(.72,.82,.24,24),
  body:new THREE.CylinderGeometry(.5,.56,1,24).translate(0,.5,0),
  cap:new THREE.CylinderGeometry(.63,.55,.17,24),
  mer:new THREE.BoxGeometry(.18,.22,.18),
  door:new THREE.BoxGeometry(.27,.4,.08),
  win:new THREE.BoxGeometry(.11,.19,.05),
  pole:new THREE.CylinderGeometry(.022,.022,1.05,6),
  drum:new THREE.CylinderGeometry(.62,.68,.5,24),
  dome:new THREE.SphereGeometry(.5,24,12,0,Math.PI*2,0,Math.PI/2),
  barrel:new THREE.CylinderGeometry(.075,.1,.95,12).rotateZ(Math.PI/2).translate(.45,0,0),
  pillar:new THREE.BoxGeometry(.3,1.25,.3),
  body3:new THREE.CapsuleGeometry(.075,.13,4,8),
  head:new THREE.SphereGeometry(.068,10,8),
};
for(const k in G)G[k].userData.shared=1;

let level=new THREE.Group();scene.add(level);
let intro=0;const camT=new THREE.Vector3(0,0,.7),camOff=new THREE.Vector3();
function clearLevel(){level.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose();const m=o.material;if(m&&!SHARED.has(m)){if(m.map&&m.map!==stoneMap&&m.map!==roadTex)m.map.dispose();m.dispose()}});scene.remove(level);level=new THREE.Group();scene.add(level);roads=[]}

const V2=a=>a.map(([x,y])=>new THREE.Vector2(x,y));
const TG={
  plinth:new THREE.CylinderGeometry(.84,.94,.24,8),
  plinth2:new THREE.CylinderGeometry(.7,.78,.12,8),
  glow:new THREE.TorusGeometry(.86,.035,8,64).rotateX(Math.PI/2),
  body:new THREE.LatheGeometry(V2([[.001,0],[.6,0],[.6,.03],[.53,.08],[.5,.18],[.47,.86],[.5,.93],[.55,1],[.001,1]]),48),
  roof:new THREE.LatheGeometry(V2([[.001,0],[.62,0],[.63,.05],[.55,.1],[.38,.34],[.21,.6],[.08,.84],[.001,.95]]),48),
  band:new THREE.TorusGeometry(.5,.032,10,56).rotateX(Math.PI/2),
  winBand:new THREE.CylinderGeometry(.492,.492,.2,48,1,true),
  finial:new THREE.SphereGeometry(.075,20,14),
  gem:new THREE.OctahedronGeometry(.17,0),
  mer:new THREE.BoxGeometry(.2,.26,.2),
  door:new THREE.CylinderGeometry(.17,.17,.07,20,1,false,0,Math.PI).rotateX(Math.PI/2),
  doorB:new THREE.BoxGeometry(.34,.24,.07),
  drum:new THREE.LatheGeometry(V2([[.001,0],[.66,0],[.68,.06],[.62,.12],[.6,.45],[.64,.5],[.001,.5]]),48),
};
for(const k in TG)TG[k].userData.shared=1;
const GL=[0xc9ced6,0x7fb2ff,0xff8f8f,0xffdb70];
const winTex=ctex(256,(b,s)=>{b.fillStyle='#000';b.fillRect(0,0,s,s);for(let i=0;i<12;i++){b.fillStyle='#fff';const x=i*s/12+s/48;b.fillRect(x,s*.22,s/24,s*.56);b.fillStyle='rgba(255,255,255,.35)';b.fillRect(x-2,s*.18,s/24+4,s*.64)}},true);
winTex.repeat.set(1,1);
Object.assign(M,{
  marble:new THREE.MeshPhysicalMaterial({color:0xd9d3ca,roughness:.35,clearcoat:.4,clearcoatRoughness:.25,envMapIntensity:.6}),
  gold:std({color:0xffc861,metalness:1,roughness:.22}),
  dark:std({color:0x14100d,roughness:.4,metalness:.3}),
});
SHARED.add(M.marble);SHARED.add(M.gold);SHARED.add(M.dark);
const paint=()=>new THREE.MeshPhysicalMaterial({roughness:.32,metalness:.05,clearcoat:.55,clearcoatRoughness:.18,envMapIntensity:.7});

function makeTower(t){
  const gp=new THREE.Group(),w=W3(t);gp.position.set(w.x,0,w.z);level.add(gp);
  A(gp,TG.plinth,M.marble,0,.12,0);A(gp,TG.plinth2,M.gold,0,.27,0).scale.set(1,.4,1);
  const glowM=new THREE.MeshBasicMaterial({});const glow=new THREE.Mesh(TG.glow,glowM);glow.position.y=.25;gp.add(glow);
  if(t.type==='turret'){
    const pm=paint(),pm2=paint();A(gp,TG.drum,pm,0,.3,0);A(gp,TG.band,M.gold,0,.62,0).scale.setScalar(1.24);
    A(gp,G.dome,pm2,0,.8,0);A(gp,TG.finial,M.gold,0,1.3,0);
    const bar=new THREE.Group();bar.position.y=1.02;gp.add(bar);A(bar,G.barrel,M.metal);A(bar,TG.band,M.gold,.9,0,0).scale.set(.2,.2,.2);
    const ringM=new THREE.MeshBasicMaterial({transparent:true,opacity:.5,depthWrite:false}),discM=new THREE.MeshBasicMaterial({transparent:true,opacity:.08,depthWrite:false});
    const ring=new THREE.Mesh(new THREE.RingGeometry(RANGE/1.22-.06,RANGE/1.22,72).rotateX(-Math.PI/2),ringM);ring.position.y=.03;gp.add(ring);
    const disc=new THREE.Mesh(new THREE.CircleGeometry(RANGE/1.22,72).rotateX(-Math.PI/2),discM);disc.position.y=.02;gp.add(disc);
    t.v={gp,paint:[pm,pm2],glow:[glowM,ringM,discM],bar,o:-1,h:0};return;
  }
  const pm=paint(),rm=paint();
  const body=A(gp,TG.body,pm,0,.3,0);
  const b1=A(gp,TG.band,M.gold,0,0,0),b2=A(gp,TG.band,M.gold,0,0,0);
  const wm=std({color:0x0d0a08,emissive:0xffffff,emissiveMap:winTex,emissiveIntensity:1.8,roughness:.3});
  const wb=A(gp,TG.winBand,wm,0,0,0);wb.castShadow=false;
  A(gp,TG.doorB,M.gold,0,.42,.5);A(gp,TG.door,M.gold,0,.54,.5);
  const d1=A(gp,TG.doorB,M.dark,0,.42,.52);d1.scale.set(.75,.95,1);const d2=A(gp,TG.door,M.dark,0,.54,.52);d2.scale.set(.75,.75,1);
  const top=new THREE.Group();gp.add(top);
  A(top,TG.band,M.gold,0,.02,0).scale.setScalar(1.2);
  let sbar=null,sring=null;if(t.kind==='snip'){sbar=new THREE.Group();sbar.position.y=.62;top.add(sbar);A(sbar,G.barrel,M.metal).scale.set(.9,.6,.6);sring=new THREE.MeshBasicMaterial({transparent:true,opacity:.35,depthWrite:false});const rg=new THREE.Mesh(new THREE.RingGeometry(SNIPR/1.22-.06,SNIPR/1.22,72).rotateX(-Math.PI/2),sring);rg.position.y=.03;gp.add(rg)}
  if(t.kind==='fort'){body.scale.set(1.15,1,1.15);A(top,TG.plinth2,rm,0,.08,0).scale.set(.95,1.2,.95);for(let k=0;k<8;k++){const a=k/8*Math.PI*2;A(top,TG.mer,rm,Math.cos(a)*.6,.26,Math.sin(a)*.6).rotation.y=-a}A(top,TG.roof,rm,0,.14,0).scale.set(.55,.7,.55)}
  else if(t.kind==='arm'){A(top,new THREE.ConeGeometry(.62,.75,4),rm,0,.4,0).rotation.y=Math.PI/4;const sh=A(gp,new THREE.BoxGeometry(.34,.42,.06),M.gold,0,0,.56);sh.userData.arm=1;t.armShield=sh}
  else if(t.kind==='gar'){body.scale.set(1.3,1,1.3);A(top,new THREE.BoxGeometry(1.2,.12,1.2),rm,0,.06,0);A(top,new THREE.CylinderGeometry(.16,.2,.18,16),M.metal,0,.2,0);A(top,new THREE.CylinderGeometry(.04,.05,.6,10).rotateZ(Math.PI/2),M.metal,.3,.25,0);A(gp,new THREE.BoxGeometry(.6,.5,.08),M.metal,0,.55,.67)}
  else if(t.kind==='barr'){A(top,G.dome,rm,0,.02,0).scale.set(1.15,1.1,1.15);const w2=A(top,TG.winBand,wm,0,.2,0);w2.scale.set(1.12,.6,1.12)}
  else A(top,TG.roof,rm,0,.02,0);
  A(top,TG.finial,M.gold,0,.98,0);
  const gm=std({emissiveIntensity:1.3,roughness:.1,metalness:.2,transparent:true,opacity:.92});
  const gem=A(top,TG.gem,gm,0,1.3,0);gem.scale.y=1.5;gem.castShadow=false;
  t.v={gp,body,top,b1,b2,wb,gem,sbar,paint:[pm,rm],wm,gm,glow:sring?[glowM,sring]:[glowM],o:-1,h:.9,seed:Math.random()*9};
}
function syncTower(t){
  const v=t.v;
  if(v.o!==t.o){v.o=t.o;const c=new THREE.Color(TC[t.o]),gl=new THREE.Color(GL[t.o]);
    v.paint.forEach(m=>m.color.copy(c));v.glow.forEach(m=>m.color.copy(gl));
    if(v.wm){v.wm.emissive.copy(gl);v.wm.emissiveIntensity=t.o?1.9:.5}
    if(v.gm){v.gm.color.copy(gl);v.gm.emissive.copy(new THREE.Color(t.o?TC[t.o]:0x9aa3b0));v.gem.visible=true}}
  if(t.type==='turret'){if(t.ang!==undefined){let d=-t.ang-v.bar.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));v.bar.rotation.y+=d*.3}}
  else{
    const k=lv(t),h=(t.kind==='gar'?.55:1)*[.95,1.3,1.68][k];v.h+=(h-v.h)*.12;
    v.body.scale.y=v.h;v.top.position.y=.3+v.h;
    if(t.armShield)t.armShield.position.y=.3+v.h*.45;
    v.b1.position.y=.3+v.h*.3;v.b2.position.y=.3+v.h*.8;v.b2.visible=k>=1;v.wb.position.y=.3+v.h*.57;
    if(v.sbar&&t.ang!==undefined){let d=-t.ang-v.sbar.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));v.sbar.rotation.y+=d*.3}
    if(!RM){v.gem.rotation.y=time*1.6+v.seed;v.gem.position.y=1.3+Math.sin(time*2.4+v.seed)*.06}
  }
  if(!v.bub){v.bub=new THREE.Mesh(bubG,bubM);v.bub.position.y=1;v.bub.scale.set(1.05,1.5,1.05);v.gp.add(v.bub)}v.bub.visible=(t.o===1&&ab.shield.t>0)||(t.o>1&&!!eab[t.o]&&eab[t.o].shield.t>0);
  v.gp.scale.setScalar(1.22*(1+Math.max(0,t.pop||0)*.55));
}
function makeGate(gt){
  const gp=new THREE.Group(),dx=gt.p2.x-gt.p1.x,dz=gt.p2.z-gt.p1.z,len=Math.hypot(dx,dz);
  gp.position.set((gt.p1.x+gt.p2.x)/2,0,(gt.p1.z+gt.p2.z)/2);gp.rotation.y=-Math.atan2(dz,dx);level.add(gp);
  A(gp,G.pillar,M.base,-len/2,.62,0);A(gp,G.pillar,M.base,len/2,.62,0);
  A(gp,new THREE.BoxGeometry(len+.5,.2,.36),M.base,0,1.3,0);
  const col=gt.f===3?0xff9d1f:0x2fe0ff;
  const pm=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.3,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false});
  const panel=new THREE.Mesh(new THREE.PlaneGeometry(len-.3,1.1),pm);panel.position.y=.62;gp.add(panel);
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(len-.3,.5).rotateX(-Math.PI/2),pm);gl.position.y=.02;gp.add(gl);
  const cm=std({color:col,emissive:col,emissiveIntensity:1.2,roughness:.2});
  const gem=A(gp,new THREE.OctahedronGeometry(.16,0),cm,0,1.62,0);gem.scale.y=1.6;
  gt.v={pm,gem,gp,c:gp.position.clone()};
}
const padTex=ctex(128,(b,s)=>{b.fillStyle='#000';b.fillRect(0,0,s,s);b.strokeStyle='#fff';b.lineWidth=12;b.lineCap='round';for(const y of[.3,.55,.8]){b.beginPath();b.moveTo(s*.25,s*y);b.lineTo(s*.5,s*(y-.18));b.lineTo(s*.75,s*y);b.stroke()}},true);
function makePad(p){const gp=new THREE.Group();gp.position.set(p.x,.03,p.z);level.add(gp);
  const m=new THREE.MeshBasicMaterial({color:0x7dffa0,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false});
  gp.add(new THREE.Mesh(new THREE.CircleGeometry(.8,40).rotateX(-Math.PI/2),m));
  const am=new THREE.MeshBasicMaterial({color:0xb8ffcc,map:padTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
  const ar=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),am);ar.position.y=.01;gp.add(ar);
  A(gp,new THREE.TorusGeometry(.8,.05,8,40).rotateX(Math.PI/2),M.gold,0,0,0);p.v={m}}
function makeWall(w){
  const dx=w.p2.x-w.p1.x,dz=w.p2.z-w.p1.z,len=Math.hypot(dx,dz),gp=new THREE.Group();
  gp.position.set((w.p1.x+w.p2.x)/2,0,(w.p1.z+w.p2.z)/2);gp.rotation.y=-Math.atan2(dz,dx);level.add(gp);
  const mat=std({color:0x8a8178,map:stoneMap.clone(),bumpMap:stoneBump,bumpScale:.05,roughness:.95});mat.map.needsUpdate=true;mat.map.repeat.set(len*1.2,1);
  A(gp,new THREE.BoxGeometry(len,.75,.38),mat,0,.375,0);
  const n=Math.max(2,Math.round(len/.45));for(let i=0;i<n;i+=2)A(gp,new THREE.BoxGeometry(len/n*.9,.2,.42),M.wall,-len/2+(i+.5)*len/n,.85,0);
}

/* roads */
let roads=[];
function ribbon(pts,w,y){const n=pts.length,pos=new Float32Array(n*6),uv=new Float32Array(n*4),idx=[];let acc=0;
  for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];let dx=b.x-a.x,dz=b.z-a.z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
    if(i)acc+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].z-pts[i-1].z);
    pos.set([pts[i].x-dz*w/2,y,pts[i].z+dx*w/2,pts[i].x+dz*w/2,y,pts[i].z-dx*w/2],i*6);uv.set([acc*1.6,1,acc*1.6,0],i*4);
    if(i)idx.push((i-1)*2,i*2,(i-1)*2+1,(i-1)*2+1,i*2,i*2+1)}
  const gm=new THREE.BufferGeometry();gm.setAttribute('position',new THREE.BufferAttribute(pos,3));gm.setAttribute('uv',new THREE.BufferAttribute(uv,2));gm.setIndex(idx);gm.computeVertexNormals();return gm}
function roadMesh(l){
  const gp=new THREE.Group(),c=new THREE.Color(TC[T[l.a].o]);
  const bm=new THREE.MeshBasicMaterial({color:0x140e0a,transparent:true,opacity:.5,depthWrite:false});
  const tx=roadTex.clone();tx.needsUpdate=true;
  const rm=std({map:tx,color:c,emissive:c,emissiveIntensity:.25,roughness:.55,transparent:true,opacity:.95,side:THREE.DoubleSide});
  const border=new THREE.Mesh(ribbon(l.path.pts,.5,.015),bm);gp.add(border);
  const road=new THREE.Mesh(ribbon(l.path.pts,.34,.03),rm);road.receiveShadow=true;gp.add(road);
  gp.userData={l,path:l.path,rm,o:T[l.a].o};level.add(gp);l.mesh=gp;roads.push(gp);
}
function killMesh(m){m.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose()}});level.remove(m)}

/* troops */
const MAXU=1500;
const troopB=new THREE.InstancedMesh(G.body3,std({roughness:.55}),MAXU),troopH=new THREE.InstancedMesh(G.head,M.skin,MAXU);
const troopM=new THREE.InstancedMesh(new THREE.SphereGeometry(.078,12,8,0,Math.PI*2,0,Math.PI/2),std({roughness:.35,metalness:.4}),MAXU);troopM.castShadow=true;troopM.frustumCulled=false;scene.add(troopM);
troopB.castShadow=troopH.castShadow=true;troopB.frustumCulled=troopH.frustumCulled=false;
{const c=new THREE.Color(1,1,1);for(let i=0;i<MAXU;i++){troopB.setColorAt(i,c);troopM.setColorAt(i,c)}}
scene.add(troopB,troopH);
const MAXK=400,MAXT=150;
const kB=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.1,.17,4,10),std({roughness:.4,metalness:.5}),MAXK),kH=new THREE.InstancedMesh(new THREE.SphereGeometry(.1,14,10),std({color:0xc9ced6,roughness:.25,metalness:.9}),MAXK),kS=new THREE.InstancedMesh(new THREE.BoxGeometry(.05,.24,.18).translate(.0,0,0),std({color:0xf0b232,roughness:.3,metalness:.8}),MAXK);
const tBd=new THREE.InstancedMesh(new THREE.BoxGeometry(.5,.18,.3),std({roughness:.45,metalness:.3}),MAXT),tCb=new THREE.InstancedMesh(new THREE.BoxGeometry(.17,.17,.27),std({color:0x1d2633,roughness:.15,metalness:.6}),MAXT),
  tWh=new THREE.InstancedMesh(new THREE.CylinderGeometry(.075,.075,.06,14).rotateX(Math.PI/2),std({color:0x16161a,roughness:.8}),MAXT*4),tGn=new THREE.InstancedMesh(new THREE.CylinderGeometry(.025,.03,.36,8).rotateZ(Math.PI/2).translate(.16,0,0),std({color:0x2d2d33,metalness:.9,roughness:.3}),MAXT),tGb=new THREE.InstancedMesh(new THREE.CylinderGeometry(.08,.09,.08,12),std({color:0x3a3f47,metalness:.8,roughness:.3}),MAXT);
for(const m of[kB,kH,kS,tBd,tCb,tWh,tGn,tGb]){m.castShadow=true;m.frustumCulled=false;m.count=0;scene.add(m)}
{const c=new THREE.Color(1,1,1);for(let i=0;i<MAXK;i++)kB.setColorAt(i,c);for(let i=0;i<MAXT;i++)tBd.setColorAt(i,c)}
const dmy=new THREE.Object3D(),dm2=new THREE.Object3D(),tcol=TC.map(c=>new THREE.Color(c)),ICE=new THREE.Color(0xbff0ff);
const bubG=new THREE.SphereGeometry(1,32,16),bubM=new THREE.MeshBasicMaterial({color:0x7dffa0,transparent:true,opacity:.18,blending:THREE.AdditiveBlending,depthWrite:false});

/* projection & input helpers */
const V=new THREE.Vector3();
const proj=(x,y,z)=>{V.set(x,y,z).project(cam);return{x:(V.x+1)/2*W,y:(1-V.y)/2*H}};
const PG=t=>{const w=W3(t);return proj(w.x,0,w.z)};
const PH=t=>{const w=W3(t);return proj(w.x,.75,w.z)};
const topY=t=>1.22*(t.type==='turret'?1.75:.3+(t.v?t.v.h:1)+1.72);
const PT=t=>{const w=W3(t);return proj(w.x,topY(t),w.z)};
let RS=30;const R=()=>RS;
const ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),ndc=new THREE.Vector2(),hv=new THREE.Vector3();
function ground(p){ndc.set(p.x/W*2-1,-(p.y/H)*2+1);ray.setFromCamera(ndc,cam);return ray.ray.intersectPlane(plane,hv)?{x:hv.x,z:hv.z}:null}

function fit(){
  const r=wrap.getBoundingClientRect();W=r.width;H=r.height;if(!W||!H)return;
  R3.setSize(W,H,false);const d=devicePixelRatio||1;fxc.width=W*d;fxc.height=H*d;g.setTransform(d,0,0,d,0,0);
  cam.aspect=W/H;const el=1.0,tg=camT;
  const place=D=>{cam.position.set(0,Math.sin(el)*D,Math.cos(el)*D+tg.z);cam.lookAt(tg);cam.updateProjectionMatrix();cam.updateMatrixWorld()};
  const ok=()=>{for(const x of[-BW/2-.5,BW/2+.5])for(const z of[-BD/2-.5,BD/2+.5])for(const y of[0,2.8]){V.set(x,y,z).project(cam);if(Math.abs(V.x)>.97||V.y>.84||V.y<-.95)return false}return true};
  let lo=4,hi=150;for(let k=0;k<32;k++){const m=(lo+hi)/2;place(m);ok()?hi=m:lo=m}
  place(hi);camBase.copy(cam.position);scene.fog.near=hi+6;scene.fog.far=hi+48;
  const a=proj(0,0,0),b=proj(.75,0,0);RS=Math.max(16,Math.hypot(a.x-b.x,a.y-b.y));
}
const ro=new ResizeObserver(fit);ro.observe(wrap);

{{LEVELS}}
/* ---------------- level ---------------- */
let toastT=0,tip='';
function toast(t){toastEl.textContent=t;toastEl.classList.add('on');toastT=4.5}
function genRandom(k,r,add){
  const bm=boss?1.6:1;
  add(.5,.95,1,15+5*S.up.start);
  if(mode==='surv')add(.2,.85,1,10);
  add(.5,.05,2,Math.round((k<=2?3:2+k*1.4)*bm));
  if(k>=4&&mode!=='surv')add(r()<.5?.06:.94,.33,3,Math.round((1+k*1.3)*bm));
  if(k>=6)add(.5,.5,0,8+k,'turret');
  const n=T.length+4+Math.min(k,7);let tries=0;
  const far=(x,y,m)=>T.every(t=>Math.hypot((t.x-x)*BW,(t.y-y)*BD)>m);
  while(T.length<n&&tries++<4000){const x=.06+r()*.88,y=.12+r()*.76;if(far(x,y,2.4))add(x,y,0,1+Math.floor(r()*(k===1?3:2+k*.8)))}
  if(k>=7)T.forEach(t=>{if(t.o===0&&t.type==='tower'&&r()<.3)t.kind=r()<.5?'fort':'barr'});if(boss)T[1].kind='fort';
  const pts=T.map(W3);
  const clearOf=(p1,p2,m)=>pts.every(p=>psd(p,p1,p2)>m)&&GATES.concat(WALLS).every(o=>psd(o.p1,p1,p2)>m*.8&&psd(o.p2,p1,p2)>m*.8&&psd(p1,o.p1,o.p2)>m*.8);
  if(k===2){
    const me=pts[0];let j=-1,bd=1e9;T.forEach((t,i)=>{if(t.o===0){const d=Math.hypot(pts[i].x-me.x,pts[i].z-me.z);if(d<bd){bd=d;j=i}}});
    if(j>=0){const q=pts[j],mx=(me.x+q.x)/2,mz=(me.z+q.z)/2,a=Math.atan2(q.z-me.z,q.x-me.x)+Math.PI/2;
      GATES.push({p1:{x:mx-Math.cos(a)*.85,z:mz-Math.sin(a)*.85},p2:{x:mx+Math.cos(a)*.85,z:mz+Math.sin(a)*.85},f:2})}
  }else if(k>=3){
    const ng=k>=7?2:1;tries=0;
    while(GATES.length<ng&&tries++<600){const x=(r()-.5)*(BW-2),z=(r()-.5)*(BD-4),a=r()*Math.PI,p1={x:x-Math.cos(a)*.85,z:z-Math.sin(a)*.85},p2={x:x+Math.cos(a)*.85,z:z+Math.sin(a)*.85};
      if(clearOf(p1,p2,1.5))GATES.push({p1,p2,f:k>=6&&r()<.5?3:2})}
  }
  if(k>=5){const nw=k>=9?2:1;tries=0;
    while(WALLS.length<nw&&tries++<800){const x=(r()-.5)*(BW-2.5),z=(r()-.2)*(BD*.45),a=(r()-.5)*1.2,l=2.6+r()*1.2,p1={x:x-Math.cos(a)*l/2,z:z-Math.sin(a)*l/2},p2={x:x+Math.cos(a)*l/2,z:z+Math.sin(a)*l/2};
      if(Math.abs(p1.x)<BW/2-.3&&Math.abs(p2.x)<BW/2-.3&&clearOf(p1,p2,1.2))WALLS.push({p1,p2})}}
  if(k>=12)T.forEach(t=>{if(t.o===0&&t.type==='tower'&&!t.kind&&r()<.15)t.kind='snip'});
  if(k>=9)T.forEach(t=>{if(t.o===0&&t.type==='tower'&&!t.kind&&r()<.18)t.kind=k>=14&&r()<.5?'gar':'arm'});
  if(k>=13){tries=0;const ptsP=T.map(W3);while(PADS.length<(k>=25?2:1)&&tries++<400){const q={x:(r()-.5)*(BW-2),z:(r()-.5)*(BD-4)};if(ptsP.every(p=>Math.hypot(p.x-q.x,p.z-q.z)>1.4)&&GATES.every(gt=>psd(q,gt.p1,gt.p2)>1.2))PADS.push(q)}}
  if(k>=20&&GATES.length)GATES[0].mv={a:1.1,s:.9};
}
function applyPal(p){boardTop.color.setHex(p.board);groundMat.color.setHex(p.ground);M.crystal.color.setHex(p.cry);M.crystal.emissive.setHex(p.cryE);M.leaf.color.setHex(p.leaf)}
function goalFor(k){if(mode==='surv'||k<2||k>40)return null;const i=k%4;
  if(i===0||(i===2&&!GATES.length)){const v=Math.round(70+k*1.5);return{t:'time',v,txt:'Win in under '+v+'s'}}
  if(i===1)return{t:'nolose',txt:'Win without losing a tower'};
  if(i===2){const v=15+k*2;return{t:'mult',v,txt:'Multiply '+v+' troops'}}
  return{t:'noab',txt:'Win without using abilities'}}
const goalOK=()=>goal&&(goal.t==='time'?playT<goal.v:goal.t==='nolose'?!lostAny:goal.t==='mult'?lc.mult>=goal.v:lc.ab===0);
function goalUI(){const e=$('goal');if(!goal||state==='menu'){e.className='';return}
  const ok=goalOK(),fail=!ok&&goal.t!=='mult';let x=goal.txt;
  if(goal.t==='time'&&ok)x+=' · '+Math.ceil(goal.v-playT)+'s left';if(goal.t==='mult')x+=' · '+Math.min(lc.mult,goal.v)+'/'+goal.v;
  e.textContent=(fail?'Goal missed: ':ok&&goal.t==='mult'?'Goal done: ':'Goal: ')+x;e.className='on'+(fail?' bad':ok&&goal.t==='mult'?' ok':'')}
function build(k){
  clearLevel();
  const r=rng(mode==='surv'?(Date.now()%99991)+1:k*9973+7);T=[];U=[];L=[];shots=[];fx=[];GATES=[];WALLS=[];PADS=[];aiT=0;sel=null;drag=null;cut=null;
  lc={cap:0,sent:0,mult:0,ab:0};wave=0;waveT=12;resetAb();intro=1;
  {const TH=[{bg:0x2a211c,sun:0xffdcaa,si:1.45,sp:[-7,18,9],h:.3,e:1.15},{bg:0x3a2216,sun:0xff9a55,si:1.4,sp:[-15,7,4],h:.22,e:1.1},{bg:0x0c1020,sun:0x9fb4ff,si:.6,sp:[-6,16,6],h:.14,e:1.3}],th=TH[k%4===0?2:k%4===3?1:0];
   scene.background.set(th.bg);scene.fog.color.set(th.bg);sun.color.set(th.sun);sun.intensity=th.si;sun.position.set(...th.sp);hemi.intensity=th.h;R3.toneMappingExposure=th.e}
  boss=mode!=='surv'&&k%5===0;playT=0;lostAny=false;combo=0;lastCap=-9;curves=mode==='surv'||k>=3;
  aiInt=mode==='surv'?2.4:(k<=2?3.4:Math.max(.75,3.2-k*.065))*(boss?.85:1);aiDelay=mode==='surv'?4:k===1?12:k===2?8:Math.max(2,9-k*.3);
  const add=(x,y,o,c,type='tower')=>T.push({x,y,o,c,type,acc:0,cd:0});
  const surv=mode==='surv',reg=surv?REGIONS[4]:regionOf(k);applyPal(reg.pal||REGIONS[k%4].pal);
  const D=surv?null:parseLevel(k);
  if(D){D.t.forEach(q=>{add(q.x,q.y,q.o,q.c,q.type);T[T.length-1].kind=q.kind});GATES=D.gates;WALLS=D.walls;PADS=D.pads}
  else genRandom(surv?8:k,r,add);
  T.forEach(makeTower);GATES.forEach(makeGate);WALLS.forEach(makeWall);PADS.forEach(makePad);
  goal=goalFor(k);
  $('lv').textContent=surv?'Survival':'Level '+k+(boss?' · Boss':'');
  const tips={1:'Drag from your blue tower to a grey one to capture it',2:'Send troops through the x2 gate to double them',3:'New: draw a curved path with your finger to steer troops through gates',4:'A second rival has joined the fight',5:'Boss level! Walls block paths, so curve around them. Towers at MAX can break through walls',6:'Capture the turret: it shoots enemy troops that pass by',7:'New towers: Forts take half damage, Barracks send troops faster',11:'Copperbelt Mines: rivals now gang up on your weakest tower',9:'Armories send armoured knights: 3x stronger than soldiers',14:'Garages build machine-gun trucks that shoot enemy troops',12:'Snipers shoot enemy troops from long range. Capture one!',21:'Victoria Falls: cross the river through the gates. Rivals can Boost',22:'Speed pads make troops march faster',31:'Luangwa Valley: rivals can raise Shields',33:'Some gates slide back and forth. Time your paths!',41:'Frontier: endless random battles'};
  tip=surv?'Survival: hold out against endless waves!':(tips[k]||(boss?'Boss level! Double coins if you win':''));if(goal&&!surv)tip=(tip?tip+'. ':'')+'Bonus goal: '+goal.txt;
  if(!surv)S.max=Math.max(S.max||1,k);
  state='play';$('ov').classList.remove('on');
}

function link(a,b,o,pts){
  const s=T[a];if(s.o!==o||a===b)return false;
  pts=pts||[W3(T[a]),W3(T[b])];
  if(blocked(pts)&&s.c<MAXC){if(o===1){msg={i:a,t:1.5,txt:'Wall! Reach MAX to break through'};SFX.deny()}return false}
  const ex=L.find(l=>l.a===a&&l.b===b);
  if(ex){if(o===1&&pts.length>2){ex.path=mkPath(pts);SFX.link();return true}return false}
  L=L.filter(l=>!(l.a===b&&l.b===a&&T[b].o===o));
  if(outs(a).length>=maxL(s)){if(o===1){msg={i:a,t:1,txt:'No free paths'};SFX.deny()}return false}
  L.push({a,b,s:0,path:mkPath(pts)});if(o===1)SFX.link();return true;
}

function capture(i,o){
  const t=T[i],prev=t.o;t.o=o;t.c=o===1?1+2*S.up.recruit:1;t.pop=.35;
  if(o===1){SFX.capMe();vib(25);S.st.cap++;lc.cap++;shake=Math.max(shake,5);const p0=PH(t);combo=playT-lastCap<1.8?combo+1:1;lastCap=playT;const gain=2+(combo>1?combo:0);addCoins(gain);coinsEl();
    fx.push({txt:'+'+gain,x:p0.x,y:p0.y-R()*1.4,t:1,c:'#ffd27a'});if(combo>1)fx.push({txt:'Combo x'+combo+'!',x:p0.x,y:p0.y-R()*2.3,t:1.2,c:'#fff',big:1})}
  else if(prev===1){SFX.capThem();vib([60,40,60]);S.st.lost++;lostAny=true;shake=Math.max(shake,8)}
  if(sel===i&&o!==1)sel=null;
  L=L.filter(l=>l.a!==i);
  const p=PH(t);burst(p.x,p.y,COL[o],22,170);burst(p.x,p.y,'#fff',8,120);ring(p.x,p.y,COL[o]);
}

/* ---------------- simulation ---------------- */
function update(dt){
  playT+=dt;
  for(const gt of GATES)if(gt.mv){if(!gt.mv.p1){gt.mv.p1=gt.p1;gt.mv.p2=gt.p2}const dx=gt.mv.p2.x-gt.mv.p1.x,dz=gt.mv.p2.z-gt.mv.p1.z,l=Math.hypot(dx,dz),o=Math.sin(playT*gt.mv.s)*gt.mv.a;gt.p1={x:gt.mv.p1.x+dx/l*o,z:gt.mv.p1.z+dz/l*o};gt.p2={x:gt.mv.p2.x+dx/l*o,z:gt.mv.p2.z+dz/l*o};if(gt.v){gt.v.gp.position.set(gt.v.c.x+dx/l*o,0,gt.v.c.z+dz/l*o)}}
  if(mode==='surv'){waveT-=dt;if(waveT<=0||(playT>3&&!T.some(t=>t.o>1)&&!U.some(u=>u.o>1)))nextWave()}S.st.time+=dt;tickAb(dt);
  for(const t of T){
  }
  T.forEach((t,i)=>{let o=outs(i);while(o.length>maxL(t)){const x=o.shift();L=L.filter(l=>l!==x)}});
  for(const l of L){const s=T[l.a];l.s+=dt;if(l.s>=sendIv(s)){l.s=0;const ty=uty(s);if(s.o===1){S.st.sent++;lc.sent++}U.push({a:l.a,b:l.b,o:s.o,p:l.path,d:0,ty,hp:UT[ty].hp})}}
  const born=[];
  for(const u of U){if(u.dead)continue;if(ab.freeze.t>0&&u.o!==1)continue;u.d+=SPEED*UT[u.ty||'s'].sp*(u.o===1?(1+.12*S.up.speed)*(ab.boost.t>0?2:1):(eab[u.o]&&eab[u.o].boost.t>0?2:1))*(u.x!==undefined&&PADS.some(p=>Math.abs(u.x-p.x)<.8&&Math.abs(u.z-p.z)<.8&&Math.hypot(u.x-p.x,u.z-p.z)<.8)?1.8:1)*dt}
  const grid=new Map();
  for(const u of U){if(u.dead)continue;const q=at(u.p,u.d);
    if(u.x!==undefined&&u.d>.3)for(let gi=0;gi<GATES.length;gi++){if((u.gm|0)&(1<<gi))continue;const gt=GATES[gi];
      if(segX({x:u.x,z:u.z},q,gt.p1,gt.p2)!==null||psd(q,gt.p1,gt.p2)<.28){u.gm=(u.gm|0)|(1<<gi);gt.flash=.3;if(u.o===1){SFX.gate();S.st.mult+=gt.f-1;lc.mult+=gt.f-1}
        for(let k=1;k<gt.f;k++)born.push({a:u.a,b:u.b,o:u.o,p:u.p,d:u.d-k*(u.ty==='t'?.45:.17),gm:u.gm,ty:u.ty,hp:UT[u.ty||'s'].hp})}}
    u.x=q.x;u.z=q.z;u.ang=q.ang;const k=((q.x+30)/.4|0)*1000+((q.z+30)/.4|0);let c=grid.get(k);if(!c)grid.set(k,c=[]);c.push(u);u.k=k}
  for(const b of born)U.push(b);
  for(const u of U){if(u.dead||u.d<.5||u.k===undefined)continue;
    for(let dx=-1;dx<=1&&!u.dead;dx++)for(let dz=-1;dz<=1&&!u.dead;dz++){const c=grid.get(u.k+dx*1000+dz);if(!c)continue;
      for(const v of c){if(v.dead||v.o===u.o||v.d<.5||(u.hc>0&&v.hc>0))continue;const a=UT[u.ty||'s'],b=UT[v.ty||'s'];if(Math.hypot(v.x-u.x,v.z-u.z)>=a.sz+b.sz)continue;
        u.hp=(u.hp??a.hp)-b.pw;v.hp=(v.hp??b.hp)-a.pw;u.hc=v.hc=.3;if(u.hp<=0)u.dead=1;if(v.hp<=0)v.dead=1;
        const p=proj((u.x+v.x)/2,.3,(u.z+v.z)/2);burst(p.x,p.y,'#fff',3,70);burst(p.x,p.y,'#ffcf6a',3,90);SFX.clash();if(u.dead)break}}}
  for(const u of U)if(u.hc>0)u.hc-=dt;
  for(const u of U){if(u.dead||u.ty!=='t'||u.x===undefined||u.d<.6)continue;u.gc=(u.gc||0)-dt;if(u.gc>0)continue;
    let best=null,bd=1.4;for(const v of U){if(v.dead||v.o===u.o||v.x===undefined)continue;const d=Math.hypot(v.x-u.x,v.z-u.z);if(d<bd){bd=d;best=v}}
    if(best){u.gc=.45;u.gang=Math.atan2(best.z-u.z,best.x-u.x);best.hp=(best.hp??UT[best.ty||'s'].hp)-1;if(best.hp<=0)best.dead=1;const a=proj(u.x,.55,u.z),q=proj(best.x,.25,best.z);shots.push({x1:a.x,y1:a.y,x2:q.x,y2:q.y,t:.1});SFX.mg()}}
  for(const t of T){const sn=t.kind==='snip';if(!(t.o&&(t.type==='turret'||sn)))continue;t.cd-=dt;if(t.cd>0)continue;
    const w=W3(t);let best=null,bd=sn?SNIPR:RANGE;for(const u of U){if(u.dead||u.o===t.o||u.x===undefined)continue;const d=Math.hypot(u.x-w.x,u.z-w.z);if(d<bd){bd=d;best=u}}
    if(best){t.ang=Math.atan2(best.z-w.z,best.x-w.x);const tip=sn?PT(t):proj(w.x+Math.cos(t.ang)*.95,.98,w.z+Math.sin(t.ang)*.95),q=proj(best.x,.2,best.z);
      shots.push({x1:tip.x,y1:tip.y,x2:q.x,y2:q.y,t:.15});burst(q.x,q.y,COL[best.o],5,90);best.hp=(best.hp??UT[best.ty||'s'].hp)-(sn?2:1);if(best.hp<=0)best.dead=1;t.cd=sn?1:.35;SFX.shot()}}
  const fwd=[];
  for(const u of U){if(u.dead||u.d<u.p.len)continue;u.dead=1;const t=T[u.b];
    if(t.o===u.o){const o=outs(u.b);if(o.length){const l=o[(t.rr=(t.rr||0)+1)%o.length];fwd.push({a:l.a,b:l.b,o:u.o,p:l.path,d:0,ty:u.ty,hp:UT[u.ty||'s'].hp})}else t.c=Math.min(MAXC,t.c+UT[u.ty||'s'].val)}
    else if((t.o===1&&ab.shield.t>0)||(t.o>1&&eab[t.o]&&eab[t.o].shield.t>0)){if(Math.random()<.4){const p=PH(t);burst(p.x,p.y,'#9dffb0',2,60)}}
    else{if(u.o===1||t.o===1)SFX.hit();if(Math.random()<.5){const p=PH(t);burst(p.x,p.y,COL[u.o],2,80)}const dm=UT[u.ty||'s'].dmg*(t.kind==='fort'?.5:1);t.c=Math.round((t.c-dm)*2)/2;if(u.ty==='t'){shake=Math.max(shake,3);const p=PH(t);burst(p.x,p.y,'#ffb347',10,140)}if(t.c<0)capture(u.b,u.o)}}
  U=U.filter(u=>!u.dead).concat(fwd);
  if(U.length>MAXU)U.length=MAXU;
  for(const s of shots)s.t-=dt;shots=shots.filter(s=>s.t>0);
  if(msg&&(msg.t-=dt)<=0)msg=null;
  if(playT>aiDelay){aiT+=dt;if(aiT>=aiInt){aiT=0;ai(2);ai(3)}}
  const alive=o=>T.some(t=>t.o===o)||U.some(u=>u.o===o);
  if(!alive(1))end(false);else if(mode!=='surv'&&!alive(2)&&!alive(3))end(true);
}

function aiRoute(s,i,j,smart){
  const A0=W3(s),B0=W3(T[j]),opts=[],brk=s.c>=MAXC,ok=p=>brk||!blocked(p),dl=wd(i,j);
  if(ok([A0,B0])){let b=0;for(const gt of GATES)if(segX(A0,B0,gt.p1,gt.p2)!==null)b+=1.5*gt.f;opts.push({pts:null,b,len:dl})}
  if(smart){
    for(const gt of GATES){const C={x:(gt.p1.x+gt.p2.x)/2,z:(gt.p1.z+gt.p2.z)/2},p=[A0,C,B0],len=Math.hypot(C.x-A0.x,C.z-A0.z)+Math.hypot(B0.x-C.x,B0.z-C.z);if(len<dl*1.7+1&&ok(p))opts.push({pts:p,b:1.6*gt.f,len})}
    if(!opts.length)for(const w of WALLS)for(const e of[w.p1,w.p2]){const mx=(w.p1.x+w.p2.x)/2,mz=(w.p1.z+w.p2.z)/2,dx=e.x-mx,dz=e.z-mz,l=Math.hypot(dx,dz)||1,D={x:e.x+dx/l*.9,z:e.z+dz/l*.9},p=[A0,D,B0];
      if(Math.abs(D.x)<BW/2&&ok(p))opts.push({pts:p,b:0,len:Math.hypot(D.x-A0.x,D.z-A0.z)+Math.hypot(B0.x-D.x,B0.z-D.z)})}
  }
  if(!opts.length)return null;opts.sort((a,b)=>(a.len/2-a.b)-(b.len/2-b.b));return opts[0];
}
function ai(o){
  const hard=mode==='surv'?wave:lvl,smart=hard>=8,gang=hard>=11,e=eab[o];
  if(e&&T.some(t=>t.o===o)){
    if((mode==='surv'?wave>=4:lvl>=21)&&e.boost.cd<=0&&Math.random()<.3&&L.some(l=>T[l.a].o===o&&T[l.b].o!==o)){e.boost.t=5;e.boost.cd=40;toast(NAME[o]+' used Boost!')}
    if((mode==='surv'?wave>=8:lvl>=31)&&e.shield.cd<=0&&T.some((t,j)=>t.o===o&&U.filter(u=>u.b===j&&u.o!==o).length>t.c)){e.shield.t=4;e.shield.cd=45;toast(NAME[o]+' raised a Shield!')}
  }
  let focus=-1;if(gang){let fb=1e9;T.forEach((t,j)=>{if(t.o===1){const ec=(t.kind==='fort'?2:1)*t.c;if(ec<fb){fb=ec;focus=j}}})}
  for(let i=0;i<T.length;i++){
    const s=T[i];if(s.o!==o)continue;
    const out=outs(i),inc=U.filter(u=>u.b===i&&u.o!==o).length;
    if(out.length&&s.c<3&&inc>0&&!smart){L=L.filter(l=>l.a!==i);continue}
    for(const l of out)if(T[l.b].o!==o&&T[l.b].c>s.c+12&&l.b!==focus)l.x=1;
    L=L.filter(l=>!l.x);
    if(outs(i).length>=maxL(s)||s.c<1||Math.random()<Math.max(.12,.65-hard*.015))continue;
    let best=-1,bs=1e9,br=null;
    for(let j=0;j<T.length;j++){
      if(j===i||L.some(l=>l.a===i&&l.b===j))continue;
      const t=T[j],rt=aiRoute(s,i,j,smart);if(!rt)continue;
      let sc=rt.len/2-rt.b;
      if(t.o===o){const th=U.filter(u=>u.b===j&&u.o!==o).length;if(th<t.c+2)continue;sc-=5}
      else{const ec=t.kind==='fort'?t.c*2:t.c,pw=s.kind==='arm'?3:s.kind==='gar'?4:1;if(ec>s.c*pw+15&&j!==focus)continue;sc+=ec*.4/pw;if(t.o===0)sc-=1;if(t.type==='turret'||t.kind==='snip')sc-=1.5;if(j===focus)sc-=3}
      if(sc<bs){bs=sc;best=j;br=rt}
    }
    if(best>=0)link(i,best,o,br.pts);
  }
}

/* ---------------- input ---------------- */
function hit(p){const r=R()*1.6;let best=-1,bd=r;T.forEach((t,i)=>{for(const q of[PH(t),PG(t)]){const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<bd){bd=d;best=i}}});return best}
function cross2(p1,p2,p3,p4){const d=(a,b,c)=>(c.x-a.x)*(b.y-a.y)-(c.y-a.y)*(b.x-a.x);return d(p3,p4,p1)*d(p3,p4,p2)<0&&d(p1,p2,p3)*d(p1,p2,p4)<0}
const pt=e=>{const r=fxc.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
function dragPath(a,b,trail){
  if(!curves)return null;const A0=W3(T[a]),B0=W3(T[b]);
  const mid=trail.filter(q=>Math.hypot(q.x-A0.x,q.z-A0.z)>.75&&Math.hypot(q.x-B0.x,q.z-B0.z)>.75);
  if(mid.length<2)return null;
  const dx=B0.x-A0.x,dz=B0.z-A0.z,l=Math.hypot(dx,dz)||1;let dev=0;for(const q of mid)dev=Math.max(dev,Math.abs((q.x-A0.x)*dz-(q.z-A0.z)*dx)/l);
  if(dev<.45)return null;
  const p=[A0];for(const q of mid){const z=p[p.length-1];if(Math.hypot(q.x-z.x,q.z-z.z)>.45)p.push(q)}p.push(B0);return smooth(p);
}
fxc.addEventListener('pointerdown',e=>{
  if(state!=='play')return;au();
  const p=pt(e),i=hit(p);fxc.setPointerCapture(e.pointerId);
  if(sel!==null&&i>=0&&i!==sel){link(sel,i,1);sel=null;return}
  if(i>=0&&T[i].o===1)drag={i,x:p.x,y:p.y,x0:p.x,y0:p.y,trail:[]};
  else cut={pts:[p]};
});
fxc.addEventListener('pointermove',e=>{
  const p=pt(e);
  if(drag){drag.x=p.x;drag.y=p.y;const q=ground(p);if(q){const z=drag.trail[drag.trail.length-1];if(!z||Math.hypot(q.x-z.x,q.z-z.z)>.2)drag.trail.push(q)}}
  else if(cut){
    const last=cut.pts[cut.pts.length-1],n0=L.length;
    L=L.filter(l=>{if(T[l.a].o!==1)return true;const pp=l.path.pts.map(q=>proj(q.x,0,q.z));for(let k=1;k<pp.length;k++)if(cross2(last,p,pp[k-1],pp[k]))return false;return true});
    if(L.length<n0)SFX.cut();
    cut.pts.push(p);if(cut.pts.length>24)cut.pts.shift();
  }
});
const up=e=>{
  if(drag){const q=pt(e),j=hit(q);
    if(j>=0&&j!==drag.i)link(drag.i,j,1,dragPath(drag.i,j,drag.trail));
    else if(Math.hypot(q.x-drag.x0,q.y-drag.y0)<12){sel=sel===drag.i?null:drag.i;if(sel!==null)SFX.select()}}
  drag=null;if(cut){if(cut.pts.length<3)sel=null;cut.fade=.25}
};
fxc.addEventListener('pointerup',up);fxc.addEventListener('pointercancel',up);

/* ---------------- effects ---------------- */
function burst(x,y,c,n,sp){for(let i=0;i<n;i++){const a=Math.random()*7,s=sp*(.3+Math.random());fx.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-sp*.3,t:.5+Math.random()*.4,c,s:2+Math.random()*3})}}
function ring(x,y,c){fx.push({ring:1,x,y,t:.5,c})}
function stepFx(dt){for(const f of fx){f.t-=dt;if(f.txt)f.y-=34*dt;else if(!f.ring){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=260*dt}}fx=fx.filter(f=>f.t>0)}

function rr(x,y,w,h,r){g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h)}
function label(txt,x,y,size,fill){g.font=`700 ${size}px Fredoka,system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=4;g.strokeStyle='#000b';g.strokeText(txt,x,y);g.fillStyle=fill;g.fillText(txt,x,y)}
function badge(x,y,txt,o,r){
  g.font=`700 ${Math.round(r*.62)}px Fredoka,system-ui,sans-serif`;
  const tw=g.measureText(txt).width+r*.55,h=r*.72;
  g.fillStyle='#00000066';rr(x-tw/2,y-h/2+2,tw,h,h/2);g.fill();
  g.fillStyle=DK[o];rr(x-tw/2,y-h/2,tw,h,h/2);g.fill();g.strokeStyle=LT[o]+'aa';g.lineWidth=1.5;g.stroke();
  g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,x,y+1);
}
function kindIcon(x,y,k,r){const s=r*.34;g.fillStyle=k==='fort'?'#6b4f2a':k==='snip'?'#7f1d1d':k==='arm'?'#4338ca':k==='gar'?'#334155':'#14532d';g.beginPath();g.arc(x,y,s+3,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=1.5;g.stroke();g.fillStyle='#fff';g.beginPath();
  if(k==='arm'){g.moveTo(x-s*.1,y+s*.6);g.lineTo(x-s*.1,y-s*.85);g.lineTo(x,y-s*1);g.lineTo(x+s*.1,y-s*.85);g.lineTo(x+s*.1,y+s*.6);g.closePath();g.fill();g.fillRect(x-s*.5,y+s*.2,s,s*.16);g.fillRect(x-s*.08,y+s*.36,s*.16,s*.5);return}
  if(k==='gar'){g.rect(x-s*.8,y-s*.3,s*1.0,s*.6);g.rect(x+s*.2,y-s*.05,s*.55,s*.35);g.fill();g.beginPath();g.arc(x-s*.45,y+s*.4,s*.2,0,7);g.arc(x+s*.45,y+s*.4,s*.2,0,7);g.fill();g.fillRect(x-s*.5,y-s*.55,s*.8,s*.12);return}
  if(k==='snip'){g.closePath();g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(x,y,s*.55,0,7);g.moveTo(x-s*.9,y);g.lineTo(x+s*.9,y);g.moveTo(x,y-s*.9);g.lineTo(x,y+s*.9);g.stroke();return}
  if(k==='fort'){g.moveTo(x,y-s*.8);g.lineTo(x+s*.7,y-s*.5);g.lineTo(x+s*.6,y+s*.2);g.lineTo(x,y+s*.85);g.lineTo(x-s*.6,y+s*.2);g.lineTo(x-s*.7,y-s*.5)}
  else{g.moveTo(x+s*.15,y-s*.85);g.lineTo(x-s*.5,y+s*.1);g.lineTo(x,y+s*.1);g.lineTo(x-s*.15,y+s*.85);g.lineTo(x+s*.5,y-s*.1);g.lineTo(x,y-s*.1)}g.closePath();g.fill()}
function polyline(pts,close){g.beginPath();pts.forEach((q,n)=>n?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.stroke()}

/* ---------------- render ---------------- */
function sync(dt){
  for(const t of T)syncTower(t);
  for(const l of L)if(!l.mesh||l.mesh.userData.path!==l.path||l.mesh.userData.o!==T[l.a].o){if(l.mesh){killMesh(l.mesh);roads=roads.filter(m=>m!==l.mesh)}roadMesh(l)}
  roads=roads.filter(m=>{const l=m.userData.l;if(L.includes(l)&&l.mesh===m){m.userData.rm.map.offset.x-=dt*1.4;return true}killMesh(m);return false});
  for(const p of PADS)if(p.v)p.v.m.opacity=.28+Math.sin(time*4)*.08;
  for(const gt of GATES){gt.flash=Math.max(0,(gt.flash||0)-dt);gt.v.pm.opacity=.28+gt.flash*1.6+Math.sin(time*3)*.05;gt.v.gem.rotation.y+=dt*1.5;gt.v.gem.position.y=1.62+Math.sin(time*2.5)*.06}
  let n=0,nk=0,nt=0;
  for(const u of U){if(u.x===undefined){const q=at(u.p,u.d);u.x=q.x;u.z=q.z;u.ang=q.ang}
    const vis=u.d>.55&&u.d<u.p.len-.5?1:.001,col=ab.freeze.t>0&&u.o!==1?ICE:tcol[u.o],ty=u.ty||'s';
    if(ty==='s'&&n<MAXU){const bob=RM?0:Math.abs(Math.sin(time*14+u.d*9))*.045;
      dmy.position.set(u.x,.25+bob,u.z);dmy.rotation.set(0,-u.ang,0);dmy.scale.setScalar(vis*1.7);dmy.updateMatrix();troopB.setMatrixAt(n,dmy.matrix);troopB.setColorAt(n,col);
      dmy.position.y=.56+bob;dmy.updateMatrix();troopH.setMatrixAt(n,dmy.matrix);dmy.position.y=.585+bob;dmy.updateMatrix();troopM.setMatrixAt(n,dmy.matrix);troopM.setColorAt(n,tcol[u.o]);n++}
    else if(ty==='k'&&nk<MAXK){const bob=RM?0:Math.abs(Math.sin(time*9+u.d*7))*.05;
      dmy.position.set(u.x,.36+bob,u.z);dmy.rotation.set(0,-u.ang,0);dmy.scale.setScalar(vis*1.5);dmy.updateMatrix();kB.setMatrixAt(nk,dmy.matrix);kB.setColorAt(nk,col);
      dmy.position.y=.78+bob;dmy.updateMatrix();kH.setMatrixAt(nk,dmy.matrix);
      dm2.position.set(u.x+Math.cos(u.ang)*.17-Math.sin(u.ang)*.1,.4+bob,u.z+Math.sin(u.ang)*.17+Math.cos(u.ang)*.1);dm2.rotation.set(0,-u.ang,0);dm2.scale.setScalar(vis*1.5);dm2.updateMatrix();kS.setMatrixAt(nk,dm2.matrix);nk++}
    else if(ty==='t'&&nt<MAXT){const ca=Math.cos(u.ang),sa=Math.sin(u.ang),S1=1.4*vis,rk=RM?0:Math.sin(time*20+u.d*5)*.01;
      const put=(m,i,dx,dy,dz,ry)=>{dmy.position.set(u.x+(dx*ca-dz*sa)*1.4,(dy+rk)*1.4,u.z+(dx*sa+dz*ca)*1.4);dmy.rotation.set(0,ry??-u.ang,0);dmy.scale.setScalar(S1);dmy.updateMatrix();m.setMatrixAt(i,dmy.matrix)};
      put(tBd,nt,0,.17,0);tBd.setColorAt(nt,col);put(tCb,nt,.2,.3,0);
      put(tWh,nt*4,.15,.08,.16);put(tWh,nt*4+1,.15,.08,-.16);put(tWh,nt*4+2,-.15,.08,.16);put(tWh,nt*4+3,-.15,.08,-.16);
      put(tGb,nt,-.08,.3,0);put(tGn,nt,-.08,.32,0,-(u.gang??u.ang));nt++}}
  troopB.count=troopH.count=troopM.count=n;kB.count=kH.count=kS.count=nk;tBd.count=tCb.count=tGn.count=tGb.count=nt;tWh.count=nt*4;
  for(const m of[troopB,troopH,troopM,kB,kH,kS,tBd,tCb,tWh,tGn,tGb]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
  const ie=RM?0:Math.max(0,intro)**2;intro-=dt/1.3;cam.position.copy(camBase).add(camOff.set(0,7*ie,-3.5*ie));cam.lookAt(camT);if(shake>0&&!RM){cam.position.x+=(Math.random()-.5)*shake*.03;cam.position.y+=(Math.random()-.5)*shake*.03}
}
function draw2d(){
  g.clearRect(0,0,W,H);const r=R();
  for(const[k,c]of[['freeze','143,227,255'],['boost','255,210,122'],['shield','125,255,160']])if(ab[k].t>0){const a=Math.min(1,ab[k].t)*.35,gr=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75);gr.addColorStop(0,`rgba(${c},0)`);gr.addColorStop(1,`rgba(${c},${a})`);g.fillStyle=gr;g.fillRect(0,0,W,H)}
  for(const gt of GATES){const p=proj((gt.p1.x+gt.p2.x)/2,1.95,(gt.p1.z+gt.p2.z)/2);label('x'+gt.f,p.x,p.y,Math.round(r*.75),gt.f===3?'#ffb347':'#7cf0ff')}
  if(sel!==null&&T[sel]){const p=PG(T[sel]);g.strokeStyle='#fff';g.lineWidth=3;g.setLineDash([8,6]);g.lineDashOffset=-time*30;g.beginPath();g.ellipse(p.x,p.y,r*1.3,r*.6,0,0,7);g.stroke();g.setLineDash([])}
  if(lvl===1&&state==='play'&&!L.some(l=>T[l.a].o===1)&&!drag&&sel===null){
    const i0=T.findIndex(t=>t.o===1);let j0=-1,bd=1e9;T.forEach((t,j)=>{if(i0>=0&&t.o===0&&t.c<T[i0].c){const d=wd(i0,j);if(d<bd){bd=d;j0=j}}});
    if(i0>=0&&j0>=0){const a=PH(T[i0]),b=PH(T[j0]),k=(time*.6)%1,hx=a.x+(b.x-a.x)*k,hy=a.y+(b.y-a.y)*k;
      g.setLineDash([4,10]);g.strokeStyle='#ffffffcc';g.lineWidth=3;polyline([a,b]);g.setLineDash([]);
      g.fillStyle='#fff';g.beginPath();g.arc(hx,hy,12,0,7);g.fill();g.fillStyle='#2563eb';g.beginPath();g.arc(hx,hy,5,0,7);g.fill();
      label('Drag to capture',(a.x+b.x)/2,(a.y+b.y)/2-20,15,'#fff')}
  }
  if(drag){
    const a=PH(T[drag.i]),j=hit(drag),ok=j>=0&&j!==drag.i;
    let pts=[a];
    if(curves&&drag.trail.length>1){for(const q of drag.trail)pts.push(proj(q.x,.05,q.z))}
    pts.push(ok?PH(T[j]):{x:drag.x,y:drag.y});
    const wpts=ok?(dragPath(drag.i,j,drag.trail)||[W3(T[drag.i]),W3(T[j])]):null,bad=wpts&&blocked(wpts)&&T[drag.i].c<MAXC;
    g.setLineDash([12,9]);g.lineDashOffset=-time*60;g.strokeStyle=bad?'#ff6b6b':'#fff';g.lineWidth=5;g.lineCap='round';g.lineJoin='round';polyline(pts);g.setLineDash([]);
    const b=pts[pts.length-1];g.fillStyle='#fff';g.beginPath();g.arc(b.x,b.y,6,0,7);g.fill();
    if(ok){const q=PG(T[j]);g.beginPath();g.ellipse(q.x,q.y,r*1.3+Math.sin(time*8)*3,r*.6,0,0,7);g.strokeStyle=T[j].o===1?'#8fb7ff':'#ff8a8a';g.lineWidth=3;g.stroke()}
  }
  for(const s of shots){const a=s.t/.15;g.strokeStyle=`rgba(255,240,200,${a})`;g.lineWidth=4;polyline([{x:s.x1,y:s.y1},{x:s.x2,y:s.y2}]);g.fillStyle=`rgba(255,200,80,${a})`;g.beginPath();g.arc(s.x2,s.y2,7*a+2,0,7);g.fill()}
  T.forEach((t,i)=>{const p=PT(t);badge(p.x,p.y,t.c>=MAXC?'MAX':String(Math.ceil(t.c)),t.o,r);if(t.kind)kindIcon(p.x-r*.95,p.y,t.kind,r);
    if(t.o){const n=maxL(t),used=outs(i).length;for(let s=0;s<n;s++){g.beginPath();g.arc(p.x+(s-(n-1)/2)*12,p.y+r*.62,4,0,7);g.fillStyle=s<used?'#fff':'#00000088';g.fill();g.strokeStyle='#ffffffaa';g.lineWidth=1.2;g.stroke()}}
    if(msg&&msg.i===i){const q=PG(t);label(msg.txt,q.x,q.y+r*1.1,14,'#fff')}});
  for(const f of fx){
    if(f.txt){g.globalAlpha=Math.min(1,f.t*1.5);label(f.txt,f.x,f.y,f.big?22:18,f.c);g.globalAlpha=1;continue}
    if(f.ring){const k=1-f.t/.5;g.strokeStyle=f.c;g.globalAlpha=1-k;g.lineWidth=5;g.beginPath();g.ellipse(f.x,f.y+r*.5,r*(.6+k*2.2),r*(.3+k*1.1),0,0,7);g.stroke();g.globalAlpha=1}
    else{g.globalAlpha=Math.min(1,f.t*2);g.fillStyle=f.c;g.fillRect(f.x-f.s/2,f.y-f.s/2,f.s,f.s);g.globalAlpha=1}
  }
  if(cut){g.lineCap='round';g.strokeStyle='#fff';g.globalAlpha=cut.fade!==undefined?Math.max(0,cut.fade/.25):1;
    cut.pts.forEach((q,n)=>{if(!n)return;const a=cut.pts[n-1];g.lineWidth=1+n/cut.pts.length*5;polyline([a,q])});g.globalAlpha=1}
}

/* ---------------- survival ---------------- */
function startSurvival(){au();mode='surv';$('menu').classList.remove('on');$('pg').classList.remove('on');build(0);showTip();menuFrom='play'}
function nextWave(){
  wave++;waveT=Math.max(16,30-wave);aiInt=Math.max(.6,2.4-wave*.12);const owner=wave%2?2:3;
  const neu=T.map((t,i)=>i).filter(i=>T[i].o===0).sort((a,b)=>T[a].y-T[b].y);
  const n=Math.min(neu.length,1+Math.floor(wave/3));const flip=[];
  for(let k=0;k<n;k++)flip.push(neu[k]);
  if(!flip.length){const mine=T.map((t,i)=>i).filter(i=>T[i].o===1).sort((a,b)=>T[a].c-T[b].c);if(mine.length>1)flip.push(mine[0])}
  for(const i of flip){const t=T[i];t.o=owner;t.c=6+wave*3;t.pop=.35;L=L.filter(l=>l.a!==i&&!(l.b===i&&T[l.a].o===owner));const p=PH(t);burst(p.x,p.y,COL[owner],18,150);ring(p.x,p.y,COL[owner])}
  T.forEach(t=>{if(t.o>1)t.c=Math.min(MAXC,t.c+wave*2)});
  toast('Wave '+wave+'!');$('lv').textContent='Survival · Wave '+wave;SFX.capThem();vib(40);shake=Math.max(shake,6);
}
function survEnd(){
  state='lost';sel=null;drag=null;SFX.lose();
  const st=S.st,score=wave*100+lc.cap*10+Math.round(playT),prev=st.survBest||0,nb=score>prev,earn=wave*8+lc.cap;
  st.survBest=Math.max(prev,score);st.survGames=(st.survGames||0)+1;st.survWaves=Math.max(st.survWaves||0,wave);addCoins(earn);save();dotUI();coinsEl();setTimeout(()=>SFX.coin(),700);
  oh.textContent='Survived '+wave+' wave'+(wave===1?'':'s');$('st').innerHTML=`<div class="score"><small>Score</small><b>${n0(score)}</b><small>${nb?'New best!':'Best '+n0(st.survBest)}</small></div>`;
  op.textContent=`+${earn} coins · ${Math.round(playT)}s · ${lc.cap} captured`;go.textContent='Play again';
  $('shop').classList.remove('open');shop();ov.classList.add('on');go.focus();
}

/* ---------------- end screen & shop ---------------- */
const ov=$('ov'),oh=$('oh'),op=$('op'),go=$('go');
function end(win){
  if(state!=='play')return;
  if(mode==='surv'){survEnd();return}state=win?'won':'lost';sel=null;drag=null;win?SFX.win():SFX.lose();
  let stars=0,earn;
  if(win){stars=playT<75&&!lostAny?3:playT<140?2:1;streak++;earn=Math.round((20+lvl*5+stars*10)*(boss?2:1)*(1+Math.min(streak-1,5)*.1));S.stars[lvl]=Math.max(S.stars[lvl]||0,stars)}
  else{streak=0;earn=5+lvl}
  const st=S.st;st.games++;win?st.wins++:st.losses++;st.bestStreak=Math.max(st.bestStreak,streak);
  if(win){if(!st.fastest||playT<st.fastest)st.fastest=Math.round(playT);if(boss)st.boss++}
  st.hist.push({l:lvl,w:win?1:0,t:Math.round(playT),s:stars});if(st.hist.length>20)st.hist.shift();
  if(win&&!RM)for(let i=0;i<150;i++)fx.push({x:W*(.2+Math.random()*.6),y:-10,vx:(Math.random()-.5)*260,vy:Math.random()*120,t:1.8+Math.random(),c:['#ffd27a','#4a8cff','#ff6b6b','#7dffa0','#ffffff','#c084fc'][i%6],s:5+Math.random()*4});
  let gtxt='';if(win&&goal&&goalOK()){gtxt=S.goal[lvl]?' · Goal complete':' · Goal complete! +25';if(!S.goal[lvl]){S.goal[lvl]=1;earn+=25}}
  addCoins(earn);for(const a of ACH)if(a.v()>=a.g&&!S.ach[a.id]&&!S.seen[a.id]){S.seen[a.id]=1;setTimeout(()=>toast('Achievement unlocked: '+a.n+'. Claim it in Stats'),900)}
  save();dotUI();coinsEl();setTimeout(()=>SFX.coin(),700);
  oh.textContent=win?(boss?'Boss defeated!':'Level '+lvl+' cleared'):'Towers lost';
  $('st').innerHTML=win?[0,1,2].map(i=>`<i class="${i<stars?'on':''}" style="animation-delay:${.2+i*.25}s">★</i>`).join(''):'';
  op.textContent=win?`+${earn} coins${gtxt} · ${Math.round(playT)}s · ${lc.cap} captured${lc.mult?' · '+lc.mult+' multiplied':''}${streak>1?' · '+streak+' wins in a row':''}${stars<3?' · Win faster without losing a tower for 3 stars':''}`:`+${earn} coins. Buy upgrades and try again.`;
  go.textContent=win?'Next level':'Try again';
  $('shop').classList.remove('open');shop();
  ov.classList.add('on');go.focus();
}
{{SHOP}}
function coinsEl(){$('co').textContent=S.coins;const w=$('cw');w.classList.remove('bump');void w.offsetWidth;w.classList.add('bump')}
go.addEventListener('click',()=>{au();if(mode==='surv'){startSurvival();return}if(state==='won'){lvl++;save()}build(lvl);showTip()});
$('rs').addEventListener('click',()=>{au();if(state==='menu')return;if(mode==='surv'){startSurvival();return}build(lvl);showTip()});
const mu=$('mu');mu.classList.toggle('off',muted);
mu.addEventListener('click',()=>{muted=!muted;mu.classList.toggle('off',muted);au();try{localStorage.setItem('towerlink-mute',muted?'1':'0')}catch(e){}if(!muted)SFX.select()});

/* ---------------- strength bar ---------------- */
let sbT=0;const segs=[1,2,3].map(o=>{const d=document.createElement('div');d.className='sg';d.style.background=`linear-gradient(${LT[o]},${COL[o]} 45%,${DK[o]})`;$('sbi').append(d);return d});
function strength(){const tot=[0,0,0,0];for(const t of T)tot[t.o]+=Math.max(0,t.c);for(const u of U)tot[u.o]+=UT[u.ty||'s'].val;
  const sum=tot[1]+tot[2]+tot[3]||1;segs.forEach((d,k)=>{const v=tot[k+1],pc=Math.round(v/sum*100);d.style.display=v>0?'flex':'none';d.style.flexGrow=v;d.textContent=pc>=8?pc+'%':''})}


/* ---------------- abilities, speed ---------------- */
SFX.freeze=()=>{noise(.4,.2,5000);[1200,900,700].forEach((f,i)=>tone(f,.2,'sine',.08,.7,i*.05))};
SFX.boost=()=>[400,600,900].forEach((f,i)=>tone(f,.15,'sawtooth',.05,1.3,i*.05));
SFX.shield=()=>[523,784,1047].forEach((f,i)=>tone(f,.4,'sine',.09,0,i*.04));
function tickAb(dt){for(const k in ab){const a=ab[k];a.t=Math.max(0,a.t-dt);a.cd=Math.max(0,a.cd-dt)}for(const o in eab)for(const k in eab[o]){const a=eab[o][k];a.t=Math.max(0,a.t-dt);a.cd=Math.max(0,a.cd-dt)}}
const abBtns=[...document.querySelectorAll('.ab')];
abBtns.forEach(b=>b.addEventListener('click',()=>{au();const k=b.dataset.k,a=ab[k],d=AB[k];
  if(lvl<d.lv){toast(b.querySelector('.lb').textContent+' unlocks at level '+d.lv);return}
  if(state!=='play'||a.cd>0)return;a.t=d.dur;a.cd=d.cd;S.st.ab++;lc.ab++;SFX[k]();shake=Math.max(shake,3)}));
function abUI(){for(const b of abBtns){const k=b.dataset.k,a=ab[k],d=AB[k];b.classList.toggle('lock',lvl<d.lv);b.classList.toggle('on',a.t>0);b.style.setProperty('--p',(a.cd/d.cd*100).toFixed(1)+'%')}}
$('spd').addEventListener('click',()=>{au();spd=spd===1?2:1;$('spd').textContent=spd+'x';SFX.select()});

/* ---------------- stats dashboard ---------------- */
const starsTotal=()=>Object.values(S.stars).reduce((a,b)=>a+b,0);
const ACH=[
  {id:'win1',n:'First victory',d:'Win a level',g:1,v:()=>S.st.wins,c:20},
  {id:'cap50',n:'Conqueror',d:'Capture 50 towers',g:50,v:()=>S.st.cap,c:60},
  {id:'cap300',n:'Warlord',d:'Capture 300 towers',g:300,v:()=>S.st.cap,c:200},
  {id:'mult200',n:'Multiplier',d:'Multiply 200 troops through gates',g:200,v:()=>S.st.mult,c:60},
  {id:'mult2k',n:'Army factory',d:'Multiply 2,000 troops',g:2000,v:()=>S.st.mult,c:200},
  {id:'stars15',n:'Star collector',d:'Earn 15 stars',g:15,v:starsTotal,c:80},
  {id:'streak5',n:'Hot streak',d:'Win 5 levels in a row',g:5,v:()=>S.st.bestStreak,c:80},
  {id:'boss1',n:'Boss slayer',d:'Beat a boss level',g:1,v:()=>S.st.boss,c:100},
  {id:'fast',n:'Lightning war',d:'Win a level in under 40 seconds',g:1,v:()=>S.st.fastest&&S.st.fastest<40?1:0,c:60},
  {id:'ab20',n:'Power player',d:'Use 20 abilities',g:20,v:()=>S.st.ab,c:50},
  {id:'goal10',n:'Medal hunter',d:'Complete 10 bonus goals',g:10,v:()=>Object.keys(S.goal).length,c:120},
  {id:'surv10',n:'Survivor',d:'Reach wave 10 in Survival',g:10,v:()=>S.st.survWaves||0,c:150},
  {id:'region',n:'Explorer',d:'Reach Victoria Falls (level 21)',g:21,v:()=>S.max||1,c:100},
];
const dstr=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
function dailyInfo(){const now=new Date(),t=dstr(now);if(S.daily.last===t)return null;now.setDate(now.getDate()-1);const day=S.daily.last===dstr(now)?Math.min(S.daily.day+1,7):1;return{day,coins:20*day}}
const claimable=()=>!!dailyInfo()||ACH.some(a=>a.v()>=a.g&&!S.ach[a.id]);
function dotUI(){const c=claimable();$('dot').classList.toggle('on',c);$('mdot').classList.toggle('on',c)}
function fmtT(s){s=Math.round(s);return s>=3600?Math.floor(s/3600)+'h '+Math.floor(s%3600/60)+'m':s>=60?Math.floor(s/60)+'m '+s%60+'s':s+'s'}
const n0=x=>x.toLocaleString('en-US');
function renderDash(){
  const st=S.st,di=dailyInfo(),wr=st.games?Math.round(st.wins/st.games*100):0,best=Math.max(lvl-1,...Object.keys(S.stars).map(Number),0);
  const K=[['Win rate',wr+'%'],['Levels cleared',n0(best)],['Total stars',n0(starsTotal())],['Towers captured',n0(st.cap)],['Towers lost',n0(st.lost)],['Troops sent',n0(st.sent)],['Troops multiplied',n0(st.mult)],['Best win streak',n0(st.bestStreak)],['Fastest win',st.fastest?st.fastest+'s':'–'],['Bosses beaten',n0(st.boss)],['Abilities used',n0(st.ab)],['Bonus goals',n0(Object.keys(S.goal).length)],['Best survival',st.survBest?n0(st.survBest)+' pts':'–'],['Coins earned',n0(st.coins)],['Time played',fmtT(st.time)]];
  const mx=Math.max(30,...st.hist.map(h=>h.t));
  const top=Math.max(best,lvl);
  $('dbody').innerHTML=
   (di?`<div class="daily"><div><b>Daily reward · day ${di.day}</b><small>Come back every day: up to ${20*7} coins on day 7</small></div><button data-daily>Claim ${di.coins}</button></div>`
      :`<div class="daily done"><div><b>Daily reward claimed</b><small>Day ${S.daily.day} streak. Come back tomorrow for more</small></div></div>`)+
   `<div class="kp"><div class="k big"><span>Games played</span><b>${n0(st.games)}</b> <span>${n0(st.wins)} won · ${n0(st.losses)} lost</span></div>${K.map(([a,b])=>`<div class="k"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`+
   `<h3>Recent games</h3><div class="hist">${st.hist.length?st.hist.map(h=>`<i title="Level ${h.l}: ${h.w?'won':'lost'} in ${h.t}s" style="height:${Math.max(8,h.t/mx*100)}%;background:${h.w?'#22a06b':'#e5484d'}"></i>`).join(''):'<p>Play a level to see your history</p>'}</div>
    <div class="lg"><span><i style="background:#22a06b"></i>Won</span><span><i style="background:#e5484d"></i>Lost</span><span>Bar height = time taken</span></div>`+
   `<h3>Level stars</h3><div class="lvls">${Array.from({length:top},(_,i)=>{const n=S.stars[i+1]||0;return `<div class="lvc">Level ${i+1}<b class="${n?'':'no'}">${'★'.repeat(n)+'☆'.repeat(3-n)}</b></div>`}).join('')}</div>`+
   `<h3>Achievements</h3><div class="ach">${ACH.map((a,i)=>{const v=Math.min(a.v(),a.g),done=S.ach[a.id];return `<div class="a ${done?'done':''}"><div><b>${a.n}</b><small>${a.d} · ${n0(v)}/${n0(a.g)}</small><div class="pb"><i style="width:${v/a.g*100}%"></i></div></div>${done?'<span>Claimed</span>':`<button data-a="${i}" ${v<a.g?'disabled':''}><span class="coin"></span> ${a.c}</button>`}</div>`}).join('')}</div>`;
}
let before='play';
function openDash(){au();before=state;if(state==='play')state='paused';renderDash();$('dash').classList.add('on')}
function closeDash(){$('dash').classList.remove('on');if(state==='paused')state=before}
$('stb').addEventListener('click',openDash);$('dx').addEventListener('click',closeDash);
$('dbody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-daily')){const di=dailyInfo();if(!di)return;S.daily={last:dstr(new Date()),day:di.day};addCoins(di.coins)}
  else{const a=ACH[+b.dataset.a];if(!a||S.ach[a.id]||a.v()<a.g)return;S.ach[a.id]=1;addCoins(a.c)}
  SFX.coin();save();coinsEl();dotUI();renderDash()});


/* ---------------- home menu & pages ---------------- */
let menuFrom='fresh';
function showTip(){if(tip)toast(tip)}
function showMenu(first){
  if(!first)menuFrom=state;state='menu';drag=null;sel=null;
  $('ov').classList.remove('on');$('dash').classList.remove('on');$('pg').classList.remove('on');
  const next=menuFrom==='won'?lvl+1:lvl;
  $('play').textContent=menuFrom==='play'?(mode==='surv'?'Continue survival':'Continue level '+lvl):'Play level '+(mode==='surv'?lvl:next);
  $('sbest').textContent=S.st.survBest?'Best '+n0(S.st.survBest):'Endless waves';
  $('chips').innerHTML=`<span>${regionOf(mode==='surv'?lvl:next).n}</span><span class="st">★ ${starsTotal()}</span><span><span class="coin"></span> ${n0(S.coins)}</span>`;
  dotUI();$('menu').classList.add('on');
}
function playNow(){au();$('menu').classList.remove('on');
  if(menuFrom==='play'||menuFrom==='fresh'){state='play';if(menuFrom==='fresh')showTip();menuFrom='play';return}
  if(mode==='surv'){mode='camp';build(lvl);showTip();return}
  if(menuFrom==='won'){lvl++;save()}build(lvl);showTip()}
$('play').addEventListener('click',playNow);
$('hm').addEventListener('click',()=>{au();if(state!=='menu')showMenu()});
const HELP=[
 ['#2563eb','1','Goal','Capture every red and yellow tower. Grey towers are neutral and easy to grab.'],
 ['#22a06b','➜','Send troops','Drag from your blue tower to another tower, or tap your tower then the target. Troops attack enemy and grey towers, and reinforce your own.'],
 ['#e5484d','✂','Cut a path','Swipe across one of your paths to stop sending troops that way.'],
 ['#7c3aed','▲','Towers grow','Towers do not grow on their own: they grow only when they receive troops from your other towers. Sending is free and never lowers a tower. At 10 and 25 troops towers grow taller, send faster and can run more paths. They fill up to 50 (MAX).'],
 ['#e5484d','⚔','Troop battles','Troops of different colours fight when they meet. Soldiers have 1 hit point, knights 3 and trucks 8, so stronger units survive clashes.'],
 ['#4338ca','†','Armory','Sends armoured knights: slower, but 3x stronger. Each knight does 3 damage and adds 3 troops to your own towers.'],
 ['#334155','▣','Garage','Builds machine-gun trucks every few seconds. Trucks shoot enemy troops as they drive, take 8 hits, and do 6 damage to towers.'],
 ['#0ea5e9','⇢','Pass-through','Troops that reach your own tower are passed on along its paths, on top of what it sends.'],
 ['#06b6d4','×2','Gates','Troops that march through an x2 or x3 gate are multiplied. Gates appear from level 2.'],
 ['#f59e0b','∿','Curved paths','From level 3, draw your path with your finger to steer through gates and around walls. Redraw a path to reshape it.'],
 ['#78716c','▬','Walls','From level 5, walls block paths. Curve around them, or wait until a tower reaches MAX (50): MAX towers can send troops straight through walls.'],
 ['#7f1d1d','⌖','Snipers','From level 12, sniper towers shoot enemy troops from long range. Capture them to protect your paths.'],
 ['#16a34a','»','Speed pads and sliding gates','Speed pads make troops march faster. Some gates slide back and forth, so time your paths.'],
 ['#f59e0b','✓','Bonus goals','Most levels have a bonus goal. Complete it for a gold medal and 25 extra coins.'],
 ['#7c3aed','∞','Survival','Hold out against endless waves of rivals. Every wave adds enemy towers. Beat your best score.'],
 ['#64748b','◎','Turret','From level 6, a turret shoots enemy troops in its ring. Capture it to make it fire for you.'],
 ['#0891b2','❄','Abilities','Freeze stops enemy troops, Boost doubles your troop speed, Shield protects your towers. Each recharges after use.'],
 ['#ca8a04','★','Coins and stars','Earn coins for captures, combos and wins. Win fast without losing a tower for 3 stars. Bosses every 5th level pay double.'],
 ['#6b4f2a','◆','Forts and Barracks','From level 7, Forts (shield badge) take only half damage, and Barracks (bolt badge) send troops almost twice as fast.'],
 ['#1e40af','▮','Strength bar','The bar at the top shows each colour\'s share of all troops on the map.'],
];
function page(k){au();const b=$('pgb');let t='';
  if(k==='stats'){openDash();return}
  if(k==='help'){t='How to play';b.innerHTML='<div class="hp">'+HELP.map(([c,i,h,p])=>`<section><i style="background:${c}">${i}</i><div><b>${h}</b><p>${p}</p></div></section>`).join('')+'</div>'}
  if(k==='surv'){startSurvival();return}
  if(k==='levels'){t='World map';const mx=Math.max(S.max||1,lvl);
    b.innerHTML=REGIONS.map(g=>{const lock=g.from>mx;
      if(g.to>1e6)return `<div class="reg ${lock?'lk':''}" style="--c:${g.col}"><div class="rh"><b>${g.n}</b><small>${lock?'Unlocks after level 40':g.d}</small></div>${lock?'':`<button class="fbtn" data-l="${Math.max(41,mx)}">Play level ${Math.max(41,mx)}</button>`}</div>`;
      let st=0,md=0;for(let n=g.from;n<=g.to;n++){st+=S.stars[n]||0;md+=S.goal[n]?1:0}
      return `<div class="reg ${lock?'lk':''}" style="--c:${g.col}"><div class="rh"><b>${g.n}</b><small>${lock?'Unlocks at level '+g.from:g.d}</small><span>★ ${st}/30<br>${md} medal${md===1?'':'s'}</span></div><div class="nodes">${Array.from({length:10},(_,i)=>{const n=g.from+i,s=S.stars[n]||0;return `<button data-l="${n}" class="nd ${n===lvl&&mode!=='surv'?'cur':''} ${n%5===0?'boss':''}" ${n>mx?'disabled':''}><b>${n}</b><small>${n>mx?'':'★'.repeat(s)+'☆'.repeat(3-s)}</small>${S.goal[n]?'<i class="md"></i>':''}</button>`}).join('')}</div></div>`}).join('')}
  if(k==='upgrades'){t='Upgrades';b.innerHTML=`<p class="pcoins"><span class="coin"></span> ${n0(S.coins)} coins</p><div class="shopbox"></div>`;shop()}
  if(k==='settings'){t='Settings';b.innerHTML=`<div class="set">
    <div><span><b>Sound</b><small>Effects and music cues</small></span><button data-s="sound" class="${muted?'':'on'}">${muted?'Off':'On'}</button></div>
    <div><span><b>Music</b><small>Background music</small></span><button data-s="music" class="${S.music===false?'':'on'}">${S.music===false?'Off':'On'}</button></div>
    <div><span><b>Vibration</b><small>Buzz when towers change hands</small></span><button data-s="vib" class="${S.vib===false?'':'on'}">${S.vib===false?'Off':'On'}</button></div>
    <div><span><b>Graphics</b><small>Use Low if the game feels slow</small></span><button data-s="gfx" class="${S.gfx==='low'?'':'on'}">${S.gfx==='low'?'Low':'High'}</button></div>
    <div><span><b>Game speed</b><small>Speed up battles</small></span><button data-s="spd" class="${spd>1?'on':''}">${spd}x</button></div>
    <div><span><b>About</b><small>Tower Link, created by Trust Muhau Mwendabai. Made in Zambia</small></span></div>
    <div><span><b>Reset progress</b><small>Start again from level 1. Removes coins, upgrades and stats</small></span><button data-s="reset" class="danger">Reset</button></div></div>`}
  $('pgt').textContent=t;$('pg').classList.add('on');
}
document.querySelectorAll('#menu [data-p]').forEach(b=>b.addEventListener('click',()=>page(b.dataset.p)));
$('pgx').addEventListener('click',()=>{$('pg').classList.remove('on');if(state==='menu')showMenu(true)});
$('pgb').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.l){mode='camp';lvl=+b.dataset.l;save();$('pg').classList.remove('on');$('menu').classList.remove('on');build(lvl);showTip();return}
  const k=b.dataset.s;if(!k)return;
  if(k==='sound'){muted=!muted;$('mu').classList.toggle('off',muted);try{localStorage.setItem('towerlink-mute',muted?'1':'0')}catch(e){}}
  if(k==='music'){S.music=S.music===false;save()}
  if(k==='vib'){S.vib=S.vib===false;save();vib(30)}
  if(k==='gfx'){S.gfx=S.gfx==='low'?'high':'low';save();applyGfx();fit()}
  if(k==='spd'){spd=spd===1?2:1;$('spd').textContent=spd+'x'}
  if(k==='reset'){if(b.dataset.c!=='1'){b.dataset.c='1';b.textContent='Tap again';return}
    try{localStorage.removeItem('towerlink-save')}catch(e){}S={lvl:1,coins:0,up:{start:0,prod:0,speed:0,recruit:0},stars:{},goal:{},st:{games:0,wins:0,losses:0,cap:0,lost:0,sent:0,mult:0,bestStreak:0,fastest:0,boss:0,coins:0,time:0,ab:0,hist:[],survBest:0,survGames:0},daily:{last:'',day:0},ach:{},seen:{}};mode='camp';
    lvl=1;streak=0;save();coinsEl();build(1);menuFrom='fresh';$('pg').classList.remove('on');showMenu(true);return}
  SFX.select();page('settings')});
function applyGfx(){const low=S.gfx==='low';R3.setPixelRatio(low?1:Math.min(1.75,devicePixelRatio||1));sun.castShadow=!low}


/* ---------------- music, haptics, phone ---------------- */
function vib(p){if(S.vib===false)return;try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}
const mus={next:0,step:0,out:null,nb:null};
const CH=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],mf=m=>440*2**((m-69)/12);
function note(f,d,type,v,at,lp){const o=ac.createOscillator(),gn=ac.createGain();o.type=type;o.frequency.value=f;gn.gain.setValueAtTime(0,at);gn.gain.linearRampToValueAtTime(v,at+Math.min(.08,d*.3));gn.gain.exponentialRampToValueAtTime(.0005,at+d);
  if(lp){const fl=ac.createBiquadFilter();fl.type='lowpass';fl.frequency.value=lp;o.connect(fl).connect(gn)}else o.connect(gn);gn.connect(mus.out);o.start(at);o.stop(at+d+.05)}
function hat(at){const n=ac.createBufferSource(),f=ac.createBiquadFilter(),gn=ac.createGain();n.buffer=mus.nb;f.type='highpass';f.frequency.value=7000;gn.gain.setValueAtTime(.025,at);gn.gain.exponentialRampToValueAtTime(.0005,at+.05);n.connect(f).connect(gn).connect(mus.out);n.start(at);n.stop(at+.06)}
function musTick(){
  if(!ac||muted||S.music===false||document.hidden)return;
  if(!mus.out){mus.out=ac.createGain();mus.out.gain.value=.7;mus.out.connect(ac.destination);mus.nb=ac.createBuffer(1,ac.sampleRate*.1,ac.sampleRate);const d=mus.nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const e=60/100/2,fast=state==='play';
  if(mus.next<ac.currentTime)mus.next=ac.currentTime+.05;
  while(mus.next<ac.currentTime+.35){const st=mus.step%8,ch=CH[Math.floor(mus.step/8)%4],at=mus.next;
    if(st===0)ch.forEach(m=>note(mf(m),e*8,'triangle',.018,at,1400));
    if(st%4===0)note(mf(ch[0]-24),e*3.5,'sine',.06,at);
    if(fast&&st%2===1)hat(at);
    if(st===3||st===6)note(mf(ch[(mus.step>>3)%3]+12),e*1.6,'sine',.016,at);
    mus.next+=e;mus.step++}
}
setInterval(musTick,100);
window.tlBack=()=>{if($('pg').classList.contains('on')){$('pgx').click();return true}if($('dash').classList.contains('on')){closeDash();return true}if(state!=='menu'){showMenu();return true}return false};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')showMenu();if(ac)document.hidden?ac.suspend():ac.resume()});

/* ---------------- loop ---------------- */
let last=performance.now();
function loop(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  time+=dt;stepFx(dt);shake=Math.max(0,shake-dt*30);for(const t of T)if(t.pop>0)t.pop-=dt;
  if(toastT>0&&(toastT-=dt)<=0)toastEl.classList.remove('on');
  if(cut&&cut.fade!==undefined&&(cut.fade-=dt)<=0)cut=null;
  for(let k=0;k<spd;k++)if(W&&state==='play')update(dt);
  abUI();
  if(W){sync(dt);R3.render(scene,cam);draw2d()}
  if((sbT-=dt)<=0){sbT=.25;strength();goalUI()}
  requestAnimationFrame(loop);
}
window.claude?.hot?.snapshot?.(()=>({lvl}));
const start=d=>{if(d&&d.lvl)lvl=d.lvl;applyGfx();fit();coinsEl();dotUI();build(lvl);menuFrom='fresh';showMenu(true);requestAnimationFrame(loop)};
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}
