const $=i=>document.getElementById(i),TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const calmMotion=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- 고양이 설정: 이름·난이도·색은 여기서 바꾸면 됩니다 ----------
 menu: 미니게임 순서(앞발마다 하나씩 tap 톡톡과 peek 눈치게임을 꼭 넣기), nap: 눈치게임(doze 조는 박자, warn 낌새 박자, look 쳐다보는 박자, fake 낌새만 보이고 다시 잘 확률, cuts 발톱 하나에 필요한 싹둑, grace 쳐다봐도 봐주는 시간(초)), bpm: 노래 빠르기, appr: 동그라미가 겹치기까지 시간(초), irk: 놓쳤을 때 줄어드는 인내심, key: 노래 음높이, churu: 츄르 효과(초)
 fur 털, tip 입가, eye 눈, towel·trim 이불 / room: 침실 색, sun 창가 빛, lamp 반대쪽 빛, rimL·rimR 가장자리 빛 */
const CATS=[
 {id:'namul',name:'나물',menu:['tap','slide','peek','pet'],nap:{doze:[5,7.5],warn:1.5,look:2.2,fake:0,cuts:5,grace:.45},bpm:88,appr:1.35,irk:6,key:262,churu:6,sway:0,
  fur:'#c3bcc4',tip:'#fbf5ef',eye:'#46363d',towel:'#a9cfae',trim:'#d6ead0',bean:'#f8a5ae',
  room:{wall:['#efe9d3','#cfdcc0'],win:'#fffef0',cur:'#fffaf0',bed:'#f6efe2',pil:'#cfe3cb',lamp:'#ffe6a8',sky:'#ffffff'},sun:['#fff6de',.5],lamp:['#cfe8ff',.16],amb:['#ffffff','#ead9d6',.68],rimL:'#fffbe2',rimR:'#d7efff'},
 {id:'taeng',name:'탱자',menu:['tap','hold','peek','slide','pet'],nap:{doze:[4,7],warn:1.4,look:2.5,fake:.25,cuts:6,grace:.35},bpm:100,appr:1.2,irk:7,key:294,churu:6,sway:.14,
  fur:'#fbb873',tip:'#fff0dc',eye:'#4a2f2a',towel:'#9fbfe0',trim:'#d2e3f4',bean:'#f9a09c',
  room:{wall:['#f6c79b','#e89f84'],win:'#ffe9a6',cur:'#ffd9ae',bed:'#f8dcc4',pil:'#f2a98d',lamp:'#ffd27a',sky:'#ffc978'},sun:['#ffeccb',.5],lamp:['#ff9f9f',.18],amb:['#fff1e2','#f0c8bd',.7],rimL:'#fff0ae',rimR:'#ffc0c4'},
 {id:'yuja',name:'유자',menu:['tap','slide','pet','peek','hold'],nap:{doze:[3.5,6],warn:1.3,look:2.5,fake:.3,cuts:6,grace:.3},bpm:112,appr:1.1,irk:7,key:330,churu:9,sway:.04,
  fur:'#f7e2b4',tip:'#fffaf0',eye:'#4d3a34',towel:'#eea0b0',trim:'#fbd0d6',bean:'#f8a6ab',
  room:{wall:['#f5d3d2','#dda3b4'],win:'#fff6e6',cur:'#ffe6e6',bed:'#fbe9e4',pil:'#f3b6c2',lamp:'#ffdf9e',sky:'#fff0e0'},sun:['#fff4e6',.5],lamp:['#ffb3c8',.22],amb:['#fff5f2','#efc6ce',.68],rimL:'#fff8dc',rimR:'#ffc8e2'},
 {id:'kongi',name:'콩이',menu:['tap','slide','hold','peek','pet','slide'],nap:{doze:[3,6],warn:1.2,look:3,fake:.35,cuts:6,grace:.3},bpm:120,appr:1.1,irk:6.5,key:247,churu:6,sway:.07,dark:1,hide:1,
  fur:'#5d5368',tip:'#75697f',eye:'#ffdc8c',towel:'#f2dcae',trim:'#fff3d6',bean:'#d79aac',
  room:{wall:['#5b5486','#3a355f'],win:'#b9c6ff',cur:'#7f78b4',bed:'#8d83b0',pil:'#a99bd0',lamp:'#ffcf86',sky:'#8fa0ea',night:1},sun:['#c9d3ff',.55],lamp:['#ffb86a',.42],amb:['#e9e6ff','#bfa2c6',.68],rimL:'#bcd0ff',rimR:'#ffc493'}
];
const GAMES={peek:['눈치게임!','졸 때 젤리를 꾹, 쳐다보면 손 떼기'],tap:['톡톡!','동그라미가 겹칠 때 젤리를 톡'],slide:['쓱쓱!','손가락으로 발톱 줄을 따라가요'],pet:['쓰담쓰담!','손을 따라 좌우로 문질러요'],hold:['꾹꾹!','큰 젤리를 꾹 누르고 있어요']};
const KEY='claw-day-1';let save={best:{},pts:{},snd:true};
try{save=Object.assign(save,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}};

/* ---------- 흐릿한 침실: 크게 그린 뒤 아주 작게 줄였다 늘려 초점을 흐립니다 ---------- */
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
function room(o){const[c,g]=mk(480,800),R=(x,y,w,h,r,f)=>{g.fillStyle=f;g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.fill()},halo=(x,y,r,f,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,f);q.addColorStop(1,f+'00');g.globalAlpha=a;g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.globalAlpha=1};
 let q=g.createLinearGradient(0,0,480,700);q.addColorStop(0,o.wall[0]);q.addColorStop(1,o.wall[1]);g.fillStyle=q;g.fillRect(0,0,480,800);
 R(28,70,190,290,14,'#fff');R(40,82,166,266,8,o.sky);q=g.createLinearGradient(0,82,0,348);q.addColorStop(0,o.win);q.addColorStop(1,o.sky);R(40,82,166,266,8,q);if(o.night){g.fillStyle='#fffbe0';g.beginPath();g.arc(150,150,26,0,TAU);g.fill()}
 g.fillStyle='#fff';g.fillRect(118,82,10,266);g.fillRect(40,205,166,10);
 g.globalAlpha=.85;for(const[x,w]of[[-10,70],[188,62]])for(let i=0;i<4;i++)R(x+i*w/4,46,w/4+8,390,16,i%2?o.cur:o.wall[0]);g.globalAlpha=1;
 R(300,150,150,14,6,'#a8785a');R(318,92,20,58,4,o.pil);R(342,102,16,48,4,'#fff6e9');R(362,88,22,62,4,o.wall[1]);g.fillStyle='#7da37a';for(let i=0;i<7;i++){g.beginPath();g.ellipse(418+Math.cos(i)*18,112+Math.sin(i*2)*16,15,8,i,0,TAU);g.fill()}R(404,122,30,28,6,'#fff6e9');
 R(20,440,440,190,60,'#b98a6c');R(36,456,408,170,50,'#cda084');
 R(384,330,10,90,5,'#8b6650');g.fillStyle=o.lamp;g.beginPath();g.moveTo(350,345);g.lineTo(428,345);g.lineTo(410,280);g.lineTo(368,280);g.fill();
 for(const[x,r,f]of[[60,-.12,o.bed],[270,.1,o.bed],[150,-.03,o.pil]]){g.save();g.translate(x+75,540);g.rotate(r);R(-88,-54,176,108,46,f);g.restore()}
 R(-30,580,540,260,70,o.bed);g.strokeStyle=o.pil;g.lineWidth=18;g.globalAlpha=.6;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-20,640+i*44);g.bezierCurveTo(140,610+i*44,320,690+i*40,500,630+i*44);g.stroke()}g.globalAlpha=1;
 g.globalAlpha=o.night?.16:.3;g.fillStyle=o.win;g.beginPath();g.moveTo(60,90);g.lineTo(205,90);g.lineTo(480,700);g.lineTo(190,740);g.fill();g.globalAlpha=1;
 halo(120,210,250,o.win,.75);halo(389,325,210,o.lamp,o.night?.95:.6);
 let s=c;for(const w of[240,120,60,34]){const[d,x]=mk(w,Math.round(w*800/480));x.imageSmoothingQuality='high';x.drawImage(s,0,0,d.width,d.height);s=d}
 for(const w of[68,136,288]){const[d,x]=mk(w,Math.round(w*800/480));x.imageSmoothingQuality='high';x.drawImage(s,0,0,d.width,d.height);s=d}
 const x=s.getContext('2d'),k=s.width/480;let e=7;const r=()=>(e=e*16807%2147483647)/2147483647;for(let i=0;i<20;i++){const X=(i/19*520-20)*k,Y=(40+Math.sin(i/19*Math.PI*2.5)*26+r()*14)*k,z=(9+r()*13)*k;x.globalAlpha=.2+r()*.3;x.fillStyle=o.lamp;x.beginPath();x.arc(X,Y,z,0,TAU);x.fill()}for(let i=0;i<14;i++){x.globalAlpha=.08+r()*.14;x.fillStyle='#fff';x.beginPath();x.arc(r()*s.width,r()*s.height*.75,(8+r()*24)*k,0,TAU);x.fill()}
 return`url(${s.toDataURL('image/jpeg',.9)})`}
CATS.forEach(c=>c.bg=room(c.room));

/* ---------- 3D: 점토와 털결 무늬 ---------- */
const T=window.THREE,cv=$('cv');let R3=null,scene,cam,rig,P,quality=0;
const hex=h=>new T.Color(h),mixc=(a,b,t)=>a.clone().lerp(b,clamp(t,0,1)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const PN=2.15,puffy=(x,y,z)=>{const k=1/Math.pow(Math.abs(x)**PN+Math.abs(y)**PN+Math.abs(z)**PN,1/PN);return[x*k,y*k,z*k]};
function blob(rx,ry,rz,w=64,h=48,def){const g=new T.SphereGeometry(1,w,h);g.rotateY(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){let v=[p.getX(i),p.getY(i),p.getZ(i)];if(def)v=def(...v);p.setXYZ(i,v[0]*rx,v[1]*ry,v[2]*rz)}g.computeVertexNormals();return g}
function paint(g,f){const p=g.attributes.position,a=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)f(p.getX(i),p.getY(i),p.getZ(i)).toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3))}
// 이어 붙는 무늬 한 장을 그려 온몸에 입힙니다: 털결은 짧은 붓 자국, 이불은 몽글한 보풀
function pattern(kind){const N=512,[c,g]=mk(N,N);g.fillStyle='#808080';g.fillRect(0,0,N,N);g.lineCap='round';let e=kind?91:17;const r=()=>(e=e*16807%2147483647)/2147483647;
 const all=(x,y,m,f)=>{for(const a of[-N,0,N])for(const b of[-N,0,N])if(x+a>-m&&x+a<N+m&&y+b>-m&&y+b<N+m)f(x+a,y+b)};
 if(!kind)for(let i=0;i<5200;i++){const x=r()*N,y=r()*N,l=12+r()*20,b=(r()-.5)*26+Math.sin(y/N*TAU)*8+Math.cos(x/N*TAU)*6,v=r()<.5?60+r()*50:160+r()*80;g.strokeStyle=`rgba(${v},${v},${v},.26)`;g.lineWidth=1.6+r()*2.6;all(x,y,64,(X,Y)=>{g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+b*.2,Y+l*.5,X+b,Y+l);g.stroke()})}
 else for(let i=0;i<1500;i++){const x=r()*N,y=r()*N,z=9+r()*15;all(x,y,30,(X,Y)=>{const q=g.createRadialGradient(X-z*.25,Y-z*.3,0,X,Y,z);q.addColorStop(0,'rgba(235,235,235,.8)');q.addColorStop(.7,'rgba(140,140,140,.45)');q.addColorStop(1,'rgba(60,60,60,0)');g.fillStyle=q;g.beginPath();g.arc(X,Y,z,0,TAU);g.fill()})}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
