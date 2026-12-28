/* 캣게임즈 공통 도구. three.js 다음, 게임 코드보다 먼저 불러옵니다.
   Kit.start(설정)으로 화면 틀, 단계 해금, 인내심, 소리, 쉬기, 결과 창을 한 번에 얻습니다.
   direct: true이면 단계 고르기 없이 열자마자 시작합니다. */
const Kit=(()=>{
const T=window.THREE,$=i=>document.getElementById(i),TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},ease=(v,to,k,dt)=>v+(to-v)*(1-Math.exp(-dt*k));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,hex=h=>new T.Color(h),mix=(a,b,t)=>a.clone().lerp(b,clamp(t,0,1));

/* ---------- 고양이 네 마리의 생김새 ---------- */
const CATS={
 namul:{tag:'namul',name:'고양이',fur:'#e9cbab',tip:'#fff4e6',eye:'#4a3a30',iris:'#b5cc8e',nose:'#dd9185',bean:'#f4a9a2'},
 taeng:{tag:'taeng',name:'고양이',fur:'#b3aba3',tip:'#fffaf4',eye:'#4a2f2a',nose:'#ee8a8c',bean:'#f79a9a',stripe:'#645d5b'}, // 고등어 줄무늬
 yuja:{tag:'yuja',name:'고양이',fur:'#cdb08e',tip:'#fffaf2',eye:'#4d3a34',nose:'#ef8f90',bean:'#f8a6ab',stripe:'#7d5d49',coat:'tabby2',tux:1}, // 갈색 고등어에 흰 양말. 탱자와 다르게 끊어진 줄무늬
 kongi:{tag:'kongi',name:'고양이',fur:'#45404d',tip:'#fffaf4',eye:'#ffd76a',nose:'#f09aa4',bean:'#e9a0ac',dark:1,tux:1}, // 검정 턱시도
 // 동네 코숏들. stripe와 patch는 무늬 두 가지 색, coat는 무늬 모양
 cow:{tag:'cow',name:'고양이',fur:'#fffaf3',tip:'#fffaf4',eye:'#4a2f2a',nose:'#f093a0',bean:'#f7a3a8',stripe:'#4a4550',coat:'cow'},
 calico:{tag:'calico',name:'고양이',fur:'#fffaf3',tip:'#fffaf4',eye:'#4a2f2a',nose:'#f093a0',bean:'#f7a3a8',stripe:'#f0a45c',patch:'#4b4550',coat:'calico'},
 tortie:{tag:'tortie',name:'고양이',fur:'#dd9659',tip:'#f6d3ad',eye:'#ffd76a',nose:'#d98a86',bean:'#f3aaa4',stripe:'#574b50',patch:'#efc48f',coat:'tortie',dark:1},
 cheese:{tag:'cheese',name:'고양이',fur:'#f8bd78',tip:'#fff6e8',eye:'#4a2f2a',nose:'#ef8a80',bean:'#f9a09c',stripe:'#e08f42',coat:'tabby'}
};

/* ---------- 저장 ---------- */
let save={best:{},pts:{}},KEY='catgames:x',snd=true;
const load=k=>{KEY='catgames:'+k;try{save=Object.assign(save,JSON.parse(localStorage.getItem(KEY)||'{}'));snd=localStorage.getItem('catgames:snd')!=='0'}catch(e){}},store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save));localStorage.setItem('catgames:snd',snd?'1':'0')}catch(e){}};

/* ---------- 소리 ---------- */
// 브라우저는 손길이 있어야 소리를 허락합니다. 폰은 누를 때가 아니라 '뗄 때' 허락하므로 두 때를 모두 듣습니다.
// 메인에서 카드를 눌러 들어오면 그때 켠 소리(catAudio)를 이어받아 처음부터 소리가 납니다
let AC;const wake=()=>{try{if(!AC){let up=null;try{if(parent!==window)up=parent.catAudio}catch(e){}AC=up||new(window.AudioContext||window.webkitAudioContext)()}if(AC.state!=='running')AC.resume();return AC.state==='running'?AC:null}catch(e){return null}};
for(const n of['pointerdown','pointerup','touchend','click','keydown'])addEventListener(n,wake,true);
const audio=()=>snd?wake():null; // 아직 허락 전이면 소리를 쌓아 두지 않고 건너뜁니다
// 메인으로 돌아가기: 메인 안에서 열렸으면 창만 닫습니다
const leave=()=>{try{if(parent!==window&&parent.closeGame)return parent.closeGame()}catch(e){}location.href='../../index.html'};
function noise(d,f,v,q=1,delay=0){const a=audio();if(!a)return;const n=a.sampleRate*d|0,b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),l=a.createBiquadFilter(),g=a.createGain();s.buffer=b;l.type='bandpass';l.frequency.value=f;l.Q.value=q;g.gain.value=v;s.connect(l).connect(g).connect(a.destination);s.start(a.currentTime+delay)}
// 사그락: 아주 짧은 알갱이 소리를 흩뿌려 모래 구르는 소리를 만듭니다. grit는 1초에 구르는 알갱이 수
function grit(rate,d,n){const N=rate*d|0,x=new Float32Array(N);let lp=0;for(let c=0;c<n*d;c++){const u=Math.random(),at=u*N|0,len=rate*(.0012+Math.random()*.0045)|0,big=Math.pow(Math.random(),3),env=Math.pow(Math.sin(Math.PI*u),.7),f=.25+Math.random()*.6;let y=0;for(let i=0;i<len&&at+i<N;i++){y+=((Math.random()*2-1)-y)*f;x[at+i]+=y*(.12+big*.9)*env*Math.exp(-4*i/len)}}
 for(let i=0;i<N;i++){lp+=(x[i]-lp)*.16;x[i]-=lp}return x}
const grits=[];function sand(v=.5,pitch=1,d=.34){const a=audio();if(!a)return;if(!grits.length)for(let k=0;k<5;k++){const q=grit(a.sampleRate,.34,520),b=a.createBuffer(1,q.length,a.sampleRate);b.getChannelData(0).set(q);grits.push(b)}
 const s=a.createBufferSource(),l=a.createBiquadFilter(),g=a.createGain();s.buffer=grits[Math.random()*5|0];s.playbackRate.value=pitch*rnd(.88,1.12)*.34/d;l.type='lowpass';l.frequency.value=8200;g.gain.value=v;s.connect(l).connect(g).connect(a.destination);s.start()}
function tone(fs,d,v,type='triangle',delay=0){const a=audio();if(!a)return;const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();o.type=type;fs.forEach((f,i)=>i?o.frequency.linearRampToValueAtTime(f,t+d*i/(fs.length-1)):o.frequency.setValueAtTime(f,t));g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.2);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d)}
function pluck(f,delay,v,d,type='triangle'){const a=audio();if(!a)return;const t=a.currentTime+Math.max(0,delay),o=a.createOscillator(),q=a.createGain();o.type=type;o.frequency.value=f;q.gain.setValueAtTime(.0001,t);q.gain.exponentialRampToValueAtTime(v,t+.008);q.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(q).connect(a.destination);o.start(t);o.stop(t+d+.02)}
const sfx={good(){tone([880,880],.12,.1);tone([1320,1320],.2,.1,'sine',.09)},meow(){tone([620,940,820,560],.42,.16)},huh(){tone([360,250],.16,.2);tone([300,190],.22,.2,'triangle',.17)},purr(){for(let i=0;i<4;i++)noise(.05,120,1.2,1,i*.06)},pop(){tone([260,520,430],.12,.18)}},buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
// 잔잔한 배경 음악: 반 박씩 앞서 예약합니다
let song={t:0,i:0};function music(dt,o){song.t+=dt;const h=30/o.bpm;while(song.i*h<song.t+.12){const i=song.i++,dl=i*h-song.t;if(dl<-.1)continue;const b=i>>1,off=i%2,q=b%4,c=[[0,4,7],[9,12,16],[5,9,12],[7,11,14]][(b>>2)%4],z=n=>o.key*Math.pow(2,n/12);
 if(!off&&q===0)pluck(z(c[0]-12),dl,.12,1.1,'sine');if(!off&&q%2===1)c.forEach(n=>pluck(z(n),dl,.025,.5));if([1,0,1,1,0,1,1,0][i%8])pluck(z(c[(i*5+(i>>3))%3]+12),dl,.05,.4);if(off)noise(.025,6500,.03,1,Math.max(0,dl))}}

