/* 이불 속으로 쏙: 열면 바로 시작하는 한 판짜리 게임.
   침대에서 자는 고양이들을 밀지 않고, 내 몸을 끌어 같은 색 동그라미에 맞춥니다. 무릎, 허리, 팔꿈치는 고양이를 피해 저절로 굽습니다.
   한 번에 한 군데만 움직입니다. 자세 하나(ROUND의 한 줄)를 다 맞추면 몸이 이불 속으로 내려가고 고양이가 한 마리 늘어납니다.
   part 움직일 곳 차례(0 분홍 발, 1 초록 발, 2 머리와 상체, 3 보라 손, 4 파란 손), cats 고양이 수, size 고양이 크기.
   새로운 곳이 처음 나올 때는 손이 시범을 보이고 점선이 길을 알려 줍니다. 오래 헤맬 때(HELP초)도 점선이 나옵니다.
   동그라미는 plan()이 갈 수 있는 길이 있는 자리만 골라 놓으므로 못 푸는 판은 나오지 않습니다.
   DRAIN 1초마다 줄어드는 잠, PUSH 고양이를 밀 때 1초마다 줄어드는 잠, HIT 처음 닿을 때 줄어드는 잠 */
const{T,rnd,clamp,ss,ease,calm,clay,blob,add,PT,pop,say,E,L,Tri,tube,melt,hex,mix,furOf}=Kit,C5=['cheese','taeng','kongi','calico','cow'].map(k=>Kit.CATS[k]),CAT=C5[0];
const ROUND=[{part:[0,1],cats:1,size:.92},{part:[2,0,1],cats:2,size:.84},{part:[3,4,0,1],cats:3,size:.76},{part:[2,3,0,1],cats:4,size:.7},{part:[2,3,4,0,1],cats:5,size:.66}];
const N=ROUND.length,HELP=5,DRAIN=1,PUSH=20,HIT=12,HX=.34,EDGE=-1.55,END=3.4,W=2.25,COL=['#ff9db2','#7fd0b4','#f5bf3d','#b597ee','#74b4f2'],hipZ=i=>-1.25+i*.15,TAU=Math.PI*2;
const ASK=['분홍 발을 분홍 동그라미로 끌어요','초록 발을 초록 동그라미로 끌어요','이번엔 머리! 노란 동그라미로 끌어요','보라 손을 보라 동그라미로 끌어요','파란 손을 파란 동그라미로 끌어요'];
// 고양이가 눕는 모양 셋. hit은 닿는 동그라미들 [x, z, 반지름]
const POSES=[
 {hit:[[0,-.12,.7],[.06,.62,.5]],head:[.06,.66],P:()=>[E([0,.3,-.15],[.74,.42,.68]),E([-.3,.24,.38],[.36,.26,.32],{k:.3}),...tube([[.5,.2,-.6],[.86,.2,-.1],[.7,.2,.42],[.36,.18,.62]],.15,.12)]},
 {hit:[[0,-.72,.5],[0,-.15,.46],[0,.4,.44],[-.04,1.0,.48],[.66,.32,.2],[.68,-.78,.2]],head:[-.04,1.02],P:()=>[E([0,.3,-.72],[.5,.42,.5]),E([0,.29,-.1],[.45,.38,.75],{k:.3}),E([0,.28,.42],[.43,.36,.42],{k:.3}),L([.2,.16,.46],[.74,.14,.36],.15,.14,{k:.12}),L([.2,.16,.16],[.72,.14,.04],.15,.14,{k:.1}),L([.25,.18,-.66],[.8,.14,-.62],.18,.15,{k:.12}),L([.2,.18,-.9],[.74,.14,-1.02],.18,.15,{k:.1}),...tube([[0,.22,-1.1],[-.22,.18,-1.45],[-.55,.17,-1.5]],.13,.11)]},
 {hit:[[0,-.45,.52],[0,.1,.48],[0,.72,.48],[.62,.3,.19],[-.62,.3,.19],[.66,-.72,.19],[-.66,-.72,.19]],head:[0,.74],P:()=>[E([0,.28,-.42],[.54,.4,.56]),E([0,.27,.14],[.46,.36,.5],{k:.3}),...[-1,1].flatMap(s=>[L([s*.25,.16,.2],[s*.7,.13,.36],.16,.15,{k:.12}),L([s*.3,.17,-.6],[s*.74,.13,-.82],.19,.16,{k:.12})]),...tube([[0,.2,-.9],[.1,.17,-1.25],[-.08,.16,-1.55]],.13,.11)]}];
