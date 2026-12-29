/* 첫해 뜨기 전에: 눈 덮인 섬을 걸으며 새해 복을 짓는 3D 산책
   장소와 글은 맨 위 SITES, 월별 복은 POTS와 MON, 운세는 F에서 바꿉니다 */
"use strict";
const jua=(f,t)=>new Promise(r=>window.juaOn?r():addEventListener('jua',r,{once:true})).then(()=>document.fonts.load(f,t));
const $=i=>document.getElementById(i),T=window.THREE,{sin,cos,abs,min,max,PI,hypot,random}=Math;
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

/* ---------- 의식 장소 ---------- */
const SITES=[
 {id:'yard',n:'마당 쓸기',x:-2,z:30,r:9,h:2,verb:'비질\n하기',why:'섣달그믐이면 집을 구석구석 쓸어 묵은해를 털어냈어요.',ok:'묵은 먼지를 다 쓸었어요. 복이 앉을 자리가 생겼네요.'},
 {id:'well',n:'첫 우물물 뜨기',x:18,z:26,r:5,h:2,verb:'물\n뜨기',why:'정월 새벽에 남보다 먼저 뜬 우물물을 용알이라 부르며 귀하게 여겼어요.',ok:'달이 담긴 첫 물을 떴어요. 올해 운이 맑게 고여요.'},
 {id:'stone',n:'돌탑 쌓기',x:-14,z:-20,r:6,h:8.5,verb:'돌\n얹기',why:'고갯길 돌무더기에 돌 하나를 얹으며 무사하기를 빌었어요.',ok:'다섯 층이 꼿꼿하게 섰어요. 올해는 잘 안 흔들려요.'},
 {id:'bell',n:'새해 종 치기',x:-37,z:-2,r:9,h:5.5,verb:'종\n치기',why:'제야의 종은 서른세 번 쳐요. 여기서는 세 번이면 돼요.',ok:'종소리가 섬을 한 바퀴 돌았어요. 나쁜 기운이 놀라 달아났어요.'},
 {id:'tree',n:'소원 나무',x:35,z:-7,r:7,h:5,verb:'소원\n묶기',why:'마을을 지키는 당산나무에 오색 천을 묶고 소원을 빌었어요.',ok:'매듭이 단단해요. 바람이 불 때마다 소원을 읽어 줄 거예요.'},
 {id:'kite',n:'액막이연 날리기',x:45,z:23,r:6,h:3.2,verb:'연\n날리기',why:'정월이면 연에 나쁜 운을 적어 띄운 뒤 줄을 끊어 멀리 보냈어요.',ok:'바다 건너로 가 버렸어요. 이제 달님 것이 아니에요.'},
];
SITES[5].ok='바다 건너로 가 버렸어요. 이제 내 것이 아니에요.';
const TOP={id:'top',n:'산꼭대기 해맞이',x:0,z:-34,r:7,h:16.6,verb:'해\n맞이'};
const PATHS=[[0,50,0,38],[0,38,-2,30],[-2,30,18,26],[18,26,45,23],[45,23,35,-7],[-2,30,2,8],[2,8,35,-7],[2,8,-37,-2],[2,8,-14,-20],[-14,-20,-9,-31],[-9,-31,0,-34]];
const land=(x,z)=>sm(73,57,hypot(x,z)+3*sin(x*.13)+3*cos(z*.11+1));
function H(x,z){
  const e=land(x,z);let m=19*Math.exp(-(x*x+(z+34)**2)/400);if(m>15.5)m=15.5+(m-15.5)*.25;
  let h=-3+4.7*e+e*(m+.45*sin(x*.21+1)*cos(z*.19)+.5*sin(x*.09)*sin(z*.1+2));
  for(const s of FLATS){const d=hypot(x-s.x,z-s.z);if(d<s.r*2)h=lerp(s.h,h,sm(s.r*.9,s.r*2,d))}
  return h}
const FLATS=[...SITES,TOP];
const pathD=(x,z)=>{let b=99;for(const[a,c,d,e]of PATHS){const u=d-a,v=e-c,t=clamp(((x-a)*u+(z-c)*v)/(u*u+v*v));b=min(b,hypot(x-a-u*t,z-c-v*t))}return b};

/* ---------- 저장 ---------- */
let S={done:[],pots:[],wish:'',worry:'',cat:'kong',nick:'',end:false};
const KEY='catgames:sunrise',save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&Array.isArray(o.done)&&Array.isArray(o.pots))S=Object.assign(S,o)}catch(e){}
const has=i=>S.done.includes(i),AGAIN=['yard','well','stone','bell'],TIMES=5,left=i=>has(i)?TIMES-1-(S.more||[]).filter(q=>q==i).length:TIMES,rest=i=>!has(i)?'':left(i)>1?` ${left(i)}번 남았어요.`:' 이번이 마지막이에요.',more=i=>AGAIN.includes(i)||left(i)>0; /* AGAIN은 몇 번이든, 소원과 연은 모두 다섯 번(더 한 것은 S.more에 적는다) */

/* ---------- 장면 ---------- */
let R;
try{R=new T.WebGLRenderer({canvas:$('view'),antialias:true})}catch(e){/* 3D를 못 켜는 기기: 불러오는 화면에 갇히지 않게 알려 주고 돌아갈 길을 준다 */
 $('load').querySelector('i').remove();$('load').querySelector('p').textContent='이 브라우저에서는 섬을 그릴 수 없어요';const b=document.createElement('button');b.textContent='목록으로';b.style.cssText='font:20px Jua,sans-serif;padding:10px 24px;border-radius:18px;background:#5b4565;color:#fff';b.onclick=()=>{try{if(parent!==window&&parent.closeGame)return parent.closeGame()}catch(e){}location.href='../../index.html'};$('load').append(b);throw e}
R.setPixelRatio(min(devicePixelRatio||1,1.75));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.3,900);scene.fog=new T.Fog(0xffffff,24,190);
const hemi=new T.HemisphereLight(0xffffff,0x8a7fb0,.8),sunL=new T.DirectionalLight(0xffffff,1);
sunL.castShadow=true;sunL.shadow.mapSize.set(1024,1024);Object.assign(sunL.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:1,far:120});sunL.shadow.bias=-.0012;sunL.shadow.normalBias=.05;
scene.add(hemi,sunL,sunL.target);
/* 만화식 명암: 밝은 면과 그늘을 또렷하게 나누고 윗가장자리에 노을빛을 두른다 */
T.ShaderChunk.lights_phong_pars_fragment=T.ShaderChunk.lights_phong_pars_fragment.replace('float dotNL = saturate( dot( geometry.normal, directLight.direction ) );','float dotNL = smoothstep(-.12,.3,dot(geometry.normal,directLight.direction));');
T.ShaderLib.phong.fragmentShader=T.ShaderLib.phong.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','float rim=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.5)*smoothstep(.1,.9,normal.y);outgoingLight+=rim*vec3(.42,.32,.08)*(.3+diffuseColor.rgb);outgoingLight=mix(vec3(dot(outgoingLight,vec3(.3,.59,.11))),outgoingLight,1.05);gl_FragColor=vec4(outgoingLight,diffuseColor.a);');
const PH=o=>new T.MeshPhongMaterial({shininess:1,specular:0,...o});
const dab=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='rgb(128,128,128)';x.fillRect(0,0,256,256);for(let i=0;i<1500;i++){const X=rnd()*256,Y=rnd()*256,a=rnd()*7,l=4+rnd()*8,k=112+rnd()*34;x.fillStyle=`rgb(${92+rnd()*72|0},${92+rnd()*72|0},${k|0})`;for(const u of[-256,0,256])for(const v of[-256,0,256]){if(X+u<-20||X+u>276||Y+v<-20||Y+v>276)continue;x.beginPath();x.ellipse(X+u,Y+v,l,l*.6,a,0,7);x.fill()}}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t})(),uD={value:dab},uP={value:new T.Vector3()};
/* 공 여러 개를 이음새 없이 녹여 한 덩어리로. 중심(또는 세로축)에서 바깥으로 표면을 찾는다 */
function melt(B,k,W,Hh,o={}){const f=(x,y,z)=>{let d=9;for(const b of B){const h=b[4]||b[3],q=b[5]||b[3],X=(x-b[0])/b[3],Y=(y-b[1])/h,Z=(z-b[2])/q,e=(Math.sqrt(X*X+Y*Y+Z*Z)-1)*min(b[3],h,q),t=max(k-abs(d-e),0)/k;d=min(d,e)-t*t*k*.25}return d};
 const g=new T.SphereGeometry(1,W,Hh),p=g.attributes.position,n=g.attributes.normal,c=o.c||[0,0,0],v=new T.Vector3(),E=.02;
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),X,Y,Zz;if(o.axis){const l=hypot(x,z)||1,Y0=lerp(o.axis[0],o.axis[1],(y+1)/2);let a=0,b=4;const ux=x/l,uz=z/l;for(let j=0;j<18;j++){const m=(a+b)/2;f(ux*m,Y0,uz*m)<0?a=m:b=m}if(l<.01||f(0,Y0,0)>0)a=0;X=ux*a;Y=Y0;Zz=uz*a}
  else{let t=o.R||5;for(let j=0;j<60;j++){const d=f(c[0]+x*t,c[1]+y*t,c[2]+z*t);if(d<.004)break;t-=max(d*.7,.004);if(t<0){t=0;break}}X=c[0]+x*t;Y=c[1]+y*t;Zz=c[2]+z*t}
  p.setXYZ(i,X,Y,Zz);v.set(f(X+E,Y,Zz)-f(X-E,Y,Zz),f(X,Y+E,Zz)-f(X,Y-E,Zz),f(X,Y,Zz+E)-f(X,Y,Zz-E));v.lengthSq()<1e-9?v.set(x,y,z):v.normalize();n.setXYZ(i,v.x,v.y,v.z)}return g}