/* ---------- 흐릿한 방 배경 ---------- */
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
function room(o){const[c,g]=mk(480,800),R=(x,y,w,h,r,f)=>{g.fillStyle=f;g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.fill()},halo=(x,y,r,f,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,f);q.addColorStop(1,f+'00');g.globalAlpha=a;g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.globalAlpha=1};
 let q=g.createLinearGradient(0,0,480,700);q.addColorStop(0,o.wall[0]);q.addColorStop(1,o.wall[1]);g.fillStyle=q;g.fillRect(0,0,480,800);
 R(28,60,200,300,14,'#fff');q=g.createLinearGradient(0,72,0,348);q.addColorStop(0,o.win);q.addColorStop(1,o.sky);R(40,72,176,276,8,q);if(o.night){g.fillStyle='#fffbe0';g.beginPath();g.arc(150,140,26,0,TAU);g.fill()}g.fillStyle='#fff';g.fillRect(123,72,10,276);
 // 빈백, 캣타워, 마루
 R(0,560,480,240,1,o.floor);g.fillStyle=o.soft;g.beginPath();g.ellipse(110,560,150,95,0,0,TAU);g.fill();R(330,180,56,420,14,o.post);R(290,170,140,30,14,o.soft);R(280,390,150,30,14,o.soft);R(290,590,160,30,14,o.soft);
 g.globalAlpha=o.night?.14:.4;g.fillStyle=o.win;g.beginPath();g.moveTo(60,80);g.lineTo(215,80);g.lineTo(470,790);g.lineTo(170,790);g.fill();g.globalAlpha=1;halo(120,200,250,o.win,.7);if(o.lamp)halo(400,300,230,o.lamp,.85);
 let s=c;for(const w of[240,120,60,30]){const[d,x]=mk(w,Math.round(w*800/480));x.imageSmoothingQuality='high';x.drawImage(s,0,0,d.width,d.height);s=d}for(const w of[60,120,288]){const[d,x]=mk(w,Math.round(w*800/480));x.imageSmoothingQuality='high';x.drawImage(s,0,0,d.width,d.height);s=d}
 const x=s.getContext('2d');let e=7;const r=()=>(e=e*16807%2147483647)/2147483647;for(let i=0;i<16;i++){x.globalAlpha=.07+r()*.13;x.fillStyle=o.lamp||'#fff';x.beginPath();x.arc(r()*s.width,r()*s.height*.7,5+r()*15,0,TAU);x.fill()}return`url(${s.toDataURL('image/jpeg',.9)})`}

/* ---------- 3D 점토 ---------- */
const PN=2.15,puffy=(x,y,z)=>{const k=1/Math.pow(Math.abs(x)**PN+Math.abs(y)**PN+Math.abs(z)**PN,1/PN);return[x*k,y*k,z*k]};
function blob(rx,ry,rz,w=36,h=28,def){const g=new T.SphereGeometry(1,w,h);g.rotateY(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){let v=[p.getX(i),p.getY(i),p.getZ(i)];if(def)v=def(...v);p.setXYZ(i,v[0]*rx,v[1]*ry,v[2]*rz)}g.computeVertexNormals();return g}
function paint(g,f){const p=g.attributes.position,a=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)f(p.getX(i),p.getY(i),p.getZ(i)).toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3))}
const curve=a=>new T.CatmullRomCurve3(a.map(v=>new T.Vector3(...v)));
// 모든 점토가 함께 쓰는 빛. lit()이 장면의 빛에서 옮겨 담습니다
let PATS;const v3=()=>({value:new T.Vector3()}),LIT={sky:v3(),gnd:v3(),sunC:v3(),lampC:v3(),sunD:v3(),lampD:v3(),up:v3(),rimL:v3(),rimR:v3()},RIM={L:hex('#fff'),R:hex('#fff')};
function lit(cm,L){cm.updateMatrixWorld();const V=cm.matrixWorldInverse,c=(u,q,k)=>u.value.set(q.r*k,q.g*k,q.b*k),d=(u,p)=>u.value.copy(p).normalize().transformDirection(V);c(LIT.sky,L.sky,L.amb);c(LIT.gnd,L.gnd,L.amb);c(LIT.sunC,L.sun,L.sunK);c(LIT.lampC,L.lamp,L.lampK);c(LIT.rimL,L.rl,1);c(LIT.rimR,L.rr,1);d(LIT.sunD,L.sunP);d(LIT.lampD,L.lampP);d(LIT.up,new T.Vector3(0,1,0))}
// 무늬 세 장은 미리 구워 둔 그림(shared/clay.js)을 펴기만 합니다
const maps=()=>Promise.all(window.CLAY_MAPS.map(u=>new Promise((ok,no)=>{const m=new Image();m.onload=()=>ok(m);m.onerror=no;m.src=u}))).then(a=>{PATS=a.map(m=>{const t=new T.Texture(m);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.needsUpdate=true;return t})});
// kind: 0 털결을 새긴 점토, 1 알갱이(모래, 천), 2 매끈하게 문지른 점토. bump 굴곡, gloss 윤기, scale 무늬 크기
function clay(kind=2,o={}){const{bump=1,gloss=1,scale=1,shadow=1,coat,coat2,roughness,...q}=o,m=new T.MeshLambertMaterial(q);m.userData.coat={value:new T.Vector3(1,1,1)};m.userData.coat2={value:new T.Vector3(1,1,1)};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:{value:PATS[kind]},uS:{value:[.42,.8,.34][kind]*scale},uB:{value:[.5,.7,.5][kind]*bump},uG:{value:[.1,.03,.2][kind]*gloss},uW:{value:[.42,.12,.42][kind]},uSh:{value:1.25-1.13*shadow},uCo:m.userData.coat,uCo2:m.userData.coat2,uRim:{value:[.62,.26,.24][kind]},uSky:LIT.sky,uGnd:LIT.gnd,uSunC:LIT.sunC,uLampC:LIT.lampC,uSunD:LIT.sunD,uLampD:LIT.lampD,uUp:LIT.up,uRL:LIT.rimL,uRR:LIT.rimR});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP,vO,vV;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vO=normal;').replace('#include <project_vertex>','#include <project_vertex>\nvV=-mvPosition.xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP,vO,vV;uniform mat3 normalMatrix;uniform sampler2D uT;uniform float uS,uB,uG,uRim,uW,uSh;uniform vec3 uCo,uCo2;'+(coat?`\n${LN}float coat(vec3 p){${coat}}${coat2?`\nfloat coat2(vec3 p){${coat2}}`:''}\n`:'')+'uniform vec3 uSky,uGnd,uSunC,uLampC,uSunD,uLampD,uUp,uRL,uRR;')
   .replace(/\*\s*getShadowMask\(\)/g,'')
   .replace('#include <tonemapping_fragment>',`vec3 o0=normalize(vO),w=o0*o0;w*=w;w/=max(.001,w.x+w.y+w.z);vec3 a=texture2D(uT,vP.zy*uS).rgb-.5,b=texture2D(uT,vP.xz*uS).rgb-.5,c=texture2D(uT,vP.xy*uS).rgb-.5;
vec3 gr=w.x*vec3(0.,a.g,a.r)+w.y*vec3(b.r,0.,-b.g)+w.z*vec3(c.r,c.g,0.);float ht=a.b*w.x+b.b*w.y+c.b*w.z;
vec3 n0=normalize(normalMatrix*o0),n=normalize(normalMatrix*(o0-gr*uB*2.)),ve=normalize(vV);float sh=getShadowMask(),nl=clamp((dot(n,uSunD)+uW)/(1.+uW),0.,1.);
vec3 li=mix(uGnd,uSky,dot(n,uUp)*.5+.5)+uSunC*nl*mix(uSh,1.25,sh)+uLampC*max(0.,dot(n,uLampD));vec3 cl=diffuseColor.rgb*(.95+ht*.26)${coat?'*'+(coat2?'mix(mix(vec3(1.),uCo,coat(vP)),uCo2,coat2(vP))':'mix(vec3(1.),uCo,coat(vP))'):''};
float lu=clamp(dot(li,vec3(.333)),0.,1.);float nd=dot(n0,uSunD);vec3 col=cl*li+cl*cl*vec3(.26,.1,.09)*(1.-lu)+cl*vec3(.13,.03,.02)*step(.3,uW)*smoothstep(-.5,.05,nd)*smoothstep(.65,.1,nd)+totalEmissiveRadiance;
col+=pow(max(0.,dot(n,normalize(uSunD+ve))),22.)*uG*mix(.25,1.,sh)*uSunC*1.7;float fr=1.-clamp(dot(n0,ve),0.,1.);
col=mix(col,1.-(1.-.8)*exp(-(max(col,.8)-.8)/.2),step(.8,col));gl_FragColor.rgb=mix(col,mix(uRL,uRR,smoothstep(-.5,.5,n0.x)),fr*fr*fr*uRim);
#include <tonemapping_fragment>`)};
 m.customProgramCacheKey=()=>'clay6'+(coat||'')+(coat2||'');return m}
