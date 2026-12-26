/* 캣게임즈 공통 도구. three.js 다음, 게임 코드보다 먼저 불러옵니다.
   Kit.start(설정)으로 화면 틀, 단계 해금, 인내심, 소리, 쉬기, 결과 창을 한 번에 얻습니다.
   direct: true이면 단계 고르기 없이 열자마자 시작합니다. */
const Kit=(()=>{
const T=window.THREE,$=i=>document.getElementById(i),TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},ease=(v,to,k,dt)=>v+(to-v)*(1-Math.exp(-dt*k));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,hex=h=>new T.Color(h),mix=(a,b,t)=>a.clone().lerp(b,clamp(t,0,1));

/* ---------- 고양이 네 마리의 생김새 ---------- */
const CATS={
 namul:{name:'나물',fur:'#e9cbab',tip:'#fff4e6',eye:'#4a3a30',iris:'#b5cc8e',nose:'#dd9185',bean:'#f4a9a2'},
 taeng:{name:'탱자',fur:'#fbb873',tip:'#fff0dc',eye:'#4a2f2a',nose:'#ef8a80',bean:'#f9a09c'},
 yuja:{name:'유자',fur:'#f7e2b4',tip:'#fffaf0',eye:'#4d3a34',nose:'#ef8f90',bean:'#f8a6ab'},
 kongi:{name:'콩이',fur:'#5d5368',tip:'#75697f',eye:'#ffdc8c',nose:'#d98a9f',bean:'#d79aac',dark:1}
};

/* ---------- 저장 ---------- */
let save={best:{},pts:{}},KEY='catgames:x',snd=true;
const load=k=>{KEY='catgames:'+k;try{save=Object.assign(save,JSON.parse(localStorage.getItem(KEY)||'{}'));snd=localStorage.getItem('catgames:snd')!=='0'}catch(e){}},store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save));localStorage.setItem('catgames:snd',snd?'1':'0')}catch(e){}};

/* ---------- 소리 ---------- */
let AC,woke=false;for(const n of['pointerdown','keydown'])addEventListener(n,()=>woke=true,true); // 첫 손길이 있기 전에는 소리를 예약하지 않습니다
const audio=()=>{if(!snd||!woke)return null;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume();return AC}catch(e){return null}};
function noise(d,f,v,q=1,delay=0){const a=audio();if(!a)return;const n=a.sampleRate*d|0,b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),l=a.createBiquadFilter(),g=a.createGain();s.buffer=b;l.type='bandpass';l.frequency.value=f;l.Q.value=q;g.gain.value=v;s.connect(l).connect(g).connect(a.destination);s.start(a.currentTime+delay)}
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
function blob(rx,ry,rz,w=32,h=24,def){const g=new T.SphereGeometry(1,w,h);g.rotateY(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){let v=[p.getX(i),p.getY(i),p.getZ(i)];if(def)v=def(...v);p.setXYZ(i,v[0]*rx,v[1]*ry,v[2]*rz)}g.computeVertexNormals();return g}
function paint(g,f){const p=g.attributes.position,a=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)f(p.getX(i),p.getY(i),p.getZ(i)).toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3))}
const curve=a=>new T.CatmullRomCurve3(a.map(v=>new T.Vector3(...v)));
function pattern(kind){const N=512,[c,g]=mk(N,N);g.fillStyle='#808080';g.fillRect(0,0,N,N);g.lineCap='round';let e=kind?91:17;const r=()=>(e=e*16807%2147483647)/2147483647,all=(x,y,m,f)=>{for(const a of[-N,0,N])for(const b of[-N,0,N])if(x+a>-m&&x+a<N+m&&y+b>-m&&y+b<N+m)f(x+a,y+b)};
 if(!kind)for(let i=0;i<4200;i++){const x=r()*N,y=r()*N,l=12+r()*20,b=(r()-.5)*26+Math.sin(y/N*TAU)*8,v=r()<.5?60+r()*50:160+r()*80;g.strokeStyle=`rgba(${v},${v},${v},.28)`;g.lineWidth=1.6+r()*2.6;all(x,y,64,(X,Y)=>{g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+b*.2,Y+l*.5,X+b,Y+l);g.stroke()})}
 else for(let i=0;i<2600;i++){const x=r()*N,y=r()*N,z=4+r()*9,v=r()<.5?70:215;all(x,y,30,(X,Y)=>{g.fillStyle=`rgba(${v},${v},${v},.34)`;g.beginPath();g.arc(X,Y,z,0,TAU);g.fill()})}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