let PATS;const RIM={L:{value:null},R:{value:null}};
// kind: 0 털결, 1 보풀, 2 매끈한 점토, 3 얼굴에 붙이는 펠트 조각. 무늬는 세 방향에서 비춰 입혀 이음매가 없습니다
function clay(kind,o={}){const{roughness,...q}=o,m=new T.MeshLambertMaterial(q),tex=kind!==2; // 폰에서 가볍도록 빛은 꼭짓점에서 계산하고 무늬는 색으로만 입힙니다
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:{value:PATS[kind]||PATS[1]},uS:{value:[.8,1.05,.35,1.9][kind]},uM:{value:[.26,.24,0,.2][kind]},uRL:RIM.L,uRR:RIM.R,uRim:{value:[.68,.6,.26,.34][kind]}});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP,vO,vN,vV;').replace('#include <project_vertex>','#include <project_vertex>\nvV=-mvPosition.xyz;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vO=normal;vN=transformedNormal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vP,vO,vN,vV;uniform sampler2D uT;uniform float uS,uM,uRim;uniform vec3 uRL,uRR;
float tri(vec3 p,vec3 w){return texture2D(uT,p.zy*uS).r*w.x+texture2D(uT,p.xz*uS).r*w.y+texture2D(uT,p.xy*uS).r*w.z;}`)
   .replace('#include <color_fragment>',`#include <color_fragment>
${tex?'vec3 tw=vO*vO;tw*=tw;tw/=tw.x+tw.y+tw.z;diffuseColor.rgb*=1.+(tri(vP,tw)-.5)*uM;':''}`)
   .replace('#include <tonemapping_fragment>',`vec3 sn=normalize(vN);float lu=clamp(dot(gl_FragColor.rgb,vec3(.3,.55,.15))/max(.02,dot(diffuseColor.rgb,vec3(.3,.55,.15))),0.,1.);
gl_FragColor.rgb+=diffuseColor.rgb*vec3(.3,.17,.17)*(1.-lu);
float fr=1.-clamp(dot(sn,normalize(vV)),0.,1.);fr*=fr;
gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(uRL,uRR,smoothstep(-.5,.5,sn.x)),fr*uRim);
#include <tonemapping_fragment>`)};
 m.customProgramCacheKey=()=>'clay'+tex;return m}
const add=(p,g,m,x=0,y=0,z=0,sh=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=sh;p.add(o);return o};
// 관 모양을 올록볼록한 구름으로
function cloud(g,n,torus){const p=g.attributes.position,o=g.parameters,N=o.radialSegments+1,M=o.tubularSegments,row=torus?i=>i%(M+1):i=>Math.floor(i/N),sum={};
 for(let i=0;i<p.count;i++){const c=sum[row(i)]=sum[row(i)]||[0,0,0,0];if(torus?Math.floor(i/(M+1))===N-1:i%N===N-1)continue;c[0]+=p.getX(i);c[1]+=p.getY(i);c[2]+=p.getZ(i);c[3]++}
 for(let i=0;i<p.count;i++){const c=sum[row(i)],k=.74+.4*Math.pow(Math.abs(Math.sin(row(i)/M*Math.PI*n)),.7),f=(v,j)=>c[j]/c[3]+(v-c[j]/c[3])*k;p.setXYZ(i,f(p.getX(i),0),f(p.getY(i),1),f(p.getZ(i),2))}return weld(g)}
// 이어 붙인 자리의 빛이 끊기지 않게 같은 점의 방향을 합칩니다
function weld(g){g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,m={},K=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e3)).join();for(let i=0;i<p.count;i++)(m[K(i)]=m[K(i)]||new T.Vector3()).add(new T.Vector3(n.getX(i),n.getY(i),n.getZ(i)));for(const k in m)m[k].normalize();for(let i=0;i<p.count;i++){const v=m[K(i)];n.setXYZ(i,v.x,v.y,v.z)}return g}
const HX=1.2,HY=.92,HZ=.92,wide=y=>1-.09*y,headZ=(x,y)=>HZ*Math.pow(Math.max(0,1-Math.abs(x/HX/wide(y/HY))**PN-Math.abs(y/HY)**PN),1/PN)+.09*Math.exp(-(x*x/.07+(y+.3)**2/.035));
const TOES=[[-1.06,-1.24],[-.385,-.88],[.385,-.88],[1.06,-1.24]],TZ=1.15,TOP=.36,CS=76,PAD=[0,-2.08];
function clawGeo(r0,L,top){const N=12,M=10,p=[],ix=[],rad=y=>r0*Math.pow(Math.max(0,1-Math.pow(clamp(y/L,0,1),2)),.62),bx=y=>.07*(y/L)*(y/L);
 for(let j=0;j<=M;j++){const y=top*j/M,r=rad(y);for(let i=0;i<=N;i++){const a=i/N*TAU;p.push(bx(y)+Math.cos(a)*r,y,Math.sin(a)*r*.85)}}
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;ix.push(a,b,a+1,b,b+1,a+1)}
 const c=p.length/3,r=rad(top);p.push(bx(top),top,0);for(let i=0;i<=N;i++){const a=i/N*TAU;p.push(bx(top)+Math.cos(a)*r,top,Math.sin(a)*r*.85)}for(let i=0;i<N;i++)ix.push(c,c+2+i,c+1+i);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
function heartGeo(r){const s=new T.Shape();s.moveTo(0,-r);s.bezierCurveTo(-r*1.7,r*.1,-r*.9,r*1.3,0,r*.45);s.bezierCurveTo(r*.9,r*1.3,r*1.7,r*.1,0,-r);return new T.ExtrudeGeometry(s,{depth:r*.3,bevelEnabled:true,bevelSize:r*.22,bevelThickness:r*.22,bevelSegments:5,curveSegments:14})}
const curve=a=>new T.CatmullRomCurve3(a.map(v=>new T.Vector3(...v)));