/* ---------- 몸의 다섯 군데. A, B 두 마디 길이, ra, rb, re 굵기(앞마디, 뒷마디, 끝), a 뿌리 각도 범위, bm 굽힘 한도, d 아래(1)나 위(-1), min 가장 접은 길이, box 끝이 갈 수 있는 곳 ---------- */
const leg={A:1.5,B:1.45,ra:.27,rb:.25,re:.25,a:[-1.72,1.72],bm:2.55,d:1,min:.62,kx:1.86,box:()=>[-1.84,1.84,S.hz+.3,3.02],far:.75,bent:.6},arm=s=>({A:.8,B:.75,ra:.17,rb:.17,re:.23,a:s>0?[-.4,2.8]:[-2.8,.4],bm:2.4,d:1,min:.45,kx:2.02,box:()=>[-2,2,-3.45,.9],far:.6,bent:.1});
const LB=[leg,leg,{A:.95,B:.95,ra:.4,rb:.32,re:.54,a:[-.85,.85],bm:1.5,d:-1,min:1.4,kx:1.5,box:()=>[-1.5,1.5,-3.2,-2],far:.5,bent:0},arm(-1),arm(1)];
let S=null,quilt,qp,qn,qc,cats,girl,torso,arms,faces,marks,rings,goals,dots,guide,keys={};
Kit.start({id:'bed',direct:true,bright:.97,title:'이불 속으로 쏙',how:'화면을 끌면 발, 머리, 손이 차례로 움직여요. 고양이를 밀지 않고 같은 색 동그라미에 넣으세요. 키보드는 화살표.',
 stages:[{name:'고양이',cat:CAT,room:Kit.ROOM.night||Kit.ROOM.pink,light:Kit.LIGHT.pink}],center:[0,1,0],music:{bpm:68,key:262},reach:6.4,sunAt:[-6,6.5,-1.5],
 goal:()=>S?`이불 속으로 ${S.done} / ${N}`:'',
 // 천장에서 침대를 내려다봅니다
 view(w,h){const a=1.17,t=Math.tan(12*Math.PI/180),top=96,bt=50,ef=Math.max(200,h-top-bt),d=Math.max(7.35/2/t*h/ef,5/2/t/Kit.cam.aspect),sh=(top-bt)/2*2*d*t/h/Math.sin(a),cz=-.22-sh;Kit.cam.position.set(0,Math.sin(a)*d,cz+Math.cos(a)*d);Kit.cam.lookAt(0,0,cz)},
 build(sc){const M=(c,k=2,o={})=>clay(k,{color:c,bump:.35,...o}),V=(k=2,o={})=>clay(k,{vertexColors:true,bump:.35,...o}),box=(n=5)=>(x,y,z)=>{const k=1/Math.pow(Math.abs(x)**n+Math.abs(y)**3+Math.abs(z)**n,1/n);return[x*k,y*k,z*k]};
  // 방바닥, 침대, 베개
  const fl=add(sc,new T.PlaneGeometry(40,40).rotateX(-Math.PI/2),M('#e9c9ae',1,{bump:.5}),0,-1.3,0);fl.castShadow=false;
  add(sc,blob(3.6,.12,3.4,60,10),M('#f3b9c4',1,{bump:.9}),0,-1.2,1.6);
  add(sc,blob(2.62,.75,4.05,60,24,box(9)),M('#e2ae84',2,{bump:.5}),0,-.75,-.25);
  add(sc,blob(2.42,.42,3.85,60,24,box(8)),M('#fffaf0',2,{bump:.4}),0,-.22,-.25);
  {const h=add(sc,blob(2.7,1.0,.3,60,30,box(4)),M('#e2ae84',2,{bump:.5}),0,.05,-4.12);h.rotation.x=-.12}
  add(sc,blob(2.06,.3,.8,60,26,box(4.5)),M('#fff1f4',2,{bump:.5}),0,.28,-3.0);
  // 넓은 화면에서 보이는 협탁과 슬리퍼
  {const t=add(sc,blob(.85,.5,.8,44,24,box(6)),M('#f0c79c',2,{bump:.5}),4.0,-.7,-2.7);const l=new T.Group();l.position.set(4,.0,-2.7);sc.add(l);add(l,melt([E([0,0,0],[.3,.12,.3]),L([0,0,0],[0,.4,0],.07,.07),E([0,.72,0],[.5,.4,.5],{k:.05,col:'#ffe3a0'})],{step:.05,paint:()=>hex('#fff6e9')}),V());for(const s of[-1,1]){const g=add(sc,melt([E([0,.05,0],[.24,.1,.46]),E([0,.16,.16],[.26,.2,.3],{k:.08,col:'#ff9db2'}),E([0,.16,-.12],[.17,.14,.24],{sub:1,k:.05})],{step:.04,paint:()=>hex('#ffd9df')}),V(),-3.5+s*.32,-1.05,.7);g.rotation.y=.25+s*.12}}
  // 이불: 다리 모양을 따라 매 순간 솟아오르는 천
  const nx=68,nz=88,g=new T.BufferGeometry(),ix=[];qp=new Float32Array((nx+1)*(nz+1)*3);qn=new Float32Array(qp.length);qc=new Float32Array(qp.length);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;ix.push(a,b,a+1,a+1,b,b+1)}g.setIndex(ix);g.setAttribute('position',new T.BufferAttribute(qp,3));g.setAttribute('normal',new T.BufferAttribute(qn,3));g.setAttribute('color',new T.BufferAttribute(qc,3));
  const qm=clay(2,{vertexColors:true,bump:.5,side:T.DoubleSide,coat:'vec2 q=p.xz/.76;vec2 c=floor(q);float o=mod(c.x+c.y,2.);vec2 f=abs(fract(q)-.5);return o*smoothstep(.5,.485,max(f.x,f.y));',coat2:'vec2 q=p.xz/.76;vec2 f=abs(fract(q)-.5);float d=.5-max(f.x,f.y),a=f.x>f.y?p.z:p.x;return .75*smoothstep(.052,.04,d)*smoothstep(.022,.034,d)*smoothstep(.2,.35,abs(fract(a*7.)-.5));'});qm.userData.coat.value.set(1.33,1.13,.99);qm.userData.coat2.value.set(1.36,1.16,1.03);
  quilt=add(sc,g,qm);quilt.frustumCulled=false;quilt.nx=nx;quilt.nz=nz;quilt.top=EDGE;
  // 이불을 덮고 눕는 사람
  girl=new T.Group();sc.add(girl);const hair='#8a5a48',sk=hex('#ffdccb'),ck=hex('#ff9d95'),hd=new T.Group();girl.add(hd);girl.head=hd;hd.scale.setScalar(.66);hd.rotation.set(-Math.PI/2+.5,0,0);
  add(hd,melt([E([0,.35,0],[.86,.92,.86]),E([0,.1,.35],[.62,.55,.5],{k:.3}),...[-1,1].map(s=>E([s*.36,.02,.55],[.26,.22,.24],{k:.16})),E([0,.2,.86],[.1,.085,.1],{k:.08}),E([0,.62,-.22],[1.02,.96,.98],{k:.03,col:hair}),E([0,1.0,.32],[.78,.42,.62],{k:.12,col:hair}),E([-.82,.25,-.05],[.27,.62,.42],{k:.12,col:hair}),E([.82,.25,-.05],[.27,.62,.42],{k:.12,col:hair}),E([0,1.72,-.1],[.4,.38,.4],{k:.05,col:hair})],{step:.07,shade:.7,paint:(x,y,z)=>mix(sk,ck,z>.3?.55*ss(1.2,.2,Math.hypot((Math.abs(x)-.42)/.2,(y-.08)/.14)):0)}),clay(2,{vertexColors:true,bump:.15}));
  const dk=()=>clay(2,{color:'#4a2f2a',bump:0});faces=[0,1,2].map(k=>{const f=new T.Group();hd.add(f);for(const s of[-1,1]){if(k===0)add(f,blob(.075,.095,.05,16,12),dk(),s*.33,.38,.84,false);else if(k===1)add(f,Kit.stick([[-.1,-.02,0],[0,.045,.02],[.1,-.02,0]],.026),dk(),s*.33,.38,.86,false);else add(f,blob(.1,.12,.05,16,12),dk(),s*.33,.4,.84,false)}add(f,blob(k===2?.1:.05,k===2?.09:.04,.04,14,10),clay(2,{color:'#c2586e',bump:0}),0,-.11,.84,false);return f});
  torso=limbMesh(sc,melt([E([0,0,-1.0],[.66,.34,.44]),L([0,-.02,-1.0],[0,-.04,.1],.44,.42,{k:.3}),E([0,.06,-1.32],[.34,.2,.18],{k:.12,col:'#fff6e9'})],{step:.075,paint:()=>hex('#ffe3a0')}),V(),-1,1.9);
  arms=[-1,1].map((s,i)=>limbMesh(sc,melt([L([0,0,0],[0,0,1.2],.2,.175),E([0,0,1.27],[.2,.19,.1],{k:.04,col:'#fff6e9'}),E([0,0,1.47],[.2,.17,.22],{k:.03,col:COL[3+i]}),L([s*-.12,.02,1.38],[s*-.23,.04,1.5],.075,.07,{k:.05,col:COL[3+i]})],{step:.045,paint:()=>hex('#ffe3a0')}),V(),1,1.55));
  // 고양이들. 몸 모양은 한 번만 빚어 털색만 바꿔 나눠 씁니다
  const base=POSES.map(q=>melt(q.P(),{step:.062,paint:()=>hex('#fff')}));cats=C5.map(c=>{const o=new T.Group(),F=hex(c.fur),m=furOf(c);sc.add(o);o.B=base.map(g=>{const q=g.clone();q.userData={...g.userData};Kit.tint(q,()=>F);const b=add(o,q,m);b.visible=false;return b});const k=Kit.makeCat({mouths:[0,1]});k.dress(c);o.k=k;o.h=new T.Group();o.h.scale.setScalar(.58);o.h.add(k.g);o.add(o.h);
   o.bub=add(k.g,blob(1,1,1,20,14),new T.MeshPhongMaterial({color:'#bfe6fb',transparent:true,opacity:.55,shininess:160,specular:'#ffffff',emissive:'#5a8fb0',emissiveIntensity:.2,depthWrite:false}),.1,-.2,1.1,false);return o});
  // 발바닥 표시, 지금 차례를 알리는 고리, 동그라미
  const print=()=>{const P=[E([0,0,.17],[.115,.05,.13]),E([0,0,-.06],[.17,.05,.13],{k:.14})];[-.185,-.1,-.005,.09,.18].forEach((x,i)=>P.push(E([x,0,[-.185,-.235,-.25,-.232,-.18][i]],[.05,.05,.062],{k:.012})));return melt(P,{step:.02,paint:()=>hex('#fff')})},pg=print();
  const hg=melt([E([0,0,.02],[.15,.05,.15]),...[-.12,-.04,.04,.12].map((x,i)=>L([x,0,.1],[x*1.25,0,[.25,.3,.3,.25][i]],.042,.04,{k:.02})),L([.12,0,.0],[.24,0,.08],.045,.042,{k:.03})],{step:.02,paint:()=>hex('#fff')}),flat=(c,o=.95)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthTest:false,side:T.DoubleSide}),disc=(r,c,o,q=0)=>{const m=new T.Mesh((q?new T.RingGeometry(r-q,r,44):new T.CircleGeometry(r,44)).rotateX(-Math.PI/2),flat(c,o));return m};
  marks=[0,1].map(i=>{const f=add(sc,pg,M(COL[i],2,{gloss:1.6,bump:.2}));f.rotation.order='YXZ';f.castShadow=false;f.material.side=T.DoubleSide;return f});
  rings=LB.map((_,k)=>{const m=disc(k===2?.86:.36,COL[k],.9,k===2?.08:.06);m.renderOrder=4;sc.add(m);return m});
  dots=Array.from({length:14},()=>{const m=disc(.06,'#fff',1);m.renderOrder=3;sc.add(m);return m});
  guide=new T.Group();sc.add(guide);{const h=Kit.makeHand(M('#8fb8ea'));h.rotation.x=Math.PI/2-.3;h.scale.setScalar(.8);guide.add(h);h.traverse(o=>{o.castShadow=false})}
  goals=LB.map((_,k)=>{const o=new T.Group(),r=k===2?.62:.46;sc.add(o);const put=(m,n,x=0,z=0)=>{m.renderOrder=n;m.position.set(x,0,z);o.add(m);return m};put(disc(r-.05,'#fffdf2',.55),2);put(disc(r,COL[k],.95,.075),3);
   if(k===2){put(disc(.4,COL[k],.95),3);for(const s of[-1,1])put(disc(.055,'#fffdf2',1),4,s*.15,-.03);const m=new T.Mesh(new T.RingGeometry(.1,.145,20,1,Math.PI,Math.PI).rotateX(-Math.PI/2),flat('#fffdf2'));put(m,4,0,.06)}
   else{const m=new T.Mesh(k<2?pg:hg,flat(COL[k]));m.scale.set(k===3?-1.05:1.05,.1,k<2?-1.05:1.05);put(m,3)}return o})},
 enter(i,g){S={g,n:0,done:0,st:'nap',t:5,hz:hipZ(0),L:[{a:-.95,b:1.95},{a:.95,b:-1.95},{a:0,b:0},{a:-.35,b:.5},{a:.35,b:-.5}],ti:0,known:{},idle:0,used:0,hold:0,grab:null,touch:0,hits:0,clean:1,row:0,best:0,move:1,pen:0,who:null,cats:[]};S.L.forEach((l,k)=>fk(k));plan();S.move=1;S.cats.forEach(c=>Object.assign(c,c.to,{isNew:0}));if(g)ask();pose(.016)},
 press(){grab()},idle(){},
 step(dt,g){S.n+=dt;S.t-=dt;if(!g.over&&S.done>0)Kit.tire(DRAIN*dt);nap(dt,g);drag(dt,g);rules(dt,g);pose(dt)},
 result(g,w){return{title:w?(S.hits?'이불 속으로 쏙!':'고양이들도 몰랐다냥!'):'고양이가 내려가 버렸어요',nums:[['맞춘 자세',S.done],['연속 성공',S.best],['건드림',S.hits]],line:w?'다섯 마리 사이에 쏙! 이제 아침까지 이 자세예요…':'침대는 넓어졌는데 마음이 허전해요.'}}
});
/* ---------- 몸 움직임: 뿌리(H)에서 가운데 마디(K), 끝(F)까지 ---------- */
// 어깨는 상체를 따라다닙니다
function shoulder(K,F,s){const x=F[0]-K[0],z=F[1]-K[1],l=Math.hypot(x,z)||1;return[K[0]+x*.24-z/l*s*.5,K[1]+z*.24+x/l*s*.5]}
const root=k=>k<2?[k?HX:-HX,S.hz]:k===2?[0,S.hz]:shoulder(S.L[2].K,S.L[2].F,k===4?1:-1);
function fk(k){const l=S.L[k],q=LB[k],H=root(k);l.K=[H[0]+q.A*Math.sin(l.a),H[1]+q.d*q.A*Math.cos(l.a)];l.F=[l.K[0]+q.B*Math.sin(l.a+l.b),l.K[1]+q.d*q.B*Math.cos(l.a+l.b)]}
const arms2=()=>{fk(3);fk(4)},wrap=a=>a>Math.PI?a-TAU:a<-Math.PI?a+TAU:a;
// 끝을 (x, z)로 보냅니다. s는 굽는 쪽. 갈 수 없으면 false
function solve(k,x,z,s){const l=S.L[k],q=LB[k],H=root(k),dx=x-H[0],dz=(z-H[1])*q.d,d=clamp(Math.hypot(dx,dz),q.min,q.A+q.B-.008),t=Math.atan2(dx,dz),c=Math.acos(clamp((q.A*q.A+d*d-q.B*q.B)/(2*q.A*d),-1,1)),e=Math.acos(clamp((q.A*q.A+q.B*q.B-d*d)/(2*q.A*q.B),-1,1)),a=wrap(t+s*c),b=-s*(Math.PI-e);if(a<q.a[0]-.02||a>q.a[1]+.02||Math.abs(b)>q.bm+.02)return false;l.a=a;l.b=b;fk(k);return Math.abs(l.K[0])<=q.kx+.01}
const segd=(x,z,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],h=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v+1e-9),0,1);return Math.hypot(x-a[0]-h*u,z-a[1]-h*v)};
const hits=c=>{const k=Math.cos(c.r),s=Math.sin(c.r);return POSES[c.p].hit.map(([a,b,q])=>[c.x+(c.ox||0)+(a*k+b*s)*c.s,c.z+(-a*s+b*k)*c.s,q*c.s])};
const gapOf=(q,H,K,F,C)=>{let m=9;for(const[x,z,r]of C){const u=segd(x,z,H,K)-q.ra-r;if(u<m)m=u;const v=segd(x,z,K,F)-q.rb-r;if(v<m)m=v;const w=Math.hypot(x-F[0],z-F[1])-q.re-r;if(w<m)m=w}return m};
const gapL=(k,C)=>gapOf(LB[k],root(k),S.L[k].K,S.L[k].F,C);
const copy=()=>S.L.map(l=>({...l,K:[...l.K],F:[...l.F]})),back=o=>o.forEach((l,k)=>Object.assign(S.L[k],{a:l.a,b:l.b,K:[...l.K],F:[...l.F]}));
/* ---------- 자리 정하기: 지나갈 길이 있는 곳만 ---------- */
const NA=29,NB=33;
function reach(k,C){const q=LB[k],l=S.L[k],H=root(k),X=q.box(),A=i=>q.a[0]+i*(q.a[1]-q.a[0])/(NA-1),B=j=>-q.bm+j*2*q.bm/(NB-1),G=new Float32Array(NA*NB),P=new Int32Array(NA*NB).fill(-2),D=new Int32Array(NA*NB),pt=c=>{const a=A(c/NB|0),b=B(c%NB),K=[H[0]+q.A*Math.sin(a),H[1]+q.d*q.A*Math.cos(a)];return{a,b,K,F:[K[0]+q.B*Math.sin(a+b),K[1]+q.d*q.B*Math.cos(a+b)]}},gap=c=>{if(!G[c]){const{K,F}=pt(c);G[c]=Math.abs(K[0])>q.kx||F[0]<X[0]||F[0]>X[1]||F[1]<X[2]||F[1]>X[3]||Math.hypot(F[0]-H[0],F[1]-H[1])<q.min?-1:gapOf(q,H,K,F,C)||1e-4}return G[c]};
 const si=Math.round((l.a-q.a[0])/(q.a[1]-q.a[0])*(NA-1)),sj=Math.round((l.b+q.bm)/2/q.bm*(NB-1));let s=-1,bd=9;for(let i=si-2;i<=si+2;i++)for(let j=sj-2;j<=sj+2;j++)if(i>=0&&j>=0&&i<NA&&j<NB){const d=Math.abs(i-si)+Math.abs(j-sj);if(d<bd&&gap(i*NB+j)>.02){bd=d;s=i*NB+j}}
 if(s<0)return null;const Q=[s];P[s]=-1;for(let u=0;u<Q.length;u++){const c=Q[u],i=c/NB|0,j=c%NB;for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]]){const v=i+x,w=j+y,n=v*NB+w;if(v<0||w<0||v>=NA||w>=NB||P[n]!==-2||gap(n)<.025)continue;P[n]=c;D[n]=D[c]+1;Q.push(n)}}
 return{Q,G,P,D,pt}}