let PATS;const RIM={L:{value:null},R:{value:null}};
// kind: 0 털결, 1 알갱이(이불, 모래), 2 매끈한 점토
function clay(kind=2,o={}){const m=new T.MeshLambertMaterial(o),tex=kind<2;m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:{value:PATS[kind]||PATS[1]},uS:{value:[.8,1,.3][kind]},uM:{value:[.26,.3,0][kind]},uRL:RIM.L,uRR:RIM.R,uRim:{value:[.62,.4,.28][kind]}});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP,vO,vN,vV;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vO=normal;vN=transformedNormal;').replace('#include <project_vertex>','#include <project_vertex>\nvV=-mvPosition.xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP,vO,vN,vV;uniform sampler2D uT;uniform float uS,uM,uRim;uniform vec3 uRL,uRR;')
  .replace('#include <color_fragment>','#include <color_fragment>\n'+(tex?'vec3 tw=vO*vO;tw*=tw;tw/=max(.001,tw.x+tw.y+tw.z);diffuseColor.rgb*=1.+(texture2D(uT,vP.zy*uS).r*tw.x+texture2D(uT,vP.xz*uS).r*tw.y+texture2D(uT,vP.xy*uS).r*tw.z-.5)*uM;':''))
  .replace('#include <tonemapping_fragment>',`vec3 sn=normalize(vN);float lu=clamp(dot(gl_FragColor.rgb,vec3(.3,.55,.15))/max(.02,dot(diffuseColor.rgb,vec3(.3,.55,.15))),0.,1.);gl_FragColor.rgb+=diffuseColor.rgb*vec3(.3,.17,.17)*(1.-lu);float fr=1.-clamp(dot(sn,normalize(vV)),0.,1.);gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(uRL,uRR,smoothstep(-.5,.5,sn.x)),fr*fr*uRim);\n#include <tonemapping_fragment>`)};
 m.customProgramCacheKey=()=>'clay'+tex;return m}