/* ---------- 녹여 붙이기: 여러 덩어리를 이음새 없이 한 덩어리로 ----------
   E(가운데, 반지름, 옵션) 타원 덩어리, L(시작, 끝, 굵기, 굵기, 옵션) 길쭉한 덩어리
   옵션: k 녹아 붙는 정도, sub 파내기, col 그 덩어리의 색, fz 앞뒤로 납작하게
   틈새 그늘(ao)까지 한 번만 구워 두므로 게임 중에는 계산이 없습니다 */
const E=(c,r,o={})=>({c,r,k:.2,...o,d(x,y,z){const X=x-c[0],Y=y-c[1],Z=z-c[2],a=Math.hypot(X/r[0],Y/r[1],Z/r[2]),b=Math.hypot(X/r[0]/r[0],Y/r[1]/r[1],Z/r[2]/r[2]);return b<1e-6?-Math.min(...r):a*(a-1)/b}}),
 L=(a,b,ra,rb,o={})=>{const v=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=v[0]**2+v[1]**2+v[2]**2,f=o.fz||1,m=Math.max(ra,rb);return{c:[0,1,2].map(i=>(a[i]+b[i])/2),r:[0,1,2].map(i=>Math.abs(v[i])/2+m),k:.2,...o,d(x,y,z){const X=x-a[0],Y=y-a[1],Z=z-a[2],h=clamp((X*v[0]+Y*v[1]+Z*v[2])/q,0,1);return Math.hypot(X-h*v[0],Y-h*v[1],(Z-h*v[2])*f)-ra-(rb-ra)*h}}};
// 매끈하게 휘는 관(꼬리), 도톰한 세모(귀)
const tube=(pts,ra,rb,n=14)=>{const q=curve(pts).getPoints(n);return q.slice(1).map((p,i)=>L(q[i].toArray(),p.toArray(),ra+(rb-ra)*i/n,ra+(rb-ra)*(i+1)/n,{k:.012}))},
 Tri=(c,w,h,r,a,o={})=>{const ca=Math.cos(a),sa=Math.sin(a),n=Math.hypot(w,h),nx=h/n,ny=w/n;return{c,r:[w+h*.6+r,h+r,r],k:.15,...o,d(x,y,z){const X=x-c[0],Y=y-c[1],u=Math.abs(X*ca+Y*sa),v=-X*sa+Y*ca,Z=z-c[2]+(o.lean||0)*v,s=(u-w)*nx+v*ny;let e;if(s<=0&&v>=0)e=Math.max(s,-v);else{const t=clamp((v*h-(u-w)*w)/n/n,0,1),A=Math.hypot(u-w+w*t,v-h*t),B=v<0?Math.hypot(Math.max(0,u-w),v):1e3;e=Math.min(A,B)}return Math.hypot(Math.max(e,0),Z)-r*(1-.3*clamp(v/h,0,1))}}};
function field(P){return(x,y,z)=>{let d=1e3;for(const p of P){const b=p.sub?-p.d(x,y,z):p.d(x,y,z),k=p.k;if(p.sub){const h=clamp(.5-.5*(d-b)/k,0,1);d=d+(b-d)*h+k*h*(1-h)}else if(b<d+k){const h=clamp(.5+.5*(d-b)/k,0,1);d=d+(b-d)*h-k*h*(1-h)}}return d}}
function melt(P,{step=.07,paint:pf,occ=[],shade=1}={}){const D=field(P),A=[1e3,1e3,1e3],B=[-1e3,-1e3,-1e3];for(const p of P)if(!p.sub)for(let i=0;i<3;i++){A[i]=Math.min(A[i],p.c[i]-p.r[i]-.12);B[i]=Math.max(B[i],p.c[i]+p.r[i]+.12)}
 const n=[0,1,2].map(i=>Math.ceil((B[i]-A[i])/step)+1),[nx,ny,nz]=n,V=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k);
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)V[id(i,j,k)]=D(A[0]+i*step,A[1]+j*step,A[2]+k*step);
 const vi=new Int32Array(V.length).fill(-1),pos=[],ix=[];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const o=id(i,j,k);let m=0,sx=0,sy=0,sz=0;const v=c=>V[o+(c&1)+(c&2?nx:0)+(c&4?nx*ny:0)];let neg=0;for(let c=0;c<8;c++)if(v(c)<0)neg++;if(!neg||neg===8)continue;
  for(let c=0;c<8;c++)for(const a of[1,2,4]){if(c&a)continue;const u=v(c),w=v(c|a);if(u<0===w<0)continue;const t=u/(u-w);sx+=(c&1)+(a===1?t:0);sy+=(c>>1&1)+(a===2?t:0);sz+=(c>>2&1)+(a===4?t:0);m++}
  vi[o]=pos.length/3;pos.push(A[0]+(i+sx/m)*step,A[1]+(j+sy/m)*step,A[2]+(k+sz/m)*step)}
 const quad=(a,b,c,d,f)=>f?ix.push(a,b,c,a,c,d):ix.push(a,c,b,a,d,c),X=nx,Y=nx*ny;
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=id(i,j,k),u=V[o]<0;if(u!==V[o+1]<0)quad(vi[o-X-Y],vi[o-Y],vi[o],vi[o-X],u);if(u!==V[o+X]<0)quad(vi[o-1-Y],vi[o-1],vi[o],vi[o-Y],u);if(u!==V[o+Y]<0)quad(vi[o-1-X],vi[o-X],vi[o],vi[o-1],u)}
 // 표면에 꼭 맞추고, 방향과 그늘은 덩어리 식에서 바로 얻어 매끈하게
 const N=new Float32Array(pos.length),ao=new Float32Array(pos.length/3),e=.012,O=occ.length?field(occ):null,grad=(x,y,z)=>{const a=D(x+e,y,z)-D(x-e,y,z),b=D(x,y+e,z)-D(x,y-e,z),c=D(x,y,z+e)-D(x,y,z-e),l=Math.hypot(a,b,c)||1;return[a/l,b/l,c/l]};
 for(let i=0;i<ao.length;i++){let x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],g;for(let q=0;q<2;q++){g=grad(x,y,z);const d=clamp(D(x,y,z),-step,step);x-=g[0]*d;y-=g[1]*d;z-=g[2]*d}g=grad(x,y,z);pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;N.set(g,i*3);
  let q=0;for(const[h,w]of[[.07,1.5],[.18,.9],[.42,.45]]){const X=x+g[0]*h,Y=y+g[1]*h,Z=z+g[2]*h;q+=Math.max(0,h-Math.min(D(X,Y,Z),O?O(X,Y,Z):1e3))*w}ao[i]=Math.exp(-q*1.9*shade)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setIndex(ix);g.userData={P,ao};if(pf)tint(g,pf);return g}