// 고양이 n마리를 서로, 그리고 내 몸과 겹치지 않게 눕힙니다. 둘째와 다섯째는 베개 옆
function lay(n,s,loose){const out=[],all=[];for(let i=0;i<n;i++){const top=i===1||i===4;let ok=null;for(let t=0;t<70&&!ok;t++){const sd=i===4&&out[1]?-Math.sign(out[1].x):Math.random()<.5?-1:1,c=S.done===0?{x:rnd(-.15,.15),z:1.72,r:rnd(-.3,.3),p:0,s}:top?{x:sd*rnd(.85,1.7),z:rnd(-3.1,-2.1),r:rnd(-.7,.7),p:0,s}:{x:rnd(-1.6,1.6),z:rnd(S.hz+.8,2.75),r:rnd(-1.35,1.35),p:loose?0:Math.random()*3|0,s},h=hits(c);
   if(h.some(([x,z,r])=>Math.abs(x)+r>2.18||z+r>3.2||z-r<-3.7||(top?z+r>EDGE+.25:z-r<EDGE+.12)))continue;if(h.some(([x,z,r])=>all.some(([a,b,q])=>Math.hypot(x-a,z-b)<r+q+.09)))continue;if(LB.some((_,k)=>gapL(k,h)<.02))continue;ok=c;all.push(...h)}if(!ok)return null;out.push(ok)}return{cats:out,C:all}}