function build(){
 R3=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R3.shadowMap.enabled=true;R3.shadowMap.type=T.VSMShadowMap;R3.shadowMap.autoUpdate=false;
 PATS=[pattern(0),pattern(1)];RIM.L.value=new T.Color();RIM.R.value=new T.Color();scene=new T.Scene();cam=new T.PerspectiveCamera(24,1,1,80);P={toes:[]};
 P.hemi=new T.HemisphereLight(0xffffff,0xffffff,.6);scene.add(P.hemi);
 // 왼쪽 위 창가에서 드는 빛 + 오른쪽 스탠드
 const sun=P.sun=new T.DirectionalLight(0xffffff,.6);sun.position.set(-5,6.5,6);sun.castShadow=true;sun.shadow.mapSize.set(512,512);Object.assign(sun.shadow.camera,{left:-4,right:4,top:4.4,bottom:-4.4,near:1,far:22});sun.shadow.radius=4;sun.shadow.bias=-.004;sun.shadow.normalBias=.05;scene.add(sun);
 P.lamp=new T.DirectionalLight(0xffffff,.2);P.lamp.position.set(6,1.5,3);scene.add(P.lamp);
 rig=new T.Group();scene.add(rig);const M=P.M={fur:clay(0),skin:clay(0,{vertexColors:true}),towel:clay(1),trim:clay(1),eye:clay(3),line:clay(3),nose:clay(3),wh:clay(3),bean:clay(2),claw:clay(2),white:clay(2,{color:'#fffaf2'}),pink:clay(2,{color:'#ff9fb2'}),steel:clay(2,{color:'#dfe3ea',roughness:.35})};
 // 꼬리
 P.tail=new T.Group();P.tail.position.set(1.15,-1.1,-.7);rig.add(P.tail);const tg=new T.TubeGeometry(curve([[0,-.6,0],[.55,-.1,0],[.78,.7,0],[.62,1.45,0],[.86,2.05,0]]),36,.23,14);add(P.tail,tg,M.fur);add(P.tail,new T.SphereGeometry(.23,24,18),M.fur,.86,2.05,0);
 // 이불
 {const g=new T.LatheGeometry(new T.SplineCurve([[.05,.97],[.6,.9],[.84,.64],[1.14,.3],[1.45,-.3],[1.64,-1.3],[1.76,-2.2],[1.8,-3.6]].map(a=>new T.Vector2(...a))).getPoints(56).reverse(),52),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),k=1+.09*(Math.pow(Math.abs(Math.sin((y+.35)*2.3)),.75)-.62)*(y<.7?1:0);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k*.6+.2*ss(-.6,.45,y))}g.computeVertexNormals();add(rig,g,M.towel,0,0,-.25)}
 {// 털 목이 머리와 몸을 잇고, 목걸이는 몸 둘레를 그대로 따라 감깁니다
  add(rig,blob(.8,.35,.48,56,36),M.fur,0,.85,-.05);
  const ring=Array.from({length:40},(_,i)=>{const a=i/40*TAU,y=.66-.06*Math.sin(a),r=.85+.8*(.64-y);return new T.Vector3(Math.cos(a)*r,y,Math.sin(a)*r*.6-.05)}),g=new T.TubeGeometry(new T.CatmullRomCurve3(ring,true),96,.11,12,true);M.band=clay(2);add(rig,g,M.band);
  // 목걸이 방울
  const b=new T.Group(),gold=clay(2,{color:'#ffc654'}),dk=clay(2,{color:'#8a5228'});b.position.set(0,.37,.6);rig.add(b);add(b,new T.TorusGeometry(.045,.02,12,24),gold,0,.16,0);add(b,new T.SphereGeometry(.155,36,28),gold);const r=new T.TorusGeometry(.153,.017,12,48);r.rotateX(Math.PI/2);add(b,r,gold,0,.01,0);add(b,blob(.028,.028,.018,18,14),dk,0,-.05,.142);add(b,blob(.011,.04,.018,14,12),dk,0,-.09,.122)}
 // 머리
 const H=P.head=new T.Group();H.position.set(0,1.5,.05);rig.add(H);
 P.headG=blob(HX,HY,HZ,72,56,(x,y,z)=>{[x,y,z]=puffy(x,y,z);x*=wide(y);return[x,y,z+(z>0?(.09*Math.exp(-((x*HX)**2/.07+(y*HY+.3)**2/.035)))/HZ:0)]});add(H,P.headG,M.skin);
 P.ears=[-1,1].map(s=>{const o=new T.Group();o.position.set(s*.7,.52,-.05);H.add(o);const tip=(x,y,z)=>{const k=y>-.5?1-.56*Math.pow((y+.5)/1.5,1.25):1;return[x*k,y,z*k]};
  add(o,blob(.52,.56,.27,28,24,tip),M.fur,0,.2,0);add(o,blob(.32,.37,.11,22,18,tip),M.bean,-s*.02,.13,.165);return{o,s}});
 P.eyes=[-1,1].map(s=>{const o=new T.Group(),x=s*.47,y=.0;o.position.set(x,y,headZ(x,y));o.rotation.set(-.02,s*.36,0);H.add(o);const e=add(o,blob(.105,.145,.075,32,26),M.eye,0,0,.03,false),sh=add(o,new T.TorusGeometry(.11,.028,12,26,Math.PI),M.eye,0,-.05,.02),br=add(o,blob(.1,.03,.03,18,12),M.line,0,.25,-.02);br.rotation.z=s*.42;return{o,e,sh,br}});
 add(H,blob(.088,.058,.05,28,20,(x,y,z)=>[x*(1+.38*y),y,z]),M.nose,0,-.18,headZ(0,-.18)+.004);
 P.smile=new T.Group();H.add(P.smile);// 입은 볼록한 얼굴 면을 따라 붙인 실 한 가닥
 for(const s of[-1,1]){const q=[[0,-.225],[.004,-.275],[.045,-.325],[.105,-.328],[.16,-.285]].map(([x,y])=>[s*x,y,headZ(x,y)+.004]);add(P.smile,new T.TubeGeometry(curve(q),36,.017,12),M.line);add(P.smile,new T.SphereGeometry(.017,12,10),M.line,...q[4])}
 P.open=new T.Group();H.add(P.open);P.open.position.set(0,-.4,headZ(0,-.4)+.005);add(P.open,blob(.1,.09,.035,24,18),clay(2,{color:'#a8485c'}));add(P.open,blob(.065,.04,.03,20,14),M.pink,0,-.035,.02);
 P.tongue=add(H,blob(.062,.09,.035,20,14),M.pink,0,-.4,headZ(0,-.4)+.02);
 // 수염: 볼에서 돋아나 끝이 가늘어지며 살짝 처집니다
 for(const s of[-1,1])for(const k of[-1,0,1]){const y=-.25-k*.1,l=k?.92:1,c=curve([[s*.86,y,headZ(.86,y)-.015],[s*(.86+.24*l),y+.025-k*.03,.63],[s*(.86+.43*l),y+.005-k*.075,.55],[s*(.86+.58*l),y-.05-k*.12,.45]]),g=new T.TubeGeometry(c,28,.022,10),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const u=Math.floor(i/11)/28,o=c.getPointAt(u),f=u>.99?0:1-.62*u;p.setXYZ(i,o.x+(p.getX(i)-o.x)*f,o.y+(p.getY(i)-o.y)*f,o.z+(p.getZ(i)-o.z)*f)}add(H,g,M.wh,0,0,0,false)}
 // 츄르
 P.churu=new T.Group();rig.add(P.churu);add(P.churu,new T.CylinderGeometry(.1,.12,.8,24),M.pink,0,-.45,0);add(P.churu,new T.SphereGeometry(.07,16,12),clay(2,{color:'#e9b27c'}));add(P.churu,new T.CylinderGeometry(.123,.125,.28,24),M.white,0,-.5,0);P.churu.position.set(.22,1.02,1.25);P.churu.rotation.z=.55;
 // 앞발
 const W=P.paw=new T.Group();rig.add(W);add(W,blob(1.36,1.25,.7,48,38,(x,y,z)=>{[x,y,z]=puffy(x,y,z);return[x*(1-.05*y),y,z]}),M.fur,0,-2.12,.82);
 TOES.forEach(([x,y])=>{const o=new T.Group();o.position.set(x,y,TZ);W.add(o);add(o,blob(.47,.49,.46,32,26),M.fur);const bean=add(o,blob(.25,.265,.17,26,20),M.bean,0,-.03,.38),mark=add(o,heartGeo(.11),M.white,0,-.04,.53);
  const c=new T.Group();W.add(c);c.position.set(x,y+TOP,TZ);c.rotation.z=-x*.09;P.toes.push({o,bean,mark,c,n:add(c,new T.BufferGeometry(),M.claw),e:0})});
 P.pad=add(W,blob(.7,.5,.27,44,32,(x,y,z)=>{const a=Math.atan2(y,x),r=1+.05*Math.cos(3*(a-Math.PI/2));[x,y,z]=puffy(x,y,z);return[x*r*(1-.16*y),y*r,z]}),M.bean,PAD[0],PAD[1],1.42);
 // 앞쪽 이불과 침대
 P.bed=new T.Group();scene.add(P.bed);add(P.bed,cloud(new T.TubeGeometry(curve([[-7,-2.7,.4],[-3.4,-2.55,.4],[-1.6,-2.78,1.1],[0,-3.02,1.5],[1.6,-2.78,1.1],[3.4,-2.55,.4],[7,-2.7,.4]]),200,.46,14),25),M.trim);add(P.bed,blob(14,1.6,1.5,40,18),M.towel,0,-4.55,1.3);
 // 가위
 P.clip=new T.Group();W.add(P.clip);P.half=[-1,1].map(s=>{const h=new T.Group();h.position.set(.94,0,s*.04);P.clip.add(h);const S=new T.Shape();S.moveTo(.1,-s*.09);S.lineTo(-.72,0);S.quadraticCurveTo(-.5,s*.2,.1,s*.14);S.closePath();
  add(h,new T.ExtrudeGeometry(S,{depth:.04,bevelEnabled:true,bevelSize:.034,bevelThickness:.034,bevelSegments:6}),M.steel);const mt=M.pink;add(h,new T.TubeGeometry(curve([[0,0,0],[.3,s*.05,.02],[.65,s*.2,.02],[1.05,s*.2,.02]]),14,.13,12),mt);add(h,new T.SphereGeometry(.13,20,14),mt,1.05,s*.2,.02);add(h,new T.SphereGeometry(.13,20,14),mt);return h});add(P.clip,heartGeo(.09),M.white,.94,0,.17);
 // 쓰담쓰담 손: 위에서 내려와 이마를 쓰다듬는 점토 손
 {const h=P.hand=new T.Group(),sk=clay(2,{color:'#ffdcc8'}),pf=(x,y,z)=>puffy(x,y,z);rig.add(h);h.visible=false;add(h,blob(.43,.36,.23,32,26,pf),sk);[[-.3,-.24,.2,.2],[-.1,-.31,.23,.06],[.11,-.31,.23,-.06],[.31,-.24,.2,-.2]].forEach(([x,y,l,r])=>{add(h,blob(.135,l,.15,22,18,pf),sk,x,y,.02).rotation.z=-r});add(h,blob(.13,.22,.15,22,18,pf),sk,.46,.06,.03).rotation.z=-.7;add(h,blob(.31,.3,.2,24,18),sk,0,.3,0);add(h,cloud(new T.TorusGeometry(.29,.15,12,60),7,true),M.trim,0,.52,0).rotation.x=Math.PI/2;add(h,blob(.36,1.5,.26,28,24),M.towel,0,1.95,-.06)}
 // 발톱 줄
 P.file=new T.Group();W.add(P.file);add(P.file,blob(.17,.62,.07,36,30,(x,y,z)=>{const n=5,k=1/Math.pow(Math.abs(x)**n+Math.abs(y)**n+Math.abs(z)**2,1/n);return[x*k,y*k,z]}),clay(1,{color:'#ffd9a0'}),0,.42,0);add(P.file,heartGeo(.08),M.pink,0,.78,.08);
 P.bits=new T.Group();scene.add(P.bits);H.traverse(o=>{if(o.isMesh&&o.material!==M.skin&&o.material!==M.fur)o.castShadow=o.receiveShadow=false});P.bed.traverse(o=>{o.castShadow=false})}
let dressed=null;
function dress(c){if(dressed===c)return;dressed=c;const M=P.M,C=h=>hex(h),F=C(c.fur),t=C(c.tip),bl=C('#ff8c9c');M.fur.color.set(c.fur);M.towel.color.set(c.towel);M.trim.color.set(c.trim);M.band.color.set(c.trim);M.eye.color.set(c.eye);const ln=C(c.dark?'#d9c8dd':'#6b4a48');M.line.color.copy(mixc(ln,F,.15));M.wh.color.copy(mixc(ln,F,c.dark?.25:.45));M.nose.color.copy(mixc(C(c.bean),C('#e8788a'),.5));M.bean.color.set(c.bean);M.claw.color.set(c.dark?'#8b7f95':'#fffaf0');
 paint(P.headG,(x,y,z)=>mixc(mixc(F,t,z>0?ss(1.25,.55,Math.hypot(x/.36,(y+.34)/.24)):0),bl,z>0?.55*ss(1.3,.3,Math.hypot((Math.abs(x)-.74)/.21,(y+.24)/.125)):0));
 P.hemi.color.set(c.amb[0]);P.hemi.groundColor.set(c.amb[1]);P.hemi.intensity=c.amb[2];P.sun.color.set(c.sun[0]);P.sun.intensity=c.sun[1];P.lamp.color.set(c.lamp[0]);P.lamp.intensity=c.lamp[1];RIM.L.value.set(c.rimL);RIM.R.value.set(c.rimR)}
function face(o){const a=o.anger||0,q=o.sq||0;P.ears.forEach(e=>e.o.rotation.set(-.08-a*.25,0,-e.s*(.2+a*.62+(o.flick?.16:0))));
 P.eyes.forEach(e=>{e.e.visible=!o.shut;e.sh.visible=!!o.shut;e.br.visible=a>.4&&!o.shut&&!o.wide;e.e.position.set((o.lx||0)*.022,(o.ly||0)*.02,.03);e.e.scale.setScalar(o.wide?1.3:1)});
 P.open.visible=!!o.mouth;P.smile.visible=!o.mouth;P.smile.scale.y=1;P.tongue.visible=!!o.lick&&!o.mouth;if(o.lick)P.tongue.scale.y=.8+.4*Math.sin((o.t||0)*14);P.head.scale.set(1+q,1-q,1+q)}
const TAN=Math.tan(12*Math.PI/180),CAM={cy:0,d:14};
function view(w,h,r){R3.setPixelRatio(r);R3.setSize(w,h,false);cam.aspect=w/h;const top=62,bot=88,ef=h-top-bot;CAM.d=Math.max(5.85/2/TAN*h/ef,4.15/2/TAN/cam.aspect);const vh=2*CAM.d*TAN;CAM.cy=-2.95+(h/2-bot)*vh/h-Math.max(0,ef*vh/h-5.85)*.42}
function aim(zoom,dy){cam.zoom=zoom;const y=CAM.cy+dy;cam.position.set(0,y+.9,CAM.d+.6);cam.lookAt(0,y,.3);cam.updateProjectionMatrix();cam.updateMatrixWorld()}

/* ---------- 소리 ---------- */
let AC;const audio=()=>{if(!save.snd)return null;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume();return AC}catch(e){return null}};
function noise(d,f,v,q=1,delay=0){const a=audio();if(!a)return;const n=a.sampleRate*d|0,b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),l=a.createBiquadFilter(),g=a.createGain();s.buffer=b;l.type='bandpass';l.frequency.value=f;l.Q.value=q;g.gain.value=v;s.connect(l).connect(g).connect(a.destination);s.start(a.currentTime+delay)}
function tone(fs,d,v,type='sine',delay=0){const a=audio();if(!a)return;const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();o.type=type;fs.forEach((f,i)=>i?o.frequency.linearRampToValueAtTime(f,t+d*i/(fs.length-1)):o.frequency.setValueAtTime(f,t));g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.2);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d)}
const sfx={snip(){noise(.05,3200,.9,2);noise(.07,5200,.7,3,.055);tone([1900,1300],.05,.12,'square',.05)},good(){tone([880,880],.12,.12);tone([1320,1320],.2,.12,'sine',.09)},
 meow(){tone([620,940,820,560],.42,.16,'triangle')},hiss(){tone([360,250],.16,.2,'triangle');tone([300,190],.22,.2,'triangle',.17)},purr(){for(let i=0;i<4;i++)noise(.05,120,1.2,1,i*.06)},pop(){tone([260,520,430],.12,.2)}};
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};