// 덩어리에 색 입히기: 바탕색 함수 위에 col이 있는 덩어리 색을 얹고, 틈새는 더 진하고 따뜻하게
function tint(g,pf){const p=g.attributes.position,{P,ao}=g.userData,a=new Float32Array(p.count*3),cs=P.map(q=>q.col&&hex(q.col));for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let c=pf(x,y,z).clone(),d=1e3;P.forEach((q,n)=>{const b=q.d(x,y,z);if(q.sub){if(cs[n])c.lerp(cs[n],1-ss(0,.1,b));d=Math.max(d,-b);return}c.lerp(cs[n]||pf(x,y,z),n?ss(-.05,.05,d-b):1);d=Math.min(d,b)});
  const o=1-ao[i];a[i*3]=c.r*(1-o*.42);a[i*3+1]=c.g*(1-o*.72);a[i*3+2]=c.b*(1-o*.72)}g.setAttribute('color',new T.BufferAttribute(a,3))}
const add=(p,g,m,x=0,y=0,z=0,sh=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=sh;p.add(o);return o};
// 양 끝이 동그란 가는 막대. tp는 끝으로 갈수록 가늘어지는 정도
function stick(pts,r,tp=0,n=44){const c=curve(pts),l=c.getLength(),g=new T.TubeGeometry(c,n,1,10),p=g.attributes.position,N=g.attributes.normal;for(let i=0;i<p.count;i++){const u=Math.floor(i/11)/n,o=c.getPointAt(u),R=r*(1-tp*u),d=Math.min(u,1-u)*l,f=d<R?Math.sqrt(Math.max(0,1-(1-d/R)**2)):1;p.setXYZ(i,o.x+(p.getX(i)-o.x)*R*f,o.y+(p.getY(i)-o.y)*R*f,o.z+(p.getZ(i)-o.z)*R*f)}g.computeVertexNormals();return g}
function heartGeo(r){const s=new T.Shape();s.moveTo(0,-r);s.bezierCurveTo(-r*1.7,r*.1,-r*.9,r*1.3,0,r*.45);s.bezierCurveTo(r*.9,r*1.3,r*1.7,r*.1,0,-r);return new T.ExtrudeGeometry(s,{depth:r*.3,bevelEnabled:true,bevelSize:r*.22,bevelThickness:r*.22,bevelSegments:4,curveSegments:12})}
// 고양이 머리. 얼굴은 +z를 봅니다. dress(고양이)로 색을, face({...})로 표정을 바꿉니다
// 고양이 머리: 볼, 주둥이, 귀까지 한 덩어리. 입은 벌린 정도별로 미리 빚어 둔 것을 바꿔 끼웁니다
// mouths 벌린 정도 목록, big 입 크기, seat 목이 닿는 자리에 그늘을 넣을 덩어리
const HEADS={};
function headGeo(o,big,step=.06){const key=o+'/'+big+'/'+step;if(HEADS[key])return HEADS[key];const P=[];for(const s of[-1,1])P.push(Tri([s*.62,.58,-.04],.37,.52,.17,-s*.3,{k:.02}),Tri([s*.63,.7,.17],.21,.3,.1,-s*.3,{k:.06,sub:1,col:'ear'}));
 P.push(E([0,.02,0],[1.17,1,1],{k:.1}),E([-.45,-.28,.2],[.74,.62,.7],{k:.35}),E([.45,-.28,.2],[.74,.62,.7],{k:.35}));
 if(o>0)P.push(E([0,-.5-.17*o*big,.74],[.27*big,.17*big,.36],{k:.18,col:'tip'}),E([0,-.46-.07*o*big,1.08],[(.12+.075*o)*big,(.03+.125*o)*big,.36],{k:.05,sub:1,col:'mouth'}));
 for(const s of[-1,1])P.push(E([s*.14,-.32+.02*o,.935],[.178,.132,.132],{k:.036,col:'tip'}));
 return HEADS[key]={P,g:melt(P,{step,shade:.6})}}
// 고등어 줄무늬: 이마의 세로줄과 볼 옆줄. 픽셀마다 그려서 선이 매끈합니다. ln(선까지 거리, 굵기)
const LN='#define ln(d,w) (smoothstep(w+.016,w-.016,d)*smoothstep(.004,.03,w))\nfloat h3(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(h3(i),h3(i+e.yxx),f.x),mix(h3(i+e.xyx),h3(i+e.yyx),f.x),f.y),mix(mix(h3(i+e.xxy),h3(i+e.yxy),f.x),mix(h3(i+e.xyy),h3(i+e.yyy),f.x),f.y),f.z);}\n#define FACE (1.-smoothstep(.0,.06,p.z)*smoothstep(.36,.28,p.z)*smoothstep(.56,.66,p.y))*(1.-smoothstep(.36,.24,length(vec2(p.x,(p.y+.33)*1.35)))*step(.5,p.z))\nfloat pt(vec3 p,vec3 c,vec3 r){return smoothstep(.06,-.06,length((p-c)/r)-1.+(vn(p*3.2+c*9.)-.5)*.5)*(1.-smoothstep(.02,.08,p.z)*smoothstep(.34,.26,p.z)*smoothstep(.58,.68,p.y));}\n',TABBY=`float a=abs(p.x),s=0.,k=.86+.3*p.y;
 s=max(s,ln(a,.06*smoothstep(.3,.62,p.y)));s=max(s,ln(abs(a-.24*k),.056*smoothstep(.36,.68,p.y)));s=max(s,ln(abs(a-.47*k),.046*smoothstep(.46,.76,p.y)*smoothstep(.76,.64,p.y)));
 if(p.y<.5){float e=(a-.8)*.22,w=smoothstep(.8,1.08,a);s=max(s,max(ln(abs(p.y-.2-e),.05*w),max(ln(abs(p.y+.03-e),.055*w),ln(abs(p.y+.52-e),.05*w))));}return s*.94;`;
// 코숏 무늬 모음. head 얼굴, body 몸. 둘째 줄은 두 번째 색(patch)
const TORT=['return smoothstep(.43,.49,vn(p*2.3+4.));','return smoothstep(.66,.71,vn(p*2.9+11.))*.85;'],COATS={
 tabby:{head:[TABBY],body:['return .9*smoothstep(.25,.45,sin(p.x*7.+vn(p*2.)*1.2))*smoothstep(-.3,-.05,p.y);']},
 tabby2:{head:[TABBY.replace('return s*.94;','s=max(s,ln(abs(p.y-.42-(a-.8)*.3),.045*smoothstep(.85,1.05,a)));return s*.94*max(smoothstep(.62,.5,a),smoothstep(.3,.42,vn(p*4.3+2.)));')],body:['float s=smoothstep(.1,.35,sin(p.x*6.2+p.y*1.4+vn(p*2.4)*2.4));return .9*s*smoothstep(.3,.42,vn(p*4.+5.))*smoothstep(-.32,-.08,p.y);']},
 cow:{head:['return max(pt(p,vec3(-.7,.55,-.1),vec3(.74,.84,1.05)),pt(p,vec3(.92,.45,-.35),vec3(.62,.85,.98)));'],body:['return smoothstep(.52,.57,vn(p*1.45+2.3));']},
 calico:{head:['return pt(p,vec3(-.74,.6,-.1),vec3(.68,.72,1.));','return pt(p,vec3(.78,.62,-.12),vec3(.6,.66,.98));'],body:['return smoothstep(.54,.59,vn(p*1.5+1.7));','return smoothstep(.58,.63,vn(p*1.5+17.4));']},
 tortie:{head:TORT.map(q=>q.replace('return ','return FACE*')),body:TORT}};