function plan(){const o=ROUND[S.done],keep=S.L.slice(0,2).map(l=>({F:[...l.F],s:l.b>=0?-1:1}));S.hz=hipZ(S.done);fk(2);arms2();keep.forEach((q,k)=>{solve(k,q.F[0],q.F[1],q.s)||solve(k,q.F[0],q.F[1],-q.s)});
 const base=copy();let best=null,good=0;const t0=performance.now();for(let n=0;n<500&&good<3;n++){if(performance.now()-t0>(best?90:900))break;back(base);const c=lay(o.cats,o.size,n>60);if(!c)continue;const seq=[];let v=0;
  for(const k of o.part){const q=LB[k],hd=S.L[2].F,R=reach(k,k>2?[...c.C,[hd[0],hd[1],.4]]:c.C),F0=S.L[k].F,ease1=n>120?.6:1;if(!R)break;const cand=R.Q.filter(u=>R.G[u]>.07&&R.D[u]>=3);let g=null;for(let m=0;m<26&&cand.length;m++){const u=cand[Math.random()*cand.length|0],e=R.pt(u),far=Math.hypot(e.F[0]-F0[0],e.F[1]-F0[1]);if(far<q.far*ease1||Math.abs(e.b)<q.bent*ease1)continue;
     // 두 발, 두 손은 서로 겹치거나 엇갈리지 않게
     const mate=k===1?seq.find(z=>z.k===0):k===4?seq.find(z=>z.k===3):null;if(mate&&(Math.hypot(e.F[0]-mate.F[0],e.F[1]-mate.F[1])<.75||e.F[0]<mate.F[0]))continue;if(k===0&&e.F[0]>.5||k===3&&e.F[0]>.1)continue;
     const near=Math.min(...c.C.map(z=>Math.hypot(e.F[0]-z[0],e.F[1]-z[1])-z[2]-q.re)),w=-near+(k<2?e.F[1]*.35:0)+rnd(0,.4);if(!g||w>g.w)g={w,k,u,a:e.a,b:e.b,F:e.F}}
   if(!g)break;v+=g.w;g.way=[];for(let u=g.u;u>=0;u=R.P[u])g.way.unshift(R.pt(u).F);seq.push(g);S.L[k].a=g.a;S.L[k].b=g.b;fk(k);if(k===2)arms2()}
  if(seq.length<o.part.length)continue;good++;if(!best||v>best.v)best={v,cats:c.cats,seq}}
 back(base);S.miss=!best;if(!best)best={cats:S.cats.map(c=>({x:c.x,z:c.z,r:c.r,p:c.p,s:c.s})),seq:o.part.map(k=>({k,a:S.L[k].a,b:S.L[k].b,F:[...S.L[k].F],way:[S.L[k].F,S.L[k].F]}))};
 best.cats.forEach((t,i)=>{const c=S.cats[i];if(c){c.from={x:c.x,z:c.z,r:c.r,p:c.p,s:c.s};c.to=t}else{const sd=t.x<0?-1:1;S.cats.push({...t,x:sd*4,r:0,ox:0,wake:0,up:0,bs:0,isNew:1,from:{x:sd*4,z:t.z,r:0,p:t.p,s:t.s},to:t})}});
 S.seq=best.seq;S.ti=0;S.move=0;S.hold=0;S.clean=1;S.idle=0;S.used=0;S.grab=null}