/* ---------- 게임: 미니게임이 음악을 따라 이어집니다 ---------- */
let G=null,V=null,cat=null;const PT={down:false,x:0,y:0,ax:0,id:null};
const HEAD=4,LANE=['#ff7f9c','#ffb13d','#45c99b','#8b9dff'],PERFECT=.1,GOOD=.2,NEAR=.34,INTRO=2,SEC=4;
const PAT=[[[0,2],[0,1,2],[0,2,3],[0,1,2,3]],[[0,1,2],[0,1,2,3],[0,1,1.5,2],[0,2,2.5,3]],[[0,1,2,3],[0,1,1.5,2,3],[0,.5,1,2,3],[0,1,2,2.5,3]],[[0,1,1.5,2,3],[0,.5,1.5,2,3],[0,1,2,2.5,3,3.5],[0,.5,1,2,2.5,3]]];
const CHORD=[[0,4,7],[9,12,16],[5,9,12],[7,11,14]],hz=n=>cat.key*Math.pow(2,n/12);
function makeSong(ci){let r=ci*7919+13;const rd=()=>(r=(r*16807+11)%2147483647)/2147483647,N=[],P=PAT[ci],secs=[];let lane=1,dir=1,bar=INTRO,pw=-1;
 for(const type of CATS[ci].menu){if(type==='tap'||type==='peek')pw++;const s={type,bar,pw:Math.max(0,pw)};secs.push(s);
  for(let b=0;b<SEC;b++){const B=(bar+b)*4,ch=CHORD[b%4],put=(x,o)=>N.push({b:B+x,s:0,sec:s,type,...o});
   if(type==='tap')P[Math.min(3,Math.floor(rd()*(b<1?2:4)))].forEach((x,i)=>{const st=rd()<.6?1:2;lane=(lane+(rd()<.5?st:4-st))%4;put(x,{l:lane,n:ch[[0,1,2,1][(i+b)%4]]+12+(i%3===2?12:0)})});
   if(type==='slide'){for(const[x,d]of ci?[[0,1.5],[2,1.5]]:[[0,2.5]]){put(x,{dur:d,dir,n:ch[0]+12,ok:0,tot:0});dir=-dir}}
   if(type==='pet')for(const x of[[0,2],[0,1,2],[0,1,2,3],[0,1,2,3]][ci]){put(x,{dir,n:ch[Math.floor(x)%3]+24});dir=-dir}
   if(type==='hold')for(const[x,d]of ci>1?[[0,1.4],[2,1.4]]:[[0,2.4]])put(x,{dur:d,n:ch[0]+12,ok:0,tot:0})}
  if(type==='tap'){const q=N.filter(n=>n.sec===s);for(let l=0;l<4;l++)if(!q.some(n=>n.l===l))q[l].l=l}
  bar+=type==='peek'?SEC*2+2:SEC+1}
 return{notes:N,secs,bars:bar-1}}
const newClaws=pw=>TOES.map((_,i)=>{const L=rnd(70,82),all=V.notes.filter(n=>n.type==='tap'&&n.sec.pw===pw&&n.l===i).length;return{L,safe:rnd(38,42),remain:L,hit:0,left:all,all,done:0}}); // 항상 안전한 길이까지만 잘립니다
function start(ci){cat=CATS[ci];const beat=60/cat.bpm,S=makeSong(ci);
 V={t:0,...S,beat,song:-.6,half:0,end:S.bars*4*beat+.8,appr:cat.appr,pawY:calmMotion?0:2.4,calm:0,sq:0,sv:0,hs:0,last:-1,angry:0,mouth:0,shut:0,bits:[],burst:[],snip:0,run:0,cx:0,cy:.3,sec:null,ban:-1,tick:-1,z:1,dy:0,bal:null,side:1};
 G={ci,paw:0,pat:100,treats:3,done:0,perfect:0,good:0,miss:0,over:0,score:0,combo:0,best:0};G.claws=newClaws(0);PT.down=false;PT.id=PT.kl=null;PT.run=PT.dir=0;PT.mt=-9;
 $('home').hidden=true;$('play').hidden=false;$('end').hidden=$('rest').hidden=true;$('play').style.backgroundImage=cat.bg;$('ban').textContent='';
 while(P.bits.children.length)P.bits.remove(P.bits.children[0]);$('fx').textContent='';shown='';
 dress(cat);castMoods(cat);P.paw.visible=P.bed.visible=true;G.claws.forEach((_,i)=>shapeClaw(i));say('음악에 맞춰 준비!');hud();fit()}
function shapeClaw(i){const k=G.claws[i],t=P.toes[i];t.n.geometry.dispose();t.n.geometry=clawGeo(.2,k.L/CS,k.remain/CS)}
const say=s=>{if($('hint').textContent!==s)$('hint').textContent=s};
function banner(a,b){$('ban').innerHTML=`<div class="quilt"><strong></strong><span></span></div>`;$('ban').querySelector('strong').textContent=a;$('ban').querySelector('span').textContent=b}
// 인내심 막대 끝에 매달린 고양이 얼굴: 게임 속 3D 머리를 표정별로 찍어 흰 테두리를 두릅니다 (느긋, 보통, 화남, 츄르)
let shown='';const MOODS={};
function castMoods(c){if(MOODS[c.id])return;const N=192,hid=[...rig.children,P.bed,...P.head.children.filter(o=>o.material===P.M.wh)].filter(o=>o!==P.head&&o.visible);hid.forEach(o=>o.visible=false);
 rig.position.x=0;P.head.position.x=0;P.head.rotation.set(0,0,0);P.eyes.forEach(e=>e.o.scale.setScalar(1.5));P.smile.scale.x=1.35;P.smile.position.y=.04;
 R3.setPixelRatio(1);R3.setSize(N,N,false);cam.aspect=1;cam.zoom=1;cam.position.set(0,1.86,1.5/TAN+.7);cam.lookAt(0,1.66,.3);cam.updateProjectionMatrix();
 MOODS[c.id]=[{shut:1},{},{anger:.9,mouth:1},{shut:1,lick:1}].map(f=>{face(f);P.smile.scale.y=1.35;R3.render(scene,cam);const[a,g]=mk(N,N),[o,x]=mk(N,N);g.drawImage(cv,0,0,N,N);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,N,N);
  for(let i=0;i<32;i++)x.drawImage(a,Math.cos(i/32*TAU)*7,Math.sin(i/32*TAU)*7);x.drawImage(cv,0,0,N,N);return o.toDataURL()});
 P.eyes.forEach(e=>e.o.scale.setScalar(1));P.smile.scale.set(1,1,1);P.smile.position.y=0;hid.forEach(o=>o.visible=true)}
function mood(){const m=V.calm?3:G.pat<35?2:G.pat<70?1:0,k=cat.id+m;if(k===shown)return;if(!shown)$('mood').innerHTML=MOODS[cat.id].map(u=>`<image href="${u}" x="-26" y="-26" width="52" height="52"/>`).join('');shown=k;[...$('mood').children].forEach((e,i)=>e.style.opacity=i===m?1:0)}
const H0={},sty=(i,k,v)=>{if(H0[i+k]!==v){H0[i+k]=v;$(i).style[k]=v}}; // 바뀐 때만 화면을 고칩니다
function hud(){sty('fill','width',Math.round(clamp(G.pat,7,100))+'%');const low=G.pat<35?'low':'';if($('fill').className!==low)$('fill').className=low;mood();const put=(i,v)=>{if($(i).textContent!==v)$(i).textContent=v};put('cn',String(G.treats));$('churu').disabled=!G.treats||!!G.over;
 put('pts',G.score.toLocaleString());put('combo',G.combo>2?G.combo+'콤보':'');const p=clamp(V.song/V.end*100,0,100);const q=Math.round(p*2)/200;sty('thr','transform',`scaleX(${q})`);sty('ball','transform',`translateX(${q*LW}px) rotate(${q*2200}deg)`)}
function pop(s,x,y,c=''){const e=document.createElement('b'),[a,b]=spot(x,y,1.6);e.textContent=s;e.className=c;e.style.left=clamp(a,62,CW-62)+'px';e.style.top=clamp(b,90,CH-110)+'px';$('fx').append(e);setTimeout(()=>e.remove(),750)}
function irk(n){if(G.over||V.calm)return;G.pat=clamp(G.pat-n,0,100);if(G.pat<=0){G.over=2;V.run=.01;$('ban').textContent='';sfx.hiss();pop('나 갈래!',0,.6,'bad');const g0=G;setTimeout(()=>G===g0&&finish(),1300)}}
const cheer=n=>{G.pat=clamp(G.pat+n,0,100)};
const place=n=>n.type==='tap'?[TOES[n.l][0],TOES[n.l][1]]:n.type==='hold'?[PAD[0],PAD[1]]:n.type==='pet'?[n.dir*.75,1.3]:[0,-.1];
function hit(n,p){n.s=p?1:2;G.combo++;G.best=Math.max(G.best,G.combo);G[p?'perfect':'good']++;const got=(p?100:60)+Math.min(G.combo,30)*2;G.score+=n.dur?got*2:got;const[x,y]=place(n);V.burst.push({x,y,t:0,p,c:colorOf(n)});pop(p?'완벽!':'좋아요',x,y+(n.type==='tap'?1.25:.75),p?'good':'');buzz(p?16:9);
 if(G.combo===10||G.combo%25===0){pop(G.combo+'콤보!',0,.45,'heart');V.shut=.4}}
function miss(n,why){n.s=4;G.miss++;G.combo=0;V.angry=.8;const[x,y]=place(n);pop(why||'놓쳤다',x,y+.9,'bad');irk(cat.irk);if(!G.over&&G.pat<30)V.mouth=.4}
function passed(n){if(n.type!=='tap')return;const k=G.claws[n.l];if(--k.left<=0&&!k.done){k.done=1;k.remain=k.safe;G.done++;shapeClaw(n.l)}}
const sing=(n,v=.22)=>{pluck(hz(n.n),0,v,.5);pluck(hz(n.n+12),0,v*.3,.3)};
const when=n=>n.b*V.beat-V.song;
function tap(l){V.last=l;V.sv=2.2;const n=V.notes.find(q=>!q.s&&q.type==='tap'&&q.l===l&&Math.abs(when(q))<NEAR);
 if(!n){sfx.pop();if(V.notes.some(q=>!q.s&&q.type==='tap'&&Math.abs(when(q))<V.appr)){G.combo=0;irk(2)}return}
 const d=Math.abs(when(n));if(d>GOOD){miss(n,when(n)>0?'빨라요':'늦어요');passed(n);return}
 const p=d<=PERFECT;sing(n);sfx.snip();V.sv=-3;V.snip=.13;cheer(p?.7:.3);const k=G.claws[l],[x,y]=TOES[l],was=k.remain;k.hit++;k.remain=k.L-(k.L-k.safe)*k.hit/k.all;V.cx=x;V.cy=y+TOP+k.remain/CS;shapeClaw(l);
 const m=new T.Mesh(clawGeo(.15,.34,.26),P.M.claw);m.scale.setScalar(clamp((was-k.remain)/20,.35,.8));m.position.set(x,V.cy,1.5);P.bits.add(m);V.bits.push({m,vx:rnd(-.9,.9),vy:rnd(1.3,2.2),r:rnd(-9,9)});hit(n,p);passed(n)}