// 무늬가 있는 털 재질. part는 head 또는 body
function furOf(c,part='body',o={}){const k=COATS[c.coat||(c.stripe?'tabby':'')],F=hex(c.fur),r=h=>{const q=hex(h);return[q.r/F.r,q.g/F.g,q.b/F.b]},m=clay(0,{vertexColors:true,bump:.2,gloss:.8,coat:k&&k[part][0],coat2:k&&k[part][1],...o});if(c.stripe)m.userData.coat.value.set(...r(c.stripe));if(c.patch)m.userData.coat2.value.set(...r(c.patch));return m}
function makeCat({mouths=[0,1],big=1,step}={}){const H=new T.Group();H.rotation.order='YXZ';const M={fur:clay(0,{bump:.2}),skin:clay(0,{vertexColors:true,bump:.2,gloss:.8}),eye:clay(2,{bump:0,gloss:3.4}),iris:clay(2,{bump:.2}),line:clay(2,{bump:.2}),nose:clay(2,{bump:.2,gloss:1.8}),bean:clay(2,{bump:.3}),wh:clay(2,{bump:.2}),pink:clay(2,{color:'#ff9aac',bump:.3,gloss:1.8}),white:clay(2,{color:'#ffffff',bump:0})};
 const set=mouths.map(o=>{const h=headGeo(o,big,step),g=h.g.clone();g.userData={ao:h.g.userData.ao};const m=add(H,g,M.skin);m.visible=!o;return{o,g,m,P:h.P}}),D=field(headGeo(0,big,step).P),Z=(x,y)=>{let z=2;for(let i=0;i<40;i++){const d=D(x,y,z);if(d<.002)break;z-=d*.8}return z},put=(x,y,z=0)=>{const o=new T.Group();o.position.set(x,y,Z(x,y)+z);const e=.03,a=(Z(x+e,y)-Z(x-e,y))/2/e,b=(Z(x,y+e)-Z(x,y-e))/2/e;o.rotation.set(Math.atan(b)*.7,-Math.atan(a)*.8,0);H.add(o);return o};
 // 작고 단순한 눈
 const eyes=[-1,1].map(s=>{const o=put(s*.5,-.07),e=new T.Group();o.add(e);const ir=add(e,blob(.135,.15,.07,28,22),M.iris,0,0,-.004,false),pu=add(e,blob(.105,.122,.085,30,24),M.eye,0,0,.004,false),hl=add(e,blob(.032,.034,.014,12,10),M.white,-.034,.048,.079,false),sh=add(o,stick([[-.14,-.035,0],[-.08,.04,.022],[0,.066,.028],[.08,.04,.022],[.14,-.035,0]],.026),M.eye,0,0,.012,false),br=add(o,blob(.1,.028,.03,16,10),M.line,0,.27,.0,false);br.rotation.z=s*.42;return{e,ir,pu,hl,sh,br,s}});
 const nose=put(0,-.205,.0);add(nose,blob(.07,.046,.05,26,20,(x,y,z)=>[x*(1+.36*y),y,z]),M.nose,0,0,.012,false);
 const teeth=new T.Group();H.add(teeth);
 const tongue=add(H,blob(.1*big,.05*big,.17,24,18),M.pink,0,0,0,false),lick=add(H,blob(.075,.11,.04,18,14),M.pink,0,-.47,Z(0,-.45)+.05,false);
 for(const s of[-1,1])for(const k of[0,1]){const y=-.24-k*.13,z=Z(s*.7,y),g=stick([[s*.7,y,z-.02],[s*.8,y+.02-k*.04,z+.03],[s*.94,y+.03-k*.08,z-.02],[s*1.08,y+.03-k*.13,z-.12]],.026,.35);add(H,g,M.wh,0,0,0,false)}
 let cur=0;return{g:H,M,eyes,nose,tongue,set,Z,mouthZ:Z(0,-.45),get mouthO(){return set[cur].o},
  dress(c){const F=hex(c.fur),t=hex(c.tip),bl=hex('#ff8596'),map={tip:c.tip,ear:mix(hex(c.bean),hex('#ffd9d6'),.45).getStyle(),mouth:'#c2586e'};M.fur.color.set(c.fur);M.eye.color.set(c.dark?'#2a2433':'#33231f');M.nose.color.set(c.nose);M.bean.color.set(c.bean);M.line.color.set(c.dark?'#d9c8dd':'#7a5546');M.wh.color.copy(mix(hex(c.dark?'#d9c8dd':'#9a6f58'),hex('#fffaf2'),c.dark?.2:.25));eyes.forEach(e=>{e.ir.visible=!!c.dark;e.pu.scale.setScalar(c.dark?.86:1);e.pu.position.z=c.dark?.014:.004});M.iris.color.set(c.eye);if(c.dark)eyes.forEach(e=>e.sh.material=M.line);
   M.skin=furOf(c,'head');set.forEach(q=>q.m.material=M.skin);const f=(x,y,z)=>{const F1=F;if(z<.1)return F1;if(c.tux){const w=Math.max(ss(.07,-.07,Math.hypot(x/1.15,(y+.52)/.95)-.42),ss(.05,-.04,Math.abs(x)-.15*ss(.5,-.1,y))*ss(.52,.4,y)*ss(-.6,-.3,y));return mix(mix(F,t,w),bl,(c.dark?.4:.62)*ss(1.25,.1,Math.hypot((Math.abs(x)-.76)/.2,(y+.27)/.12)))}let q=mix(F1,t,.95*ss(1.5,.3,Math.hypot(x/.5,(y+.42)/.32)));return mix(q,bl,.72*ss(1.3,.1,Math.hypot((Math.abs(x)-.74)/.22,(y+.29)/.15)))};set.forEach(q=>{q.g.userData.P=q.P.map(p=>p.col?{...p,col:map[p.col]}:p);tint(q.g,f)})},
  face(o){const a=o.anger||0,q=o.sq||0,m=Math.min(1,o.mouth||0);let n=0;set.forEach((v,i)=>{if(Math.abs(v.o-m)<Math.abs(set[n].o-m))n=i});if(n!==cur){set[cur].m.visible=false;set[n].m.visible=true;cur=n}const op=set[cur].o;
   eyes.forEach(e=>{e.e.visible=!o.shut;e.sh.visible=!!o.shut;e.br.visible=a>.45&&!o.shut&&!o.wide;e.e.position.set((o.lx||0)*.016,(o.ly||0)*.014,0);e.pu.position.x=(o.lx||0)*.018;e.pu.position.y=(o.ly||0)*.016;e.e.scale.setScalar(o.wide?1.24:1)});
   tongue.visible=op>.2;tongue.position.set(0,-.47-.15*op*big,1.0);tongue.rotation.x=.25;lick.visible=o.lick!=null&&o.lick!==false&&!op;if(lick.visible){const l=o.lick===true?1:o.lick;lick.scale.y=.45+.75*l;lick.position.y=-.43-.05*l}H.scale.set(1+q,1-q,1+q)}}}
// 츄르: 끝을 눌러 봉한 말랑한 봉지, 크림색 띠와 물고기, 짜여 나온 간식. 간식 끝이 원점입니다
function makeChuru(){const g=new T.Group(),pk=hex('#ff9db0'),cr=hex('#fff6e8'),P=[L([0,-1.02,0],[0,-.42,0],.165,.175,{fz:1.55}),E([0,-.72,0],[.2,.3,.135],{k:.08}),E([0,-1.24,0],[.215,.075,.045],{k:.1}),...[-2,-1,0,1,2].map(i=>L([i*.075,-1.19,.035],[i*.075,-1.3,.035],.016,.016,{k:.02})),L([0,-.42,0],[0,-.22,0],.13,.082,{k:.07}),E([0,-.15,0],[.088,.075,.082],{k:.012,col:'#dc9f6b'}),E([.012,-.075,0],[.062,.06,.058],{k:.03,col:'#dc9f6b'}),E([.02,-.018,0],[.032,.036,.03],{k:.025,col:'#dc9f6b'})];
 add(g,melt(P,{step:.026,shade:.7,paint:(x,y)=>mix(pk,cr,ss(-.98,-.95,y)*ss(-.5,-.53,y))}),clay(2,{vertexColors:true,bump:.35,gloss:1.7}));
 const f=add(g,melt([E([-.03,0,0],[.1,.07,.035]),Tri([.12,0,0],.045,.05,.022,Math.PI/2,{k:.012})],{step:.014}),clay(2,{color:'#ff8aa3',bump:.2}),.0,-.74,.122);f.rotation.z=.5;return g}
// 통통한 점토 손. 손가락은 아래(-y)를 봅니다
function makeHand(sleeve){const h=new T.Group(),sk=clay(2,{vertexColors:true,bump:.3}),base=hex('#ffd9c6'),tipc=hex('#ffb9ac'),P=[E([0,0,0],[.42,.36,.23]),L([0,.2,0],[0,.62,0],.3,.27,{k:.2})];[[-.29,-.2,-.36,-.46],[-.1,-.28,-.13,-.62],[.1,-.28,.12,-.62],[.29,-.2,.34,-.48]].forEach(([a,b,c,d])=>P.push(L([a,b,.02],[c,d*.93,.05],.145,.128,{k:.1})));P.push(L([.3,.05,.04],[.56,-.14,.1],.14,.115,{k:.12}));
 add(h,melt(P,{step:.05,shade:.5,paint:(x,y)=>mix(base,tipc,.45*ss(-.42,-.72,y)+.35*ss(.42,.62,x))}),sk);add(h,blob(.38,1.5,.28,24,20),sleeve,0,1.95,-.05);return h}