/* ---------- 조작 ---------- */
const cur=()=>S.seq[Math.min(S.ti,S.seq.length-1)],onQ=()=>{const p=Kit.onPlane(PT.x,PT.y,new T.Vector3(0,1,0),.6);return p&&[p.x,p.z]},ask=()=>say(ASK[cur().k]),circles=()=>S.cats.flatMap(hits);
// 아무 데나 잡아도 지금 차례인 곳이 손가락을 따라 움직입니다
function grab(){if(!S||S.g&&S.g.over||S.move<1)return;const F=S.L[cur().k].F,p=onQ();S.grab=p&&{x:F[0]-p[0],z:F[1]-p[1],k:cur().k};Kit.buzz(6)}
function drag(dt,g){if(!PT.down)S.grab=null;S.on=-1;if(g.over||S.move<1)return;const k=cur().k,l=S.L[k];let x,z,on=0;if(S.grab&&S.grab.k===k){const p=onQ();if(p){on=1;x=p[0]+S.grab.x;z=p[1]+S.grab.z}}else{const u=(keys.r||0)-(keys.l||0),v=(keys.d||0)-(keys.u||0);if(u||v){on=1;x=l.F[0]+u*dt*20;z=l.F[1]+v*dt*20}}
 S.idle+=dt;if(!on)return;S.on=k;const B=LB[k].box();x=clamp(x,B[0],B[1]);z=clamp(z,B[2],B[3]);const dx=x-l.F[0],dz=z-l.F[1],d=Math.hypot(dx,dz);if(d<.002)return;const m=Math.min(d,(S.grab?5.2:2.2)*(S.pen>.1?.35:1)*dt,d*(1-Math.exp(-22*dt))+.001);S.used+=m;move(k,l.F[0]+dx/d*m,l.F[1]+dz/d*m);
 S.rub=(S.rub||0)+m;if(S.rub>.42){S.rub=0;Kit.noise(.12,rnd(900,1500),.07,.7)}}