const rub=dir=>{PT.dir=dir;PT.run=99;PT.mt=V.song};
// 쓰담: 박자 앞뒤로 손과 같은 쪽으로 문지르고 있었으면 인정하고, 박자에 맞춰 골골거립니다
function petting(){if(!V.sec||V.sec.type!=='pet')return;const mv=PT.run>=16&&V.song-PT.mt<.18?PT.dir:0;for(const n of V.notes){if(n.s||n.type!=='pet')continue;const w=when(n);if(w>.38)break;if(mv===n.dir)n.ok=1;if(n.ok&&w<=.02){V.hs=.05;V.shut=.45;sing(n,.14);sfx.purr();cheer(1.6);hit(n,w>-.17)}}}
// 안내하는 손의 좌우 자리(-1~1): 다음 박자에 맞춰 반대쪽으로 건너갑니다
function handAt(){const q=V.notes.filter(n=>n.sec===V.sec),n=q.find(n=>when(n)>0);if(!n)return q.length?q[q.length-1].dir:0;return n.dir*(2*ss(0,1,1-when(n)/(1.05*V.beat))-1)}
// 이어지는 음표(쓱쓱·꾹꾹): 닿아 있던 시간의 비율로 판정합니다
const tips=()=>curve(TOES.map(([x,y],i)=>[x*1.02,y+TOP+(G?G.claws[i].safe:40)/CS+.03,TZ+.12]));
function ballAt(n){const q=clamp(-when(n)/(n.dur*V.beat),0,1);return V.path.getPoint(n.dir>0?q:1-q)}
function touching(n){if(PT.key)return true;if(!PT.down&&!(PT.hov&&n.type==='slide'))return false;const u=unit();if(n.type==='hold'){const[x,y]=spot(PAD[0],PAD[1],1.6);return Math.hypot(x-PT.x,y-PT.y)<u*1.05}const b=ballAt(n),[x,y]=spot(b.x,b.y,b.z);return Math.hypot(x-PT.x,y-PT.y)<u*.72}
function sustain(dt){V.bal=null;V.press=false;for(const n of V.notes){if(n.s||!n.dur)continue;const w=when(n);if(w>.02)break;const left=w+n.dur*V.beat;n.tot+=dt;n.on=touching(n);if(n.on)n.ok+=dt;if(n.type==='slide')V.bal=n;else V.press=n.on;
  const tk=Math.floor(-w/V.beat*2);if(tk!==n.tk){n.tk=tk;if(n.on){pluck(hz(n.n+[0,4,7,12,16,19][tk%6]),0,.15,.35);if(n.type==='slide'){noise(.12,3000+tk*300,.28,1.2);buzz(6)}else{sfx.purr();V.sv=-1.6}}}
  if(left<=0){const r=n.ok/n.tot;if(r>.45){cheer(r>.78?2.5:1.2);hit(n,r>.78)}else miss(n,r>.12?'조금 더':'놓쳤다')}}}
function treat(){if(!G||G.over||!G.treats)return;audio();G.treats--;G.pat=clamp(G.pat+20,0,100);V.calm=cat.churu;V.angry=V.mouth=0;sfx.pop();hud()}

// 점토 방울: 고리, 꼭지, 몸통, 두른 띠, 소리 구멍 순서로 쌓습니다. 빈 방울은 같은 모양의 굽지 않은 점토색
// 3D로 구운 그림이 있으면 그것을 쓰고, 없을 때만 아래 그림으로 대신합니다
let BELL=null;
function castBells(){const S=new T.Scene(),C=new T.PerspectiveCamera(24,1,1,30),B=new T.Group();S.add(B);S.add(new T.HemisphereLight(0xffffff,0xffdcc0,.7));
 const sun=new T.DirectionalLight(0xfff8ea,.5);sun.position.set(-3,5,5);S.add(sun);RIM.L.value.set('#fff6d2');RIM.R.value.set('#ffd9c6');
 // 앞쪽 소리 구멍: 동그란 구멍에서 아래로 가는 틈이 이어지고, 가장자리는 살짝 말려 있습니다
 const gap=(x,y,z)=>z<0?1:Math.min(Math.hypot(x,y+.32)-.14,y<-.32?Math.abs(x)-.05:1);
 const body=blob(1,.96,1,160,110,(x,y,z)=>{const d=gap(x,y,z),k=1-.13*ss(.04,-.03,d)+.022*Math.exp(-(((d-.075)/.04)**2));return[x*k,y*k,z*k]});
 const m=clay(2,{vertexColors:true,roughness:.4}),t=clay(2,{roughness:.4});
 add(B,body,m);const band=new T.TorusGeometry(1,.042,20,120);band.rotateX(Math.PI/2);add(B,band,t,0,.1,0);
 add(B,blob(.23,.075,.23,36,20),t,0,.95,0);add(B,new T.TorusGeometry(.17,.052,20,60),t,0,1.15,0);
 B.rotation.set(.14,-.2,-.1);C.position.set(0,.16,6.9);
 R3.setPixelRatio(1);R3.setSize(224,224,false);
 return[['#f3e2d5','#ead5c6','#b99c8d'],['#ffd060','#ffc248','#7d4a26']].map(([c,b,h])=>{const A=hex(c),D=hex(h);paint(body,(x,y,z)=>mixc(A,D,ss(.035,-.015,gap(x,y,z))));t.color.set(b);R3.render(S,C);return cv.toDataURL()})}
// 잠긴 카드의 자물쇠도 방울과 같은 점토로 구워 붙입니다. 실패하면 카드에 그려 둔 그림이 그대로 남습니다
function castLock(){const S=new T.Scene(),C=new T.PerspectiveCamera(24,1,1,30),B=new T.Group();S.add(B);S.add(new T.HemisphereLight(0xffffff,0xffdcc0,.7));
 const sun=new T.DirectionalLight(0xfff8ea,.5);sun.position.set(-3,5,5);S.add(sun);RIM.L.value.set('#fff6d2');RIM.R.value.set('#ffd9c6');
 const gold=clay(2,{color:'#ffc94f',roughness:.45}),milk=clay(2,{color:'#fff0dc',roughness:.5}),dk=clay(2,{color:'#96592c',roughness:.55});
 add(B,new T.TubeGeometry(curve([[-.58,0,0],[-.6,.6,0],[-.42,1.02,0],[0,1.2,0],[.42,1.02,0],[.58,.6,0],[.58,0,0]]),90,.19,28),milk);
 add(B,blob(1.15,.86,.55,140,100,(x,y,z)=>{const n=3,k=1/Math.pow(Math.abs(x)**n+Math.abs(y)**n+Math.abs(z)**n,1/n)*(1+.016*Math.sin(5*x+2*y+1)+.012*Math.sin(6*y-3*x));return[x*k,y*k,z*k]}),gold,0,-.45,0);
 for(const s of[-1,1]){const g=new T.TorusGeometry(.2,.065,18,48);g.rotateX(Math.PI/2);add(B,g,gold,s*.58,.38,0)}
 add(B,blob(.31,.235,.12,40,30),dk,0,-.68,.53);for(const[x,y]of[[-.39,-.42],[-.14,-.2],[.14,-.2],[.39,-.42]])add(B,blob(.115,.155,.1,28,22),dk,x,y,.52);
 B.rotation.set(.1,-.2,-.05);C.position.set(0,.04,7.6);R3.setPixelRatio(1);R3.setSize(352,352,false);R3.render(S,C);const u=cv.toDataURL();
 document.querySelectorAll('.lk').forEach(e=>e.innerHTML=`<image href="${u}" x="-14" y="-8" width="120" height="120"/>`)}
const bell=on=>{if(BELL)return`<image href="${BELL[on?1:0]}" x="-27" y="-29" width="54" height="54"/>`;const[body,dark,mid,hole]=on?['bellOn','#dd9330','#ffc654','#8a5228']:['bellOff','#d9bfae','#f1e0d3','#c2a596'];
 return`<g filter="url(#bellClay)" fill="none" stroke-linecap="round"><path d="M-5-18.500a5 5.500 0 0 1 10 0" stroke="${dark}" stroke-width="5"/><circle cy="1" r="20.500" fill="url(#${body})"/><ellipse cy="-17.500" rx="8.500" ry="3.200" fill="${dark}"/><ellipse cy="-18.400" rx="7.800" ry="2.600" fill="${mid}"/><path d="M-19.200 2.800q19.200 8 38.400 0" stroke="${dark}" stroke-width="5.500"/><path d="M-19.200 1.600q19.200 8 38.400 0" stroke="${mid}" stroke-width="4.200"/><path d="M0 12v6" stroke="${hole}" stroke-width="3.200"/><circle cy="11.800" r="3.600" fill="${hole}"/></g><ellipse cx="-8" cy="-8.500" rx="8.500" ry="5.500" fill="url(#bellHi)" transform="rotate(-34 -8 -8.500)"/>`};
const bells=n=>`<svg class="bells" viewBox="0 0 170 54" aria-label="방울 ${n}개">${[0,1,2].map(i=>`<g transform="translate(${31+i*54} 30)">${bell(i<n)}</g>`).join('')}</svg>`;
const PAW='<ellipse cx="14" cy="19" rx="7.500" ry="6"/><ellipse cx="4.500" cy="12" rx="3" ry="4"/><ellipse cx="10.500" cy="6.500" rx="3" ry="4.200"/><ellipse cx="17.500" cy="6.500" rx="3" ry="4.200"/><ellipse cx="23.500" cy="12" rx="3" ry="4"/>';
function finish(){if(!G||$('play').hidden)return;const w=G.over===1,s=!w?0:G.pat>=80?3:G.pat>=45?2:1;if(w)G.score+=Math.round(G.pat)*10;
 const rec=w&&G.score>(save.pts[cat.id]||0),had=!!save.best[cat.id];fresh=w&&!had&&G.ci<3?G.ci+1:-1;
 if(w){if(rec)save.pts[cat.id]=G.score;save.best[cat.id]=Math.max(s,save.best[cat.id]||0);store();sfx.good();for(let i=0;i<18;i++){const e=document.createElement('b');e.className='cf';e.textContent='♥';e.style.cssText=`left:${rnd(2,96)}%;top:0;color:${['#ff8fa8','#ffd46b','#7fe3bd','#a4c8f0'][i%4]};animation-delay:${rnd(0,.5)}s`;$('fx').append(e);setTimeout(()=>e.remove(),2600)}}
 $('et').textContent=w?(G.miss===0?'하나도 안 놓쳤어요!':cat.name+' 발톱 끝!'):'침대 밑으로 도망!';$('stars').innerHTML=bells(s);$('score').textContent=G.score.toLocaleString();
 $('nums').innerHTML=[['완벽',G.perfect],['좋아요',G.good],['놓침',G.miss],['최대 콤보',G.best]].map(a=>`<span><b>${a[1]}</b>${a[0]}</span>`).join('');
 $('em').textContent=w?(fresh>0?CATS[fresh].name+' 단계가 열렸어요!':rec&&had?'신기록이에요!':s===3?'발톱 조각 하나는 나중에 발바닥으로 찾게 됩니다.':'인내심을 80 넘게 남기면 방울 셋!'):'힘들 땐 츄르를 먼저 주세요.';
 $('next').hidden=w&&G.ci===3;$('next').innerHTML=ICO.paw+(w?(CATS[G.ci+1]||cat).name+' 만나러 가기':'다시 잡아 오기');$('again').hidden=!w;$('end').hidden=false}

/* 반주: 반 박마다 조금 앞서 예약합니다 */
function pluck(f,delay,v,d,type='triangle'){const a=audio();if(!a)return;const t=a.currentTime+Math.max(0,delay),o=a.createOscillator(),q=a.createGain();o.type=type;o.frequency.value=f;q.gain.setValueAtTime(.0001,t);q.gain.exponentialRampToValueAtTime(v,t+.008);q.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(q).connect(a.destination);o.start(t);o.stop(t+d+.02)}
function band(){const h=V.beat/2,lag=AC?Math.min(.2,AC.outputLatency||0):0;while(V.half*h<V.song+.14+lag&&V.half*h<V.end){const i=V.half++,dl=i*h-V.song-lag;if(dl<-.1||!save.snd||V.nk&&V.nk.st===2)continue; // 쳐다보는 동안은 노래도 숨을 죽입니다
  const b=Math.floor(i/2),bar=Math.floor(b/4),q=b%4,off=i%2,k=(bar-INTRO)%(SEC+1),ch=CHORD[k<0?0:k%4],rest=k===SEC;
  if(bar<INTRO){if(!off&&(bar>0||q%2===0))pluck(hz(bar===INTRO-1&&q===3?24:12),dl,.16,.25);continue}
  if(!off&&q%2===0){tone([110,48],.13,.32,'sine',Math.max(0,dl));pluck(hz(ch[0]-12),dl,.2,V.beat*1.5,'sine')}
  if(!off&&q%2===1)for(const c of ch)pluck(hz(c),dl,.055,V.beat*.9);
  noise(.03,off?7000:5200,off?.1:.05,1,Math.max(0,dl));if(rest&&!off)pluck(hz(12+[0,4,7,12][q]),dl,.09,.3)
  if(off&&q===3)pluck(hz(ch[2]+12),dl,.045,.3,'sine')}}