const add=(p,g,m,x=0,y=0,z=0,sh=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=sh;p.add(o);return o};
function heartGeo(r){const s=new T.Shape();s.moveTo(0,-r);s.bezierCurveTo(-r*1.7,r*.1,-r*.9,r*1.3,0,r*.45);s.bezierCurveTo(r*.9,r*1.3,r*1.7,r*.1,0,-r);return new T.ExtrudeGeometry(s,{depth:r*.3,bevelEnabled:true,bevelSize:r*.22,bevelThickness:r*.22,bevelSegments:4,curveSegments:12})}
// 고양이 머리. 얼굴은 +z를 봅니다. dress(고양이)로 색을, face({...})로 표정을 바꿉니다
function makeCat(){const H=new T.Group();H.rotation.order='YXZ';const HX=1.2,HY=.92,HZ=.92,wide=y=>1-.09*y,Z=(x,y)=>HZ*Math.pow(Math.max(0,1-Math.abs(x/HX/wide(y/HY))**PN-Math.abs(y/HY)**PN),1/PN)+.09*Math.exp(-(x*x/.07+(y+.3)**2/.035));
 const M={fur:clay(0),skin:clay(0,{vertexColors:true}),eye:clay(),iris:clay(),line:clay(),nose:clay(),bean:clay(),wh:clay(),pink:clay(2,{color:'#ff9fb2'}),mouth:clay(2,{color:'#a8485c'})};
 const hg=blob(HX,HY,HZ,72,56,(x,y,z)=>{[x,y,z]=puffy(x,y,z);x*=wide(y);return[x,y,z+(z>0?.09*Math.exp(-((x*HX)**2/.07+(y*HY+.3)**2/.035))/HZ:0)]});add(H,hg,M.skin);
 const tip=(x,y,z)=>{const k=y>-.5?1-.56*Math.pow((y+.5)/1.5,1.25):1;return[x*k,y,z*k]},ears=[-1,1].map(s=>{const o=new T.Group();o.position.set(s*.7,.52,-.05);H.add(o);add(o,blob(.52,.56,.27,28,24,tip),M.fur,0,.2,0);add(o,blob(.32,.37,.11,22,18,tip),M.bean,-s*.02,.13,.165);return{o,s}});
 const eyes=[-1,1].map(s=>{const o=new T.Group();o.position.set(s*.47,0,Z(.47,0));o.rotation.set(-.02,s*.36,0);H.add(o);const e=new T.Group();e.position.z=.03;o.add(e);const ir=add(e,blob(.125,.155,.07,28,22),M.iris,0,0,-.005,false),pu=add(e,blob(.105,.145,.075,28,22),M.eye,0,0,0,false),sh=add(o,new T.TorusGeometry(.11,.028,10,24,Math.PI),M.eye,0,-.05,.02,false),br=add(o,blob(.1,.03,.03,16,10),M.line,0,.25,-.02,false);br.rotation.z=s*.42;return{e,ir,pu,sh,br}});
 add(H,blob(.088,.058,.05,24,18,(x,y,z)=>[x*(1+.38*y),y,z]),M.nose,0,-.18,Z(0,-.18)+.004,false);
 const smile=new T.Group();H.add(smile);for(const s of[-1,1])add(smile,new T.TubeGeometry(curve([[0,-.225],[.004,-.275],[.045,-.325],[.105,-.328],[.16,-.285]].map(([x,y])=>[s*x,y,Z(x,y)+.004])),24,.017,10),M.line,0,0,0,false);
 const open=new T.Group();H.add(open);open.position.set(0,-.4,Z(0,-.4)+.005);add(open,blob(.1,.09,.035,22,16),M.mouth,0,0,0,false);add(open,blob(.065,.04,.03,18,12),M.pink,0,-.035,.02,false);
 const tongue=add(H,blob(.066,.11,.035,18,12),M.pink,0,-.44,Z(0,-.42)+.045,false);
 for(const s of[-1,1])for(const k of[-1,0,1]){const y=-.25-k*.1,l=k?.92:1,c=curve([[s*.86,y,Z(.86,y)-.015],[s*(.86+.24*l),y+.025-k*.03,.63],[s*(.86+.43*l),y+.005-k*.075,.55],[s*(.86+.58*l),y-.05-k*.12,.45]]),g=new T.TubeGeometry(c,20,.02,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=Math.floor(i/9)/20,o=c.getPointAt(u),f=u>.99?0:1-.62*u;p.setXYZ(i,o.x+(p.getX(i)-o.x)*f,o.y+(p.getY(i)-o.y)*f,o.z+(p.getZ(i)-o.z)*f)}add(H,g,M.wh,0,0,0,false)}
 return{g:H,M,mouthZ:Z(0,-.4)+.05,open,
  dress(c){const F=hex(c.fur),t=hex(c.tip),bl=hex('#ff8c9c');M.fur.color.set(c.fur);M.eye.color.set(c.eye);M.nose.color.set(c.nose);M.bean.color.set(c.bean);const ln=hex(c.dark?'#d9c8dd':'#6b4a48');M.line.color.copy(ln);M.wh.color.copy(mix(ln,hex('#fffaf2'),c.dark?.2:.6));eyes.forEach(e=>{e.ir.visible=!!c.iris;e.pu.scale.set(c.iris?.66:1,c.iris?.84:1,1);e.pu.position.z=c.iris?.02:0});if(c.iris)M.iris.color.set(c.iris);
   paint(hg,(x,y,z)=>mix(mix(F,t,z>0?ss(1.25,.55,Math.hypot(x/.36,(y+.34)/.24)):0),bl,z>0?.5*ss(1.3,.3,Math.hypot((Math.abs(x)-.74)/.21,(y+.24)/.125)):0))},
  face(o){const a=o.anger||0,q=o.sq||0;ears.forEach(e=>e.o.rotation.set(-.08-a*.25,0,-e.s*(.2+a*.62+(o.flick?.16:0))));eyes.forEach(e=>{e.e.visible=!o.shut;e.sh.visible=!!o.shut;e.br.visible=a>.45&&!o.shut&&!o.wide;e.e.position.set((o.lx||0)*.022,(o.ly||0)*.02,.03);e.e.scale.setScalar(o.wide?1.25:1)});open.visible=!!o.mouth;open.scale.setScalar(o.mouth||1);smile.visible=!o.mouth;tongue.visible=o.lick!=null;if(o.lick!=null){tongue.scale.y=.45+.75*o.lick;tongue.position.y=-.4-.05*o.lick}H.scale.set(1+q,1-q,1+q)}}}