// 굽던 쪽으로 먼저 풀고, 못 가거나 고양이에 닿으면 반대쪽으로 굽힙니다
function move(k,x,z){const l=S.L[k],o={a:l.a,b:l.b},s=l.b>=0?-1:1,C=circles(),F0=[...l.F],put=q=>{l.a=q.a;l.b=q.b;fk(k)},okd=()=>Math.hypot(l.F[0]-x,l.F[1]-z)<Math.hypot(F0[0]-x,F0[1]-z)+.02;let A=null,ga=-9;if(solve(k,x,z,s)&&okd()){A={a:l.a,b:l.b};ga=gapL(k,C)}if(!A||ga<.03){put(o);if(solve(k,x,z,-s)&&okd()){const gb=gapL(k,C);if(!A||gb>ga+.05){if(k===2)arms2();return}}put(A||o)}if(k===2)arms2()}
/* ---------- 고양이의 잠과 규칙 ---------- */
function nap(dt,g){if(g.over)return;if(S.move<1){S.move=Math.min(1,S.move+dt/(S.done?1.15:.9));const u=ss(.08,.92,S.move);for(const c of S.cats){const o=c.from,t=c.to;c.x=o.x+(t.x-o.x)*u;c.z=o.z+(t.z-o.z)*u;c.r=o.r+(t.r-o.r)*u;c.s=o.s+(t.s-o.s)*u;if(S.move>.5)c.p=t.p}if(S.move>=1){S.cats.forEach(c=>{c.isNew=0});S.st='nap';S.t=rnd(4,6);ask()}return}
 // 잠결에 한 마리가 옆으로 꿈지럭. 움직이기 전에 늘 먼저 꿈틀합니다
 if(S.st==='nap'&&S.t<=0&&S.done>=2&&S.hold<=0){S.st='warn';S.t=1.2;S.tc=S.cats[Math.random()*S.cats.length|0];S.side=S.tc.x>.5?-1:S.tc.x<-.5?1:Math.random()<.5?-1:1;Kit.tone([300,390],.14,.12,'triangle')}
 else if(S.st==='warn'&&S.t<=0){S.st='toss';S.t=1.8;Kit.sfx.purr();pop('꿈지럭~',[S.tc.x,1.3,S.tc.z],'snore')}
 else if(S.st==='toss'&&S.t<=0){S.st='nap';S.t=rnd(4,6)}
 for(const c of S.cats)c.ox=ease(c.ox,S.st==='toss'&&c===S.tc?S.side*.2:0,S.st==='toss'?4:3,dt)}
function rules(dt,g){if(g.over)return;if(S.move<1){S.pen=0;return}const q=cur(),k=q.k,l=S.L[k];if(S.st==='toss'&&gapL(k,circles())<.03)move(k,l.F[0],l.F[1]);let w=null,m=9;for(const c of S.cats){const d=gapL(k,hits(c));if(d<m){m=d;w=c}}S.pen=S.used>.1?Math.max(0,-m):0;
 if(S.pen>.015){S.who=w;if(S.touch<=0){S.hits++;S.clean=0;S.row=0;Kit.tire(HIT);Kit.sfx.huh();Kit.buzz([25,20,30]);pop('냥?',[w.x,1.3,w.z],'bad');say('고양이를 밀었어요! 옆으로 돌아가요')}S.touch=.55;w.wake=1;Kit.tire(PUSH*dt)}else{if(S.touch>0&&S.touch-dt<=0)ask();S.touch-=dt}
 if(Math.hypot(l.F[0]-q.F[0],l.F[1]-q.F[1])>=.3||S.pen>.015){S.hold=0;return}S.hold+=dt;if(S.hold<.18)return;
 S.hold=0;S.grab=null;S.idle=0;S.used=0;S.known[k]=1;l.a=q.a;l.b=q.b;fk(k);if(k===2)arms2();Kit.buzz(14);S.ti++;if(S.ti<S.seq.length){Kit.sfx.pop();pop('쏙!',[l.F[0],1.1,l.F[1]],'heart');ask();return}
 S.done++;const c=S.clean;S.row=c?S.row+1:0;S.best=Math.max(S.best,S.row);g.score+=(c?260:150)+S.row*30;Kit.cheer(c?9:5);Kit.sfx.good();pop(c?(S.row>1?`말랑말랑! ${S.row}연속`:'유연하다!'):'쏙!',[0,1.2,-.4],c?'good':'');S.cats.forEach(c=>{c.ox=0});
 if(S.done>=N){S.st='end';pop('이불 속으로 쏙!',[0,1.4,.6],'big');Kit.end(true)}else{S.st='nap';plan();Kit.sfx.purr();say(S.done===N-1?'마지막! 다섯 마리가 다 모였어요':`고양이가 ${['','두','세','네'][S.done]} 마리가 됐어요!`)}}
/* ---------- 그리기 ---------- */
// 곧게 빚은 팔과 몸통을 뼈대(H, K, F)를 따라 부드럽게 휩니다
function limbMesh(sc,geo,mat,d,len){const m=add(sc,geo,mat);m.frustumCulled=false;const g=m.geometry.attributes;m.p0=g.position.array.slice();m.n0=g.normal.array.slice();m.d=d;m.len=len;return m}
function bendMesh(m,H,K,F,Y){const g=m.geometry.attributes,P=g.position.array,Q=g.normal.array,p=m.p0,q=m.n0,d=m.d,mx=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],A=mx(H,K,.66),B=mx(K,F,.34),nt=40,X=[];for(let i=0;i<=nt;i++){const t=i/nt;let c,v;if(t<.33){c=mx(H,A,t/.33);v=[K[0]-H[0],K[1]-H[1]]}else if(t>.67){c=mx(B,F,(t-.67)/.33);v=[F[0]-K[0],F[1]-K[1]]}else{const u=(t-.33)/.34,a=mx(A,K,u),b=mx(K,B,u);c=mx(a,b,u);v=[b[0]-a[0],b[1]-a[1]]}const l=Math.hypot(v[0],v[1])||1;X.push([c[0],c[1],v[0]/l,v[1]/l])}
 if(Y===0){Y=X.map(c=>Math.max(.44,surf(c[0],c[1])+.15));for(let r=0;r<4;r++)Y=Y.map((v,i)=>Math.max(v,((Y[i-1]??v)+(Y[i+1]??v))/2))}else {const y=Y;Y=X.map(()=>y)}
 for(let i=0;i<p.length;i+=3){const t=d*p[i+2]/m.len,u=clamp(t,0,1)*nt,j=Math.min(nt-1,u|0),f=u-j,a=X[j],b=X[j+1],over=(t-clamp(t,0,1))*m.len,tx=a[2]+(b[2]-a[2])*f,tz=a[3]+(b[3]-a[3])*f,s=p[i]*d,n=q[i]*d,w=q[i+2]*d;P[i]=a[0]+(b[0]-a[0])*f+tz*s+tx*over;P[i+1]=p[i+1]+Y[j]+(Y[j+1]-Y[j])*f;P[i+2]=a[1]+(b[1]-a[1])*f-tx*s+tz*over;Q[i]=tz*n+tx*w;Q[i+1]=q[i+1];Q[i+2]=-tx*n+tz*w}g.position.needsUpdate=g.normal.needsUpdate=true}