/* 눈치게임: 조는 동안 젤리를 꾹 누르면 몰래 깎고, 쳐다볼 때 누르고 있으면 들킵니다. st 0 졸기, 1 낌새, 2 빤히 */
const NAP='Zzz',THINK=[NAP,'음…?','빤히!'],SAYS=['지금이에요! 젤리를 꾹 누르고 있어요','낌새가 이상해요. 손을 뗄까요?','쳐다본다! 손 떼기'];
function peek(dt){const s=V.sec,on=!!s&&s.type==='peek'&&!G.over&&G.paw===s.pw;if(!on){V.nk=null;think(-1);return}
 const bt=V.song/V.beat,b0=s.bar*4,c=cat.nap,go=(k,st,d)=>{k.st=st;k.until=bt+d;k.at=V.song;if(!k.fin)say(SAYS[st])};
 if(!V.nk){if(s.over)return;V.nk={st:0,until:b0+rnd(...c.doze),at:0,hold:-1,streak:0,acc:0}}
 const k=V.nk;if(bt<b0){think(0);return}
 const end=b0+(SEC*2+1)*4;
 if(V.calm&&k.st)go(k,0,rnd(...c.doze));
 if(bt>=k.until){if(k.st===0){if(k.fin||V.calm||bt>end-c.warn-c.look)k.until=bt+1;else{go(k,1,c.warn);k.fake=!k.fake&&Math.random()<c.fake;tone([300,420],.16,.13,'triangle')}}
  else if(k.st===1){if(k.fake)go(k,0,rnd(...c.doze));else{go(k,2,c.look);tone([520,390],.2,.2,'triangle');buzz(12)}}else{go(k,0,rnd(...c.doze));sfx.purr()}}
 // 손가락에 가장 가까운, 아직 안 깎은 젤리
 let h=-1;if(PT.kl!=null&&!G.claws[PT.kl].done)h=PT.kl;else if(PT.down){let bd=unit()*.75;TOES.forEach((t,i)=>{if(G.claws[i].done)return;const q=spot(t[0],t[1],TZ+.4),d=Math.hypot(q[0]-PT.x,q[1]-PT.y);if(d<bd){bd=d;h=i}})}
 if(h!==k.hold){k.acc=0;if(h>=0){sfx.pop();V.last=h;V.sv=2;if(k.hold<0)k.streak=0}k.hold=h}
 if(h>=0&&k.st===2&&V.song-k.at>c.grace){k.hold=-1;k.streak=0;PT.down=false;PT.kl=null;k.until=Math.max(k.until,bt+1.5);G.miss++;G.combo=0;V.angry=1;V.mouth=.6;V.sv=-4;sfx.hiss();buzz([40,30,60]);pop('들켰다!',0,.6,'bad');irk(cat.irk*1.6)}
 else if(h>=0&&(k.acc+=dt)>=V.beat/2){k.acc-=V.beat/2;const w=G.claws[h],[x,y]=TOES[h],was=w.remain;w.hit++;k.streak++;w.remain=w.L-(w.L-w.safe)*w.hit/c.cuts;G.combo++;G.best=Math.max(G.best,G.combo);
  const got=20+Math.min(k.streak,20)*10;G.score+=got;V.cx=x;V.cy=y+TOP+w.remain/CS;V.snip=.13;V.sv=-2;noise(.04,3200,.3,2);pluck(hz(12+[0,4,7,9,12,16,19,21][k.streak%8]),0,.12,.3);buzz(6);cheer(.4);
  const m=new T.Mesh(clawGeo(.15,.34,.26),P.M.claw);m.scale.setScalar(clamp((was-w.remain)/20,.35,.8));m.position.set(x,V.cy,1.5);P.bits.add(m);V.bits.push({m,vx:rnd(-.9,.9),vy:rnd(1.3,2.2),r:rnd(-9,9)});
  if(w.hit>=c.cuts){w.done=1;w.remain=w.safe;G.done++;const p=k.streak>=c.cuts;G[p?'perfect':'good']++;pop(p?'단숨에!':'몰래 싹둑',x,y+1.25,p?'good':'');V.burst.push({x,y,t:0,p,c:LANE[h]});cheer(1.5);k.hold=-1}
  shapeClaw(h);if(G.claws.every(q=>q.done)&&!k.fin){k.fin=1;if(k.st)go(k,0,4);G.score+=300;cheer(6);sfx.good();pop('감쪽같이!',0,.6,'heart');say('다 깎았어요. 모른 척…')}}
 think(k.st);
 if(bt>=end){s.over=1;const left=G.claws.filter(q=>!q.done);left.forEach(q=>{q.done=1;q.remain=q.safe;G.done++;G.miss++});TOES.forEach((_,i)=>shapeClaw(i));if(left.length){G.combo=0;pop('잠이 깼다!',0,.6,'bad');irk(left.length*3)}V.nk=null;think(-1)}}
let tk0=null;function think(st){const e=$('think');if(st!==tk0){tk0=st;e.hidden=st<0;e.className='t'+st;if(st>=0)e.firstChild.textContent=THINK[st]}if(st>=0){const[x,y]=spot(1.02,2.3,.4);sty('think','left',Math.round(Math.min(x,CW-66))+'px');sty('think','top',Math.round(y)+'px')}}

function step(dt,raw=dt){V.t+=dt;if(!G.over){V.song+=Math.min(raw,.25);band()}
 if(!calmMotion){V.sv+=(-V.sq*420-V.sv*9)*dt;V.sq=clamp(V.sq+V.sv*dt,-.2,.2)}
 for(const k of['calm','angry','mouth','snip','shut'])V[k]=Math.max(0,V[k]-dt);V.hs*=1-dt*6;
 const bar=V.song/V.beat/4;if(!V.path||V.sec&&V.sec.type==='slide'){const k=G.paw+':'+G.done;if(V.pk!==k){V.pk=k;V.path=tips();V.pts=V.path.getPoints(30)}}
 // 한 마디 쉬는 동안 다음 미니게임을 알려 줍니다
 if(!G.over)V.secs.forEach((s,i)=>{if(i>V.ban&&bar>=s.bar-1.05){V.ban=i;V.sec=s;banner(...GAMES[s.type]);say(GAMES[s.type][1])}});
 peek(dt);if(!G.over){petting();sustain(dt);for(const n of V.notes)if(!n.s&&!n.dur&&when(n)<-GOOD-(n.type==='pet'?.06:0)){miss(n);passed(n);if(G.over)break}}
 const need=V.sec?V.sec.pw:0,low=V.sec&&V.sec.type==='pet'&&!G.over?.55:0;
 if(!G.over&&need!==G.paw){V.pawY+=dt*7;if(V.pawY>2.5){G.paw=need;G.claws=newClaws(need);G.claws.forEach((_,i)=>shapeClaw(i))}}
 else if(!V.run)V.pawY+=(low-V.pawY)*(1-Math.exp(-dt*7));
 if(V.run){V.run+=dt;V.pawY+=dt*9}
 if(!G.over&&V.song>=V.end){G.over=1;const g0=G;setTimeout(()=>G===g0&&finish(),500)}
 V.bits=V.bits.filter(b=>{b.vy-=8*dt;const p=b.m.position;p.x+=b.vx*dt;p.y+=b.vy*dt;p.z=Math.min(2.4,p.z+dt);b.m.rotation.z+=b.r*dt;if(p.y>-4)return true;P.bits.remove(b.m)});
 V.burst=V.burst.filter(b=>(b.t+=dt)<.45);hud()}
function pose(dt=.016){const t=V.t,bt=V.song/V.beat,fq=((bt%1)+1)%1,up=calmMotion||V.song<0?0:Math.pow(1-fq,2.2),side=Math.floor(bt)%2?1:-1,ty=V.sec?V.sec.type:'',nk=V.nk;
 const nn=G.over?null:V.notes.find(n=>!n.s),tapN=nn&&nn.type==='tap'&&nn.sec===V.sec&&nn.sec.pw===G.paw?nn:null,ang=clamp(Math.max(.5-G.pat/80,V.angry?.9:0,G.over===2?1:0),0,1)*(V.calm||V.shut?0:1);
 const zt=calmMotion||G.over?[1,0]:ty==='pet'?[1.14,.42]:ty==='slide'?[1.1,-.12]:ty==='hold'?[1.1,-.3]:[1,0],f=1-Math.exp(-dt*3);V.z+=(zt[0]-V.z)*f;V.dy+=(zt[1]-V.dy)*f;aim(V.z*(1+up*.004),V.dy);
 const lookX=V.bal?ballAt(V.bal).x:tapN?TOES[tapN.l][0]:nk?(nk.hold>=0?TOES[nk.hold][0]:Math.sin(t*3)*.5)*(nk.st?1:.2):ty==='pet'?(V.hx||0)*.6:0;V.lk=(V.lk||0)+(lookX-(V.lk||0))*(1-Math.exp(-dt*9));
 face({anger:ang,shut:nk?V.calm>0||nk.st===0:V.shut>0||V.calm>0||V.press||(t%4.3)<.12,wide:G.over===2||!!nk&&nk.st===2,mouth:V.mouth>0||G.over===2,lick:V.calm>0,t,flick:nk?nk.st===1&&Math.sin(t*20)>0:up>.7&&Math.floor(bt)%4===3,lx:V.lk,ly:ty==='pet'?0:-.8,sq:calmMotion?0:V.hs+up*.04});
 P.head.rotation.set(ty==='pet'?0:.05,V.lk*.08,calmMotion?0:ty==='pet'?-V.lk*.09:side*(.035+.02*Math.min(1,G.combo/20))*Math.sin(fq*Math.PI));P.head.position.x=ty==='pet'?V.lk*.06:0;V.nd=(V.nd||0)+((nk?[.13+(calmMotion?0:Math.sin(t*1.7)*.05),.02,.2][nk.st]:0)-(V.nd||0))*(1-Math.exp(-dt*(nk&&nk.st===2?18:6)));P.head.rotation.x+=V.nd;if(nk&&!calmMotion)P.head.rotation.z=nk.st===0?Math.sin(t*.85)*.07:nk.st===1?.06:-V.lk*.05;P.tail.rotation.set(0,0,calmMotion?0:Math.sin(bt*Math.PI/2)*.13*(ang>.5?2:1));
 {const on=ty==='pet'&&!G.over;V.hx=on?handAt():0;V.hy=(V.hy??1)+((on?0:1)-(V.hy??1))*(1-Math.exp(-dt*7));P.hand.visible=V.hy<.97;const a=V.hx*.62;P.hand.position.set(a,2.34-a*a*.35+V.hy*2.4,.98-a*a*.35);P.hand.rotation.set(-.12,a*.3,-V.hx*.2)}
 rig.position.x=V.run?V.run*V.run*7:0;P.churu.visible=V.calm>0;P.churu.position.y=1.02+Math.sin(t*14)*.02;
 V.px=calmMotion||V.calm||ty!=='tap'?0:Math.sin(bt*Math.PI/2)*cat.sway;P.paw.position.set(V.px,-V.pawY-up*.02,0);
 P.toes.forEach((o,i)=>{const k=G.claws[i],near=tapN&&tapN.l===i?clamp(1-when(tapN)/V.appr,0,1):0,s=V.sq*(V.last===i?1:.12)+near*.07,out=ty==='slide'||(!k.done&&(ty==='tap'||ty==='peek'||!ty));
  o.o.scale.set(1+s,1-s*.7+near*.05,1+s*.4);o.bean.scale.set(1+near*.12,1+near*.12,1);o.mark.visible=!!k.done;
  o.e=clamp(o.e+(out?5:-4)*dt,0,1);const sy=.35+.65*o.e;o.c.scale.y=sy;o.c.position.y=TOES[i][1]+TOP-(k.remain/CS*sy+(k.done?.05:-.15))*(1-o.e)});
 const pr=V.press?.12:0;V.pr=(V.pr||0)+(pr-(V.pr||0))*(1-Math.exp(-dt*18));P.pad.scale.set(1+V.sq*.25+V.pr*.6+up*.02,1-V.sq*.25+V.pr*.3+up*.02,1-V.pr*3);
 P.clip.visible=!G.over&&V.pawY<.3&&(!!tapN||V.snip>0||!!nk&&nk.hold>=0);if(nk&&nk.hold>=0&&!V.snip){const h=nk.hold,q=1-Math.exp(-dt*18);V.cx+=(TOES[h][0]-V.cx)*q;V.cy+=(TOES[h][1]+TOP+(G.claws[h].remain-6)/CS-V.cy)*q}
 if(tapN&&!V.snip){const k=G.claws[tapN.l],q=1-Math.exp(-dt*14);V.cx+=(TOES[tapN.l][0]-V.cx)*q;V.cy+=(TOES[tapN.l][1]+TOP+(k.remain-9)/CS-V.cy)*q}
 V.sd=(V.sd??1)+((V.cx<0?1:-1)-(V.sd??1))*(1-Math.exp(-dt*16));P.clip.position.set(V.cx,V.cy,TZ+.1);P.clip.scale.x=Math.abs(V.sd)<.08?.08*(V.sd<0?-1:1):V.sd;P.half.forEach((h,i)=>h.rotation.z=(i?-1:1)*(V.snip>.03?.02:.22));
 const sl=ty==='slide'&&!G.over&&V.pawY<.2?V.bal||(nn&&nn.type==='slide'?nn:null):null;P.file.visible=!!sl;if(sl){const b=ballAt(sl);P.file.position.set(b.x,b.y+.04,b.z+.12);P.file.rotation.z=-b.x*.25+(sl.on?Math.sin(t*40)*.07:0)}}