/* 모서리를 둥글린 상자 */
const rbC={};function rbox(w,h,d){const r=min(.09,min(w,h,d)*.32),K=[w,h,d].map(v=>v.toFixed(2)).join();if(rbC[K])return rbC[K];const g=new T.BoxGeometry(1,1,1,3,3,3),p=g.attributes.position,n=g.attributes.normal,v=new T.Vector3(),D=[w,h,d];for(let i=0;i<p.count;i++){const a=[p.getX(i),p.getY(i),p.getZ(i)],q=a.map((u,j)=>Math.sign(u)*(D[j]/2-r));v.set(...a.map(u=>abs(u)>.4?Math.sign(u):0)).normalize();p.setXYZ(i,q[0]+v.x*r,q[1]+v.y*r,q[2]+v.z*r);n.setXYZ(i,v.x,v.y,v.z)}return rbC[K]=g}
const LIT={value:new T.Color()},mats={},M=(c,o)=>o?PH({color:c,...o}):mats[c]||(mats[c]=GR(PH({color:c})));
function GR(m){m.onBeforeCompile=h=>{h.uniforms.uD=uD;h.vertexShader='varying vec3 vR;varying vec3 vQ;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vR=(modelMatrix*vec4(position,1.)).xyz;vQ=mat3(modelMatrix)*normal;');h.fragmentShader='varying vec3 vR;varying vec3 vQ;uniform sampler2D uD;\n'+h.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n vec3 aq=abs(vQ)+.001;aq/=aq.x+aq.y+aq.z;float gq=texture2D(uD,vR.zy*.5).b*aq.x+texture2D(uD,vR.xz*.5).b*aq.y+texture2D(uD,vR.xy*.5).b*aq.z;diffuseColor.rgb*=.86+gq*.28;')};m.customProgramCacheKey=()=>'grain'+(m.vertexColors?1:0);return m}
/* 봄 번지기: 의식을 마친 자리에서 눈이 녹고 풀이 돋는다. 색 두 벌(겨울 color, 봄 grass)을 섞는다 */
const BL=[...Array(8)].map(()=>new T.Vector3(0,0,-9)),BLT=Array(8).fill(-9),uBL={value:BL};
const BF='uniform vec3 uBL[8];float bloomAt(vec2 p){float m=-99.;for(int i=0;i<8;i++)m=max(m,uBL[i].z-distance(p,uBL[i].xy));return smoothstep(0.,2.6,m+sin(p.x*1.1)*.7+sin(p.y*1.3+p.x*.4)*.7);}\nvec3 landAt(vec2 p,float b){float k=clamp(.5+.35*sin(p.x*.16+1.)*cos(p.y*.14),0.,1.);return mix(mix(vec3(.83,.83,.94),vec3(.93,.91,.96),k),mix(vec3(.43,.60,.29),vec3(.68,.74,.33),k),b);}\n';
function LAND(o={},grow){const{fade,...mo}=o,m=PH({vertexColors:true,...mo});m.onBeforeCompile=h=>{h.uniforms.uBL=uBL;h.uniforms.uD=uD;h.uniforms.uP=uP;
 h.vertexShader='attribute vec3 grass;varying vec3 vG;varying vec2 vW;varying vec3 vL;varying vec3 vO;'+BF+h.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vG=grass;vL=position;vO=normal;
 #ifdef USE_INSTANCING
 vW=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xz;${grow?'float gb=bloomAt(vW);transformed*=gb*(1.+.35*sin(gb*3.14159));':''}
 #else
 vW=(modelMatrix*vec4(position,1.)).xz;
 #endif`);
 h.fragmentShader='varying vec3 vG;varying vec2 vW;varying vec3 vL;varying vec3 vO;uniform sampler2D uD;uniform vec3 uP;'+BF+h.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
 normal=normalize(normal+vec3(dq.rg-.5,0.)*DK);`.replace('DK',grow?'.15':o.map?'.35':'.55')).replace('#include <color_fragment>',`
 #ifndef USE_MAP
 if(uP.z<0.){vec3 vp=-vViewPosition;float kz=vp.z/uP.z;if(kz<.88){float q=length(vp.xy-uP.xy*kz)/(.55+1.5*kz);float ch=fract(dot(floor(gl_FragCoord.xy/2.),vec2(.5,.25)));if(q<1.&&ch<1.1-q*q)discard;}}
 vec3 an=abs(vO);an/=an.x+an.y+an.z;vec3 dq=texture2D(uD,vL.zy*.42).rgb*an.x+texture2D(uD,vL.xz*.42).rgb*an.y+texture2D(uD,vL.xy*.42).rgb*an.z;
 #else
 vec3 dq=texture2D(uD,vW*.31).rgb*.6+texture2D(uD,vW.yx*.057+.3).rgb*.4;
 #endif
 float pm=0.;
 #ifdef USE_MAP
 pm=clamp((1.-texelColor.b)*2.1,0.,1.);
 #endif
 #include <color_fragment>
 float bb=bloomAt(vW);vec3 gc=vG;
 #ifdef USE_MAP
 diffuseColor.rgb=vColor;
 #endif
 diffuseColor.rgb=mix(diffuseColor.rgb,gc,bb);
 #ifdef USE_MAP
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.80,.69,.50),vec3(.89,.79,.60),smoothstep(-1.,1.,sin(vW.x*.5)*cos(vW.y*.43))),pm);
 #endif
 #ifndef USE_MAP
 diffuseColor.rgb=mix(landAt(vW,bb),diffuseColor.rgb,smoothstep(min(-.05,FADE-.1),FADE,vL.y));
 #endif
 diffuseColor.rgb*=.72+dq.b*.56;`).replace(/FADE/g,(o.fade||.9).toFixed(2))};m.customProgramCacheKey=()=>'land'+(grow?1:0)+(o.fade||0);return m}
const G={box:new T.BoxGeometry(1,1,1),sph:new T.SphereGeometry(1,22,15),cyl:new T.CylinderGeometry(1,1,1,20),cone:new T.ConeGeometry(1,1,14),ico:new T.IcosahedronGeometry(1,2),lo:new T.SphereGeometry(1,9,6)};
function add(p,g,c,x,y,z,sx=1,sy=sx,sz=sx,sh=true){const rb=g=='box'&&min(sx,sy,sz)>.1,m=new T.Mesh(rb?rbox(sx,sy,sz):typeof g=='string'?G[g]:g,c&&c.isMaterial?c:M(c));m.position.set(x,y,z);if(!rb)m.scale.set(sx,sy,sz);m.castShadow=sh;m.receiveShadow=true;p.add(m);return m}
function group(x,z,ry=0,p=scene){const g=new T.Group();g.position.set(x,H(x,z),z);g.rotation.y=ry;p.add(g);return g}
function tex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return new T.CanvasTexture(c)}
const glowT=tex(64,64,c=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.3,'#ffffff88');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,64,64)});
function glow(p,c,x,y,z,s,o=.7){const m=new T.Sprite(new T.SpriteMaterial({map:glowT,color:c,transparent:true,opacity:o,depthWrite:false,blending:T.AdditiveBlending,fog:false}));m.position.set(x,y,z);m.scale.set(s,s,1);p.add(m);return m}
const solids=[],blk=[],solid=(x,z,r)=>solids.push([x,z,r]);

/* 하늘과 바다 */
const U={top:{value:new T.Color()},mid:{value:new T.Color()},hor:{value:new T.Color()},sun:{value:new T.Vector3(0,0,-1)},gl:{value:.4},time:{value:0},sea:{value:new T.Color()},deep:{value:new T.Color()}};
const sky=new T.Mesh(new T.SphereGeometry(600,32,20),new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 top,mid,hor,sun;uniform float gl;varying vec3 d;void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(hor,mid,smoothstep(0.,.22,y));c=mix(c,top,smoothstep(.15,.75,y));float s=max(dot(n,normalize(sun)),0.);c+=vec3(1.,.55,.3)*(pow(s,6.)*.28+pow(s,60.)*.45)*gl;gl_FragColor=vec4(c,1.);}'}));
sky.renderOrder=-2;scene.add(sky);
const sea=new T.Mesh(new T.CircleGeometry(590,48),new T.ShaderMaterial({uniforms:U,
 vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:`uniform vec3 hor,sea,deep,sun;uniform float time,gl;varying vec3 w;
 void main(){vec3 v=w-cameraPosition;float d=length(v.xz);float r=length(w.xz);
 float a=sin(w.x*.35+sin(w.z*.22+time*.5)*1.6+time*.6)*sin(w.z*.5-time*.7+sin(w.x*.17)*2.);
 vec3 c=mix(sea,deep,smoothstep(60.,130.,r));c+=.05*smoothstep(.55,.9,a);
 float f=sin(r*.9-time*.9+sin(atan(w.z,w.x)*14.)*.7);c=mix(c,vec3(1.),smoothstep(.86,.98,f)*smoothstep(86.,68.,r)*.55);
 vec2 h=normalize(v.xz),s=normalize(sun.xz);float g=pow(max(dot(h,s),0.),140.);
 c+=vec3(1.,.62,.35)*g*gl*(.35+.65*smoothstep(-.1,.7,a));
 c=mix(c,hor,smoothstep(80.,480.,d));gl_FragColor=vec4(c,1.);}`}));
sea.rotation.x=-PI/2;scene.add(sea);
const sunB=new T.Mesh(new T.CircleGeometry(26,48),new T.MeshBasicMaterial({color:0xff6f42,fog:false}));scene.add(sunB);
const moon=new T.Mesh(new T.CircleGeometry(15,40),new T.MeshBasicMaterial({color:0xfff6dc,fog:false,transparent:true}));moon.position.set(230,300,380);moon.lookAt(0,0,0);scene.add(moon);
const stars=(()=>{const p=[];for(let i=0;i<420;i++){const a=rnd()*PI*2,y=.12+rnd()*.85,q=Math.sqrt(1-y*y);p.push(cos(a)*q*560,y*560,sin(a)*q*560)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const m=new T.Points(g,new T.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,transparent:true,fog:false,depthWrite:false}));scene.add(m);return m})();
const isl=M(0x6a5f96,{});for(let i=0;i<9;i++){const a=-PI/2+(i<4?-1:1)*(.22+.24*(i%5)),d=230+rnd()*70;add(scene,'ico',isl,cos(a)*d,-3,sin(a)*d,18+rnd()*22,12+rnd()*22,16,false)}
const cloudG=melt([[0,0,0,5,3.2,4],[5.5,-.6,.5,3.8,2.4,3],[-5.5,-.7,0,3.9,2.3,3],[2,1.8,-.5,3.4,2.4,3]],2.4,30,16,{R:13}),clouds=[],cloudM=M(0xfff6f4,{emissive:0x5a4a5c});for(let i=0;i<9;i++){const g=new T.Group(),a=rnd()*PI*2;g.position.set(cos(a)*(70+rnd()*60),30+rnd()*18,sin(a)*(70+rnd()*60));add(g,cloudG,cloudM,0,0,0,1+rnd()*.5,1,1.1,false);scene.add(g);clouds.push(g)}

/* 땅 */
{const N=132,g0=new T.PlaneGeometry(168,168,N,N);g0.rotateX(-PI/2);const p=g0.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,H(p.getX(i),p.getZ(i)));
 const g=g0,q=p,c=[],gr=[],a=new T.Color(),b=new T.Color(),snow=new T.Color(0xf6f0f4),w1=new T.Color(.83,.83,.94),w2=new T.Color(.93,.91,.96),sand=new T.Color(0xf0d6a4),rock=new T.Color(0xa294b4),gl=new T.Color(.68,.74,.33),gd=new T.Color(.43,.60,.29);g.computeVertexNormals();
 for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),ny=g.attributes.normal.getY(i);
  const kk=clamp(.5+.35*sin(x*.16+1)*cos(z*.14));a.copy(w1).lerp(w2,kk).lerp(snow,sm(11.5,14.5,y));a.lerp(sand,sm(1.4,.7,y));b.copy(gd).lerp(gl,kk);b.lerp(sand,sm(1.4,.7,y)).lerp(snow,sm(12.5,15.5,y)*.9);c.push(a.r,a.g,a.b);gr.push(b.r,b.g,b.b)}
 g.setAttribute('grass',new T.Float32BufferAttribute(gr,3));
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));const Z=512,map=tex(Z,Z,x=>{const im=x.createImageData(Z,Z),f=168/Z;for(let j=0,o=0;j<Z;j++)for(let i=0;i<Z;i++,o+=4){const X=i*f-84,Y=j*f-84,w=.35*sin(X*1.3+Y)+.25*sin(Y*2.1-X*.7),k=X*X+Y*Y>4600?0:max(sm(1.9,1.3,pathD(X,Y)+w),sm(7.7,7,hypot(X+2,Y-30)+w));im.data[o]=lerp(255,226,k);im.data[o+1]=lerp(255,184,k);im.data[o+2]=lerp(255,136,k);im.data[o+3]=255}x.putImageData(im,0,0)});map.anisotropy=4;
 const m=new T.Mesh(g,LAND({map}));m.receiveShadow=true;scene.add(m)}

/* 기와지붕 */
const tileT=tex(32,8,(c)=>{c.fillStyle='#fff';c.fillRect(0,0,32,8);c.fillStyle='#b9b9c8';c.fillRect(0,0,13,8)});tileT.wrapS=tileT.wrapT=T.RepeatWrapping;
const SN=new T.Color(0xf6f3fb);function roof(p,y,w,d,h,ridge=.45,col=0x4b5578){
 const g=new T.PlaneGeometry(2,2,w>2?Math.round(w*20):16,14);g.rotateX(-PI/2);const q=g.attributes.position,c=[],a=new T.Color(col),s=new T.Color(0xffffff),k=new T.Color(),uv=g.attributes.uv;
 for(let i=0;i<q.count;i++){const u=q.getX(i),v=q.getZ(i),t=max(abs(v),(abs(u)-ridge)/(1-ridge),0);q.setXYZ(i,u*w,h*Math.pow(1-t,1.45)+.55*(u*u*v*v)**1.5+(w>2?.075*abs(sin(u*w*PI*1.25)):0),v*d);k.copy(a).lerp(s,(w>2?.22*abs(sin(u*w*PI*1.25)):0)+.1*sm(1,.2,t)+(t>.94?.16:0));const sn=w>2?sm(.6,.5,t+.09*sin(u*9+v*5)):sm(.7,.5,t);k.lerp(SN,sn);if(sn)q.setY(i,q.getY(i)+.09*sn);c.push(k.r,k.g,k.b);uv.setX(i,uv.getX(i)*w*2.4)}
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();
 const m=new T.Mesh(g,PH({vertexColors:true,side:T.DoubleSide}));m.position.y=y;m.castShadow=true;p.add(m);
 if(w>2){const n=Math.floor(w*3.2),im=new T.InstancedMesh(G.cyl,M(0xffffff,{}),n*2),o=new T.Object3D(),cc=new T.Color(),im2=new T.InstancedMesh(G.lo,M(0x7f8bab,{}),n*2);for(let i=0;i<n;i++)for(const q of[0,1]){const X=((i+.5)/n*2-1)*w*.93,Z=(q?1:-1)*d;o.position.set(X,-.08+.5*(X/w)**6,Z*.9);o.rotation.set(PI/2,0,0);o.scale.set(.07,.5,.07);o.updateMatrix();im.setMatrixAt(i*2+q,o.matrix);im.setColorAt(i*2+q,cc.set([0x3f9a80,0xd8503c,0xf0b440][i%3]));o.position.set(X,.06+.5*(X/w)**6,Z);o.scale.set(.1,.05,.1);o.updateMatrix();im2.setMatrixAt(i*2+q,o.matrix)}m.add(im,im2)}add(m,'box',0xf6f3fb,0,h+.16,0,w*ridge*2+min(.22,w*.15),min(.16,w*.1),min(.26,w*.18));add(m,'box',0x3c4464,0,h+.05,0,w*ridge*2+min(.3,w*.2),min(.28,w*.2),min(.3,w*.2));return m}
const paperM=new T.MeshBasicMaterial({color:0xffd58a});
function house(x,z,ry,w=3.6,d=2.3){const g=group(x,z,ry);add(g,'box',0x9a90a8,0,.2,0,w*2+1.2,.7,d*2+1.2);add(g,'box',0xf4e6d0,0,1.6,0,w*2,2.3,d*2);
 for(const i of[-1,-.34,.34,1])for(const j of[-1,1])add(g,'cyl',0x7a4a35,i*w,1.6,j*d,.17,2.4,.17);
 for(const i of[-.66,0,.66]){add(g,'box',0x7a4a35,i*w,1.5,d+.02,1.5,1.75,.08,false);add(g,'box',paperM,i*w,1.5,d+.06,1.3,1.55,.06,false);for(const o of[-.32,0,.32])add(g,'box',0x7a4a35,i*w+o,1.5,d+.1,.05,1.55,.04,false);add(g,'box',0x7a4a35,i*w,1.5,d+.1,1.3,.05,.04,false)}
 add(g,'box',0xb57a4c,0,.62,d+.55,w*1.9,.14,.95);for(let i=-3;i<4;i++)add(g,'box',0x8a5638,i*w*.27,.7,d+.55,.03,.02,.95,false);add(g,'box',0xb9aec6,0,.35,d+1.35,1.1,.28,.5);for(const q of[-.14,.14])add(g,'sph',0xfff6e6,q,.54,d+1.35,.09,.07,.2,false);
 for(let i=0;i<9;i++){const X=-w*.8+i*w*.2;add(g,'cyl',0xe7cfae,X,2.32,d+.75,.012,.5,.012,false);for(let k=0;k<3;k++)add(g,'lo',[0xf08a3c,0xe2722c][k%2],X,2.2-k*.2,d+.75,.09,.1,.09,false)}
 roof(g,2.6,w+1.3,d+1.3,2);glow(g,0xffa050,0,1.6,d+1,6,.35);solid(x,z,max(w,d)+.5);blk.push([x,z,max(w,d)+1.2]);return g}
house(-13,30,PI/2);house(-21,42,.7,3,2);house(16,40,-.6,3,2);house(-27,24,1.3,2.8,1.9);

/* 홍살문과 등 */
let gate;{const g=gate=group(0,39.5);for(const s of[-1,1]){add(g,'cyl',0xc8322b,s*3.1,2.7,0,.24,5.6,.24);add(g,'cyl',0x9a90a8,s*3.1,.2,0,.42,.7,.42);solid(s*3.1,39.5,.5)}
 add(g,'box',0xc8322b,0,4.6,0,7.6,.26,.3);add(g,'box',0xc8322b,0,5.2,0,7,.2,.24);for(let i=-7;i<8;i++)add(g,'box',0xc8322b,i*.42,5.3,0,.08,1.3,.08,false);
 const t=tex(512,128,(c,w,h)=>{c.fillStyle='#fff6e6';c.fillRect(0,0,w,h);c.strokeStyle='#c8322b';c.lineWidth=10;c.strokeRect(8,8,w-16,h-16);c.fillStyle='#2b1a2e';c.font='78px Jua,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('근하신년',w/2,h/2+4)});
 const pl=add(g,new T.PlaneGeometry(3.2,.8),new T.MeshBasicMaterial({map:t}),0,4.9,.2);jua('78px Jua','근하신년').then(()=>{const c=t.image.getContext('2d');c.fillStyle='#fff6e6';c.fillRect(20,20,472,88);c.fillStyle='#2b1a2e';c.fillText('근하신년',256,68);t.needsUpdate=true}).catch(()=>{})}
const lamps=[];
/* 청사초롱: 위는 붉은 비단, 아래는 푸른 비단. 살대를 따라 비단이 살짝 부푼다 */
const silkG=[[.02,.5],[.5,.95]].map(([a,b])=>{const v=[];for(let i=0;i<=6;i++){const y=lerp(b,a,i/6),t=(y-.485)/.465;v.push(new T.Vector2(.26+.105*Math.sqrt(max(0,1-t*t)),-y))}const g=new T.LatheGeometry(v,32),q=g.attributes.position;for(let i=0;i<q.count;i++){const k=1-.05*abs(cos(Math.atan2(q.getZ(i),q.getX(i))*4));q.setX(i,q.getX(i)*k);q.setZ(i,q.getZ(i)*k)}g.computeVertexNormals();return g}),silkM=[0xe23a34,0x2f5fd0].map(c=>M(c,{emissive:c,emissiveIntensity:.42,side:T.DoubleSide}));
function lamp(x,z){const g=group(x,z);add(g,'cyl',0x5c3a34,0,1.4,0,.08,3,.08);add(g,'box',0x5c3a34,.35,2.85,0,.8,.07,.07);const b=new T.Group();b.position.set(.7,2.8,0);add(b,'cyl',0xe7cfae,0,-.08,0,.02,.2,.02,false);
 add(b,silkG[0],silkM[0],0,-.2,0);add(b,silkG[1],silkM[1],0,-.2,0);for(const[y,q]of[[-.19,.27],[-.7,.375],[-1.15,.27]])add(b,'cyl',0xd9a441,0,y,0,q,y==-.7?.035:.07,q,false);
 add(b,'sph',0xffd27a,0,-1.24,0,.06,.06,.06,false);add(b,'cyl',0xc8322b,0,-1.42,0,.035,.32,.035,false);glow(b,0xff9a6a,0,-.65,0,2.5,.32);g.add(b);lamps.push(b);solid(x,z,.25)}
for(const[a,b,c,d]of PATHS){const n=Math.floor(hypot(c-a,d-b)/10);for(let i=0;i<n;i++){const t=(i+.5)/n,l=hypot(c-a,d-b),s=i%2?1:-1,x=lerp(a,c,t)-(d-b)/l*2.5*s,z=lerp(b,d,t)+(c-a)/l*2.5*s;if(FLATS.every(f=>hypot(f.x-x,f.z-z)>(f.id=='stone'?13:5)))lamp(x,z)}}

/* 둥근 덩어리로 짓는 식물 */
const POTS=[[-20,48],[27,42],[-33,33],[-48,14],[-50,-16],[-30,-40],[14,-46],[24,-28],[50,-14],[52,8],[8,12],[-14,10]];
const base={t:new T.SphereGeometry(1,4,2).toNonIndexed(),f:new T.SphereGeometry(1,8,5).toNonIndexed(),s:new T.SphereGeometry(1,14,9).toNonIndexed(),l:new T.SphereGeometry(1,7,5).toNonIndexed(),c:new T.CylinderGeometry(.72,1,1,7,1,true).toNonIndexed()};
function Plant(){const P=[],N=[],C=[],W=[],v=new T.Vector3(),n=new T.Vector3(),c=new T.Color(),a=new T.Color(),b=new T.Color();
 const put=(g,m,wt,wb,st,sb,yr)=>{const nm=new T.Matrix3().getNormalMatrix(m),q=g.attributes.position,k=g.attributes.normal;for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i);const t=yr?clamp(.5*sm(yr[0],yr[1],v.y)+.5*sm(-.5,.95,k.getY(i))):sm(-.8,.75,v.y);v.applyMatrix4(m);n.fromBufferAttribute(k,i).applyMatrix3(nm).normalize();P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);c.copy(a.set(wb)).lerp(b.set(wt),t);C.push(c.r,c.g,c.b);c.copy(a.set(sb)).lerp(b.set(st),t);W.push(c.r,c.g,c.b)}};
 return{w(g,fn){const q=g.attributes.position,k=g.attributes.normal;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),[a,b]=fn(x,y,z,k.getY(i));P.push(x,y,z);N.push(k.getX(i),k.getY(i),k.getZ(i));C.push(a.r,a.g,a.b);W.push(b.r,b.g,b.b)}return this},m(g,col,y0,y1){put(g.toNonIndexed(),new T.Matrix4(),...col,[y0,y1]);return this},b(x,y,z,r,col,h=r,d=r,g='s'){put(base[g],new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion(),new T.Vector3(r,h,d)),...col);return this},
 t(x,y,z,r,col,n,h=r,d=r,z0=-.35){for(let i=0;i<n;i++){const v=z0+(1-z0)*(i+.5)/n,q=Math.sqrt(1-v*v),a=i*2.4+x*3,k=r*(.2+.07*(i%3));put(base.t,new T.Matrix4().compose(new T.Vector3(x+cos(a)*q*r*.97,y+v*h*.97,z+sin(a)*q*d*.97),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(cos(a)*q,v,sin(a)*q).normalize()),new T.Vector3(k,k*.55,k*.8)),...col.map(c=>new T.Color(c).lerp(new T.Color(col[0]),.45).getHex()))}return this},
 l(x,y,z,X,Y,Z,r,col){const u=new T.Vector3(X-x,Y-y,Z-z),L=u.length();put(base.c,new T.Matrix4().compose(new T.Vector3((x+X)/2,(y+Y)/2,(z+Z)/2),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),u.normalize()),new T.Vector3(r,L,r)),...col);return this},
 g(){const g=new T.BufferGeometry();for(const[k,a]of[['position',P],['normal',N],['color',C],['grass',W]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));return g}}}
const same=(a,b)=>[a,b,a,b],TR=same(0x8a6672,0x5a4458),
 MD=[0xf6f3fb,0xbfc1e4,0xbfc850,0x7fa448];
function pine(hi=1){const p=Plant().l(0,-.2,0,0,1.6,0,.27,TR),W=new T.Color(0xf8f6fd),W2=new T.Color(0xcfd2ef),A=new T.Color(0x4f9a86),B=new T.Color(0x1f5a62),L=new T.Color(0x9cc86a),c=new T.Color(),g=new T.Color();
 [[.95,2.75,1.85],[2.3,2.45,1.48],[3.55,2.15,1.12],[4.7,1.85,.74]].forEach(([y,h,R],n)=>{const v=[],sg=hi?18:10;for(const u of hi?[0,.05,.16,.32,.5,.68,.85,1]:[0,.3,.62,1])v.push(new T.Vector2(u?R*(.09+.3*u+.61*u**1.5):0,y+h*(1-u)));if(hi)v.push(new T.Vector2(R*1.02,y-.12),new T.Vector2(R*.9,y-.2),new T.Vector2(R*.3,y+.12));else v.push(new T.Vector2(R*.7,y-.15));v.reverse();
  const G0=new T.LatheGeometry(v,sg),q=G0.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i),l=hypot(x,z)/R,a=Math.atan2(z,x);q.setXYZ(i,x*(1+.06*l*cos(a*5+n)),q.getY(i)-.17*l*l*cos(a*5+n),z*(1+.06*l*cos(a*5+n)))}G0.computeVertexNormals();
  {const nn=G0.attributes.normal,M0=v.length;for(let k=0;k<M0;k++){const e=sg*M0+k,X=nn.getX(k)+nn.getX(e),Y=nn.getY(k)+nn.getY(e),Z=nn.getZ(k)+nn.getZ(e),l=hypot(X,Y,Z)||1;nn.setXYZ(k,X/l,Y/l,Z/l);nn.setXYZ(e,X/l,Y/l,Z/l)}}
  p.w(G0.toNonIndexed(),(x,Y,z,ny)=>{const u=clamp((y+h-Y)/h),a=Math.atan2(z,x);c.copy(A).lerp(B,sm(.45,1.05,u));if(ny>-.1)c.lerp(g.copy(W).lerp(W2,sm(.2,.75,u)),sm(.8,.66,u+.1*cos(a*5+n+.5)));g.copy(L).lerp(A,sm(0,.55,u)).lerp(B,sm(.6,1.1,u)*.8);return[c,g]})});return p.g()}
function mound(red,q=1){const p=Plant().m(melt([[0,.05,0,1,.92],[1,-.05,.35,.66,.62],[-.85,-.08,.5,.6,.55],[.25,0,-.75,.6,.6]],.4,q?22:12,q?12:7,{c:[0,-.05,0],R:2.4}),MD,-.2,1);if(red)for(let i=0;i<(q?8:5);i++){const a=i*2.4,y=.35+(i%3)*.2,q=Math.sqrt(1-y*y)*1.02;p.b(cos(a)*q,y*.9+.05,sin(a)*q,.17,same(0xff6a5c,0xd23240),.15,.17,'f').b(cos(a)*q*1.1,y*1+.06,sin(a)*q*1.1,.07,same(0xffe27a,0xffc63c),.07,.07,'f')}return p.g()}
const pits=[];function rockG(){const p=Plant().m(melt([[0,.2,0,1,.72,.88],[.75,.05,.35,.5,.42],[-.6,.1,-.3,.55,.5]],.3,22,14,{c:[0,.1,0],R:2.2}),same(0xaca4b0,0x7b738a),-.3,.9);p.m(melt([[-.1,.62,0,.62,.36,.52],[.35,.55,.25,.34,.24]],.25,16,10,{c:[0,.6,0],R:1.6}),MD,.2,1);for(let i=0;i<6;i++){const a=i*1.1+.4;p.b(cos(a)*.93,.12+(i%3)*.12,sin(a)*.8,.05,same(0x6d657c,0x6d657c),.05,.05,'f')}return p.g()}
const ST=same(0x6fae4c,0x4a8a48),FL=[
 ()=>{const p=Plant();for(let i=0;i<4;i++){const a=i*1.7,x=cos(a)*.28,z=sin(a)*.28,h=.5+i*.13;p.l(x*.5,0,z*.5,x,h,z,.025,ST);for(let k=0;k<3;k++)p.b(x,h+k*.17,z,.14-k*.025,same(0xffa9cf,0xea6fae),undefined,undefined,'f')}return p.g()},
 ()=>{const p=Plant();for(let i=0;i<3;i++){const a=i*2.1,x=cos(a)*.3,z=sin(a)*.3,h=.45+i*.16;p.l(x*.4,0,z*.4,x,h,z,.025,ST);for(let k=0;k<5;k++)p.b(x+cos(k*1.257)*.12,h,z+sin(k*1.257)*.12,.1,same(0x6f9cf5,0x3f68dc),.035,.1,'f');p.b(x,h+.05,z,.08,same(0xff9ac8,0xf060a0),.06,.08,'f')}return p.g()},
 ()=>{const p=Plant();for(let i=0;i<4;i++){const a=i*1.6+1,x=cos(a)*.32,z=sin(a)*.32,h=.35+i*.1;p.l(x*.4,0,z*.4,x,h,z,.025,ST);for(let k=0;k<5;k++)p.b(x+cos(k*1.257)*.1,h,z+sin(k*1.257)*.1,.085,same(0xfff06a,0xf0c22c),.045,.085,'f');p.b(x,h+.04,z,.065,same(0xa8662c,0x7a4524),.05,.065,'f')}return p.g()},
 ()=>{const p=Plant();for(let i=0;i<7;i++){const a=i*.9,x=cos(a)*.34,z=sin(a)*.34,h=.45+(i%3)*.17;p.l(0,0,0,x,h,z,.02,ST).b(x,h,z,.12,same(0xffffff,0xe6e4ff),.07,.12,'f')}return p.g()},
 ()=>{const p=Plant();for(let i=0;i<3;i++){const a=i*2.1+.5,x=cos(a)*.24,z=sin(a)*.24,h=.42+i*.12;p.l(x*.5,0,z*.5,x,h,z,.03,ST).b(x,h+.08,z,.13,same(0xff7b62,0xe0383c),.17,.13,'f')}return p.g()}];
const blooms=[],lods=[];{const used=[],ok=(x,z,gap,pad,path)=>{const y=H(x,z);return y>1.25&&pathD(x,z)>path&&!FLATS.some(f=>hypot(f.x-x,f.z-z)<f.r+(f.id=='stone'&&gap>2?6:pad))&&!solids.some(q=>hypot(q[0]-x,q[1]-z)<q[2]+pad)&&!POTS.some(q=>hypot(q[0]-x,q[1]-z)<pad+(gap>2?3.6:1))&&!used.some(q=>hypot(q[0]-x,q[1]-z)<gap*.5+q[2]*.5)&&!(gap<1&&hypot(x,z-54)<4.5)&&!(gap>1.5&&abs(H(x+1,z)-H(x-1,z))+abs(H(x,z+1)-H(x,z-1))>1.1)&&!(gap>2&&((abs(x)<9&&z>34)||(abs(x)<8&&z>-12)||(abs(x)<13&&z<-34)||hypot(x+3,z-42)<8))};
 const gather=(n,gap,pad,path,rs)=>{const o=[];for(let k=0;o.length<n&&k<n*40;k++){const x=(rnd()-.5)*134,z=(rnd()-.5)*134;if(!ok(x,z,gap,pad,path))continue;const t=[x,z,gap,H(x,z),rs[0]+rnd()*(rs[1]-rs[0]),rnd()*6];used.push(t);o.push(t)}return o};
 const plant=(g,l,o={})=>{if(!l.length)return;const d=new T.Object3D(),Z={};l.forEach(t=>{const k=Math.floor((t[0]+72)/36)+'_'+Math.floor((t[1]+72)/36);(Z[k]=Z[k]||[]).push(t)});
  for(const k in Z)for(const far of o.lo?[0,1]:[0]){const q=Z[k],src=far?o.lo:g,n=new T.BufferGeometry();for(const a in src.attributes)n.setAttribute(a,src.attributes[a]);const b=new T.Box3();q.forEach(t=>b.expandByPoint(d.position.set(t[0],t[3],t[1])));n.boundingSphere=b.getBoundingSphere(new T.Sphere());n.boundingSphere.radius+=o.big||3;
   const m=new T.InstancedMesh(n,o.m||LM,q.length);q.forEach((t,i)=>{d.position.set(t[0],t[3]+(o.y||0),t[1]);d.rotation.y=t[5];d.scale.set(t[4],t[4]*(o.h?1+.25*sin(t[5]*9):1),t[4]);d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.castShadow=!o.ns&&!far;m.receiveShadow=!far;scene.add(m);if(o.lo){m.far=far;lods.push(m)}if(o.m===GM)blooms.push(m)}
  if(o.sol)l.forEach(t=>solid(t[0],t[1],o.sol*t[4]));};
 const LM=LAND({fade:.7}),MM=LAND({fade:.95}),GM=LAND({fade:.18},true);
 plant(pine(),gather(125,3,2.2,3.2,[.7,1.3]),{h:1,sol:.55,big:9,lo:pine(0)});
 const front=[[-7,50,1.5],[-9.5,46.5,2.2],[7.5,49.5,1.3],[9.5,45,2],[6,52.5,.8],[-5,54,.7],[12,51,1.6],[-12,51.5,1.7]].map(q=>[q[0],q[1],2,H(q[0],q[1]),q[2],q[0]]);
 plant(mound(),front.concat(gather(70,3.2,1.6,3.6,[1.3,2.5])),{m:MM,y:-.08,sol:.7,big:5,lo:mound(0,0)});plant(mound(),gather(110,1.6,.5,2.5,[.35,.95]),{m:MM,y:-.05,ns:1,lo:mound(0,0)});plant(mound(1),gather(34,2,.6,2.6,[.7,1.2]),{m:MM,y:-.05,ns:1,lo:mound(1,0)});
 plant(rockG(),gather(40,2,.6,2.6,[.5,1.2]),{m:MM,sol:.75});
 FL.forEach(f=>plant(f(),gather(84,.5,-1.2,1.9,[1.1,1.9]),{m:GM,ns:1}))}

/* 풀: 걷는 자리 둘레에만 그려서 가볍게. 높이표를 셰이더에서 읽는다 */
const uC={value:new T.Vector2(0,46)},grassG=new T.InstancedBufferGeometry();
{const N=169,D=new Float32Array(N*N*4);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i-84,z=j-84,h=H(x,z),o=(j*N+i)*4;D[o]=h;let m=sm(1.7,2.7,pathD(x,z))*sm(1.3,1.7,h)*sm(12.5,11,h)*sm(7.4,8.4,hypot(x+2,z-30));for(const q of solids)if(q[2]>1.1)m*=sm(q[2]*.95,q[2]*1.15,hypot(x-q[0],z-q[1]));if(max(abs(x+37),abs(z+2))<4.6)m=0;D[o+1]=m}
 const ht=new T.DataTexture(D,N,N,T.RGBAFormat,T.FloatType);ht.needsUpdate=true;
 const n=2400,g=grassG,P=[],K=[],R3=[];for(let b=0;b<5;b++){const a=b*2.5,x=cos(a)*.13,z=sin(a)*.13,w=.05,h=.2+.07*(b%3),lx=cos(a)*.16,lz=sin(a)*.16,px=-sin(a)*w,pz=cos(a)*w;P.push(x-px,0,z-pz,x+px,0,z+pz,x+lx-px*.7,h*.6,z+lz-pz*.7, x+px,0,z+pz,x+lx+px*.7,h*.6,z+lz+pz*.7,x+lx-px*.7,h*.6,z+lz-pz*.7, x+lx-px*.7,h*.6,z+lz-pz*.7,x+lx+px*.7,h*.6,z+lz+pz*.7,x+lx*2.1,h,z+lz*2.1)}
 for(let i=0;i<n;i++)R3.push(rnd()*46,rnd()*46,rnd());g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('sd',new T.InstancedBufferAttribute(new Float32Array(R3),3));g.instanceCount=n;
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...U,uBL,uC,ht:{value:ht},lit:LIT,fogC:{value:scene.fog.color}},vertexShader:BF+`attribute vec3 sd;uniform vec2 uC;uniform sampler2D ht;uniform float time;varying vec3 c;varying float fd;
 void main(){vec2 p=mod(sd.xy-uC,46.)-23.;float ed=1.-smoothstep(17.,23.,length(p));p+=uC;vec2 q=clamp(p+84.,0.,167.);ivec2 i=ivec2(q);vec2 f=fract(q);vec4 t=mix(mix(texelFetch(ht,i,0),texelFetch(ht,i+ivec2(1,0),0),f.x),mix(texelFetch(ht,i+ivec2(0,1),0),texelFetch(ht,i+ivec2(1,1),0),f.x),f.y);
 float a=sd.z*6.28,s=(.75+sd.z*.75)*ed*smoothstep(.6,.95,t.g)*bloomAt(p);vec3 v=position;v.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*v.xz;float h=v.y;v.xz+=h*h*1.3*vec2(sin(time*1.8+p.x*.5+p.y*.3),cos(time*1.4+p.y*.5))*.5;
 vec4 w=viewMatrix*vec4(vec3(p.x,t.r-.03,p.y)+v*s,1.);gl_Position=projectionMatrix*w;fd=-w.z;float b=bloomAt(p);c=landAt(p,b)*mix(.95,1.2,h*3.)+vec3(.05,.05,0.)*sd.z;}`,
 fragmentShader:'uniform vec3 fogC,lit;varying vec3 c;varying float fd;void main(){gl_FragColor=vec4(mix(c*lit,fogC,smoothstep(24.,190.,fd)),1.);}'});
 const q=new T.Mesh(g,m);q.frustumCulled=false;scene.add(q);
 /* 디딤돌 */
 const l=[];for(const[a,b,c,d]of PATHS){const L=hypot(c-a,d-b),n=Math.floor(L/1.15);for(let i=0;i<n;i++){const t=(i+.5)/n,o=(i%2?.42:-.42)+(rnd()-.5)*.5,x=lerp(a,c,t)-(d-b)/L*o,z=lerp(b,d,t)+(c-a)/L*o;if(H(x,z)>1.3&&abs(H(x+1,z)-H(x-1,z))+abs(H(x,z+1)-H(x,z-1))<.95&&hypot(x+2,z-30)>7&&!(max(abs(x+37),abs(z+2))<4.6)&&hypot(x,z+34)>4.8&&!solids.some(q=>hypot(q[0]-x,q[1]-z)<q[2]))l.push([x,z,.36+rnd()*.24])}}
 const im=new T.InstancedMesh(new T.SphereGeometry(1,14,5),M(0xffffff,{}),l.length),o=new T.Object3D(),cc=new T.Color();l.forEach((t,i)=>{const e=.6;o.position.set(t[0],H(t[0],t[1])+.02,t[1]);o.rotation.set(Math.atan2(H(t[0],t[1]+e)-H(t[0],t[1]-e),-2*e)*-1-PI,0,Math.atan2(H(t[0]+e,t[1])-H(t[0]-e,t[1]),2*e));o.rotation.x=-Math.atan2(H(t[0],t[1]+e)-H(t[0],t[1]-e),2*e);o.scale.set(t[2]*1.15,.07,t[2]);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,cc.set([0xcfc6d0,0xbdb2c0,0xd9cfc8][i%3]))});im.receiveShadow=true;im.frustumCulled=false;scene.add(im)}
/* 마당: 낙엽, 장독 */
const leaves=[];for(let i=0;i<16;i++){const a=i*2.4,r=1.4+i*.34,x=-2+cos(a)*r,z=30+sin(a)*r,g=group(x,z);for(let k=0;k<5;k++){const m=add(g,'ico',[0x8a5a3a,0xb0703c,0x6d5a68][k%3],(rnd()-.5)*.8,.12,(rnd()-.5)*.8,.24,.1,.2);m.rotation.y=rnd()*6}g.v=null;g.home=g.position.clone();leaves.push(g)}
for(let i=0;i<7;i++){const x=-10+(i%4)*1.1,z=37+Math.floor(i/4)*1.1,g=group(x,z),s=.42+rnd()*.14;add(g,'sph',0x7a4230,0,s,0,s,s*1.1,s);add(g,'cyl',0x5e3226,0,s*2,0,s*.6,.12,s*.6);add(g,'sph',0xffffff,0,s*2.1,0,s*.55,.12,s*.55,false);solid(x,z,.6)}
/* 우물 */
const well=group(18,26);{for(let j=0;j<3;j++)for(let i=0;i<11;i++){const a=(i+j*.5)/11*PI*2,b=add(well,'box',[0xa79db8,0x9489a8,0xb5abc4][(i+j)%3],cos(a)*1.45,.25+j*.45,sin(a)*1.45,.5,.42,.8);b.rotation.y=-a}
 for(const s of[-1,1])add(well,'cyl',0x7a4a35,s*1.7,1.9,0,.12,3.9,.12);const b=add(well,'cyl',0x7a4a35,0,3.7,0,.12,4,.12);b.rotation.z=PI/2;roof(well,3.8,2.3,1.3,.8,.6);solid(18,26,2)}
const water=add(well,new T.CircleGeometry(1.25,28),new T.MeshBasicMaterial({color:0x2c3a7a}),0,.2,0,1,1,1,false);water.rotation.x=-PI/2;
const wmoon=add(well,new T.CircleGeometry(.42,24),new T.MeshBasicMaterial({color:0xfff2c0}),0,.24,0,1,1,1,false);wmoon.rotation.x=-PI/2;
const bucket=new T.Group();add(bucket,new T.CylinderGeometry(.42,.34,.55,14),0x9a6240,0,0,0);add(bucket,'cyl',0x5c3a34,0,.18,0,.43,.06,.43);const bw=add(bucket,'cyl',new T.MeshBasicMaterial({color:0xfff2c0}),0,.3,0,.37,.05,.37,false);bw.visible=false;well.add(bucket);
const rope=add(well,'cyl',0xe7cfae,0,2,0,.03,1,.03,false);
/* 돌탑 */
const cairn=group(-14,-20);const stoneC=[0xa79db8,0xb9aec6,0x958aa8];
function pile(p,x,z,n,s){let y=0;for(let i=0;i<n;i++){const k=s*(1-i/n*.7);add(p,'ico',stoneC[i%3],x+(rnd()-.5)*.1,y+k*.35,z,k,k*.42,k*.9).rotation.y=rnd()*6;y+=k*.7}}
pile(cairn,-3.6,-1.5,6,.9);pile(cairn,3.8,-2,5,.75);pile(cairn,-4.6,1.6,4,.55);pile(cairn,4.6,1,4,.6);add(cairn,'ico',0x958aa8,0,.3,0,1.6,.5,1.4);solid(-14,-20,1.6);
const tower=new T.Group();cairn.add(tower);
/* 종각 */
const bellG=group(-37,-2);add(bellG,'box',0x9a90a8,0,-.15,0,8,.6,8);for(const i of[-1,1])for(const j of[-1,1]){add(bellG,'cyl',0xb5382f,i*3.1,2.7,j*3.1,.27,4.9,.27);solid(-37+i*3.1,-2+j*3.1,.5)}
add(bellG,'box',0x2f7a70,0,5,3.1,7,.4,.3);add(bellG,'box',0x2f7a70,0,5,-3.1,7,.4,.3);add(bellG,'box',0x2f7a70,3.1,5,0,.3,.4,7);add(bellG,'box',0x2f7a70,-3.1,5,0,.3,.4,7);add(bellG,'box',0x7a4a35,0,5.05,0,7,.35,.4);roof(bellG,5.1,5,5,2.4,.2);
const bell=new T.Group();bell.position.y=4.9;bellG.add(bell);{const pts=[[0,0],[.55,-.02],[.95,-.2],[1.1,-.6],[1.17,-1.4],[1.24,-2.2],[1.26,-2.75],[1.14,-2.8]].map(p=>new T.Vector2(p[0],p[1]));add(bell,new T.LatheGeometry(pts,32),M(0x5f8a72,{side:T.DoubleSide}),0,0,0);for(const y of[-.5,-2.45])add(bell,new T.TorusGeometry(y>-1?1.09:1.26,.06,8,32),0xc9a45c,0,y,0).rotation.x=PI/2;for(const s of[-1,1]){const d=add(bell,'sph',0xc9a45c,s*1.2,-1.75,0,.12,.34,.34)}for(let i=0;i<4;i++){const a=PI/4+i*PI/2;for(let k=0;k<4;k++)add(bell,'sph',0xc9a45c,cos(a+(k%2-.5)*.28)*1.13,-.85-(k>>1)*.26,sin(a+(k%2-.5)*.28)*1.13,.07,.07,.07,false)}}
const log=new T.Group();log.position.set(2.7,3.15,0);{const c=add(log,'cyl',0x8a5638,0,0,0,.24,2.4,.24);c.rotation.z=PI/2;add(log,'cyl',0xc9a45c,-1.15,0,0,.26,.16,.26).rotation.z=PI/2;for(const s of[-.7,.7])add(log,'cyl',0xe7cfae,s,.9,0,.025,1.8,.025,false)}bellG.add(log);solid(-37,-2,1.5);
/* 소원 나무 */
const treeG=group(35,-7),ribs=[],tips=[];const obang=[0xd63a30,0x3f63cf,0xffc93c,0xffffff,0x3aa070];
{const limb=(p,l,r,d)=>{const m=add(p,new T.CylinderGeometry(r*.68,r,l,8),0x6a4a4a,0,l/2,0);if(d<3)add(p,'lo',0x6a4a4a,0,l,0,r*.74,undefined,undefined,false);if(d>=3){const t=new T.Object3D();t.position.y=l;p.add(t);tips.push(t);return}const n=d?3:5;for(let i=0;i<n;i++){const g=new T.Group();g.position.y=l*(.82+.16*i/n);g.rotation.order='YXZ';g.rotation.y=i/n*PI*2+d+rnd();g.rotation.x=.5+rnd()*.4;p.add(g);limb(g,l*(.7+rnd()*.1),r*.58,d+1);if(d==1||d==2)for(let k=0;k<(d==1?2:1);k++){if(ribs.length>90)break;const rb=new T.Group();rb.position.y=l*(.3+rnd()*.35);const f=add(rb,new T.PlaneGeometry(.16,1),M(obang[ribs.length%5],{side:T.DoubleSide}),0,-.5,0,1,1,1,false);g.add(rb);ribs.push(rb)}}};
 limb(treeG,3.2,.75,0);add(treeG,new T.TorusGeometry(.8,.12,8,20),0xe7cfae,0,1.5,0).rotation.x=PI/2;for(let i=0;i<9;i++){const a=i/9*PI*2,m=add(treeG,new T.PlaneGeometry(.22,.7),M(obang[i%5],{side:T.DoubleSide}),cos(a)*.93,1.15,sin(a)*.93,1,1,1,false);m.rotation.y=PI/2-a}
 for(let i=0;i<14;i++){const a=i/14*PI*2;add(treeG,'ico',stoneC[i%3],cos(a)*2,.15,sin(a)*2,.42,.32,.42)}solid(35,-7,2.2)}
treeG.updateMatrixWorld(true);{const q=new T.Quaternion();ribs.forEach(r=>{r.parent.getWorldQuaternion(q);r.base=q.clone().invert();r.ry=rnd()*3})}
/* 소원은 한 번에 다섯 개. 나무에는 최근 열 개만 걸고, 새로 달면 가장 오래된 천 자리에 건다. 하나마다 붉은 천 한 장. 남에게 보내지 않고 내 화면에만 걸린다. 예전 기록은 글 하나라 목록으로 바꿔 읽는다 */
const WISH=5,HANG=10,wishes=()=>[].concat(S.wish||[]),worries=()=>[].concat(S.worry||[]),wishC=[],WP=[[1.6,4.6,2.4],[-.4,4.9,2.7],[-2.2,4.5,2.3],[3.2,4.9,1.6],[.6,5.6,2.2],[-3.3,5.1,1.4],[2.5,5.9,1.7],[-1.4,5.8,2],[4.2,5.4,.9],[-2.6,6.3,1.3]];
function drawWish(k){const L=wishes();if(!k&&L.length)jua('60px Jua',L.join('')).then(()=>drawWish(1)).catch(()=>{});
 L.forEach((w,j)=>{if(j<L.length-HANG)return;const n=j%HANG;let o=wishC[n];if(!o){const map=tex(128,512,()=>{}),g=new T.Group();add(g,new T.PlaneGeometry(.75,3),new T.MeshBasicMaterial({map,side:T.DoubleSide}),0,-1.5,0,1,1,1,false);g.position.set(...WP[n]);treeG.add(g);o=wishC[n]={g,map}}
  const c=o.map.image.getContext('2d');c.fillStyle=['#c8322b','#2f6fc4','#e0a02c','#3b9a6d','#d9688a'][n%5];c.fillRect(0,0,128,512);c.fillStyle='#fff6e6';const t=[...w.replace(/\s/g,'')].slice(0,14),z=min(70,470/max(t.length,1));c.font=`${z*.92}px Jua,sans-serif`;c.textAlign='center';c.textBaseline='middle';t.forEach((q,i)=>c.fillText(q,64,256+(i-(t.length-1)/2)*z));o.map.needsUpdate=true});
 wishC.forEach((o,n)=>o.g.visible=n<L.length)}
/* 연 언덕 */
const kiteG=group(45,23);for(const s of[-1,1]){add(kiteG,'cyl',0x7a4a35,1,1.6,s*4,.09,3.4,.09);const f=add(kiteG,new T.PlaneGeometry(1.6,.6,6,1),M(s>0?0xd63a30:0x3f63cf,{side:T.DoubleSide}),1.85,2.9,s*4);ribs.push(Object.assign(f,{flag:1}))}
/* 방패연: 가운데가 뚫린 도톰한 한지 한 장. 구멍에서 가장자리로, 다시 뒷면으로 이음새 없이 한 바퀴 돈다 */
const kiteT=tex(512,640,()=>{}),kiteG0=(()=>{const A=112,B=26,P=[],UV=[],I=[],hx=1.3,hy=1.62;for(let i=0;i<=A;i++){const a=i/A*PI*2,c=cos(a),q=sin(a),R=(abs(c/hx)**7+abs(q/hy)**7)**(-1/7);for(let k=0;k<=B;k++){const u=k/B*PI*2,t=.5-.5*cos(u),e=sin(u),r=lerp(.5,R,t),x=c*r,y=q*r,z=Math.sign(e)*abs(e)**.45*.085;P.push(x,y,z-.13*x*x-.02*y*y);UV.push(x/(hx*2)+.5,y/(hy*2)+.5)}}
 for(let i=0;i<A;i++)for(let k=0;k<B;k++){const a=i*(B+1)+k,b=a+B+1;I.push(a,a+1,b,b,a+1,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();
 const n=g.attributes.normal,fix=(a,b)=>{const x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)};for(let k=0;k<=B;k++)fix(k,A*(B+1)+k);for(let i=0;i<=A;i++)fix(i*(B+1),i*(B+1)+B);return g})();
const kite=new T.Mesh(kiteG0,PH({map:kiteT,side:T.DoubleSide,emissive:0x3a2c2c}));kite.visible=false;scene.add(kite);
/* 아래 두 귀퉁이에서 나풀거리는 오색 꼬리 */
const kiteTails=[[-1.02,0xd8382f],[1.02,0x3f6fe0]].map(([x,c])=>{let p=kite,y=-1.5;const L=[];for(let i=0;i<13;i++){const g=new T.Group();g.position.set(i?0:x,y,i?0:-.12);add(g,'sph',c,0,-.1,0,.1+.035*sin(i/12*PI)-.003*i,.2,.045,false);p.add(g);L.push(g);p=g;y=-.115}return L});
function kiteWave(){kiteTails.forEach((L,k)=>L.forEach((g,i)=>{g.rotation.x=(i?.05:.25)+sin(time*3.2-i*.4+k)*.085;g.rotation.z=sin(time*2.4-i*.35+k*2)*.08}))}
function drawKite(k){if(!k)jua('90px Jua','송액').then(()=>drawKite(1)).catch(()=>{});const c=kiteT.image.getContext('2d'),W=512,h=640;let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff8ea');g.addColorStop(.55,'#fdf0da');g.addColorStop(1,'#f3d9b8');c.fillStyle=g;c.fillRect(0,0,W,h);
 /* 비쳐 보이는 대나무 살 */
 c.lineCap='round';c.lineWidth=15;c.strokeStyle='#d9b48a55';for(const[a,b,d,e]of[[20,20,492,620],[492,20,20,620],[256,0,256,640],[0,320,512,320]]){c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()}
 /* 머리의 붉고 푸른 비단. 경계가 부드럽게 물들도록 */
 for(const[x,a,b]of[[0,'#ee5247','#c42f2a'],[256,'#5a86ec','#2f58c8']]){g=c.createLinearGradient(0,0,0,150);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.beginPath();c.moveTo(x,0);c.lineTo(x+256,0);c.lineTo(x+256,138);c.quadraticCurveTo(x+128,162,x,138);c.fill()}
 /* 한지 결 */
 let q=9;const n=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<260;i++){const x=n()*W,y=n()*h,a=n()*7,l=6+n()*26;c.lineWidth=1+n()*2;c.strokeStyle=n()<.5?'#ffffff38':'#8a5a3a14';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+cos(a)*l,y+sin(a)*l,x+cos(a+.18)*l*2.1,y+sin(a+.18)*l*2.1);c.stroke()}
 c.fillStyle='#6b3a3c';c.textAlign='center';c.textBaseline='middle';c.font='92px Jua,sans-serif';c.fillText('송액',W/2,530);kiteT.needsUpdate=true}
const strG=new T.BufferGeometry();strG.setAttribute('position',new T.BufferAttribute(new Float32Array(60),3));const string=new T.Line(strG,new T.LineBasicMaterial({color:0xffffff}));string.frustumCulled=false;string.visible=false;scene.add(string);
/* 정상 */
{const g=group(0,-34);for(let i=0;i<5;i++)add(g,'cyl',0xa79db8,0,.02+i*.02,0,4.4-i*.7,.14,4.4-i*.7,false);for(const s of[-1,1]){add(g,'cyl',0xa79db8,s*4.6,.9,-1,.3,1.8,.3);add(g,'box',0xb9aec6,s*4.6,1.9,-1,.9,.6,.9);add(g,'box',paperM,s*4.6,1.9,-1,.94,.34,.5,false);const r=roof(g,2.2,.9,.9,.6,.1);r.position.x=s*4.6;r.position.z=-1;glow(g,0xffb060,s*4.6,1.9,-1,3.5,.5);solid(s*4.6,-35,.7)}}

function tag(t,bg,fg,w=256){let D;const X=tex(w,128,(c,W,h)=>{D=()=>{c.clearRect(0,0,W,h);const T9=CLAY[bg=='#c8322b'?'red':'ink'],K=74,B=56;for(let a=0;a<3;a++)for(let b=0;b<3;b++)c.drawImage(T9,[0,K,160-K][a],[0,K,160-K][b],[K,160-2*K,K][a],[K,160-2*K,K][b],[0,B,W-B][a],[0,B,h-B][b],[B,W-2*B,B][a],[B,h-2*B,B][b]);c.shadowColor='#2b1a2e88';c.shadowOffsetY=3;c.shadowBlur=2;c.fillStyle=fg;let z=66;c.textAlign='center';c.textBaseline='middle';do c.font=`${z}px Jua,sans-serif`;while(c.measureText(t).width>W-60&&(z-=4)>20);c.fillText(t,W/2,h/2);c.shadowColor='#0000'};D()});jua('66px Jua',t).then(()=>{D();X.needsUpdate=true}).catch(()=>{});return X}
/* 빛기둥 */
const beamT=tex(4,128,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff0');g.addColorStop(1,'#ffffffbb');c.fillStyle=g;c.fillRect(0,0,w,h)}),beams={};
for(const s of FLATS){const m=new T.Mesh(new T.CylinderGeometry(.55,.9,34,14,1,true),new T.MeshBasicMaterial({map:beamT,color:s===TOP?0xff8a5c:0xffd98a,transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false}));m.position.set(s.x,s.h+17,s.z);scene.add(m);beams[s.id]=m}
/* 복주머니 */
const MON=['첫 마음이 오래가요','움츠렸던 일이 먼저 피어요','시작한 일에 싹이 나요','기다리던 소식이 와요','쉬는 날이 꽉 차게 즐거워요','작은 벌이가 달게 익어요','답답하던 일이 시원하게 풀려요','웃을 일이 통째로 굴러와요','모자란 곳이 보름달처럼 차요','해 온 일이 곱게 물들어요','밥맛도 잠도 든든해요','마지막까지 따뜻해요'];
const pots=POTS.map(([x,z],i)=>{const g=group(x,z),b=new T.Group(),col=[0xe8402f,0xffb52e,0x3f6fe0][i%3];b.position.y=1.9;b.scale.setScalar(1.9);add(b,'sph',col,0,0,0,.46,.42,.4);add(b,'sph',col,0,.42,0,.27,.15,.25);add(b,'cyl',0xfff0b8,0,.33,0,.2,.09,.2);add(b,'sph',0xfff0b8,0,0,.36,.15,.15,.08);
 add(g,'cyl',0xa294b4,0,.12,0,1.05,.3,1.05);const rg=add(g,new T.TorusGeometry(1.15,.07,6,28),new T.MeshBasicMaterial({color:0xffd34d}),0,.32,0,1,1,1,false);rg.rotation.x=PI/2;
 const bm=new T.Mesh(new T.CylinderGeometry(.75,.95,13,14,1,true),new T.MeshBasicMaterial({map:beamT,color:0xffd34d,transparent:true,opacity:.3,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false}));bm.position.y=6.7;g.add(bm);g.bm=bm;
 const lb=new T.Sprite(new T.SpriteMaterial({map:tag(i+1+'월','#c8322b','#fff6e6'),fog:false,depthWrite:false}));lb.position.y=3.75;lb.scale.set(2.1,1.05,1);lb.renderOrder=5;g.add(lb);glow(b,0xffd27a,0,0,0,3.4,.6);g.add(b);g.bag=b;return g});

/* ---------- 고양이 ---------- */
const cat=new T.Group(),C={};scene.add(cat);
/* 고양이 한 마리 짓기. 다른 고양이(meet.js)도 이걸로 짓는다 */
function buildCat(cat,C){const fur=C.fur=M(0x2f2b3c,{}),lite=C.lite=M(0x47415a,{}),str=C.str=M(0x5b5a68,{}),hM=C.hM=M(0xffffff,{map:tex(512,256,()=>{})}),eL=C.eL=M(0xffffff,{}),eR=C.eR=M(0xffffff,{}),tM=C.tM=M(0xffffff,{}),tN=C.tN=M(0xffffff,{}),eye=C.eye=new T.MeshBasicMaterial({color:0xffd23c}),red=M(0xd63a30,{});
 const b=C.body=new T.Group();cat.add(b);add(b,'sph',fur,0,.7,0,.45,.5,.41);add(b,melt([[0,.76,0,.46,.4,.42],[0,1.0,0,.32,.2,.3],[0,.56,0,.47,.18,.43]],.12,30,20,{c:[0,.76,0],R:1.4}),red,0,0,0);add(b,'sph',0xffc93c,0,.52,0,.49,.12,.455);add(b,'sph',0xfff6e6,0,1.02,.2,.3,.16,.26);
 const h=C.head=new T.Group();h.position.y=1.55;b.add(h);add(h,melt([[0,0,0,.68,.57,.57],[.34,-.15,.1,.32,.28,.32],[-.34,-.15,.1,.32,.28,.32],[.4,.42,0,.2,.27,.14],[-.4,.42,0,.2,.27,.14]],.16,48,32,{R:1.3}),hM,0,0,0);add(h,'sph',lite,0,-.2,.46,.24,.16,.17);add(h,'sph',0xff9aa0,0,-.08,.6,.07,.05,.05);
 for(const s of[-1,1]){const e=add(h,new T.ConeGeometry(1,1,24),s<0?eL:eR,s*.43,.55,0,.21,.36,.14);e.rotation.z=-s*.32;const i=add(h,'cone',0xff9aa0,s*.42,.47,.08,.14,.28,.11);i.rotation.z=-s*.32;
  add(h,'sph',eye,s*.27,.04,.5,.13,.15,.08,false);add(h,'sph',new T.MeshBasicMaterial({color:0x15101c}),s*.265,.04,.555,.075,.12,.05,false);add(h,'sph',new T.MeshBasicMaterial({color:0xffffff}),s*.24,.09,.6,.03,.03,.02,false);add(h,'sph',0xff8f95,s*.44,-.14,.42,.09,.06,.05,false);
  const a=new T.Group();a.position.set(s*.42,.98,.05);add(a,melt([[0,-.02,0,.17,.17,.17],[0,-.2,0,.17,.2,.17]],.15,18,14,{c:[0,-.12,0],R:.9}),red,0,0,0);add(a,'sph',s<0?fur:eR,0,-.4,0,.14,.14,.14);a.rotation.z=s*.35;b.add(a);C[s<0?'aL':'aR']=a;
  const l=new T.Group();l.position.set(s*.22,.4,0);add(l,'sph',s<0?eR:eL,0,-.18,.04,.18,.24,.2);b.add(l);C[s<0?'lL':'lR']=l}
 C.st=new T.Group();h.add(C.st);for(const x of[-.16,0,.16]){add(C.st,'sph',str,x,.42,.33,.045,.17,.12,false).rotation.x=-.7}for(const s of[-1,1])for(const y of[-.02,-.16])add(C.st,'sph',str,s*.6,y,.2,.06,.04,.17,false);
 for(const s of[-1,1]){const c=add(b,'sph',0xffffff,s*.1,1.0,.36,.05,.17,.05,false);c.rotation.z=s*.75;const t=add(b,'sph',s<0?0x3f6fe0:0x2f58c8,.06+s*.05,.72-(s<0?.07:0),.45,.05,s<0?.24:.18,.03,false);t.rotation.z=s*.16;for(const y of[-.1,-.18,-.25]){const k=add(h,'cyl',0xfff6ee,s*.62,y,.38,.008,.42,.008,false);k.rotation.z=PI/2-s*(y+.18)*2;k.rotation.y=s*.5}}add(b,'sph',0x3f6fe0,.06,.86,.46,.085,.06,.05,false);
 for(let i=0;i<14;i++){const a=i/14*PI*2;add(b,'sph',0xfff6e6,cos(a)*.485,.53,sin(a)*.45,.035,.035,.03,false)}for(const s of[-1,1])for(let i=0;i<5;i++)add(h,'sph',i%2?0xffc93c:0x2f7a70,s*(.5-i*.055),.12-i*.14,.3+i*.05,.035,.035,.035,false);
 const gm=M(0x17121e,{transparent:true,opacity:.8}),hat=C.hat=new T.Group();hat.position.set(0,.56,-.03);hat.rotation.x=-.08;add(hat,'cyl',gm,0,0,0,.72,.035,.72);add(hat,new T.CylinderGeometry(.3,.35,.52,18),M(0x17121e),0,.27,0);add(hat,'cyl',red,0,.06,0,.36,.07,.36);h.add(hat);
 C.tail=[];let p=b,o=[0,.5,-.38];for(let i=0;i<6;i++){const t=new T.Group();t.position.set(...o);add(t,'sph',i%2?tN:tM,0,.1,0,.12,.21,.12);p.add(t);C.tail.push(t);p=t;o=[0,.19,0]}
 C.broom=new T.Group();add(C.broom,'cyl',0x9a6240,0,.2,0,.04,1.7,.04);add(C.broom,'cone',0xe0b060,0,-.75,0,.3,.6,.2);C.broom.position.set(0,-.4,.25);C.broom.rotation.x=.5;C.broom.visible=false;C.aR.add(C.broom)}
buildCat(cat,C);
const BK=0x3a3450,OR=0xf0a04e,WH=0xfdf6f0;
/* 털색: 몸, 주둥이, 줄무늬, 눈, 왼귀, 오른귀, 꼬리 두 색, 얼굴 얼룩[가로,세로,폭,높이,색] */
const COAT={kong:[BK,0x57506e,0,0xffd23c],tang:[0xaaa49e,0xf6efe6,0x5a5458,0x9fd86a],cheese:[0xf5b066,0xfff1dd,0xd27a36,0x86c25a],white:[WH,0xffffff,0,0x62b4ea],
 calico:[WH,0xffffff,0,0xa6cf52,BK,OR,OR,BK,[[.4,.2,.12,.36,OR],[.1,.17,.1,.3,BK],[.72,.42,.13,.3,BK],[.9,.45,.08,.22,OR]]],
 cow:[WH,0xffffff,0,0xf2c53a,BK,BK,BK,BK,[[.405,.2,.125,.42,BK],[.095,.2,.125,.42,BK],[.75,.2,.26,.42,BK]]]};
function paintCat(C,id){const k=COAT[id]||COAT.kong,x=C.hM.map.image.getContext('2d'),css=c=>'#'+c.toString(16).padStart(6,'0');C.fur.color.set(k[0]);C.lite.color.set(k[1]);C.str.color.set(k[2]||k[1]);C.eye.color.set(k[3]);C.eL.color.set(k[4]??k[0]);C.eR.color.set(k[5]??k[0]);C.tM.color.set(k[6]??k[0]);C.tN.color.set(k[7]??(k[2]||k[0]));C.st.visible=!!k[2];
 x.fillStyle=css(k[0]);x.fillRect(0,0,512,256);for(const[u,v,w,h,c]of k[8]||[]){x.fillStyle=css(c);x.beginPath();for(let i=0;i<=40;i++){const a=i/40*PI*2,q=1+.06*sin(a*5+u*9);x.lineTo((u+cos(a)*w*q)*512,(v+sin(a)*h*q)*256)}x.fill()}C.hM.map.needsUpdate=true}
function dress(){paintCat(C,S.cat);
 document.querySelectorAll('#pick button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c==S.cat))}
const nameS=new T.Sprite(new T.SpriteMaterial({transparent:true,fog:false,depthWrite:false}));nameS.position.y=3.05;nameS.scale.set(1.5,.375,1);nameS.visible=false;cat.add(nameS);
const nk=()=>S.nick||'복덩이';function name3d(){nameS.material.map=tag(nk(),'#2b1a2e','#fff6e6',512);nameS.material.needsUpdate=true}
/* 양 */
const SAY=['매애. 올해는 붉은 양의 해예요.','매애. 서두르지 않아도 해는 떠요.','매애. 아침 거르지 말기예요.','매애. 올해 귀인은 가까운 데 있대요.','매애. 잘 쉬는 것도 개운이래요.','매애. 쓰다듬은 손에 복이 묻었어요.'];
const woolG=(()=>{const B=[[0,.88,0,.72,.58,.86]];for(let k=0;k<22;k++){const a=k*2.4,y=1-(k+.5)/11,q=Math.sqrt(1-y*y);B.push([cos(a)*q*.66,.9+y*.5,sin(a)*q*.8,.27])}return melt(B,.12,34,22,{c:[0,.9,0],R:1.8})})();
const sheep=[[7,16],[-24,4],[24,10],[-6,-6]].map(([x,z],i)=>{const g=group(x,z,i*2),w=i%2?0xfff3ea:0xf2a08e;add(g,woolG,w,0,0,0);
 const h=new T.Group();h.position.set(0,1.2,.95);add(h,'sph',0x5c4048,0,0,.05,.28,.32,.34);add(h,'sph',w,0,.26,-.06,.32,.2,.26);for(const s of[-1,1]){add(h,'sph',0x5c4048,s*.34,.04,-.05,.18,.08,.1);add(h,'sph',new T.MeshBasicMaterial({color:0xffffff}),s*.14,.06,.33,.055,.065,.04,false);add(h,'sph',new T.MeshBasicMaterial({color:0x15101c}),s*.14,.06,.365,.03,.04,.02,false);for(const j of[-.4,.4])add(g,'cyl',0x5c4048,s*.32,.25,j,.1,.6,.1)}
 g.add(h);g.h=h;g.home=[x,z];g.t=i*2;g.a=i*2;g.pet=0;scene.add(g);return g});
const flies=[];{const wg=new T.CircleGeometry(.2,8);wg.rotateX(-PI/2);wg.scale(1,1,1.3);for(let i=0;i<28;i++){const f=new T.Group();f.b=i%7;for(const q of[-1,1]){const w=new T.Group(),m=new T.Mesh(wg,new T.MeshBasicMaterial({color:[0xffe14d,0xff8a5c,0x6f8cff,0xffffff][i%4],side:T.DoubleSide}));m.position.x=q*.18;w.add(m);f.add(w)}scene.add(f);flies.push(f)}}
/* 눈송이, 반짝이 */
const flakes=(()=>{const p=new Float32Array(900);for(let i=0;i<900;i++)p[i]=(random()-.5)*44;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const m=new T.Points(g,new T.PointsMaterial({color:0xffffff,size:.22,map:glowT,transparent:true,depthWrite:false}));m.frustumCulled=false;scene.add(m);return m})();
const bits=[];function burst(x,y,z,n=26,cs=obang){for(let i=0;i<n;i++){const m=add(scene,'sph',new T.MeshBasicMaterial({color:cs[i%cs.length]}),x,y,z,.09+random()*.07,undefined,undefined,false);const a=random()*7,s=1.5+random()*3.5;bits.push({m,v:[cos(a)*s,3+random()*4,sin(a)*s],t:1.6})}}
const rings=[];function ring(x,y,z){const m=new T.Mesh(new T.TorusGeometry(1,.035,6,48),new T.MeshBasicMaterial({color:0xffe2a0,transparent:true,fog:false}));m.rotation.x=PI/2;m.position.set(x,y,z);scene.add(m);rings.push({m,t:0})}
const lanterns=[];

/* ---------- 소리 ---------- */
let A=null,mute=false,mg;
function tone(f,d=.4,type='sine',v=.15,w=0){if(!A||mute)return;const t=A.currentTime+w,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(mg);o.start(t);o.stop(t+d+.05)}
const SC=[196,220,261.6,293.7,329.6,392,440,523.3,587.3];
const pluck=(i,v=.07,w=0)=>{const f=SC[clamp(i,0,8)];tone(f,1.6,'triangle',v,w);tone(f*2.003,.7,'sine',v*.4,w)},chime=()=>[2,4,5,7,8].forEach((n,i)=>pluck(n,.13,i*.09));
const gong=p=>[[82,7,.3],[165,5,.2],[199,4,.13],[262,3,.09],[411,1.8,.06]].forEach(q=>tone(q[0],q[1],'sine',q[2]*(.5+p*.6)));
let mel=4;setInterval(()=>{if(!A||mute||document.hidden||mode=='intro')return;mel=clamp(mel+Math.floor(random()*5)-2,0,8);if(random()<.72){pluck(mel,.035);if(random()<.3)pluck(mel+2,.022,.28)}},620);
function audio(){try{if(!A){/* 메인에서 카드를 누를 때 켠 소리를 이어받습니다 */let up=null;try{if(parent!==window)up=parent.catAudio}catch(e){}A=up||new(window.AudioContext||window.webkitAudioContext)();mg=A.createGain();mg.connect(A.destination)}A.resume()}catch(e){}}

/* ---------- 상태와 화면 글 ---------- */
let mode='intro',busy=false,day=0,dayT=0,target=null,tipT=0,near=null,time=0;
const P={x:0,z:47,y:0,vy:0,yaw:0,pitch:.5,face:.12,sp:0,air:false},inp={x:0,y:0},keys={};let held=false,dragY=0;
function tip(t,s=3.2){$('tip').textContent=t;$('tip').hidden=!t;tipT=s}
function hud(){$('cnt').textContent=S.done.length+'/6';$('purse').textContent=`열두 달 복 ${S.pots.length}/12`;pots.forEach((p,i)=>p.visible=!S.pots.includes(i));if(has('yard')&&mode!='yard')leaves.forEach(l=>l.visible=false);dayT=S.end?1:S.done.length/6*.72;drawWish();BLT[0]=-9;SITES.forEach((s,i)=>BLT[i+1]=has(s.id)?19:-9);BLT[7]=S.end?110:-9}
function gauge(v,a,b){$('gauge').hidden=v==null;if(v==null)return;const[i,k]=$('gauge').children;i.style.left=a*100+'%';i.style.width=(b-a)*100+'%';k.style.left=clamp(v)*100+'%'}
function verb(t){$('act').hidden=!t;if($('act').textContent!==t)$('act').textContent=t||'';$('act').style.whiteSpace='pre'}
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function sheet(...k){const s=$('sheet');s.replaceChildren(...k);s.scrollTop=0;$('shade').hidden=false;busy=true;fresh=true;stickEnd()}
/* 창을 연 그 손길이 창 안의 단추까지 누르지 않게, 새로 누른 것만 받는다 */
let fresh=false;$('shade').addEventListener('pointerdown',()=>{fresh=false},true);$('shade').addEventListener('click',e=>{if(fresh&&e.detail){e.stopPropagation();e.preventDefault()}},true);
function shut(){$('shade').hidden=true;busy=false}
function btn(t,c,f){const b=el('button',c,t);b.onclick=f;return b}
function ask(title,text,opts,cb){const g=el('div','chips');opts.forEach(o=>g.append(btn(o,'',()=>{shut();cb(o)})));const w=el('div','own'),i=el('input');i.id='own';i.maxLength=12;i.placeholder='직접 쓰기 (12자)';i.setAttribute('aria-label','직접 쓰기');const go=()=>{const v=i.value.trim();if(v){shut();cb(v)}else i.focus()};i.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter'&&!e.isComposing)go()};w.append(i,btn('정하기','',go));const c=btn('나중에 할게요','ghost',()=>{shut();leave()});c.style.marginTop='12px';sheet(el('h2','',title),el('p','',text),g,w,c)}
/* 소원은 여러 개 고르고, 직접 쓴 것도 더해서 한꺼번에 묶는다 */
function askWishes(cb){const L=[],g=el('div','chips'),m=btn('','main',()=>{if(L.length){shut();cb(L)}}),
 upd=()=>{m.textContent=L.length?L.length+'개 묶기':'소원을 골라요';m.disabled=!L.length;for(const b of g.children)b.setAttribute('aria-pressed',L.includes(b.textContent))},
 flip=o=>{const i=L.indexOf(o);if(i>=0)L.splice(i,1);else if(L.length<WISH)L.push(o);else m.classList.remove('no'),void m.offsetWidth,m.classList.add('no');upd()},chip=o=>btn(o,'',()=>flip(o));
 ['건강하게','돈이 들어오게','일이 술술','좋은 인연','마음 편하게','반려동물 오래오래','가족 모두 건강히','웃을 일 가득','로또 당첨','취직'].forEach(o=>g.append(chip(o)));
 const w=el('div','own'),i=el('input');i.id='own';i.maxLength=12;i.placeholder='직접 쓰기 (12자)';i.setAttribute('aria-label','직접 쓰기');
 const go=()=>{const v=i.value.trim();if(!v)return i.focus();if(L.length>=WISH&&!L.includes(v))return flip(v);if(![...g.children].some(b=>b.textContent==v))g.append(chip(v));if(!L.includes(v))flip(v);i.value='';[...g.children].find(b=>b.textContent==v).scrollIntoView({block:'nearest'})};
 i.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter'&&!e.isComposing)go()};w.append(i,btn('더하기','',go));
 const row=el('div','row foot');row.append(m,btn('나중에 할게요','ghost',()=>{shut();leave()}));upd();sheet(el('h2','','무엇을 빌까요'),el('p','','다섯 개까지 골라 오색 천에 적어요.'+rest('tree')),g,w,row)}
function notebook(){const l=el('div');l.id='list';[...SITES,{...TOP,why:'여섯 가지를 다 하면 해가 떠요. 산꼭대기로 올라가세요.'}].forEach(s=>{const d=s.id=='top'?S.end:has(s.id),re=d&&s.id!='top'&&more(s.id),b=btn('','',()=>{if(!d||re)target=s.id;shut()}),t=el('b','',s.n);t.append(el('em','',re?(AGAIN.includes(s.id)?'또 하기':left(s.id)+'번 더'):d?'마쳤어요':'길 안내'));b.append(t,s.why);l.append(b)});const top=S.end?btn('내 운세 다시 보기','main',()=>fortune(true)):el('p','','고르면 화살표가 그쪽을 가리켜요.');if(S.end)top.style.cssText='width:100%;margin:4px 0 12px';sheet(el('h2','','개운 수첩'),top,l,(()=>{const w=el('div','row');w.append(btn('닫기','ghost',shut),btn('게임 목록으로','ghost',leaveGame));return w})())}

let gotN;function got(i){$('got').hidden=true;void $('got').offsetWidth;$('got').children[0].textContent=i+1+'월의 복';$('got').children[1].textContent=S.pots.length==12?'열두 달을 다 모았어요! 일 년이 든든해요':MON[i];$('got').hidden=false;clearTimeout(gotN);gotN=setTimeout(()=>$('got').hidden=true,3200)}
function months(){const g=el('div','mon');MON.forEach((t,i)=>{const on=S.pots.includes(i),b=btn('',on?'on':'',()=>{if(on)return;target='p'+i;shut()});b.append(el('b','',i+1+'월'),on?t:'찾으러 가기');g.append(b)});sheet(el('h2','','열두 달 복'),el('p','','아직 못 찾은 달을 고르면 화살표가 안내해요.'),g,btn('닫기','ghost',shut))}
/* ---------- 의식 ---------- */
const site=i=>FLATS.find(s=>s.id==i);let Q={};
function place(x,z,fx,fz){P.x=x;P.z=z;P.y=H(x,z);P.vy=0;P.face=Math.atan2(fx-x,fz-z);P.sp=0;P.air=false}
const shot={on:false,p:new T.Vector3(),l:new T.Vector3()};
function look(x,y,z,a,b,c){shot.on=true;shot.p.set(x,y,z);shot.l.set(a,b,c)}
function leave(){if(mode=='stone')tower.clear();mode='walk';if(has('yard'))leaves.forEach(l=>l.visible=false);shot.on=false;gauge(null);C.broom.visible=false;$('quit').hidden=true;Q={};held=false;kite.visible=string.visible=false;if(!has('stone'))tower.clear();$('jump').hidden=false}
function finish(id){if(!has(id))S.done.push(id);else if(!AGAIN.includes(id))S.more=[...S.more||[],id];if(target==id)target=null;save();hud();chime();const s=site(id);burst(s.x,s.h+3,s.z,40);const t=s.ok;setTimeout(()=>{if(mode!='wait'&&id!='yard')return;leave();tip(S.done.length==6&&!S.end?t+' 이제 산꼭대기로 가요!':t,5.5)},id=='yard'?0:1300);mode=id=='yard'?'walk':'wait';$('quit').hidden=true;verb('');gauge(null)}
const begin={
 yard(){if(has('yard'))for(const l of leaves){l.visible=true;l.v=null;l.position.copy(l.home);l.scale.setScalar(1)}Q={n:leaves.filter(l=>l.visible).length};C.broom.visible=true;tip('낙엽 위로 걸어가면 쓸려 나가요',5)},
 well(){place(18,29,18,26);look(18,8.2,31.3,18,2.6,25.9);Q={b:0,n:0,z:.6};tip('꾹 눌러 두레박을 내리고, 노란 칸에서 손을 떼요',9)},
 stone(){place(-16.5,-17.4,-14,-20);look(-14.4,12,-9.3,-14.4,10.3,-20);tower.clear();Q={n:0,y:.72,x:0,t:0};nextStone();tip('돌이 가운데 올 때 눌러서 얹어요',6)},
 bell(){place(-35.7,.5,-37,-2);look(-34.2,8.8,7.4,-35.9,8,-2);Q={pull:0,v:0,n:0,st:'idle'};tip('꾹 누르거나 아래로 끌어 당겼다가 놓아요',6)},
 tree(){place(33.7,-2.6,35.5,-7);look(38.5,8.5,4,35.8,8,-6);askWishes(L=>{const old=has('tree')?wishes():[];S.wish=[...old,...L];drawWish();for(let i=old.length;i<old.length+L.length;i++)wishC[i%HANG].g.scale.y=.001;Q={t:0,n:old.length,old};mode='tie'})},
 kite(){place(44.5,23,60,23);look(37.5,6.2,24.5,52,9,22);ask('무엇을 날려 보낼까요','연에 실어 바다 건너로 보낼게요.'+rest('kite'),['야근','카드값','미루는 버릇','잔병치레','괜한 걱정','사람에 지친 마음'],w=>{drawKite();kite.visible=string.visible=true;Q={w,l:.08,g:0,gt:2.5,s:'fly'};mode='kite';tip('꾹 눌러 실을 풀어요. 돌풍이 불면 손을 떼요',6)})}
};
function nextStone(){const k=1.15-Q.n*.16;Q.k=k;Q.m=add(tower,'ico',stoneC[Q.n%3],0,Q.y+3,0,k,k*.42,k*.85);Q.m.rotation.y=Q.n*1.7;Q.s='swing'}
function act(){if(busy)return;if(mode=='walk'){if(!near)return;if(near.cat){Meet.act();return}if(near.pet!=null){near.pet=1.2;tip(SAY[Math.floor(random()*SAY.length)].replace('매애.',`매애. ${nk()}님,`));pluck(6,.1);pluck(8,.1,.1);burst(near.position.x,near.position.y+2,near.position.z,8,[0xff9aa0,0xffd27a]);return}
  if(near.id=='top'){S.done.length==6?sunrise():tip(`해가 아직 자고 있어요. ${6-S.done.length}가지 복을 더 지으면 떠올라요`);return}
  mode=near.id;$('quit').hidden=false;$('jump').hidden=mode!='yard';stickEnd();begin[near.id]();return}
 if(mode=='stone'&&Q.s=='swing'){Q.s='drop';Q.v=0}
 if(mode=='kite'&&Q.s=='cut'){Q.s='gone';Q.t=0;string.visible=false;tone(1400,.08,'square',.06);tip(`‘${Q.w}’, 잘 가!`,3)}}
const press=()=>{if(busy||mode=='wait'||mode=='end')return;held=true;dragY=0;act()},release=()=>{held=false};
const upd={
 yard(){let n=0;for(const l of leaves){if(!l.visible)continue;if(!l.v){if(hypot(l.position.x-P.x,l.position.z-P.z)<1.35){l.v=[sin(P.face)*4+(random()-.5)*3,5,cos(P.face)*4+(random()-.5)*3];l.t=1;tone(500+random()*300,.12,'sawtooth',.025);pluck(3+Q.n%6,.08)}else n++}}
  if(n!=Q.n){Q.n=n;tip(n?`${n}무더기 남았어요`:'',4)}verb('');if(!n&&leaves.every(l=>!l.visible||l.v))finish('yard')},
 well(d){const z=Q.z,a=z-.085,b=z+.085;if(Q.up){Q.b-=d*.9;if(Q.b<=0){Q.b=0;Q.up=false;bw.visible=false;if(Q.n==3){Q.z=2;gauge(null);finish('well');return}Q.z=.35+random()*.5}}else if(held)Q.b=min(1,Q.b+d*.52);else if(Q.b>.02){if(Q.b>a&&Q.b<b){Q.n++;bw.visible=true;pluck(Q.n+3,.16);tone(300,.3,'sine',.12);tip(['','달이 담겼어요. 두 번 더!','좋아요. 한 번 더!','찰랑찰랑, 다 떴어요'][Q.n],3)}else tip(Q.b<a?'조금 더 깊이 내려 봐요':'너무 내려가서 달이 흩어졌어요',2.5);Q.up=true}
  gauge(Q.b,a,b);verb('꾹\n누르기')},
 stone(d){Q.t+=d;const m=Q.m,sp=1.5+Q.n*.28;if(Q.s=='swing'){m.position.x=sin(Q.t*sp)*2.3;m.position.y=Q.y+2.2}else if(Q.s=='drop'){Q.v+=26*d;m.position.y-=Q.v*d;const y=Q.y+Q.k*.36;if(m.position.y<=y){const o=m.position.x-Q.x;if(abs(o)<Q.k*.62){m.position.y=y;Q.x=m.position.x*.8;Q.y=y+Q.k*.34;Q.n++;tone(150,.15,'square',.07);pluck(Q.n+2,.13);if(Q.n==5){finish('stone');return}tip(abs(o)<.18?'반듯해요!':`${5-Q.n}개 더`,2);nextStone()}else{Q.s='fall';Q.v=0;Q.o=Math.sign(o);tone(110,.2,'square',.06);tip('데구루루. 다시 해 봐요',2)}}}else if(Q.s=='fall'){Q.v+=20*d;m.position.x+=Q.o*3*d;m.position.y-=Q.v*d;m.rotation.z-=Q.o*6*d;if(m.position.y<-2){tower.remove(m);nextStone()}}
  verb('얹기')},
 bell(d){const L=Q;if(L.st=='idle'){if(held){L.pull=clamp(max(L.pull+d*.75,dragY/150))}else if(L.pull>.06){L.st='go';L.p=L.pull;L.v=0}}else if(L.st=='go'){L.v+=(8+L.p*22)*d;L.pull-=L.v*d;if(L.pull<=-.2){L.st='back';gong(L.p);if(L.p>.55){L.n++;L.sw=.12*L.p;for(let i=0;i<3;i++)setTimeout(()=>ring(-37,8,-2),i*260);tip(['','뎅. 두 번 더 쳐요','뎅. 마지막 한 번!','뎅… 멀리 퍼져요'][L.n],3)}else{L.sw=.03;tip('더 깊게 당겨야 소리가 멀리 가요',2.5)}if(navigator.vibrate)try{navigator.vibrate(40)}catch(e){}}}else{L.pull=lerp(L.pull,0,d*4);if(L.pull>-.03){L.pull=0;L.st='idle';if(L.n>=3){gauge(null);finish('bell');return}}}
  gauge(max(L.pull,0),.55,1);verb('당기기')},
 tie(d){Q.t+=d;verb('');const N=wishes().length,A=Q.old.length;for(let i=A;i<N;i++)wishC[i%HANG].g.scale.y=max(.001,sm((i-A)*.4,(i-A)*.4+1.2,Q.t));if(Q.n<N&&Q.t>(Q.n-A)*.4+.1){pluck(4+Q.n%6,.15);Q.n++}if(Q.t>(N-A)*.4+1.6)finish('tree')},
 kite(d){if(Q.s=='fly'){Q.gt-=d;if(Q.gt<0){Q.g=Q.g?0:1;Q.gt=Q.g?1.5:2+random()*1.6;if(Q.g)tip('돌풍! 손을 떼요',1.5)}if(held)Q.l+=d*(Q.g?-.2:.22);Q.l=clamp(Q.l,.05,1);if(Q.g&&held)tone(180+random()*60,.05,'sawtooth',.02);verb(Q.g?'잠깐!':'실\n풀기');gauge(Q.l,.94,1);if(Q.l>=1){Q.s='cut';gauge(null);tip('충분히 높아요. 이제 실을 끊어요',9);verb('실\n끊기')}}else if(Q.s=='gone'){Q.t+=d;verb('');kiteWave();kite.position.x+=d*(6+Q.t*6);kite.position.y+=d*5;kite.rotation.z+=d*.9;if(Q.t>2.6){kite.visible=false;S.worry=has('kite')?[...worries(),Q.w]:[Q.w];finish('kite')}}
  if(Q.s!='gone'){const w=Q.g?1:.35;kiteWave();kite.position.set(50+Q.l*15,5+Q.l*13+sin(time*2)*.4,20.5-Q.l*2+sin(time*1.3)*w*1.6);kite.rotation.set(-.3,-PI/2+.35,sin(time*(Q.g?9:2))*.16*(w+.4));kite.updateMatrixWorld();wp.set(0,-.55,.06).applyMatrix4(kite.matrixWorld);const a=strG.attributes.position;for(let i=0;i<20;i++){const t=i/19;a.setXYZ(i,lerp(P.x+.4,wp.x,t),lerp(P.y+1.2,wp.y,t)-sin(t*PI)*1.6*(1-Q.l*.5),lerp(P.z,wp.z,t))}a.needsUpdate=true}}
};
/* 해돋이 */
function sunrise(){mode='end';Q={t:0};$('hud').hidden=true;stickEnd();place(0,-34,0,-60);P.yaw=0;look(0,19.3,-26.4,0,19.1,-40);dayT=1;S.end=true;save();hud();gong(.8);for(let i=0;i<8+S.pots.length*2;i++){const g=new T.Group();add(g,new T.CylinderGeometry(.55,.42,1,10),new T.MeshBasicMaterial({color:[0xff8a4c,0xffb060,0xff6a50][i%3]}),0,0,0,1,1,1,false);glow(g,0xffa050,0,0,0,4,.5);g.position.set((random()-.5)*60,2+random()*8,-48-random()*50);g.s=1.3+random()*1.4;scene.add(g);lanterns.push(g)}}
function endUpd(d){Q.t+=d;const t=Q.t,b=x=>sm(0,.7,x)*sm(2,1.3,x);Q.bow=b(t-3.2)+b(t-5.6);if(t>8.2&&!Q.f){Q.f=1;chime();burst(0,20,-36,60);fortune()}}
const F={luck:[['대길','엉켜 있던 일이 봄부터 스르르 풀려요. 서두르지 말고 한 번에 하나씩.'],['대길','재주를 알아보는 사람이 나타나요. 작은 것도 꺼내서 보여 주세요.'],['순풍','돌아가는 길이 지름길이 되는 해예요. 계획이 틀어져도 놀라지 마세요.'],['만복','나눈 만큼 돌아와요. 먼저 건넨 안부 한 줄이 큰일을 물어 와요.'],['길조','오래 붙잡고 있던 것이 드디어 모양을 갖춰요. 여름이 고비, 가을이 열매.']],
 item:['따뜻한 양말','새 수건','초록 화분','깨끗한 안경','단골 가게의 구석 자리','고양이 털 한 올'],time:['아침 일곱 시','점심 먹고 난 뒤','해 질 무렵','자기 전 십 분'],doit:['현관 신발 정리하기','안 쓰는 앱 지우기','창문 열고 숨 크게 쉬기','미뤄 둔 답장 하나 보내기','물 한 잔 먼저 마시기']};
const one=a=>a[Math.floor(random()*a.length)];
/* 뽑은 운세는 저장해 두고 수첩에서 다시 본다(again). '처음부터'를 해야 새로 뽑는다 */
const few=L=>L.slice(-5).map(w=>`“${w}”`).join(', ')+(L.length>5?` 그리고 ${L.length-5}개 더`:'');
function fortune(again){if(!S.fr){S.fr={l:one(F.luck),i:one(F.item),t:one(F.time),d:one(F.doit)};save()}const fr=S.fr;const n=S.pots.length,dl=el('dl','fort'),rows=[['빌어 둔 소원',`${few(wishes())}. 매듭이 단단해서 쉽게 안 풀려요.`],['떠나보낸 것',`${few(worries())}. 바다를 건넜으니 다시 찾지 마세요.`],['행운을 부르는 것',`${fr.i}, 그리고 ${fr.t}`],['오늘의 개운 한 가지',fr.d],['주운 복주머니',n==12?'열두 달 치를 전부 모았어요!':!n?'열두 개가 아직 섬에 숨어 있어요.':`열두 달 중 ${n}달 치. 나머지는 섬에 남아 있어요.`]];
 rows.forEach(([a,b])=>{const d=el('div');d.append(el('dt','',a),el('dd','',b));dl.append(d)});
 const cp=btn('글로 복사','ghost',async()=>{const t=`${nk()}님의 2027년 새해 운세: ${fr.l[0]}\n${fr.l[1]}\n`+rows.map(r=>r.join(': ')).join('\n');try{await navigator.clipboard.writeText(t);cp.textContent='복사했어요'}catch(e){cp.textContent='복사가 막혀 있어요'}}),row=el('div','row');
 row.append(again?btn('닫기','main',shut):btn('섬 더 걷기','main',()=>{shut();mode='walk';shot.on=false;Q={};$('hud').hidden=false;tip('해 뜬 섬을 천천히 걸어 보세요. 운세는 개운 수첩에서 다시 볼 수 있어요',6)}),cp,btn('처음부터','ghost',e=>{const b=e.currentTarget;if(!b.sure){b.sure=1;b.textContent='정말요?';return}S={done:[],pots:[],wish:'',worry:'',cat:S.cat,nick:S.nick,end:false};save();location.reload()}));
 sheet(el('div','seal',fr.l[0]),el('h2','',nk()+'님의 첫해'),el('p','',fr.l[1]),dl,row,Object.assign(el('p','sm','재미로 보는 운세예요. 2027년은 정미년, 붉은 양의 해.'),{style:'margin:12px 0 0'}))}

/* ---------- 조작 ---------- */
let sid=null,sx=0,sy=0,lid=null,lx=0,ly=0;const V=$('view'),K=$('stick');
function stickEnd(){sid=null;inp.x=inp.y=0;K.hidden=true}
V.addEventListener('pointerdown',e=>{if(busy||mode=='intro'||mode=='end')return;try{V.setPointerCapture(e.pointerId)}catch(_){}
 if(mode!='walk'&&mode!='yard'){lid=e.pointerId;ly=e.clientY;press();return}
 if(e.pointerType!='mouse'&&sid==null&&e.clientX<innerWidth*.55){sid=e.pointerId;sx=e.clientX;sy=e.clientY;K.hidden=false;K.style.left=sx+'px';K.style.top=sy+'px';K.firstChild.style.transform=''}
 else{lid=e.pointerId;lx=e.clientX;ly=e.clientY}});
V.addEventListener('pointermove',e=>{if(e.pointerId===sid){let x=e.clientX-sx,y=e.clientY-sy,l=hypot(x,y),k=l>50?50/l:1;x*=k;y*=k;K.firstChild.style.transform=`translate(${x}px,${y}px)`;inp.x=abs(x)<5?0:x/50;inp.y=abs(y)<5?0:y/50}
 else if(e.pointerId===lid){if(mode!='walk'&&mode!='yard'){dragY=e.clientY-ly;return}P.yaw-=(e.clientX-lx)*.0065;P.pitch=clamp(P.pitch+(e.clientY-ly)*.004,-.05,1);lx=e.clientX;ly=e.clientY}});
const up=e=>{if(e.pointerId===sid)stickEnd();if(e.pointerId===lid){lid=null;release()}};V.addEventListener('pointerup',up);V.addEventListener('pointercancel',up);
$('act').addEventListener('pointerdown',e=>{e.preventDefault();try{$('act').setPointerCapture(e.pointerId)}catch(_){}press()});for(const t of['pointerup','pointercancel'])$('act').addEventListener(t,release);
$('act').addEventListener('click',e=>{if(e.detail===0){press();release()}});
const hop=()=>{if(!P.air&&!busy&&(mode=='walk'||mode=='yard')){P.vy=8.2;P.air=true;Meet.jump();tone(420,.12,'sine',.07);tone(620,.12,'sine',.06,.06)}};$('jump').onpointerdown=hop;
$('quit').onclick=()=>{const m=mode,old=Q.old;leave();if(m=='tie'){S.wish=old;drawWish();wishC.forEach(o=>o.g.scale.y=1)}tip('언제든 다시 와요',2)};const leaveGame=()=>{try{if(parent!==window&&parent.closeGame)return parent.closeGame()}catch(e){}location.href='../../index.html'};$('home').onclick=leaveGame;
$('purse').onclick=()=>{if(mode=='walk'||mode=='yard')months()};$('book').onclick=()=>{if(mode=='walk'||mode=='yard')notebook()};$('snd').onclick=()=>{mute=!mute;$('snd').classList.toggle('off',mute);$('snd').setAttribute('aria-label',mute?'소리 켜기':'소리 끄기')};new Image().src='../../shared/ui/ic-off.webp';
/* 공유: 폰은 공유 창(카톡 등), PC는 링크 복사. 게임 주소를 보내야 이 게임 그림이 미리보기로 뜬다 */
let noteT;const note=t=>{const n=$('note');n.textContent=t;n.hidden=false;clearTimeout(noteT);noteT=setTimeout(()=>n.hidden=true,2600)};
for(const b of document.querySelectorAll('.share'))b.onclick=async()=>{const url='https://catgames.pages.dev/games/sunrise/';if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{await navigator.share({title:'첫해 뜨기 전에',text:'눈 덮인 섬을 걸으며 새해 복 짓기',url});return}catch(e){if(e.name=='AbortError')return}try{await navigator.clipboard.writeText(url);note('링크를 복사했어요. 붙여 넣어 보내세요')}catch(e){note(url)}};
$('shade').onclick=e=>{if(e.target==$('shade')&&mode=='walk')shut()};
addEventListener('contextmenu',e=>{if(e.target.tagName!='INPUT')e.preventDefault()});
addEventListener('keydown',e=>{if(e.target.tagName=='INPUT')return;keys[e.code]=1;if(e.code=='Escape'&&busy&&mode=='walk')shut();if(busy||mode=='intro')return;if(e.code.startsWith('Arrow')||e.code=='Space')e.preventDefault();if(e.repeat)return;if(e.code=='KeyE'||e.code=='Enter'&&e.target.tagName!='BUTTON'||e.code=='Space'&&mode!='walk'&&mode!='yard')press();else if(e.code=='Space')hop()});
addEventListener('keyup',e=>{keys[e.code]=0;if(['KeyE','Space','Enter'].includes(e.code))release()});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;release();stickEnd()});
$('pick').onclick=e=>{const c=e.target.dataset.c;if(c){S.cat=c;dress()}};
const HOW=nk=>nk+'님, 여섯 가지 복을 지으면 해가 떠요. '+(matchMedia('(pointer:fine)').matches?'방향키로 걷고 마우스를 끌어 둘러봐요. 하기는 E, 폴짝은 스페이스':'화면 왼쪽을 끌면 걷고, 오른쪽을 끌면 둘러봐요. 빛기둥으로 가 봐요');
$('nick').oninput=e=>{$('nickno').hidden=true;S.nick=e.target.value.trim()};$('nick').onkeydown=e=>{if(e.key=='Enter'&&!e.isComposing)$('go').click()};
$('go').onclick=()=>{const typed=$('nick').value.trim(),nice=cleanNick(typed);if(typed&&!nice){$('nickno').hidden=false;$('nick').focus();return}S.nick=nice;$('nick').blur();name3d();audio();$('intro').hidden=true;$('hud').hidden=false;mode='walk';P.face=PI;snap=false;save();tip(S.end?`${nk()}님, 해 뜬 섬에 다시 왔네요`:S.done.length?`${nk()}님, 이어서 가 볼까요`:HOW(nk()),9);Meet.start()};

/* ---------- 매 프레임 ---------- */
const DK={t:[0,.45,.8,1],top:[0x8480b8,0x9d92c4,0xa3aedb,0x8cc4e6],mid:[0xbba7c9,0xd3b2c8,0xecc9c4,0xd9eaea],hor:[0xeec9c4,0xf8cfb4,0xffdcae,0xfff0c8],lt:[0xf2e6f2,0xffe6d2,0xffecca,0xfff4dc],sea:[0x5f78bc,0x8f92cc,0xa8b4d4,0x62c4d4],deep:[0x4a5ca6,0x7a7cba,0x8c9ccc,0x46a0cc]},c1=new T.Color(),c2=new T.Color();
function dk(k,v,out){let i=0;while(i<2&&v>DK.t[i+1])i++;const f=clamp((v-DK.t[i])/(DK.t[i+1]-DK.t[i]));return out.copy(c1.set(DK[k][i])).lerp(c2.set(DK[k][i+1]),f)}
let snap=true,camD=10.8;const cl=new T.Vector3(),cp=new T.Vector3(),wp=new T.Vector3(),q0=new T.Quaternion(),q1=new T.Quaternion(),e0=new T.Euler();
const mapC=$('map').getContext('2d'),mapI=document.createElement('canvas');mapI.width=mapI.height=92;{const c=mapI.getContext('2d'),d=c.createImageData(92,92);for(let i=0;i<8464;i++){const x=(i%92-46)*1.75,z=(Math.floor(i/92)-46)*1.75,h=H(x,z),p=h>.3&&pathD(x,z)<1.8,k=clamp(h/17);const q=h<.2?[92,104,176]:p?[190,140,100]:[232-k*30,230-k*34,244-k*20];d.data.set([...q,255],i*4)}c.putImageData(d,0,0)}
let mapN=0;
function minimap(){const c=mapC,f=v=>92+v/1.75*2;c.imageSmoothingEnabled=true;c.drawImage(mapI,0,0,184,184);pots.forEach((p,i)=>{const got=S.pots.includes(i);c.beginPath();c.arc(f(p.position.x),f(p.position.z),target=='p'+i?9:got?5:6,0,7);c.fillStyle=got?'#d9d2ea':'#ffc93c';c.fill();c.lineWidth=2;c.strokeStyle='#2b1a2e';c.stroke()});for(const s of FLATS){const d=s==TOP?S.end:has(s.id);if(s==TOP&&S.done.length<6)continue;c.beginPath();c.arc(f(s.x),f(s.z),s.id==target?11:8,0,7);c.fillStyle=d?'#4fb47c':'#c8322b';c.fill();c.lineWidth=3;c.strokeStyle='#fff6e6';c.stroke()}c.save();c.translate(f(P.x),f(P.z));c.rotate(PI-P.face);c.beginPath();c.moveTo(0,-14);c.lineTo(9,10);c.lineTo(0,5);c.lineTo(-9,10);c.fillStyle='#2b1a2e';c.fill();c.lineWidth=3;c.stroke();c.restore();const gl=c.createRadialGradient(62,46,6,92,92,100);gl.addColorStop(0,'#ffffff70');gl.addColorStop(.38,'#fff0');gl.addColorStop(.78,'#2b1a2e00');gl.addColorStop(1,'#2b1a2e88');c.fillStyle=gl;c.fillRect(0,0,184,184)}
function step(d){
 time+=d;U.time.value=time;day+=(dayT-day)*min(1,d*(mode=='end'?.42:.5));
 if(tipT>0&&(tipT-=d)<=0)$('tip').hidden=true;
 /* 걷기 */
 let mx=0,mz=0;if(!busy&&(mode=='walk'||mode=='yard')){mx=inp.x+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);mz=inp.y+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)}
 const l=min(1,hypot(mx,mz));if(l>.05){const a=Math.atan2(mx,mz)+P.yaw,sp=7.6*l;P.sp=lerp(P.sp,sp,min(1,d*8));let df=a-P.face;df=Math.atan2(sin(df),cos(df));P.face+=df*min(1,d*11);P.yaw-=mx/max(1,hypot(mx,mz))*d*1.15;
  let nx=P.x+sin(a)*P.sp*d,nz=P.z+cos(a)*P.sp*d;if(H(nx,nz)<.25){if(H(nx,P.z)>=.25)nz=P.z;else if(H(P.x,nz)>=.25)nx=P.x;else{nx=P.x;nz=P.z}}P.x=nx;P.z=nz}else P.sp=lerp(P.sp,0,min(1,d*10));
 if(mode=='walk'||mode=='yard')for(const s of solids){const x=P.x-s[0],z=P.z-s[1],h=hypot(x,z),r=s[2]+.42;if(h<r&&h>.001){P.x=s[0]+x/h*r;P.z=s[1]+z/h*r}}
 const gy=H(P.x,P.z);if(P.air){P.vy-=21*d;P.y+=P.vy*d;if(P.y<=gy){P.y=gy;P.air=false}}else P.y=lerp(P.y,gy,min(1,d*18));
 /* 고양이 */
 const w=time*11,k=clamp(P.sp/7);cat.position.set(P.x,P.y,P.z);cat.rotation.y=P.face;C.lL.rotation.x=sin(w)*.9*k;C.lR.rotation.x=-sin(w)*.9*k;C.aL.rotation.x=-sin(w)*.8*k;C.aR.rotation.x=C.broom.visible?-.6+sin(w)*.5*k:sin(w)*.8*k;C.body.position.y=abs(sin(w))*.1*k+sin(time*2)*.012;C.body.rotation.z=sin(w)*.05*k;C.head.rotation.z=sin(time*.9)*.04;
 if(P.air)C.aL.rotation.z=-2,C.aR.rotation.z=2;else C.aL.rotation.z=-.35,C.aR.rotation.z=.35;if(mode=='kite')C.aL.rotation.x=C.aR.rotation.x=-1.6;const bow=Q.bow||0;C.body.rotation.x=bow*1.05+k*.08;if(bow)C.aL.rotation.x=C.aR.rotation.x=-1.5*bow;
 C.tail.forEach((t,i)=>{t.rotation.x=(i?.12:-1.0)+sin(time*2+i*.5)*.07;t.rotation.z=sin(time*2.3+i*.6)*.16});
 Meet.step(d);
 /* 의식과 근처 */
 near=null;if(mode=='walk'&&!busy){for(const s of FLATS)if((s===TOP?!S.end:!has(s.id))&&hypot(P.x-s.x,P.z-s.z)<(s.id=='yard'?7.5:5.2))near=s;if(!near)for(const s of sheep)if(hypot(P.x-s.position.x,P.z-s.position.z)<2.7)near=s;if(!near||Meet.open){const o=Meet.near();if(o)near={cat:o}}if(!near)for(const s of SITES)if(has(s.id)&&more(s.id)&&hypot(P.x-s.x,P.z-s.z)<(s.id=='yard'?7.5:5.2))near=s;verb(near?(near.cat?(Meet.open?'닫기':'인사\n하기'):near.pet!=null?'쓰다\n듬기':near.verb):'')}else if(mode=='end')endUpd(d);else if(mode=='wait')verb('');else if(!busy&&upd[mode])upd[mode](d);
 for(const L of leaves)if(L.v&&L.visible){L.t-=d;L.v[1]-=9*d;L.position.x+=L.v[0]*d;L.position.y+=L.v[1]*d;L.position.z+=L.v[2]*d;L.rotation.y+=d*8;L.scale.setScalar(max(.01,L.t));if(L.t<=0)L.visible=false}
 pots.forEach((p,i)=>{if(!p.visible)return;p.bm.material.opacity=mode=='intro'?0:.34*sm(4,22,hypot(P.x-p.position.x,P.z-p.position.z));p.bag.rotation.y=time*1.6+i;p.bag.position.y=1.9+sin(time*2+i)*.2;if(mode!='intro'&&hypot(P.x-p.position.x,P.z-p.position.z)<2){S.pots.push(i);save();hud();chime();burst(p.position.x,p.position.y+1.2,p.position.z,18);if(target=='p'+i)target=null;got(i)}});
 /* 소품 */
 const bk=mode=='well'?Q.b:0;bucket.position.y=2.75-bk*2.3;rope.scale.y=3.6-bucket.position.y;rope.position.y=(3.6+bucket.position.y)/2;wmoon.position.x=sin(time*1.4)*.12;wmoon.scale.setScalar(1+sin(time*3)*.05);
 if(mode=='bell'){log.position.x=2.7+Q.pull*1.5;bell.rotation.z=(Q.sw||0)*sin(time*9);Q.sw=(Q.sw||0)*(1-d*.8)}else log.position.x=2.7;
 for(const r of ribs){if(r.flag){r.rotation.y=sin(time*4+r.position.z)*.3;continue}e0.set(sin(time*1.7+r.ry)*.35,r.ry,sin(time*2.1+r.ry*3)*.35);r.quaternion.copy(r.base).multiply(q1.setFromEuler(e0))}wishC.forEach((o,i)=>o.g.rotation.set(sin(time*1.5+i)*.12,.25+(i%3-1)*.12,sin(time*1.9+i*2)*.1));
 lamps.forEach((b,i)=>b.rotation.z=sin(time*1.8+i)*.12);clouds.forEach((c,i)=>{c.position.x+=d*(.5+i*.06);if(c.position.x>170)c.position.x=-170});
 for(const s of sheep){s.t-=d;if(s.t<0){s.t=2+random()*4;s.go=random()<.55;s.a=hypot(s.position.x-s.home[0],s.position.z-s.home[1])>5?Math.atan2(s.home[0]-s.position.x,s.home[1]-s.position.z):random()*7}s.pet=max(0,s.pet-d);let df=s.a-s.rotation.y;s.rotation.y+=Math.atan2(sin(df),cos(df))*d*2;if(s.go&&near!==s&&!s.pet){const x=s.position.x+sin(s.rotation.y)*d*.9,z=s.position.z+cos(s.rotation.y)*d*.9;if(!solids.some(q=>hypot(q[0]-x,q[1]-z)<q[2]+.8)&&H(x,z)>1){s.position.x=x;s.position.z=z}else s.t=0}s.position.y=H(s.position.x,s.position.z)+(s.go?abs(sin(time*6))*.06:0)+(s.pet?abs(sin(time*12))*.25:0);s.h.rotation.x=s.go?0:.35+sin(time*3)*.1}
 for(let i=bits.length;i--;){const b=bits[i];b.t-=d;b.v[1]-=7*d;b.m.position.x+=b.v[0]*d;b.m.position.y+=b.v[1]*d;b.m.position.z+=b.v[2]*d;if(b.t<=0){scene.remove(b.m);b.m.material.dispose();bits.splice(i,1)}}
 for(let i=rings.length;i--;){const r=rings[i];r.t+=d;r.m.scale.setScalar(1+r.t*14);r.m.material.opacity=max(0,1-r.t/1.8);if(r.t>1.8){scene.remove(r.m);r.m.geometry.dispose();r.m.material.dispose();rings.splice(i,1)}}
 lanterns.forEach((g,i)=>{if(g.position.y<70){g.position.y+=g.s*d;g.position.x+=sin(time*.5+i)*d*.5}});
 const f=flakes.geometry.attributes.position;for(let i=0;i<f.count;i++){let y=f.getY(i)-d*1.3;if(y<-14)y+=28;f.setY(i,y);f.setX(i,f.getX(i)+sin(time+i)*d*.4)}f.needsUpdate=true;flakes.position.set(cam.position.x,cam.position.y,cam.position.z);flakes.material.opacity=.9*(1-sm(.6,1,day));
 BL.forEach((b,i)=>{if(b.z<BLT[i])b.z=min(BLT[i],max(b.z,-1)+d*(i==7?16:8))});
 flies.forEach((f,i)=>{const b=BL[f.b];f.visible=b.z>8;if(!f.visible)return;const a=time*.5+i*2.3,q=3.5+(i%4)*1.6,x=b.x+cos(a)*q,z=b.y+sin(a*1.3)*q;f.position.set(x,H(x,z)+1.3+sin(time*2.4+i)*.5,z);if(f.position.distanceTo(cam.position)<(mode=='intro'?11:4.5)){f.visible=false;return}f.rotation.y=-a;const w=sin(time*16+i)*1;f.children[0].rotation.z=w;f.children[1].rotation.z=-w});
 for(const m of lods){const b=m.geometry.boundingSphere;m.visible=(hypot(cam.position.x-b.center.x,cam.position.z-b.center.z)>b.radius+16)==!!m.far}
 for(const m of blooms){const b=m.geometry.boundingSphere;m.visible=BL.some(q=>q.z>0&&hypot(q.x-b.center.x,q.y-b.center.z)<q.z+b.radius)}
 /* 하늘 */
 dk('top',day,U.top.value);dk('mid',day,U.mid.value);dk('hor',day,U.hor.value);dk('sea',day,U.sea.value);dk('deep',day,U.deep.value);dk('lt',day,sunL.color);scene.fog.color.copy(U.hor.value).lerp(U.mid.value,.35);hemi.color.copy(sunL.color).lerp(c1.set(0xffffff),.45);LIT.value.copy(sunL.color).multiplyScalar(lerp(.92,1.02,day));hemi.groundColor.copy(U.mid.value).lerp(c1.set(0x5f8f86),.55);hemi.intensity=lerp(.6,.6,day);sunL.intensity=lerp(.4,.42,day);nameS.visible=mode=='walk'||mode=='yard';
 const sh=lerp(-75,62,sm(.68,1,day));sunB.position.set(0,sh,-540);U.sun.value.set(0,max(sh,-8),-540);U.gl.value=lerp(.35,1,sm(.2,1,day));sunB.lookAt(cam.position);stars.material.opacity=.55*(1-sm(.1,.6,day));moon.material.opacity=1-sm(.7,1,day);isl.color.copy(U.mid.value).multiplyScalar(.82);
 for(const i in beams){const m=beams[i];m.visible=i=='top'?S.done.length==6&&!S.end:!has(i)||target==i;m.rotation.y=time*.3;m.material.opacity=(i==target?.5:.28)*(.85+.15*sin(time*2))*(mode==i||mode=='intro'?0:.25+.75*sm(5,24,hypot(m.position.x-P.x,m.position.z-P.z)))}
 sunL.position.set(P.x-26,P.y+32,P.z+12);sunL.target.position.set(P.x,P.y,P.z);
 /* 카메라 */
 if(mode=='intro'){const a=sin(time*.12)*.1;cp.set(sin(a)*8+.8,H(0,47)+4.3,47+cos(a)*8.6);cl.set(0,H(0,47)+(innerWidth<innerHeight?1.12:1.6),43)}
 else if(shot.on){const asp=clamp(1.1-innerWidth/innerHeight)*.55;wp.copy(shot.p).sub(shot.l).multiplyScalar(1+asp).add(shot.l);const s=mode=='end'?.9:3.2;cp.lerp(wp,min(1,d*s));cl.lerp(shot.l,min(1,d*s))}
 else{const c=cos(P.pitch),ux=sin(P.yaw),uz=cos(P.yaw);let G2=10.8;if(H(P.x,P.z)+sin(P.pitch)*9<P.y+7.5)for(const b of blk){const x=b[0]-P.x,z=b[1]-P.z,a=x*ux+z*uz,o=abs(x*uz-z*ux);if(a>.4&&a<10.8+b[2]&&o<b[2])G2=min(G2,max(3.8,(a-Math.sqrt(b[2]**2-o*o)-.3)/c))}camD=lerp(camD,G2,min(1,d*(G2<camD?9:2.5)));const D=camD;wp.set(P.x+sin(P.yaw)*D*c,P.y+1.9+sin(P.pitch)*D+(10.8-D)*.62,P.z+cos(P.yaw)*D*c);wp.y=max(wp.y,H(wp.x,wp.z)+1);const s=snap?1:min(1,d*7);cp.lerp(wp,s);wp.set(P.x,P.y+2.3,P.z);cl.lerp(wp,snap?1:min(1,d*10))}
 /* 홍살문이 고양이와 카메라 사이에 끼면 문살이 화면을 가리니 잠깐 감춘다 */
 gate.visible=mode=='intro'||mode=='end'||!((cp.z-39.5)*(P.z-39.5)<0&&hypot(cp.x,cp.z-39.5)<9)
 cam.position.copy(cp);cam.lookAt(cl);cam.updateMatrixWorld();if(mode=='walk'||mode=='yard')uP.value.set(P.x,P.y+1.3,P.z).applyMatrix4(cam.matrixWorldInverse);else uP.value.set(0,0,0);uC.value.set(P.x,P.z);if(mode=='intro')uC.value.set(0,46);else if(shot.on)uC.value.set(shot.l.x,shot.l.z);sky.position.set(cam.position.x,0,cam.position.z);
 /* 길 안내 */
 if(++mapN%6==0&&mode!='intro'){minimap();const open=S.done.length==6?(S.end?[]:[TOP]):SITES.filter(s=>!has(s.id)),pt=target&&target[0]=='p'&&pots[+target.slice(1)],t=pt&&pt.visible?{n:+target.slice(1)+1+'월의 복',x:pt.position.x,z:pt.position.z}:open.concat(SITES).find(s=>s.id==target)||open.slice().sort((a,b)=>hypot(a.x-P.x,a.z-P.z)-hypot(b.x-P.x,b.z-P.z))[0];$('guide').hidden=!t||shot.on;if(t){$('gt').textContent=`${t.n} ${Math.round(hypot(t.x-P.x,t.z-P.z))}걸음`;const a=Math.atan2(t.x-P.x,t.z-P.z)-P.yaw;$('arrow').setAttribute('transform',`rotate(${180-a*180/PI} 11 11)`)}}
}
function size(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?62:52;cam.updateProjectionMatrix()}addEventListener('resize',()=>{size();const e=document.activeElement;if(e&&e.id=='own')e.scrollIntoView({block:'center'})}); /* 키보드가 올라와도 쓰는 칸이 보이게 */
let last=0,avg=16,lowQ=0,fN=0;R.shadowMap.autoUpdate=false;function loop(t){requestAnimationFrame(loop);const raw=t-last;if(last&&raw<400){avg=lerp(avg,raw,.03);if(t>6000&&avg>34&&lowQ<2){lowQ++;avg=20;if(lowQ==1){R.setPixelRatio(1.2);size()}else{sunL.castShadow=false;grassG.instanceCount=1100}}}const d=min(.05,raw/1000||.016);last=t;step(d);if(++fN%2)R.shadowMap.needsUpdate=true;R.render(scene,cam)}
/* 작은 조각들을 묶음마다 한 장으로 합쳐 그리는 횟수를 줄인다. 따로 움직이는 것은 그 안에서 따로 합친다 */
function pack(){const alone=new Set([bucket,rope,tower,bell,log,kite,cat,...lamps,...clouds,...sheep,...sheep.map(q=>q.h),...leaves,...ribs,...pots.map(p=>p.bag)]),own=new Map(Object.keys(mats).map(k=>[mats[k],new T.Color(+k)])),mt=GR(PH({vertexColors:true})),c=new T.Color(),v=new T.Vector3(),I=new T.Matrix4(),X=new T.Matrix4(),nm=new T.Matrix3();scene.updateMatrixWorld(true);
 const fuse=g=>{const L=[];(function w(o){if(o!==g&&alone.has(o))return;if(o.isMesh&&!o.isInstancedMesh&&!o.children.length&&own.has(o.material))L.push(o);o.children.forEach(w)})(g);if(L.length<2)return;I.copy(g.matrixWorld).invert();
  for(const cast of[true,false]){const Q=L.filter(o=>o.castShadow==cast),A=[[],[],[]];if(!Q.length)continue;for(const o of Q){const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry,p=q.attributes.position,m=q.attributes.normal;c.copy(own.get(o.material));X.multiplyMatrices(I,o.matrixWorld);nm.getNormalMatrix(X);for(let j=0;j<p.count;j++){v.fromBufferAttribute(p,j).applyMatrix4(X);A[0].push(v.x,v.y,v.z);v.fromBufferAttribute(m,j).applyMatrix3(nm).normalize();A[1].push(v.x,v.y,v.z);A[2].push(c.r,c.g,c.b)}}
   const b=new T.BufferGeometry();['position','normal','color'].forEach((n,k)=>b.setAttribute(n,new T.Float32BufferAttribute(A[k],3)));const M2=new T.Mesh(b,mt);M2.castShadow=cast;M2.receiveShadow=true;g.add(M2)}
  L.forEach(o=>o.parent.remove(o))};
 for(const g of scene.children.slice())if(g.isGroup&&!alone.has(g))fuse(g);[bucket,log,...lamps,...sheep,...sheep.map(q=>q.h),...leaves,...pots.map(p=>p.bag)].forEach(fuse)}
function boot(){pack();S.done=S.done.filter(i=>SITES.some(s=>s.id==i));dress();$('nick').value=S.nick||'';if(S.worry)drawKite();size();hud();day=dayT;P.y=H(P.x,P.z);[{x:0,z:47},...SITES,TOP].forEach((q,i)=>BL[i].set(q.x,q.z,BLT[i]));$('go').disabled=false;$('go').textContent=S.done.length?'이어하기':'출발하기';requestAnimationFrame(loop);const L=$('load');requestAnimationFrame(()=>requestAnimationFrame(()=>{L.classList.add('done');setTimeout(()=>L.remove(),500)}))}