// 이불 높이: 바탕 + 누빈 칸의 볼록함 + 다리와 몸이 밀어 올린 만큼 - 고양이 무게
let QC=[],near0=0,near1=0;function bump(x,z){let s=0;near0=near1=9;for(let k=0;k<2;k++){const l=S.L[k],H=[k?HX:-HX,S.hv],V=l.V,a=segd(x,z,H,V),b=segd(x,z,V,l.F);if(k)near1=Math.min(a,b);else near0=Math.min(a,b);if(a>.62&&b>.62)continue;for(const[d,r,h]of[[a,.56,.58],[b,.52,.53],[Math.hypot(x-V[0],z-V[1]),.6,.7],[Math.hypot(x-l.F[0],z-l.F[1]),.58,.7]])if(d<r){const u=1-d*d/r/r,v=h*u*u*(1.5-.5*u);s+=v*v*v*v}}
 if(z<S.hv+1.1){const o=S.L[2],d=Math.min(segd(x,z,[0,S.hv+.05],o.V),segd(x,z,o.V,[o.V[0]+(o.W[0]-o.V[0])*.4,o.V[1]+(o.W[1]-o.V[1])*.4]));if(d<1.05){const u=1-d*d/1.1025,v=.66*u*u*(1.5-.5*u);s+=v*v*v*v}}return Math.sqrt(Math.sqrt(s))}
function Hq(x,z,b=bump(x,z)){const ex=Math.abs(x)/W,e=ex>.86?Math.pow((ex-.86)/.14,2):0,f=z>END-.4?Math.pow((z-END+.4)/.4,2):0;let y=.3-.5*e-.5*f+.055*Math.abs(Math.sin(Math.PI*x/.76)*Math.sin(Math.PI*z/.76))**.5+b*(1-.6*e)*(1-.5*f);for(const[a,c,r]of QC){const u=x-a,v=z-c,d=(u*u+v*v)/(r*r*1.82);if(d<1)y-=.16*(1-d)*(1-Math.min(1,b*2.2))}return y}
// 놓이는 곳의 높이: 이불 위, 베개 위, 매트리스 위
const surf=(x,z)=>z>S.top?Hq(x,z):.2+.36*ss(2.15,1.8,Math.abs(x))*ss(-2.1,-2.4,z);
function cloth(){const{nx,nz}=quilt,w=nx+1,top=S.top;let n=0;for(let j=0;j<=nz;j++){const v=j/nz,z=top+(END-top)*v;for(let i=0;i<w;i++,n+=3){const x=(i/nx*2-1)*W,b=bump(x,z),roll=v<.045?1-v/.045:0;qp[n]=x*(1+.02*roll);qp[n+1]=Hq(x,z,b)+.1*Math.sin(Math.min(1,v/.07)*Math.PI)-.3*roll*roll;qp[n+2]=z;const o=ss(0,.42,b),e=b>0?Math.exp(-(((b-.1)/.12)**2)):0,p=ss(.42,.2,near0)*(S.tint===0?.85:.4),m=ss(.42,.2,near1)*(S.tint===1?.85:.4);qc[n]=(.76+.19*o-.05*e)*(1+.12*p)*(1-.36*m);qc[n+1]=(.80+.14*o-.075*e)*(1-.34*p)*(1+.04*m);qc[n+2]=(.92+.05*o-.04*e)*(1-.24*p)*(1-.14*m)}}
 for(let j=0;j<=nz;j++)for(let i=0;i<w;i++){const c=(j*w+i)*3,l=i?c-3:c,r=i<nx?c+3:c,u=j?c-w*3:c,d=j<nz?c+w*3:c,ax=qp[r]-qp[l],ay=qp[r+1]-qp[l+1],bz=qp[d+2]-qp[u+2],by=qp[d+1]-qp[u+1],X=-ay/ax,Z=-by/bz,q=1/Math.hypot(X,1,Z);qn[c]=X*q;qn[c+1]=q;qn[c+2]=Z*q}
 const g=quilt.geometry.attributes;g.position.needsUpdate=g.normal.needsUpdate=g.color.needsUpdate=true}