/* ---------- 화면 틀 ---------- */
// 글씨와 제목을 점토처럼 빚는 필터
const CLAYDEFS=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><filter id="inkClay" x="-8%" y="-20%" width="116%" height="150%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="s"/><feOffset in="s" dx=".7" dy="1.8"/><feGaussianBlur stdDeviation=".9" result="lo"/><feFlood flood-color="#a8705f" flood-opacity=".42"/><feComposite in2="lo" operator="in" result="sh"/><feGaussianBlur in="s" stdDeviation="1.3"/><feSpecularLighting surfaceScale="3.5" specularConstant=".5" specularExponent="14" lighting-color="#ffe9dc"><feDistantLight azimuth="235" elevation="48"/></feSpecularLighting><feComposite in2="s" operator="in" result="hi"/><feMerge><feMergeNode in="sh"/><feMergeNode in="s"/><feMergeNode in="hi"/></feMerge></filter><filter id="titleClay" x="-4%" y="-25%" width="108%" height="165%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="12" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G" result="s"/><feColorMatrix in="s" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 1.7 0 0 -.7" result="L"/><feFlood flood-color="#a9536b"/><feComposite in2="s" operator="in" result="e"/><feOffset in="e" dy="2" result="e1"/><feOffset in="e" dy="4" result="e2"/><feOffset in="e" dy="6" result="e3"/><feGaussianBlur in="s" stdDeviation="2.4" result="bh"/><feComposite in="bh" in2="n" operator="arithmetic" k2=".84" k3=".2" result="bn"/><feDiffuseLighting in="bn" surfaceScale="5" diffuseConstant="1.22" lighting-color="#fff"><feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting><feComponentTransfer result="bl"><feFuncR type="linear" slope=".42" intercept=".58"/><feFuncG type="linear" slope=".6" intercept=".4"/><feFuncB type="linear" slope=".55" intercept=".45"/></feComponentTransfer><feFlood flood-color="#dd7890"/><feBlend in2="bl" mode="multiply"/><feComposite in2="s" operator="in" result="base"/><feOffset in="L" dx="1.2" dy="2.6"/><feGaussianBlur stdDeviation="1.3" result="lo"/><feFlood flood-color="#8f3a54" flood-opacity=".75"/><feComposite in2="lo" operator="in"/><feComposite in2="s" operator="in" result="sh"/><feGaussianBlur in="L" stdDeviation="2.6" result="lh"/><feComposite in="lh" in2="n" operator="arithmetic" k2=".84" k3=".2" result="ln"/><feDiffuseLighting in="ln" surfaceScale="6" diffuseConstant="1.22" lighting-color="#fff"><feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting><feComponentTransfer result="ll"><feFuncR type="linear" slope=".28" intercept=".72"/><feFuncG type="linear" slope=".5" intercept=".5"/><feFuncB type="linear" slope=".48" intercept=".52"/></feComponentTransfer><feFlood flood-color="#fff1e2"/><feBlend in2="ll" mode="multiply"/><feComposite in2="L" operator="in" result="top"/><feSpecularLighting in="ln" surfaceScale="5" specularConstant=".45" specularExponent="16" lighting-color="#fff"><feDistantLight azimuth="235" elevation="50"/></feSpecularLighting><feComposite in2="L" operator="in" result="hi"/><feMerge><feMergeNode in="e3"/><feMergeNode in="e2"/><feMergeNode in="e1"/><feMergeNode in="base"/><feMergeNode in="sh"/><feMergeNode in="top"/><feMergeNode in="hi"/></feMerge></filter></defs></svg>`;
const ic=n=>`<i class="ic ic-${n}" aria-hidden="true"></i>`,label=(id,n,t)=>{$(id).innerHTML=ic(n)+t};
const bells=n=>`<svg class="bells" viewBox="0 0 170 54" aria-label="방울 ${n}개">${[0,1,2].map(i=>`<image href="${BELL[i<n?1:0]}" x="${4+i*54}" y="0" width="54" height="54"/>`).join('')}</svg>`;
// 방울과 인내심 얼굴은 점토로 구운 그림을 씁니다
let BELL=null,MOODS={},stage2=null;const BL={sky:hex('#fff'),gnd:hex('#f3cdb4'),amb:.68,sun:hex('#fff8ea'),sunK:.55,lamp:hex('#ffd9c6'),lampK:.15,rl:hex('#fff6d2'),rr:hex('#ffd9c6'),sunP:new T.Vector3(-3,5,5),lampP:new T.Vector3(5,1,3)};
function bake(sc,cm,N){R3.setPixelRatio(1);R3.setSize(N,N,false);cm.aspect=1;cm.updateProjectionMatrix();lit(cm,BL);R3.render(sc,cm);return R3.domElement}
function castBells(){const S=new T.Scene(),c=new T.PerspectiveCamera(24,1,1,30),B=new T.Group();S.add(B);S.add(new T.HemisphereLight(0xffffff,0xffffff,1));const gap=(x,y,z)=>z<0?1:Math.min(Math.hypot(x,y+.32)-.14,y<-.32?Math.abs(x)-.05:1);
 const body=blob(1,.96,1,150,100,(x,y,z)=>{const d=gap(x,y,z),k=1-.13*ss(.04,-.03,d)+.022*Math.exp(-(((d-.075)/.04)**2));return[x*k,y*k,z*k]}),m=clay(2,{vertexColors:true,gloss:1.6}),t=clay(2,{gloss:1.6});add(B,body,m);const band=new T.TorusGeometry(1,.042,16,90);band.rotateX(Math.PI/2);add(B,band,t,0,.1,0);add(B,blob(.23,.075,.23,30,16),t,0,.95,0);add(B,new T.TorusGeometry(.17,.052,16,44),t,0,1.15,0);B.rotation.set(.14,-.2,-.1);c.position.set(0,.16,6.9);
 return[['#f1e0d3','#e6d0c0','#b99c8d'],['#ffd060','#ffc248','#7d4a26']].map(([a,b,h])=>{const A=hex(a),D=hex(h);paint(body,(x,y,z)=>mix(A,D,ss(.035,-.015,gap(x,y,z))));t.color.set(b);return bake(S,c,200).toDataURL()})}
function castMood(cat){if(MOODS[cat.tag])return;if(!stage2){const S=new T.Scene();S.add(new T.HemisphereLight(0xffffff,0xffffff,1));stage2={S,c:new T.PerspectiveCamera(24,1,1,30),k:makeCat()};S.add(stage2.k.g);stage2.k.g.traverse(o=>{if(o.material===stage2.k.M.wh)o.visible=false});stage2.c.position.set(0,.3,8.4);stage2.c.lookAt(0,.22,0)}
 const{S,c,k}=stage2,N=192;k.dress(cat);MOODS[cat.tag]=[{shut:1},{},{anger:.9,mouth:1.2}].map(f=>{k.face(f);const cv=bake(S,c,N),[a,g]=mk(N,N),[o,x]=mk(N,N);g.drawImage(cv,0,0,N,N);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,N,N);for(let i=0;i<32;i++)x.drawImage(a,Math.cos(i/32*TAU)*7,Math.sin(i/32*TAU)*7);x.drawImage(cv,0,0,N,N);return o.toDataURL()})}