/* 다가오는 동그라미와 길 */
const nt=$('nt'),c2=nt.getContext('2d'),colorOf=n=>n.type==='tap'?LANE[n.l]:n.type==='slide'?'#ffb13d':n.type==='pet'?'#ff86c8':'#8b9dff';
function rings(){const d=Math.min(quality>1?1:1.5,devicePixelRatio||1),W=Math.round(CW*d),H=Math.round(CH*d);if(nt.width!==W||nt.height!==H){nt.width=W;nt.height=H}const g=c2;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,CW,CH);if(G.over)return;const u=unit();g.lineCap=g.lineJoin='round';
 const circ=(x,y,r,w,c,a,e=TAU)=>{g.globalAlpha=clamp(a,0,1);g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.arc(x,y,Math.max(1,r),-Math.PI/2,-Math.PI/2+e);g.stroke()},near=(x,y,r0,p,a,c,m=1.9)=>{circ(x,y,r0,4,'#fff',a);const r=r0*(1+p*m);circ(x,y,r,13,'#fff',a*.95);circ(x,y,r,8,c,a)};
 if(V.nk&&V.song>=V.sec.bar*4*V.beat)TOES.forEach((t,i)=>{const k=G.claws[i],nk=V.nk;if(k.done)return;const[x,y]=spot(t[0],t[1]-.03-V.pawY,TZ+.55),me=nk.hold===i,c=nk.st===2?'#f0644f':nk.st===1?'#ffb13d':'#45c99b';circ(x,y,u*.4,me?13:8,'#fff',.9);circ(x,y,u*.4,me?8:3.5,'#f1dccf',.9);const f=(k.hit+(me?nk.acc/V.beat*2:0))/cat.nap.cuts;if(f>.01)circ(x,y,u*.4,me?8:5,c,1,Math.min(1,f)*TAU)});
 for(let i=V.notes.length-1;i>=0;i--){const n=V.notes[i],w=when(n),D=(n.dur||0)*V.beat;if(n.s||w>V.appr||w<-D-GOOD||(n.type!=='pet'&&(n.sec.pw!==G.paw||V.pawY>1)))continue;const p=clamp(w/V.appr,0,1),c=colorOf(n);let a=clamp((1-p)*3.5,0,1);if(w<-D)a*=1+(w+D)/GOOD;
  if(n.type==='tap'){if(cat.hide)a*=p>.45?1:.25+p*.6;const[x,y]=spot(TOES[n.l][0]+V.px,TOES[n.l][1]-.03-V.pawY,TZ+.55);g.globalAlpha=a*.28;g.fillStyle='#fff';g.beginPath();g.arc(x,y,u*.33,0,TAU);g.fill();near(x,y,u*.33,p,a,c)}
  else if(n.type==='slide'){const pts=V.pts.map(v=>spot(v.x,v.y,v.z)),ln=(w0,col,al,arr=pts)=>{g.globalAlpha=al;g.lineWidth=w0;g.strokeStyle=col;g.beginPath();arr.forEach((q,j)=>j?g.lineTo(...q):g.moveTo(...q));g.stroke()};const q=clamp(-w/D,0,1),dn=n.dir>0?pts.slice(0,Math.max(2,Math.ceil(q*31))):pts.slice(Math.min(29,30-Math.floor(q*30)));
   ln(u*.42,'#fff',a*.5);ln(u*.3,'#ffd894',a*.6);if(w<0)ln(u*.3,'#ff9fb2',a*.85,dn);g.globalAlpha=a;g.strokeStyle='#fff';g.lineWidth=5;for(let j=4;j<30;j+=5){const[x,y]=pts[j],[X,Y]=pts[Math.min(30,j+1)],an=Math.atan2(Y-y,X-x)+(n.dir>0?0:Math.PI);g.save();g.translate(x,y);g.rotate(an);g.beginPath();g.moveTo(-4,-6);g.lineTo(3,0);g.lineTo(-4,6);g.stroke();g.restore()}
   const b=ballAt(n),[x,y]=spot(b.x,b.y,b.z);if(w>0)near(x,y,u*.3,p,a,c);else{circ(x,y,u*.34,12,'#fff',a);circ(x,y,u*.34,7,n.on?'#45c99b':c,a)}}
  else if(n.type==='pet'){if(n!==V.notes.find(q=>!q.s))continue;const[x,y]=spot(n.dir*1.02,1.62,.7),r=u*(.15+.09*(1-p)),go=clamp(1-w/(1.05*V.beat),0,1);
   // 갈 쪽을 알려 주는 화살 무늬와, 닿을 때 커지는 하트
   g.lineWidth=7;for(let j=0;j<4;j++){const X=n.dir*(-.5+j*.33),[hx,hy]=spot(X,1.93-X*X*.3,1),f=clamp(go*4.6-j,0,1);g.save();g.translate(hx,hy);g.scale(n.dir,1);for(const[k,z,o]of[[11,'#fff',.9],[6,c,.25+f*.75]]){g.globalAlpha=a*o;g.lineWidth=k;g.strokeStyle=z;g.beginPath();g.moveTo(-u*.05,-u*.09);g.lineTo(u*.05,0);g.lineTo(-u*.05,u*.09);g.stroke()}g.restore()}
   g.globalAlpha=a;g.beginPath();g.moveTo(x,y+r);g.bezierCurveTo(x-r*1.7,y-r*.1,x-r*.9,y-r*1.3,x,y-r*.45);g.bezierCurveTo(x+r*.9,y-r*1.3,x+r*1.7,y-r*.1,x,y+r);g.lineWidth=10;g.strokeStyle='#fff';g.stroke();g.fillStyle=n.ok?'#45c99b':c;g.fill()}
  else{const[x,y]=spot(PAD[0],PAD[1]-V.pawY,1.6);if(w>0)near(x,y,u*.68,p,a,c,.9);else{circ(x,y,u*.72,18,'#fff',a*.9);circ(x,y,u*.72,11,n.on?'#45c99b':c,a,clamp(-w/D,.01,1)*TAU)}}}
 for(const b of V.burst){const[x,y]=spot(b.x,b.y-(b.y<0?V.pawY:0),1.5),q=b.t/.45,r0=u*.36,k=b.p?8:5;circ(x,y,r0*(1+q*.9),9*(1-q)+1,b.p?'#fff':b.c,1-q);g.fillStyle=b.c;g.globalAlpha=1-q;for(let i=0;i<k;i++){const a=i/k*TAU+.3,r=r0*(1.1+q*1.2);g.beginPath();g.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,6*(1-q)+1,0,TAU);g.fill()}}g.globalAlpha=1}

let CW=0,CH=0,LW=0,paused=false;
const ratio=()=>Math.min([1.6,1.25,1,.8][quality],devicePixelRatio||1),spot=(x,y,z)=>{const v=new T.Vector3(x,y,z).project(cam);return[(v.x+1)/2*CW,(1-v.y)/2*CH]},unit=()=>Math.abs(spot(1,0,TZ)[0]-spot(0,0,TZ)[0]);
function fit(){const r=$('stage').getBoundingClientRect();if(!r.width||!R3)return;CW=r.width;CH=r.height;LW=$('line').clientWidth;$('play').classList.toggle('lite',quality>1);R3.shadowMap.needsUpdate=true;view(CW,CH,ratio());aim(V?V.z:1,V?V.dy:0)}
let last=0,slow=0,fr=0,tick=0;quality=clamp(save.q|0,0,3);
function loop(n){requestAnimationFrame(loop);const raw=(n-last)/1000||0,dt=Math.min(.04,raw);last=n;
 if(G&&R3){if(!$('end').hidden||paused)return;step(dt,raw);pose(dt);if(++tick%(quality>1?4:2)===0)R3.shadowMap.needsUpdate=true;R3.render(scene,cam);rings();if(raw<.2){slow+=raw;if(++fr>=24){if(slow/fr>.021&&quality<3&&V.t>1){quality++;save.q=quality;store();fit()}slow=fr=0}}}
 else if(!G&&R3&&ready&&!calmMotion&&!moving&&open(cur)&&n-shotAt>40){ht+=Math.min(.1,(n-shotAt)/1000);shotAt=n;shot(cur,true)}}
function pause(on){if(!G||G.over)return;paused=on;$('rest').hidden=!on;PT.down=false;PT.kl=null;if(on)$('cont').focus({preventScroll:true})}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});

const xy=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.addEventListener('pointerdown',e=>{if(!G||G.over||paused)return;e.preventDefault();audio();const[x,y]=xy(e);PT.down=true;PT.run=0;PT.dir=0;PT.id=e.pointerId;PT.x=PT.ax=x;PT.y=y;try{cv.setPointerCapture(e.pointerId)}catch(_){}
 const ty=V.sec?V.sec.type:'tap';if(ty==='tap'){let b=-1,bd=unit()*.72;TOES.forEach((t,i)=>{const s=spot(t[0]+(V.px||0),t[1],TZ+.4),d=Math.hypot(s[0]-x,s[1]-y);if(d<bd){bd=d;b=i}});if(b>=0)tap(b)}});