// 통통한 점토 손. 손가락은 아래(-y)를 봅니다
function makeHand(sleeve){const h=new T.Group(),sk=clay(2,{color:'#ffdcc8'});add(h,blob(.43,.36,.23,28,22,puffy),sk);[[-.3,-.24,.2,.2],[-.1,-.31,.23,.06],[.11,-.31,.23,-.06],[.31,-.24,.2,-.2]].forEach(([x,y,l,r])=>{add(h,blob(.135,l,.15,20,16,puffy),sk,x,y,.02).rotation.z=-r});add(h,blob(.13,.22,.15,20,16,puffy),sk,.46,.06,.03).rotation.z=-.7;add(h,blob(.31,.3,.2,20,16),sk,0,.3,0);add(h,blob(.38,1.5,.28,24,20),sleeve,0,1.75,-.05);return h}

/* ---------- 화면 틀 ---------- */
const PAW='<ellipse cx="14" cy="19" rx="7.5" ry="6"/><ellipse cx="4.5" cy="12" rx="3" ry="4"/><ellipse cx="10.5" cy="6.500" rx="3" ry="4.200"/><ellipse cx="17.5" cy="6.500" rx="3" ry="4.200"/><ellipse cx="23.5" cy="12" rx="3" ry="4"/>';
const bells=n=>`<svg class="bells" viewBox="0 0 170 54" aria-label="방울 ${n}개">${[0,1,2].map(i=>{const[a,b,c]=i<n?['#ffc845','#e9a02a','#8a4f1d']:['#eedccf','#d9c0af','#c2a596'];return`<g transform="translate(${31+i*54} 30)"><path d="M-5-19a5 5.500 0 0 1 10 0" fill="none" stroke="${b}" stroke-width="5"/><circle r="20.500" fill="${a}"/><path d="M-20.500 0a20.500 20.500 0 0 0 41 0 24 20 0 0 1-41 0Z" fill="${b}" opacity=".55"/><path d="M-19.500 1q19.500 8 39 0" fill="none" stroke="${b}" stroke-width="4"/><circle cy="11" r="3.600" fill="${c}"/><path d="M0 12v6" stroke="${c}" stroke-width="3.200"/><ellipse cx="-8" cy="-9" rx="7" ry="4.500" fill="#fff" opacity=".6" transform="rotate(-30 -8 -9)"/></g>`}).join('')}</svg>`;
let C,R3,scene,cam,sun,hemi,lamp,G=null,cur=0,paused=false,quality=0,CW=0,CH=0,fresh=-1,shownMood='',H0={};
const put=(k,v,f)=>{if(H0[k]!==v){H0[k]=v;f(v)}},say=s=>put('hint',s,v=>$('hint').textContent=v),openStage=i=>i===0||!!save.best[i-1];
const spot=(x,y,z)=>{const v=new T.Vector3(x,y,z).project(cam);return[(v.x+1)/2*CW,(1-v.y)/2*CH]},raycaster=()=>K.rc||(K.rc=new T.Raycaster());
// 화면 좌표를 평면 위의 점으로
function onPlane(x,y,n,d){const r=raycaster(),o=new T.Vector3();r.setFromCamera({x:x/CW*2-1,y:1-y/CH*2},cam);return r.ray.intersectPlane(new T.Plane(n,-d),o)?o:null}
function pop(s,p,c=''){const e=document.createElement('b'),[a,b]=Array.isArray(p)?spot(...p):spot(p.x,p.y,p.z);e.textContent=s;e.className=c;e.style.left=clamp(a,70,CW-70)+'px';e.style.top=clamp(b,130,CH-90)+'px';$('fx').append(e);setTimeout(()=>e.remove(),c==='big'?1500:900)}
function mood(){const m=G.pat<35?2:G.pat<65?1:0,c=C.stages[G.i].cat,k=c.name+m;if(k===shownMood)return;shownMood=k;const L=c.dark?'#ffdc8c':'#4a3a3f',p='M-20 2-18-18Q-17-21-14-18.500L-7-12H7L14-18.500Q17-21 18-18L20 2C20 15 10 20 0 20S-20 15-20 2Z';
 $('mood').innerHTML=`<path d="${p}" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><path d="${p}" fill="${c.fur}"/><path d="M-15.500-14-14-8-10-10.500ZM15.500-14 14-8 10-10.500Z" fill="#ffb3bd"/><g fill="none" stroke="${L}" stroke-width="2.600" stroke-linecap="round">${m===0?'<path d="M-12 3q3.500-5 7 0M5 3q3.500-5 7 0"/>':m===1?'<path d="M-8.500 1v3M8.500 1v3" stroke-width="4"/>':'<path d="M-12-2l6 4-6 3M12-2l-6 4 6 3"/>'}<path d="${m===2?'M-4 12q4-4 8 0':'M-5 9q2.500 4 5 0 2.500 4 5 0'}"/></g><ellipse cx="-13" cy="9" rx="3.500" ry="2.200" fill="#ff9fb2"/><ellipse cx="13" cy="9" rx="3.500" ry="2.200" fill="#ff9fb2"/>`}