let C,R3,scene,cam,sun,hemi,lamp,G=null,cur=0,paused=false,quality=0,CW=0,CH=0,fresh=-1,shownMood='',H0={};
const put=(k,v,f)=>{if(H0[k]!==v){H0[k]=v;f(v)}},say=s=>put('hint',s,v=>$('hint').textContent=v),openStage=i=>i===0||!!save.best[i-1];
const spot=(x,y,z)=>{const v=new T.Vector3(x,y,z).project(cam);return[(v.x+1)/2*CW,(1-v.y)/2*CH]},raycaster=()=>K.rc||(K.rc=new T.Raycaster());
// 화면 좌표를 평면 위의 점으로
function onPlane(x,y,n,d){const r=raycaster(),o=new T.Vector3();r.setFromCamera({x:x/CW*2-1,y:1-y/CH*2},cam);return r.ray.intersectPlane(new T.Plane(n,-d),o)?o:null}
function pop(s,p,c=''){const e=document.createElement('b'),[a,b]=Array.isArray(p)?spot(...p):spot(p.x,p.y,p.z);e.textContent=s;e.className=c;e.style.left=clamp(a,70,CW-70)+'px';e.style.top=clamp(b,130,CH-90)+'px';$('fx').append(e);setTimeout(()=>e.remove(),c==='big'?1500:900)}
function mood(){const c=C.stages[G.i].cat,m=G.pat<35?2:G.pat<65?1:0,k=c.tag+m;if(k===shownMood)return;shownMood=k;$('mood').innerHTML=MOODS[c.tag].map((u,i)=>`<image href="${u}" x="-26" y="-26" width="52" height="52" opacity="${i===m?1:0}"/>`).join('')}
function hud(){put('w',Math.round(clamp(G.pat,7,100)),v=>$('fill').style.width=v+'%');put('low',G.pat<35,v=>$('fill').className=v?'low':'');mood();put('p',G.score,v=>$('pts').textContent=v.toLocaleString());put('g',C.goal(G),v=>$('goal').textContent=v)}
const cheer=n=>{G.pat=clamp(G.pat+n,0,100)};
function tire(n){if(!G||G.over)return;G.pat=clamp(G.pat-n,0,100);if(G.pat<=0)end(false)}
function end(win){if(!G||G.over)return;G.over=win?1:2;if(win)sfx.good();else sfx.huh();const g=G;setTimeout(()=>G===g&&finish(),win?1300:1500)}
function finish(){const w=G.over===1,i=G.i,s=!w?0:G.pat>=75?3:G.pat>=45?2:1,had=!!save.best[i];if(w)G.score+=Math.round(G.pat)*10;const rec=w&&G.score>(save.pts[i]||0);fresh=w&&!had&&i<C.stages.length-1?i+1:-1;
 if(w){if(rec)save.pts[i]=G.score;save.best[i]=Math.max(s,save.best[i]||0);store();for(let k=0;k<16;k++){const e=document.createElement('b');e.className='cf';e.textContent='♥';e.style.cssText=`left:${rnd(2,96)}%;top:0;color:${['#ff8fa8','#ffd46b','#7fe3bd','#a4c8f0'][k%4]};animation-delay:${rnd(0,.5)}s`;$('fx').append(e);setTimeout(()=>e.remove(),2600)}}
 const r=C.result(G,w);$('et').textContent=r.title;$('es').innerHTML=bells(s);$('score').textContent=G.score.toLocaleString();$('nums').innerHTML=r.nums.map(a=>`<span><b>${a[1]}</b>${a[0]}</span>`).join('');$('em').textContent=fresh>0?`'${C.stages[fresh].name}' 단계가 열렸어요!`:rec&&had?'신기록이에요!':r.line;
 $('next').hidden=w&&i===C.stages.length-1;label('next',w?'play':'redo',w?'다음 단계로':'다시 하기');$('again').hidden=!w;$('end').hidden=false}
function begin(i){cur=i;song={t:0,i:0};H0={};shownMood='';G={i,pat:100,score:0,over:0,t:0};paused=false;$('home').hidden=$('end').hidden=$('rest').hidden=true;for(const k of['top','sc','hint'])$(k).hidden=false;$('fx').textContent='';look(i);C.enter(i,G,true);hud();if(!C.direct)pop(C.stages[i].name,C.center,'big');fit()}
function look(i){const s=C.stages[i],L=s.light;$('app').style.backgroundImage=s.bg=s.bg||room(s.room);hemi.color.set(L.amb[0]);hemi.groundColor.set(L.amb[1]);hemi.intensity=L.amb[2]*(C.bright||1);sun.color.set(L.sun[0]);sun.intensity=L.sun[1]*(C.bright||1);lamp.color.set(L.lamp[0]);lamp.intensity=L.lamp[1];RIM.L.set(L.rim[0]);RIM.R.set(L.rim[1])}
function home(to){G=null;paused=false;for(const k of['top','sc','hint','end','rest'])$(k).hidden=true;$('home').hidden=false;const f=fresh;fresh=-1;labels();go(to??(f>0?f:cur),false);if(f>0){const e=$('s'+f);e.classList.add('new');sfx.good();setTimeout(()=>e.classList.remove('new'),900)}fit()}
function labels(){C.stages.forEach((s,i)=>{const e=$('s'+i),o=openStage(i),b=e.querySelector('button');e.querySelector('h2').textContent=o?s.name:'아직 잠겼어요';e.querySelector('p').textContent=o?(save.pts[i]?`최고 ${save.pts[i].toLocaleString()}점`:s.line):'앞 단계를 끝내면 열려요';e.querySelector('div').innerHTML=bells(save.best[i]||0);b.textContent=o?'시작':'잠김';b.disabled=!o})}
function go(i,smooth=true){const b=$('stages'),e=$('s'+i);b.scrollTo({left:e.offsetLeft+e.offsetWidth/2-b.clientWidth/2,behavior:smooth&&!calm?'smooth':'instant'});mark(i)}
function mark(i){cur=i;C.stages.forEach((_,k)=>$('s'+k).classList.toggle('on',k===i));look(i);C.enter(i,null,false)}
// 화면이 커도 그리는 점의 수는 한도를 넘지 않게
const fitRatio=(q,w,h)=>Math.min([2,1.5,1.15,.85][q],devicePixelRatio||1,Math.sqrt([1.5e6,1.05e6,.7e6,.42e6][q]/(w*h||1))),ratio=()=>fitRatio(quality,CW,CH);
function fit(){CW=$('app').clientWidth;CH=$('app').clientHeight;if(!CW)return;R3.setPixelRatio(ratio());R3.setSize(CW,CH,false);cam.aspect=CW/CH;C.view(CW,CH,!!G);cam.updateProjectionMatrix();cam.updateMatrixWorld();$('app').classList.toggle('lite',quality>1);R3.shadowMap.needsUpdate=true}
let last=0,slow=0,fr=0,tick=0;
function frame(dt){if(G){G.t+=dt;if(!G.over)music(dt,C.music||{bpm:88,key:262});C.step(dt,G);hud()}else C.idle(dt,cur)}
function loop(n){requestAnimationFrame(loop);const raw=(n-last)/1000||0;last=n;if(paused||!$('end').hidden)return;if(!G&&calm&&tick>3&&n%500>20)return;frame(Math.min(.04,raw));if(++tick%(quality>1?4:2)===0)R3.shadowMap.needsUpdate=true;light();R3.render(scene,cam);
 if(raw<.2){slow+=raw;if(++fr>=24){if(slow/fr>.021&&quality<3&&tick>40){quality=Math.min(3,quality+(slow/fr>.036?2:1));save.q=quality;store();fit()}slow=fr=0}}}