cv.addEventListener('pointermove',e=>{if(!G||(PT.down?e.pointerId!==PT.id:e.pointerType!=='mouse'))return;const[x,y]=xy(e),d=x-PT.ax;PT.x=x;PT.y=y;PT.hov=e.pointerType==='mouse';
 // 어느 쪽으로 얼마나 문질렀는지. 살짝 떨리는 것은 방향이 바뀐 것으로 치지 않습니다
 if(!d)return;const s=Math.sign(d);if(s===PT.dir||!PT.dir)PT.run+=Math.abs(d);else if(Math.abs(d)>7)PT.run=Math.abs(d);else return;PT.dir=s;PT.ax=x;PT.mt=V.song});
cv.addEventListener('pointerleave',()=>PT.hov=false);
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(e.pointerId===PT.id){PT.down=false;PT.dir=PT.run=0}});
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if($('home').hidden){if(!G)return;if(e.key==='Escape'){pause(!paused);return}if(e.repeat||paused||!$('end').hidden)return;const l={KeyD:0,KeyF:1,KeyJ:2,KeyK:3}[e.code];if(l!==undefined){if(V.sec&&V.sec.type==='peek')PT.kl=l;else tap(l)}else if(e.code==='ArrowLeft')rub(-1);else if(e.code==='ArrowRight')rub(1);else if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();PT.key=true}}
 else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(cur+(e.key==='ArrowLeft'?-1:1))}});
addEventListener('keyup',e=>{if(e.code==='Space')PT.key=false;PT.kl=null});

/* ---------- 점토판 테두리: 도구로 살짝 그은 듯, 굵기와 결이 흔들리는 가는 홈 한 줄 ---------- */
{const M=112,at=(i,o)=>{const q=Math.floor(i/28),k=i%28,a=Math.PI*(1+k/24),X=(k<12?48+Math.cos(a)*(38+o):48+(k-12)*9)-120,Y=(k<12?48+Math.sin(a)*(38+o):10-o)-120,c=[1,0,-1,0][q],n=[0,1,0,-1][q];return(120+X*c-Y*n).toFixed(2)+' '+(120+X*n+Y*c).toFixed(2)};
 const side=s=>'M'+Array.from({length:M},(_,i)=>{const t=i/M*TAU;return at(i,.9*Math.sin(3*t+1)+.6*Math.sin(7*t+2)+s*(.75+.3*Math.sin(5*t)+.2*Math.sin(11*t+1)))}).join('L')+'Z',d=side(1)+side(-1);
 document.documentElement.style.setProperty('--rim',`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240"><g fill-rule="evenodd"><path d="${d}" fill="#fff" fill-opacity=".9" transform="translate(.7 1.3)"/><path d="${d}" fill="#d8a48f" fill-opacity=".6"/></g></svg>`)}")`)}

/* ---------- 단계 카드 ---------- */
let cur=0,fresh=-1,moving=false,ready=false,shotAt=0,ht=0,hop=0;
const open=i=>i===0||!!save.best[CATS[i-1].id];
$('cats').innerHTML=CATS.map((c,i)=>`<section class="cat quilt" id="c${i}"><div class="tag clay">${i+1}단계</div><div class="pic" id="p${i}"><canvas id="h${i}"></canvas><svg class="lk" viewBox="0 0 92 104" aria-hidden="true"><path d="M24 48V32a22 22 0 0 1 44 0v16" fill="none" stroke="#fff6e9" stroke-width="13" stroke-linecap="round"/><rect x="7" y="44" width="78" height="56" rx="24" fill="#ffc845"/><path d="M7 78a22 22 0 0 0 22 22h34a22 22 0 0 0 22-22 24 14 0 0 1-22 10H29A24 14 0 0 1 7 78Z" fill="#eda529"/><g fill="#8a4f1d" transform="translate(32 57)">${PAW}</g></svg></div><h2></h2><div id="s${i}"></div><div class="mg"></div><button class="go clay" id="go${i}"></button></section>`).join('');
$('dots').innerHTML=CATS.map(()=>`<svg viewBox="0 0 28 28" fill="#fff">${PAW}</svg>`).join('');
CATS.forEach((c,i)=>$('p'+i).style.backgroundImage=c.bg);
function home(to){G=V=null;paused=false;$('play').hidden=$('rest').hidden=true;$('home').hidden=false;const f=fresh;fresh=-1;faces();go(typeof to==='number'?to:f>0?f:cur,false);
 if(f>0){const e=$('c'+f);e.classList.remove('new');void e.offsetWidth;e.classList.add('new');sfx.good();setTimeout(()=>e.classList.remove('new'),900)}}
function go(i,smooth=true){i=clamp(i,0,3);const b=$('cats'),e=$('c'+i);b.scrollTo({left:e.offsetLeft+e.offsetWidth/2-b.clientWidth/2,behavior:smooth&&!calmMotion?'smooth':'instant'});mark(i)}
function mark(i){cur=i;$('home').style.backgroundImage=CATS[i].bg;CATS.forEach((_,k)=>$('c'+k).classList.toggle('on',k===i));[...$('dots').children].forEach((d,k)=>d.setAttribute('class',k===i?'on':''));$('prev').disabled=i===0;$('nx').disabled=i===3}
let st;$('cats').addEventListener('scroll',()=>{const b=$('cats'),m=b.scrollLeft+b.clientWidth/2;let n=0,bd=1e9;CATS.forEach((_,i)=>{const e=$('c'+i),d=Math.abs(e.offsetLeft+e.offsetWidth/2-m);if(d<bd){bd=d;n=i}});moving=true;clearTimeout(st);st=setTimeout(()=>moving=false,140);if(n!==cur)mark(n)},{passive:true});
$('prev').onclick=()=>go(cur-1);$('nx').onclick=()=>go(cur+1);
function shot(i,keep){const c=CATS[i],k=$('h'+i),w=k.offsetWidth,h=k.offsetHeight,d=Math.min(ratio(),1.25);if(!w||!h||!R3)return;if(!keep)R3.shadowMap.needsUpdate=true;const live=i===cur&&!calmMotion&&open(i),t=live?ht:1;hop=Math.max(0,hop-.035);
 dress(c);const lk=Math.sin(t*.8+i);face({shut:hop>.1||(live&&t%3.7<.13),lx:lk,sq:(live?Math.sin(t*2.4)*.016:0)+Math.sin(hop*14)*hop*.1,flick:t%4<.2});rig.position.x=0;P.head.position.x=0;P.head.rotation.set(0,lk*.16,[.03,-.06,.02,.05][i]+(live?Math.sin(t*1.3)*.04:0));P.tail.rotation.z=Math.sin(t*1.6)*.14;
 P.paw.visible=P.churu.visible=P.bed.visible=P.hand.visible=false;R3.setPixelRatio(d);R3.setSize(w,h,false);cam.aspect=w/h;cam.zoom=1;const D=Math.max(3.7/2/TAN/cam.aspect,3.4/2/TAN),vh=2*D*TAN,cy=-.35+vh/2;cam.position.set(0,cy+.5,D+.5);cam.lookAt(0,cy,0);cam.updateProjectionMatrix();R3.render(scene,cam);
 if(k.width!==cv.width)k.width=cv.width;if(k.height!==cv.height)k.height=cv.height;const x=k.getContext('2d');x.clearRect(0,0,k.width,k.height);x.drawImage(cv,0,0)}
const SHORT={peek:'눈치',tap:'톡톡',slide:'쓱쓱',pet:'쓰담',hold:'꾹꾹'};
function label(i){const c=CATS[i],e=$('c'+i),o=open(i);e.classList.toggle('lock',!o);e.querySelector('h2').textContent=o?c.name:'???';$('s'+i).innerHTML=bells(save.best[c.id]||0);
 e.querySelector('.mg').innerHTML=o?[...new Set(c.menu)].map(m=>`<span>${SHORT[m]}</span>`).join(''):`<span>${CATS[i-1].name} 발톱을 다 깎으면 열려요</span>`;$('go'+i).innerHTML=o?`<svg viewBox="0 0 28 28" fill="#8f3a50" aria-hidden="true">${PAW}</svg>시작`:'잠겼어요';$('go'+i).disabled=!o}
function faces(){ready=true;CATS.forEach((c,i)=>{label(i);shot(i)});$('total').innerHTML=`<svg viewBox="-27 -29 54 54" aria-hidden="true">${bell(1)}</svg>${CATS.reduce((a,c)=>a+(save.best[c.id]||0),0)} / 12`}
CATS.forEach((c,i)=>{$('go'+i).onclick=()=>{if(R3&&open(i)){cur=i;audio();start(i)}};$('h'+i).onclick=()=>{if(i!==cur)return go(i);if(open(i)){hop=1;audio();sfx.meow()}}});
$('pause').onclick=()=>pause(true);$('cont').onclick=()=>pause(false);$('redo').onclick=()=>{paused=false;start(G.ci)};$('back').onclick=$('list').onclick=()=>home();$('churu').onclick=treat;$('again').onclick=()=>{fresh=-1;start(G.ci)};$('next').onclick=()=>G.over===1?home(G.ci+1):start(G.ci);
// 쉬는 창과 결과 창 단추 그림
const ico=(c,s,v='0 0 28 28')=>`<svg viewBox="${v}" fill="${c}" stroke="${c}" stroke-width="0" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg>`,SPK='<path d="M4 11h4l6-5v16l-6-5H4Z" stroke-width="3.5"/>';
const ICO={play:ico('#2f6f55','<path d="M9 6.500 21 14 9 21.500Z" stroke-width="5"/>'),paw:ico('#2f6f55',PAW),
 on:ico('#8a5a3c',SPK+'<path d="M19 10.500q2.500 3.500 0 7M22.800 7q5 7 0 14" fill="none" stroke-width="3"/>'),off:ico('#8a5a3c',SPK+'<path d="m19.500 11 6 6m0-6-6 6" fill="none" stroke-width="3.200"/>'),
 redo:ico('#8a5a3c','<path d="M22.500 15.500A8.700 8.700 0 1 1 19.500 8" fill="none" stroke-width="4"/><path d="M21.500 4v6.500H15Z" stroke-width="2.500"/>'),
 cat:ico('#8f3a50','<path d="M-20 2-19.500-13Q-19-19.500-13.500-16.500L-7-12H7L13.500-16.500Q19-19.500 19.500-13L20 2C20 15 10 20 0 20S-20 15-20 2Z"/><g fill="#ffe3e8"><circle cx="-8" cy="1" r="3"/><circle cx="8" cy="1" r="3"/></g><path d="M-5 8q2.500 4 5 0 2.500 4 5 0" fill="none" stroke="#ffe3e8" stroke-width="2.600"/>','-22 -21 44 44')};
for(const[i,k]of[['cont','play'],['redo','redo'],['back','cat'],['again','redo'],['list','cat']])$(i).insertAdjacentHTML('afterbegin',ICO[k]);
const sl=()=>{$('snd').innerHTML=save.snd?ICO.on+'소리 켜짐':ICO.off+'소리 꺼짐';$('snd').setAttribute('aria-pressed',save.snd)};$('snd').onclick=()=>{save.snd=!save.snd;store();sl()};sl();
try{if(!T)throw Error('3D 라이브러리 없음');build();try{BELL=castBells();castLock()}catch(e){console.error(e)}}catch(e){R3=null;console.error(e);$('total').textContent='3D 화면을 열지 못했어요. 새로고침해 주세요.'}
let hw='';const ro=new ResizeObserver(()=>{if(G)fit();else{const k=innerWidth+'x'+innerHeight;if(k!==hw&&R3){hw=k;faces();go(cur,false)}}});ro.observe(document.body);
const boot=d=>{if(R3&&d&&d.ci>=0){faces();go(d.ci,false)}};
window.claude?.hot?.snapshot?.(()=>({ci:G?G.ci:cur}));window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
requestAnimationFrame(loop);