function hud(){put('w',Math.round(clamp(G.pat,7,100)),v=>$('fill').style.width=v+'%');put('low',G.pat<35,v=>$('fill').className=v?'low':'');mood();put('p',G.score,v=>$('pts').textContent=v.toLocaleString());put('g',C.goal(G),v=>$('goal').textContent=v)}
const cheer=n=>{G.pat=clamp(G.pat+n,0,100)};
function tire(n){if(!G||G.over)return;G.pat=clamp(G.pat-n,0,100);if(G.pat<=0)end(false)}
function end(win){if(!G||G.over)return;G.over=win?1:2;if(win)sfx.good();else sfx.huh();const g=G;setTimeout(()=>G===g&&finish(),win?1300:1500)}
function finish(){const w=G.over===1,i=G.i,s=!w?0:G.pat>=75?3:G.pat>=45?2:1,had=!!save.best[i];if(w)G.score+=Math.round(G.pat)*10;const rec=w&&G.score>(save.pts[i]||0);fresh=w&&!had&&i<C.stages.length-1?i+1:-1;
 if(w){if(rec)save.pts[i]=G.score;save.best[i]=Math.max(s,save.best[i]||0);store();for(let k=0;k<16;k++){const e=document.createElement('b');e.className='cf';e.textContent='♥';e.style.cssText=`left:${rnd(2,96)}%;top:0;color:${['#ff8fa8','#ffd46b','#7fe3bd','#a4c8f0'][k%4]};animation-delay:${rnd(0,.5)}s`;$('fx').append(e);setTimeout(()=>e.remove(),2600)}}
 const r=C.result(G,w);$('et').textContent=r.title;$('es').innerHTML=bells(s);$('score').textContent=G.score.toLocaleString();$('nums').innerHTML=r.nums.map(a=>`<span><b>${a[1]}</b>${a[0]}</span>`).join('');$('em').textContent=fresh>0?`'${C.stages[fresh].name}' 단계가 열렸어요!`:rec&&had?'신기록이에요!':r.line;
 $('next').hidden=w&&i===C.stages.length-1;$('next').textContent=w?'다음 단계로':'다시 하기';$('again').hidden=!w;$('end').hidden=false}