const light=()=>lit(cam,{sky:hemi.color,gnd:hemi.groundColor,amb:hemi.intensity,sun:sun.color,sunK:sun.intensity,lamp:lamp.color,lampK:lamp.intensity,rl:RIM.L,rr:RIM.R,sunP:sun.position,lampP:lamp.position});
function pause(on){if(!G||G.over)return;paused=on;$('rest').hidden=!on;PT.down=false;if(on)$('cont').focus({preventScroll:true})}
const PT={x:0,y:0,dx:0,dy:0,down:false,id:null,mouse:false,seen:false};
// 불러오는 그림이 한 번 그려진 다음에 무거운 일을 시작합니다
const loaded=()=>{const e=$('load');if(e){e.classList.add('done');setTimeout(()=>e.remove(),500)}},boot=f=>maps().then(()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,30)))).then(f).catch(e=>{console.error(e);const q=$('load');if(q)q.lastElementChild.textContent='3D 화면을 열지 못했어요. 새로고침해 주세요.'});
const start=c=>boot(()=>open(c));
function open(c){C=c;load(c.id);quality=clamp((save.q|0)-1,0,3);
 document.body.insertAdjacentHTML('afterbegin',CLAYDEFS+`<main id="app"><canvas id="cv" aria-label="${c.title}. ${c.how}"></canvas><div id="fx" aria-hidden="true"></div>
 <div id="top" hidden><button id="pause" class="clay dot" aria-label="잠깐 쉬기">${ic("pause")}</button><div id="bar" role="meter" aria-label="인내심"><div id="fill"><svg id="mood" viewBox="-26 -26 52 52" aria-hidden="true"></svg></div></div></div>
 <div id="sc" hidden><div id="goal" class="quilt"></div><div id="pts">0</div></div><p id="hint" aria-live="polite" hidden></p>
 <div id="home"><a id="hub" class="clay" href="../../index.html" aria-label="캣게임즈 게임 목록으로"><svg viewBox="0 0 28 28" fill="none" stroke="#8a5a3c" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13.500 14 5l10 8.500M7 12v11h14V12"/></svg></a><header><h1>${c.title}</h1></header><div id="stages">${c.stages.map((s,i)=>`<section class="stage quilt" id="s${i}"><i class="clay">${i+1}단계</i><h2></h2><p></p><div></div><button class="clay" id="go${i}"></button></section>`).join('')}</div></div>
 <div id="rest" class="sheet" hidden><div class="panel quilt"><div class="rib clay">잠깐 쉬는 중</div><nav><button id="cont" class="clay mint">${ic("play")}이어서 하기</button><button id="snd" class="clay milk"></button><button id="redo" class="clay milk">${ic("redo")}처음부터</button><button id="back" class="clay">단계 고르기</button></nav></div></div>
 <div id="end" class="sheet" hidden><div class="panel quilt"><div class="rib clay" id="et"></div><div id="es"></div><div id="score"></div><div id="nums"></div><p id="em"></p><nav><button id="next" class="clay mint"></button><button id="again" class="clay mint">${ic("redo")}다시 하기</button><button id="list" class="clay">단계 고르기</button></nav></div></div></main>`);
 const cv=$('cv');try{R3=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){$('stages').textContent='이 기기에서 3D 화면을 열지 못했어요.';return}
 R3.shadowMap.enabled=true;R3.shadowMap.type=T.VSMShadowMap;R3.shadowMap.autoUpdate=false;scene=new T.Scene();cam=new T.PerspectiveCamera(24,1,1,80);hemi=new T.HemisphereLight(0xffffff,0xffffff,.7);sun=new T.DirectionalLight(0xffffff,.5);sun.castShadow=true;sun.shadow.mapSize.set(512,512);Object.assign(sun.shadow.camera,{left:-(c.reach||4.5),right:c.reach||4.5,top:c.reach||4.5,bottom:-(c.reach||4.5),near:1,far:24});sun.shadow.radius=4;sun.shadow.bias=-.004;sun.shadow.normalBias=.05;sun.position.set(...(c.sunAt||[-5,6.5,6]));lamp=new T.DirectionalLight(0xffffff,.2);lamp.position.set(6,1.5,3);scene.add(hemi,sun,lamp);
 Object.assign(K,{scene,cam});BELL=castBells();(c.cats||[...new Set(c.stages.map(q=>q.cat))]).forEach(castMood);c.build(scene);
 const xy=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 cv.addEventListener('pointerdown',e=>{if(!G||G.over||paused)return;e.preventDefault();audio();[PT.x,PT.y]=xy(e);PT.down=PT.seen=true;PT.id=e.pointerId;PT.mouse=e.pointerType==='mouse';try{cv.setPointerCapture(e.pointerId)}catch(_){}c.press&&c.press(G)});
 cv.addEventListener('pointermove',e=>{if(!G||(PT.down?e.pointerId!==PT.id:e.pointerType!=='mouse'))return;const[x,y]=xy(e);PT.mouse=e.pointerType==='mouse';PT.seen=true;PT.dx+=x-PT.x;PT.dy+=y-PT.y;PT.x=x;PT.y=y});
 for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(e.pointerId===PT.id&&PT.down){PT.down=false;G&&!G.over&&c.release&&c.release(G)}});cv.addEventListener('contextmenu',e=>e.preventDefault());
 const st=$('stages');st.addEventListener('scroll',()=>{const m=st.scrollLeft+st.clientWidth/2;let n=0,bd=1e9;c.stages.forEach((_,i)=>{const e=$('s'+i),d=Math.abs(e.offsetLeft+e.offsetWidth/2-m);if(d<bd){bd=d;n=i}});if(n!==cur)mark(n)},{passive:true});
 c.stages.forEach((_,i)=>{$('go'+i).onclick=()=>{audio();begin(i)};$('s'+i).addEventListener('click',()=>i!==cur&&go(i))});
 $('pause').onclick=()=>pause(true);$('cont').onclick=()=>pause(false);$('redo').onclick=()=>begin(G.i);$('back').onclick=()=>{fresh=-1;home()};$('list').onclick=()=>home();$('again').onclick=()=>{fresh=-1;begin(G.i)};$('next').onclick=()=>{const i=G.over===1?G.i+1:G.i;fresh=-1;begin(i)};
 const sl=()=>label('snd',snd?'on':'off',snd?'소리 켜짐':'소리 꺼짐');$('snd').onclick=()=>{snd=!snd;store();sl()};sl();
 addEventListener('keydown',e=>{if(e.key==='Escape'&&G)pause(!paused);if(!G&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();go(clamp(cur+(e.key==='ArrowLeft'?-1:1),0,c.stages.length-1))}});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});
 if(c.direct){for(const i of['back','list']){label(i,'cat','다른 게임 하기');$(i).classList.add('hub');$(i).onclick=()=>leave()}begin(0)}else home(0);new ResizeObserver(()=>{fit();if(!G)go(cur,false)}).observe($('app'));light();R3.shadowMap.needsUpdate=true;R3.render(scene,cam);loaded();requestAnimationFrame(loop)}
const LIGHT={day:{amb:['#ffffff','#ead9d6',.68],sun:['#fff6de',.5],lamp:['#cfe8ff',.16],rim:['#fffbe2','#d7efff']},sunset:{amb:['#fff1e2','#f0c8bd',.7],sun:['#ffeccb',.52],lamp:['#ff9f9f',.18],rim:['#fff0ae','#ffc0c4']},pink:{amb:['#fff5f2','#efc6ce',.68],sun:['#fff4e6',.5],lamp:['#ffb3c8',.22],rim:['#fff8dc','#ffc8e2']},night:{amb:['#e9e6ff','#bfa2c6',.68],sun:['#c9d3ff',.5],lamp:['#ffb86a',.42],rim:['#bcd0ff','#ffc493']}};
const ROOM={day:{wall:['#f3ead8','#e6d6bf'],win:'#fffef0',sky:'#ffffff',floor:'#e0bd98',soft:'#f4ead6',post:'#cfae8a'},sunset:{wall:['#f8d0a4','#e9a68a'],win:'#ffeab0',sky:'#ffc978',floor:'#d99f78',soft:'#fbe3c8',post:'#c58e68',lamp:'#ffd27a'},pink:{wall:['#f7dcda','#e2b0bd'],win:'#fff6e6',sky:'#fff0e0',floor:'#dfb3a4',soft:'#fdeeea',post:'#cf9d98'},night:{wall:['#5b5486','#3a355f'],win:'#b9c6ff',sky:'#8fa0ea',floor:'#5d5078',soft:'#8d83b0',post:'#6d5f8c',lamp:'#ffcf86',night:1}};
const K={T,$,TAU,rnd,clamp,ss,ease,calm,hex,mix,CATS,LIGHT,ROOM,wake,leave,noise,sand,grit,tone,pluck,sfx,buzz,blob,puffy,paint,curve,stick,clay,E,L,melt,tint,lit,add,heartGeo,tube,Tri,furOf,COATS,maps,makeCat,makeHand,makeChuru,spot,onPlane,pop,say,cheer,tire,end,PT,start,boot,loaded,fitRatio,
 test:{begin,frame,home,G:()=>G,quiet:()=>snd=false,draw:()=>{R3.shadowMap.needsUpdate=true;light();R3.render(scene,cam)}}};return K})();