function pose(dt){const t=S.n,g=S.g,lost=g&&g.over===2,won=g&&g.over===1,play=!!g&&!g.over,q=cur(),k=q.k,go=S.move>=1,e=(k,v,r=9)=>S[k]=ease(S[k]??v,v,r,dt);
 e('hv',S.hz+(won?.12:0),5);e('top',won?EDGE-.42:EDGE,4);S.tint=play?k:-1;const e2=(o,n,v,r)=>o[n]=o[n]?[ease(o[n][0],v[0],r,dt),ease(o[n][1],v[1],r,dt)]:[...v];S.L.forEach((l,i)=>{e2(l,'V',l.K,i===2&&!go?6:16);e2(l,'W',l.F,i===2&&!go?6:18)});
 const lv=lost?S.lv=(S.lv||0)+dt:S.lv=0,out=lost?S.who||S.cats[0]:null,hop=go?0:Math.sin(Math.PI*ss(.08,.92,S.move)),br=calm?0:Math.sin(t*2)*.5+.5;
 QC=hop>.3?[]:S.cats.filter(c=>c.z>EDGE&&!(c===out&&lv>.5)).flatMap(c=>hits(c).filter(h=>h[2]>.42*c.s));cloth();
 cats.forEach((o,i)=>{const c=S.cats[i];o.visible=!!c;if(!c)return;const me=c===out,wk=c.wake=Math.max(0,c.wake-dt*1.3),p=POSES[c.p],pen=play&&c===S.who?S.pen:0,tw=S.st==='warn'&&c===S.tc&&!calm?Math.sin(t*30)*.025:0,fl=me?Math.max(0,lv-.5):0,sd=c.x>=0?1:-1,b2=calm?0:Math.sin(t*2+i*1.3)*.5+.5,low=c.isNew?ss(3.2,2.3,Math.abs(c.x))-1:0,ph=c.isNew&&!calm?Math.abs(Math.sin(S.move*Math.PI*2)):hop;
  o.B.forEach((m,j)=>m.visible=j===c.p);o.position.set(c.x+c.ox+tw+sd*fl*4.2,(c.z<EDGE?.18+.36*ss(-2,-2.4,c.z):.2)+low*1.1+ph*.65+pen*.6+(me&&!calm?Math.abs(Math.sin(fl*7))*.6-ss(.35,.7,fl)*1.2:0),c.z+fl*.6);o.rotation.set(0,c.r+(me?ss(.4,.8,lv)*sd*1.1:0),(c.isNew?0:hop*Math.sin(S.move*Math.PI*2)*.35)+c.ox*-.5+(wk>.2&&!calm?Math.sin(t*22)*.03*wk:0));o.scale.set(c.s*(1-pen*.25),c.s*(1+b2*.03+pen*.4),c.s*(1-pen*.1));
  const aw=me||c.isNew||wk>.15;c.up=ease(c.up,me||c.isNew?1:wk>.15?.5:0,10,dt);o.h.position.set(p.head[0],.42+c.up*.3+b2*.012,p.head[1]);o.k.g.rotation.set(-.95+c.up*.25,-c.r*.35,wk>.15&&!calm?Math.sin(t*13)*.09:0);o.k.face({shut:!aw,wide:wk>.6,mouth:wk>.8||me&&lv<.6?1:0,anger:me?.7:0,lx:0,ly:-.4,sq:tw*.6});
  c.bs=ease(c.bs,!aw&&go&&!(S.st==='warn'&&c===S.tc)?.06+.14*b2:0,8,dt);o.bub.visible=c.bs>.03&&!aw;o.bub.scale.setScalar(Math.max(.001,c.bs));o.bub.position.set(.1+c.bs*.7,-.2+c.bs*.3,1.05+c.bs*.5)});
 // 사람: 몸통, 머리, 두 팔
 const o=S.L[2],Hv=[0,S.hv];bendMesh(torso,Hv,o.V,o.W,.3);const th=Math.atan2(o.W[0]-o.V[0],o.V[1]-o.W[1]);girl.position.set(o.W[0],.74+br*.012,o.W[1]);girl.rotation.y=-th+(calm?0:Math.sin(t*1.3)*.02);const f=won?1:play&&S.pen>.015||lost?2:!go?1:0;faces.forEach((m,i)=>m.visible=i===f);
 arms.forEach((m,i)=>{const l=S.L[3+i],R=shoulder(o.V,o.W,i?1:-1);bendMesh(m,R,l.V,l.W,0)});
 // 발바닥과 지금 차례 고리
 marks.forEach((m,i)=>{const l=S.L[i],[x,z]=l.W,[a,b]=l.V,s=e('m'+i,S.on===i?1.35:play&&go&&k===i?1.2:.95,14);m.position.set(x,Hq(x,z)+.03,z);m.rotation.set(0,Math.atan2(x-a,z-b)*.5+(calm?0:Math.sin(t*5+i)*.04),0);m.scale.set(1.15*s,1.2,-1.15*s);m.visible=!won});
 rings.forEach((m,i)=>{const l=S.L[i],my=play&&go&&i===k;m.visible=my;if(my){const u=calm?.5:t*1.1%1;m.position.set(l.W[0],surf(l.W[0],l.W[1])+.3,l.W[1]);m.scale.setScalar(.8+.35*u);m.material.opacity=.95*(1-u*u)}});
 goals.forEach((m,i)=>{const my=play&&go&&i===k;m.visible=my;if(!my)return;const[x,z]=q.F;m.position.set(x,surf(x,z)+.08,z);m.scale.setScalar(1.05+(calm?0:Math.sin(t*5)*.07))});
 // 점선과 시범 손: 처음 움직여 보는 곳이거나 오래 헤맬 때
 const Y=q.way,F=S.L[k].F,at=v=>{const i=Math.floor(v),a=Y[i],b=Y[Math.min(Y.length-1,i+1)],f=v-i;return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]},show=play&&go&&(!S.known[k]||S.idle>HELP);let st=0,bd=9;Y.forEach((p,i)=>{const d=Math.hypot(p[0]-F[0],p[1]-F[1]);if(d<=bd){bd=d;st=i}});const rr=k===2?.6:.3;
 dots.forEach((m,i)=>{const u=(i+(calm?.5:t*1.5%1))/dots.length,[x,z]=at(st+u*(Y.length-1-st));m.visible=show&&Math.hypot(x-F[0],z-F[1])>rr&&Math.hypot(x-q.F[0],z-q.F[1])>rr+.12;m.material.color.set(COL[k]);m.position.set(x,surf(x,z)+.4,z)});
 const gd=play&&go&&!S.known[k]&&!PT.down&&(S.used<.1||S.idle>2);guide.visible=gd;if(gd){const c=t*.42%1,[x,z]=at(ss(.12,.8,c)*(Y.length-1));guide.position.set(x,1.3+.35*(1-ss(0,.1,c)+ss(.86,.98,c)),z+.62)}}
addEventListener('keydown',e=>{const k={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d'}[e.code];if(k&&S&&S.g&&document.getElementById('rest').hidden){e.preventDefault();keys[k]=1}});addEventListener('keyup',e=>{const k={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d'}[e.code];if(k)keys[k]=0});