function begin(i){cur=i;song={t:0,i:0};H0={};shownMood='';G={i,pat:100,score:0,over:0,t:0};paused=false;$('home').hidden=$('end').hidden=$('rest').hidden=true;for(const k of['top','sc','hint'])$(k).hidden=false;$('fx').textContent='';look(i);C.enter(i,G,true);hud();if(!C.direct)pop(C.stages[i].name,C.center,'big');fit()}
function look(i){const s=C.stages[i],L=s.light;$('app').style.backgroundImage=s.bg=s.bg||room(s.room);hemi.color.set(L.amb[0]);hemi.groundColor.set(L.amb[1]);hemi.intensity=L.amb[2]*(C.bright||1);sun.color.set(L.sun[0]);sun.intensity=L.sun[1]*(C.bright||1);lamp.color.set(L.lamp[0]);lamp.intensity=L.lamp[1];RIM.L.value.set(L.rim[0]);RIM.R.value.set(L.rim[1])}
function home(to){G=null;paused=false;for(const k of['top','sc','hint','end','rest'])$(k).hidden=true;$('home').hidden=false;const f=fresh;fresh=-1;labels();go(to??(f>0?f:cur),false);if(f>0){const e=$('s'+f);e.classList.add('new');sfx.good();setTimeout(()=>e.classList.remove('new'),900)}fit()}
function labels(){C.stages.forEach((s,i)=>{const e=$('s'+i),o=openStage(i),b=e.querySelector('button');e.querySelector('h2').textContent=o?s.name:'아직 잠겼어요';e.querySelector('p').textContent=o?(save.pts[i]?`최고 ${save.pts[i].toLocaleString()}점`:s.line):'앞 단계를 끝내면 열려요';e.querySelector('div').innerHTML=bells(save.best[i]||0);b.textContent=o?'시작':'잠김';b.disabled=!o})}
function go(i,smooth=true){const b=$('stages'),e=$('s'+i);b.scrollTo({left:e.offsetLeft+e.offsetWidth/2-b.clientWidth/2,behavior:smooth&&!calm?'smooth':'instant'});mark(i)}
function mark(i){cur=i;C.stages.forEach((_,k)=>$('s'+k).classList.toggle('on',k===i));look(i);C.enter(i,null,false)}
const ratio=()=>Math.min([1.6,1.25,1,.8][quality],devicePixelRatio||1);
function fit(){CW=$('app').clientWidth;CH=$('app').clientHeight;if(!CW)return;R3.setPixelRatio(ratio());R3.setSize(CW,CH,false);cam.aspect=CW/CH;C.view(CW,CH,!!G);cam.updateProjectionMatrix();cam.updateMatrixWorld();R3.shadowMap.needsUpdate=true}
let last=0,slow=0,fr=0,tick=0;
function frame(dt){if(G){G.t+=dt;if(!G.over)music(dt,C.music||{bpm:88,key:262});C.step(dt,G);hud()}else C.idle(dt,cur)}
function loop(n){requestAnimationFrame(loop);const raw=(n-last)/1000||0;last=n;if(paused||!$('end').hidden)return;if(!G&&calm&&tick>3&&n%500>20)return;frame(Math.min(.04,raw));if(++tick%(quality>1?4:2)===0)R3.shadowMap.needsUpdate=true;R3.render(scene,cam);
 if(raw<.2){slow+=raw;if(++fr>=24){if(slow/fr>.021&&quality<3&&tick>60){quality++;save.q=quality;store();fit()}slow=fr=0}}}
function pause(on){if(!G||G.over)return;paused=on;$('rest').hidden=!on;PT.down=false;if(on)$('cont').focus({preventScroll:true})}
const PT={x:0,y:0,dx:0,dy:0,down:false,id:null,mouse:false,seen:false};
function start(c){C=c;load(c.id);quality=clamp(save.q|0,0,3);
 document.body.insertAdjacentHTML('afterbegin',`<main id="app"><canvas id="cv" aria-label="${c.title}. ${c.how}"></canvas><div id="fx" aria-hidden="true"></div>
 <div id="top" hidden><button id="pause" class="clay" aria-label="잠깐 쉬기"><svg viewBox="0 0 34 34" fill="#8a5a3c"><rect x="7" y="13" width="8" height="17" rx="4"/><rect x="19" y="13" width="8" height="17" rx="4"/><circle cx="6" cy="7" r="3.400"/><circle cx="13" cy="4.400" r="3.400"/><circle cx="21" cy="4.400" r="3.400"/><circle cx="28" cy="7" r="3.400"/></svg></button><div id="bar" role="meter" aria-label="인내심"><div id="fill"><svg id="mood" viewBox="-26 -26 52 52" aria-hidden="true"></svg></div></div></div>
 <div id="sc" hidden><div id="goal" class="quilt"></div><div id="pts">0</div></div><p id="hint" aria-live="polite" hidden></p>
 <div id="home"><a id="hub" class="clay" href="../../index.html" aria-label="캣게임즈 게임 목록으로"><svg viewBox="0 0 28 28" fill="none" stroke="#8a5a3c" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13.500 14 5l10 8.500M7 12v11h14V12"/></svg></a><header><h1>${c.title}</h1></header><div id="stages">${c.stages.map((s,i)=>`<section class="stage quilt" id="s${i}"><i class="clay">${i+1}단계</i><h2></h2><p></p><div></div><button class="clay" id="go${i}"></button></section>`).join('')}</div></div>
 <div id="rest" class="sheet" hidden><div class="panel quilt"><div class="rib clay">잠깐 쉬는 중</div><nav><button id="cont" class="clay mint">이어서 하기</button><button id="snd" class="clay milk"></button><button id="redo" class="clay milk">처음부터</button><button id="back" class="clay">단계 고르기</button></nav></div></div>
 <div id="end" class="sheet" hidden><div class="panel quilt"><div class="rib clay" id="et"></div><div id="es"></div><div id="score"></div><div id="nums"></div><p id="em"></p><nav><button id="next" class="clay mint"></button><button id="again" class="clay milk">다시 하기</button><button id="list" class="clay">단계 고르기</button></nav></div></div></main>`);
 const cv=$('cv');try{R3=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){$('stages').textContent='이 기기에서 3D 화면을 열지 못했어요.';return}
 R3.shadowMap.enabled=true;R3.shadowMap.type=T.VSMShadowMap;R3.shadowMap.autoUpdate=false;PATS=[pattern(0),pattern(1)];RIM.L.value=new T.Color();RIM.R.value=new T.Color();scene=new T.Scene();cam=new T.PerspectiveCamera(24,1,1,80);hemi=new T.HemisphereLight(0xffffff,0xffffff,.7);sun=new T.DirectionalLight(0xffffff,.5);sun.castShadow=true;sun.shadow.mapSize.set(512,512);Object.assign(sun.shadow.camera,{left:-(c.reach||4.5),right:c.reach||4.5,top:c.reach||4.5,bottom:-(c.reach||4.5),near:1,far:24});sun.shadow.radius=4;sun.shadow.bias=-.004;sun.shadow.normalBias=.05;sun.position.set(...(c.sunAt||[-5,6.5,6]));lamp=new T.DirectionalLight(0xffffff,.2);lamp.position.set(6,1.5,3);scene.add(hemi,sun,lamp);
 Object.assign(K,{scene,cam});c.build(scene);
 const xy=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 cv.addEventListener('pointerdown',e=>{if(!G||G.over||paused)return;e.preventDefault();audio();[PT.x,PT.y]=xy(e);PT.down=PT.seen=true;PT.id=e.pointerId;PT.mouse=e.pointerType==='mouse';try{cv.setPointerCapture(e.pointerId)}catch(_){}c.press&&c.press(G)});
 cv.addEventListener('pointermove',e=>{if(!G||(PT.down?e.pointerId!==PT.id:e.pointerType!=='mouse'))return;const[x,y]=xy(e);PT.mouse=e.pointerType==='mouse';PT.seen=true;PT.dx+=x-PT.x;PT.dy+=y-PT.y;PT.x=x;PT.y=y});
 for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(e.pointerId===PT.id&&PT.down){PT.down=false;G&&!G.over&&c.release&&c.release(G)}});cv.addEventListener('contextmenu',e=>e.preventDefault());
 const st=$('stages');st.addEventListener('scroll',()=>{const m=st.scrollLeft+st.clientWidth/2;let n=0,bd=1e9;c.stages.forEach((_,i)=>{const e=$('s'+i),d=Math.abs(e.offsetLeft+e.offsetWidth/2-m);if(d<bd){bd=d;n=i}});if(n!==cur)mark(n)},{passive:true});
 c.stages.forEach((_,i)=>{$('go'+i).onclick=()=>{audio();begin(i)};$('s'+i).addEventListener('click',()=>i!==cur&&go(i))});
 $('pause').onclick=()=>pause(true);$('cont').onclick=()=>pause(false);$('redo').onclick=()=>begin(G.i);$('back').onclick=()=>{fresh=-1;home()};$('list').onclick=()=>home();$('again').onclick=()=>{fresh=-1;begin(G.i)};$('next').onclick=()=>{const i=G.over===1?G.i+1:G.i;fresh=-1;begin(i)};
 const sl=()=>$('snd').textContent=snd?'소리 켜짐':'소리 꺼짐';$('snd').onclick=()=>{snd=!snd;store();sl()};sl();
 addEventListener('keydown',e=>{if(e.key==='Escape'&&G)pause(!paused);if(!G&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();go(clamp(cur+(e.key==='ArrowLeft'?-1:1),0,c.stages.length-1))}});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});
 if(c.direct){for(const i of['back','list']){$(i).textContent='다른 게임 하기';$(i).classList.add('hub');$(i).onclick=()=>location.href='../../index.html'}begin(0)}else home(0);new ResizeObserver(()=>{fit();if(!G)go(cur,false)}).observe($('app'));requestAnimationFrame(loop)}
const LIGHT={day:{amb:['#ffffff','#ead9d6',.68],sun:['#fff6de',.5],lamp:['#cfe8ff',.16],rim:['#fffbe2','#d7efff']},sunset:{amb:['#fff1e2','#f0c8bd',.7],sun:['#ffeccb',.52],lamp:['#ff9f9f',.18],rim:['#fff0ae','#ffc0c4']},pink:{amb:['#fff5f2','#efc6ce',.68],sun:['#fff4e6',.5],lamp:['#ffb3c8',.22],rim:['#fff8dc','#ffc8e2']},night:{amb:['#e9e6ff','#bfa2c6',.68],sun:['#c9d3ff',.5],lamp:['#ffb86a',.42],rim:['#bcd0ff','#ffc493']}};
const ROOM={day:{wall:['#f3ead8','#e6d6bf'],win:'#fffef0',sky:'#ffffff',floor:'#e0bd98',soft:'#f4ead6',post:'#cfae8a'},sunset:{wall:['#f8d0a4','#e9a68a'],win:'#ffeab0',sky:'#ffc978',floor:'#d99f78',soft:'#fbe3c8',post:'#c58e68',lamp:'#ffd27a'},pink:{wall:['#f7dcda','#e2b0bd'],win:'#fff6e6',sky:'#fff0e0',floor:'#dfb3a4',soft:'#fdeeea',post:'#cf9d98'},night:{wall:['#5b5486','#3a355f'],win:'#b9c6ff',sky:'#8fa0ea',floor:'#5d5078',soft:'#8d83b0',post:'#6d5f8c',lamp:'#ffcf86',night:1}};
const K={T,$,TAU,rnd,clamp,ss,ease,calm,hex,mix,CATS,LIGHT,ROOM,noise,tone,pluck,sfx,buzz,blob,puffy,paint,curve,clay,add,heartGeo,makeCat,makeHand,spot,onPlane,pop,say,cheer,tire,end,PT,start,
 test:{begin,frame,home,G:()=>G,quiet:()=>snd=false,draw:()=>{R3.shadowMap.needsUpdate=true;R3.render(scene,cam)}}};return K})();
