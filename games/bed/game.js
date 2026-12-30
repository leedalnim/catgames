/* 이불 속으로 쏙: 열면 바로 시작하는 한 판짜리 게임.
   침대에서 자는 고양이를 밀지 않고, 이불 밑의 내 발을 끌어 같은 색 동그라미에 넣습니다. 무릎은 고양이를 피해 저절로 굽습니다.
   한 번에 한 발만 움직입니다(S.turn: 0 분홍, 1 초록). 두 발을 다 넣으면 몸이 이불 속으로 내려가고 고양이는 자리를 옮깁니다. N번 하면 끝.
   화면 아무 데나 잡고 끌어도 되므로 손가락이 발을 가리지 않습니다. 처음에는 손이 나와 시범을 보이고, EASY번째까지는 점선으로 길을 알려 줍니다.
   동그라미는 plan()이 갈 수 있는 길이 있는 자리만 골라 놓으므로 못 푸는 판은 나오지 않습니다.
   DRAIN 1초마다 줄어드는 잠, PUSH 고양이를 밀 때 1초마다 줄어드는 잠, HIT 처음 닿을 때 줄어드는 잠 */
const{T,rnd,clamp,ss,ease,calm,clay,blob,add,PT,pop,say,E,L,Tri,tube,melt,hex,mix,furOf}=Kit,CAT=Kit.CATS.cheese;
const N=6,EASY=2,HELP=5,DRAIN=1.1,PUSH=16,HIT=12,L1=1.5,L2=1.45,R1=.27,R2=.25,HX=.34,EDGE=-1.55,END=3.4,W=2.25,FEET=['#ff9db2','#7fd0b4'],hipZ=i=>-1.25+i*.13,TAU=Math.PI*2;
// 고양이가 눕는 모양 셋. hit은 닿는 동그라미들 [x, z, 반지름]
const POSES=[
 {hit:[[0,-.12,.7],[.06,.62,.5]],head:[.06,.66],P:()=>[E([0,.3,-.15],[.74,.42,.68]),E([-.3,.24,.38],[.36,.26,.32],{k:.3}),...tube([[.5,.2,-.6],[.86,.2,-.1],[.7,.2,.42],[.36,.18,.62]],.15,.12)]},
 {hit:[[0,-.72,.5],[0,-.15,.46],[0,.4,.44],[-.04,1.0,.48],[.66,.32,.2],[.68,-.78,.2]],head:[-.04,1.02],P:()=>[E([0,.3,-.72],[.5,.42,.5]),E([0,.29,-.1],[.45,.38,.75],{k:.3}),E([0,.28,.42],[.43,.36,.42],{k:.3}),L([.2,.16,.46],[.74,.14,.36],.15,.14,{k:.12}),L([.2,.16,.16],[.72,.14,.04],.15,.14,{k:.1}),L([.25,.18,-.66],[.8,.14,-.62],.18,.15,{k:.12}),L([.2,.18,-.9],[.74,.14,-1.02],.18,.15,{k:.1}),...tube([[0,.22,-1.1],[-.22,.18,-1.45],[-.55,.17,-1.5]],.13,.11)]},
 {hit:[[0,-.45,.52],[0,.1,.48],[0,.72,.48],[.62,.3,.19],[-.62,.3,.19],[.66,-.72,.19],[-.66,-.72,.19]],head:[0,.74],P:()=>[E([0,.28,-.42],[.54,.4,.56]),E([0,.27,.14],[.46,.36,.5],{k:.3}),...[-1,1].flatMap(s=>[L([s*.25,.16,.2],[s*.7,.13,.36],.16,.15,{k:.12}),L([s*.3,.17,-.6],[s*.74,.13,-.82],.19,.16,{k:.12})]),...tube([[0,.2,-.9],[.1,.17,-1.25],[-.08,.16,-1.55]],.13,.11)]}];
let S=null,quilt,qp,qn,qc,cat,bodies,girl,torso,arms,faces,marks,goals,dots,guide,keys={};
Kit.start({id:'bed',direct:true,bright:.97,title:'이불 속으로 쏙',how:'화면을 끌면 이불 밑의 발이 움직여요. 고양이를 밀지 않고 같은 색 동그라미에 넣으세요. 키보드는 화살표.',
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
  add(sc,blob(1.5,.34,.78,54,26,box(3.2)),M('#fff1f4',2,{bump:.5}),0,.3,-3.02);
  // 넓은 화면에서 보이는 협탁과 슬리퍼
  {const t=add(sc,blob(.85,.5,.8,44,24,box(6)),M('#f0c79c',2,{bump:.5}),4.0,-.7,-2.7);const l=new T.Group();l.position.set(4,.0,-2.7);sc.add(l);add(l,melt([E([0,0,0],[.3,.12,.3]),L([0,0,0],[0,.4,0],.07,.07),E([0,.72,0],[.5,.4,.5],{k:.05,col:'#ffe3a0'})],{step:.05,paint:()=>hex('#fff6e9')}),V());for(const s of[-1,1]){const g=add(sc,melt([E([0,.05,0],[.24,.1,.46]),E([0,.16,.16],[.26,.2,.3],{k:.08,col:'#ff9db2'}),E([0,.16,-.12],[.17,.14,.24],{sub:1,k:.05})],{step:.04,paint:()=>hex('#ffd9df')}),V(),-3.5+s*.32,-1.05,.7);g.rotation.y=.25+s*.12}}
  // 이불: 다리 모양을 따라 매 순간 솟아오르는 천
  const nx=68,nz=88,g=new T.BufferGeometry(),ix=[];qp=new Float32Array((nx+1)*(nz+1)*3);qn=new Float32Array(qp.length);qc=new Float32Array(qp.length);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;ix.push(a,b,a+1,a+1,b,b+1)}g.setIndex(ix);g.setAttribute('position',new T.BufferAttribute(qp,3));g.setAttribute('normal',new T.BufferAttribute(qn,3));g.setAttribute('color',new T.BufferAttribute(qc,3));
  const qm=clay(2,{vertexColors:true,bump:.5,side:T.DoubleSide,coat:'vec2 q=p.xz/.76;vec2 c=floor(q);float o=mod(c.x+c.y,2.);vec2 f=abs(fract(q)-.5);return o*smoothstep(.5,.485,max(f.x,f.y));',coat2:'vec2 q=p.xz/.76;vec2 f=abs(fract(q)-.5);float d=.5-max(f.x,f.y),a=f.x>f.y?p.z:p.x;return .75*smoothstep(.052,.04,d)*smoothstep(.022,.034,d)*smoothstep(.2,.35,abs(fract(a*7.)-.5));'});qm.userData.coat.value.set(1.33,1.13,.99);qm.userData.coat2.value.set(1.36,1.16,1.03);
  quilt=add(sc,g,qm);quilt.frustumCulled=false;quilt.nx=nx;quilt.nz=nz;quilt.top=EDGE;
  // 이불을 덮고 눕는 사람
  girl=new T.Group();sc.add(girl);const hair='#8a5a48',sk=hex('#ffdccb'),ck=hex('#ff9d95'),hd=new T.Group();girl.add(hd);girl.head=hd;hd.scale.setScalar(.66);hd.position.set(0,.72,-1.92);hd.rotation.set(-Math.PI/2+.5,0,0);
  add(hd,melt([E([0,.35,0],[.86,.92,.86]),E([0,.1,.35],[.62,.55,.5],{k:.3}),...[-1,1].map(s=>E([s*.36,.02,.55],[.26,.22,.24],{k:.16})),E([0,.2,.86],[.1,.085,.1],{k:.08}),E([0,.62,-.22],[1.02,.96,.98],{k:.03,col:hair}),E([0,1.0,.32],[.78,.42,.62],{k:.12,col:hair}),E([-.82,.25,-.05],[.27,.62,.42],{k:.12,col:hair}),E([.82,.25,-.05],[.27,.62,.42],{k:.12,col:hair}),E([0,1.72,-.1],[.4,.38,.4],{k:.05,col:hair})],{step:.07,shade:.7,paint:(x,y,z)=>mix(sk,ck,z>.3?.55*ss(1.2,.2,Math.hypot((Math.abs(x)-.42)/.2,(y-.08)/.14)):0)}),clay(2,{vertexColors:true,bump:.15}));
  const dk=()=>clay(2,{color:'#4a2f2a',bump:0});faces=[0,1,2].map(k=>{const f=new T.Group();hd.add(f);for(const s of[-1,1]){if(k===0)add(f,blob(.075,.095,.05,16,12),dk(),s*.33,.38,.84,false);else if(k===1)add(f,Kit.stick([[-.1,-.02,0],[0,.045,.02],[.1,-.02,0]],.026),dk(),s*.33,.38,.86,false);else add(f,blob(.1,.12,.05,16,12),dk(),s*.33,.4,.84,false)}add(f,blob(k===2?.1:.05,k===2?.09:.04,.04,14,10),clay(2,{color:'#c2586e',bump:0}),0,-.11,.84,false);return f});
  add(girl,melt([E([0,.3,-1.0],[.72,.36,.46]),L([0,.28,-1.0],[0,.26,.1],.44,.42,{k:.3}),E([0,.36,-1.32],[.36,.2,.18],{k:.12,col:'#fff6e9'})],{step:.08,paint:()=>hex('#ffe3a0')}),V());
  arms=[-1,1].map(s=>{const a=new T.Group();sc.add(a);add(a,melt([L([0,0,0],[s*.16,-.06,-.75],.2,.23,{col:'#ffe3a0'}),E([s*-.02,.03,.16],[.2,.16,.2],{k:.05,col:'#ffdccb'}),L([s*-.12,.03,.14],[s*-.2,.02,.26],.07,.065,{k:.06,col:'#ffdccb'})],{step:.045,paint:()=>hex('#ffe3a0')}),V());return a});
  // 고양이
  cat=new T.Group();sc.add(cat);const F=hex(CAT.fur),tip=hex(CAT.tip);bodies=POSES.map(q=>{const m=add(cat,melt(q.P(),{step:.055,paint:(x,y,z)=>F}),furOf(CAT));m.visible=false;return m});
  const k=Kit.makeCat({mouths:[0,1]});k.dress(CAT);const hd2=new T.Group();hd2.scale.setScalar(.54);hd2.add(k.g);cat.add(hd2);cat.k=k;cat.h=hd2;cat.bub=add(k.g,blob(1,1,1,24,18),new T.MeshPhongMaterial({color:'#bfe6fb',transparent:true,opacity:.55,shininess:160,specular:'#ffffff',emissive:'#5a8fb0',emissiveIntensity:.2,depthWrite:false}),.1,-.2,1.1,false);
  // 발과 무릎 표시(잡는 곳), 발바닥 자리
  const print=()=>{const P=[E([0,0,.17],[.115,.05,.13]),E([0,0,-.06],[.17,.05,.13],{k:.14})];[-.185,-.1,-.005,.09,.18].forEach((x,i)=>P.push(E([x,0,[-.185,-.235,-.25,-.232,-.18][i]],[.05,.05,.062],{k:.012})));return melt(P,{step:.02,paint:()=>hex('#fff')})},pg=print();
  marks=[0,1].map(i=>{const f=add(sc,pg,M(FEET[i],2,{gloss:1.6,bump:.2}));f.rotation.order='YXZ';f.castShadow=false;f.scale.set(1.15,1.2,-1.15);f.material.side=T.DoubleSide;return{f}});
  dots=Array.from({length:14},()=>{const m=new T.Mesh(new T.CircleGeometry(.06,16).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#fff',transparent:true,depthTest:false}));m.renderOrder=3;sc.add(m);return m});
  guide=new T.Group();sc.add(guide);{const h=Kit.makeHand(M('#8fb8ea'));h.rotation.x=Math.PI/2-.3;h.scale.setScalar(.8);guide.add(h);h.traverse(o=>{o.castShadow=false})}
  goals=[0,1].map(i=>{const o=new T.Group();sc.add(o);const m=new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.95,depthTest:false}),c=new T.MeshBasicMaterial({color:FEET[i],transparent:true,opacity:.95,depthTest:false});o.a=new T.Mesh(new T.RingGeometry(.4,.47,44).rotateX(-Math.PI/2),c);o.b=new T.Mesh(new T.CircleGeometry(.4,44).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#fffdf2',transparent:true,opacity:.5,depthTest:false}));o.c=new T.Mesh(pg,c);o.c.scale.set(1.05,.1,-1.05);c.side=T.DoubleSide;o.add(o.b,o.a,o.c);o.b.renderOrder=2;o.a.renderOrder=3;o.c.renderOrder=3;return o})},
 enter(i,g){S={g,n:0,done:0,st:'nap',t:3.4,hz:hipZ(0),legs:[{a:-.95,b:1.95},{a:.95,b:-1.95}],turn:0,busy:0,shown:0,idle:0,hold:0,grab:null,touch:0,hits:0,clean:1,row:0,best:0,cx:0,cz:1.62,cr:.2,ox:0,pose:0,side:1,wake:0,move:1,near:9,pen:0,top:EDGE};if(!S.legs[0].K)S.legs.forEach((l,k)=>fk(l,k));plan(true);S.cx=S.to.x;S.cz=S.to.z;S.cr=S.to.r;S.pose=S.to.p;S.move=1;if(g)ask();pose(.016)},
 press(){grab()},idle(){},
 step(dt,g){S.n+=dt;S.t-=dt;if(!g.over&&S.done>0)Kit.tire(DRAIN*dt);nap(dt,g);drag(dt,g);rules(dt,g);pose(dt)},
 result(g,w){return{title:w?(S.hits?'이불 속으로 쏙!':'고양이도 몰랐다냥!'):'고양이가 내려가 버렸어요',nums:[['구부린 자세',S.done],['연속 성공',S.best],['건드림',S.hits]],line:w?'이제 아침까지 이 자세로 자야 해요…':'침대는 넓어졌는데 마음이 허전해요.'}}
});
/* ---------- 다리: 엉덩이(H)에서 무릎(K), 발(F)까지. a 허벅지 방향, b 무릎 굽힘 ---------- */
const hip=k=>[k?HX:-HX,S.hz];
function fk(l,k){const[hx,hz]=hip(k);l.K=[hx+L1*Math.sin(l.a),hz+L1*Math.cos(l.a)];l.F=[l.K[0]+L2*Math.sin(l.a+l.b),l.K[1]+L2*Math.cos(l.a+l.b)]}
const wrap=a=>a>Math.PI?a-TAU:a<-Math.PI?a+TAU:a;
function setAB(l,k,a,b){l.a=clamp(a,-1.72,1.72);l.b=clamp(b,-2.55,2.55);fk(l,k);
 // 침대 밖으로는 나가지 않게
 for(let i=0;i<12;i++){if(Math.abs(l.K[0])>1.86)l.a-=Math.sign(l.K[0])*.03;else if(Math.abs(l.F[0])>1.88)l.b-=Math.sign(l.F[0])*.03*Math.sign(Math.cos(l.a+l.b)||1);else break;fk(l,k)}}
// 발을 끌면 무릎이 따라 굽고(굽는 쪽은 그대로), 무릎을 끌면 발이 따라옵니다
function toFoot(l,k,x,z){const[hx,hz]=hip(k),dx=x-hx,dz=z-hz,d=clamp(Math.hypot(dx,dz),.62,L1+L2-.012),t=Math.atan2(dx,dz),c=Math.acos(clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1)),e=Math.acos(clamp((L1*L1+L2*L2-d*d)/(2*L1*L2),-1,1)),s=l.b>=0?-1:1;setAB(l,k,wrap(t+s*c),-s*(Math.PI-e))}
function toKnee(l,k,x,z){const[hx,hz]=hip(k),F=l.F,a=clamp(Math.atan2(x-hx,z-hz),-1.72,1.72),K=[hx+L1*Math.sin(a),hz+L1*Math.cos(a)];setAB(l,k,a,wrap(Math.atan2(F[0]-K[0],F[1]-K[1])-a))}
const segd=(x,z,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],h=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v),0,1);return Math.hypot(x-a[0]-h*u,z-a[1]-h*v)};
const hits=(x,z,r,p)=>{const c=Math.cos(r),s=Math.sin(r);return POSES[p].hit.map(([a,b,q])=>[x+a*c+b*s,z-a*s+b*c,q])};
const gapOf=(H,K,F,C)=>{let m=9;for(const[x,z,r]of C)m=Math.min(m,segd(x,z,H,K)-R1-r,segd(x,z,K,F)-R2-r);return m};
/* ---------- 자리 정하기: 다리가 지나갈 길이 있는 곳만 ---------- */
const NA=35,NB=41,A=i=>-1.68+i*3.36/(NA-1),B=j=>-2.5+j*5/(NB-1);
// 지금 자세에서 고양이를 안 건드리고 갈 수 있는 모든 자세
function reach(k,C,hz){const H=[k?HX:-HX,hz],l=S.legs[k],G=new Float32Array(NA*NB),P=new Int32Array(NA*NB).fill(-2),pt=(i,j)=>{const a=A(i),b=B(j),K=[H[0]+L1*Math.sin(a),H[1]+L1*Math.cos(a)];return[K,[K[0]+L2*Math.sin(a+b),K[1]+L2*Math.cos(a+b)]]};
 for(let i=0;i<NA;i++)for(let j=0;j<NB;j++){const[K,F]=pt(i,j);G[i*NB+j]=Math.abs(K[0])>1.84||Math.abs(F[0])>1.8||F[1]>3||F[1]<hz+.3?-1:gapOf(H,K,F,C)}
 const si=Math.round(clamp((l.a+1.68)/3.36*(NA-1),0,NA-1)),sj=Math.round(clamp((l.b+2.5)/5*(NB-1),0,NB-1));let s=-1,bd=9;for(let i=si-2;i<=si+2;i++)for(let j=sj-2;j<=sj+2;j++)if(i>=0&&j>=0&&i<NA&&j<NB&&G[i*NB+j]>.02){const d=Math.abs(i-si)+Math.abs(j-sj);if(d<bd){bd=d;s=i*NB+j}}
 if(s<0)return null;const Q=[s],D=new Int32Array(NA*NB);P[s]=-1;for(let q=0;q<Q.length;q++){const c=Q[q],i=c/NB|0,j=c%NB;for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=i+x,v=j+y,n=u*NB+v;if(u<0||v<0||u>=NA||v>=NB||P[n]!==-2||G[n]<.03)continue;P[n]=c;D[n]=D[c]+1;Q.push(n)}}
 return{Q,G,P,D,pt}}
function plan(first){const hz=hipZ(S.done);let best=null;for(let n=0;n<90;n++){const p=first?0:Math.random()*3|0,x=first?rnd(-.15,.15):rnd(-1.05,1.05),z=first?1.72:rnd(hz+1.15,2.35),r=first?rnd(-.3,.3):rnd(-1.35,1.35),C=hits(x,z,r,p);if(C.some(c=>Math.abs(c[0])+c[2]>2.1||c[1]+c[2]>3.15||c[1]-c[2]<hz+.45))continue;if(!first&&Math.hypot(x-S.cx,z-S.cz)<.5&&n<60)continue;
  const R=[0,1].map(k=>reach(k,C,hz));if(!R[0]||!R[1])continue;
  // 발을 충분히 옮겨야 하고, 무릎을 굽혀야 하는 자리를 고릅니다
  const T0=R.map((q,k)=>q.Q.filter(c=>q.G[c]>.085&&q.D[c]>=(first?6:8)&&Math.abs(B(c%NB))>(first?.35:.75)).map(c=>({c,F:q.pt(c/NB|0,c%NB)[1]})).filter(o=>o.F[1]>hz+.75&&Math.hypot(o.F[0]-S.legs[k].F[0],o.F[1]-S.legs[k].F[1])>(first?.6:.75)));if(!T0[0].length||!T0[1].length)continue;
  for(let m=0;m<24;m++){const a=T0[0][Math.random()*T0[0].length|0],b=T0[1][Math.random()*T0[1].length|0],d=Math.hypot(a.F[0]-b.F[0],a.F[1]-b.F[1]);if(d<.8||a.F[0]>b.F[0]-.15&&m<20)continue;
   // 고양이 가까이 붙은 자리일수록 재미있습니다
   const near=o=>Math.min(...C.map(c=>Math.hypot(o.F[0]-c[0],o.F[1]-c[1])-c[2])),v=-near(a)-near(b)-(a.F[0]>b.F[0]?1.2:0)+(a.F[1]+b.F[1])*.38+rnd(0,.5);if(!best||v>best.v)best={v,x,z,r,p,goal:[a.F,b.F],way:[a.c,b.c],R}}
  if(best&&n>14)break}
 if(!best){const l=S.legs;best={x:S.cx,z:S.cz,r:S.cr,p:S.pose,goal:l.map(q=>[...q.F])}}
 S.way=best.R?best.way.map((c,k)=>{const o=[];for(let q=c;q>=0;q=best.R[k].P[q])o.unshift(best.R[k].pt(q/NB|0,q%NB)[1]);return o}):best.goal.map(q=>[q,q]);S.turn=0;S.busy=0;S.idle=0;S.used=0;S.from={x:S.cx,z:S.cz,r:S.cr,p:S.pose};S.to=best;S.goal=best.goal;S.move=0;S.hold=0;S.clean=1}
/* ---------- 조작 ---------- */
const onQ=()=>{const p=Kit.onPlane(PT.x,PT.y,new T.Vector3(0,1,0),.6);return p&&[p.x,p.z]};
const ask=()=>say(S.turn?'이번엔 초록 발! 초록 동그라미로 끌어요':'분홍 발을 분홍 동그라미로 끌어요');
// 아무 데나 잡아도 지금 차례인 발이 손가락을 따라 움직입니다
function grab(){if(!S||S.g&&S.g.over||S.move<1)return;const F=S.legs[S.turn].F,p=onQ();S.grab=p&&{x:F[0]-p[0],z:F[1]-p[1],k:S.turn};Kit.buzz(6)}
const gapL=k=>gapOf(hip(k),S.legs[k].K,S.legs[k].F,circles());
function drag(dt,g){if(!PT.down)S.grab=null;S.on=-1;if(g.over||S.move<1)return;const k=S.turn,l=S.legs[k];let x,z,on=0;if(S.grab&&S.grab.k===k){const p=onQ();if(p){on=1;x=p[0]+S.grab.x;z=p[1]+S.grab.z}}else{const u=(keys.r||0)-(keys.l||0),v=(keys.d||0)-(keys.u||0);if(u||v){on=1;x=l.F[0]+u*dt*20;z=l.F[1]+v*dt*20}}
 S.idle+=dt;if(!on)return;S.on=k;const dx=x-l.F[0],dz=z-l.F[1],d=Math.hypot(dx,dz);if(d<.002)return;const m=Math.min(d,(S.grab?5.2:2.2)*(S.pen>.1?.35:1)*dt,d*(1-Math.exp(-22*dt))+.001);
 S.used+=m;toFoot(l,k,l.F[0]+dx/d*m,l.F[1]+dz/d*m);bend(l,k);S.rub=(S.rub||0)+m;if(S.rub>.42){S.rub=0;Kit.noise(.12,rnd(900,1500),.07,.7)}}
// 무릎이 고양이에 닿으려 하면 반대쪽으로 굽힙니다
function bend(l,k){const g0=gapL(k);if(g0>.03)return;const a=l.a,b=l.b,F=[...l.F];l.b=-b;toFoot(l,k,F[0],F[1]);if(Math.hypot(l.F[0]-F[0],l.F[1]-F[1])>.06||gapL(k)<g0+.05){l.a=a;l.b=b;fk(l,k)}}
/* ---------- 고양이의 잠과 규칙 ---------- */
function nap(dt,g){if(g.over)return;if(S.move<1){S.move=Math.min(1,S.move+dt/.95);const o=S.from,t=S.to,u=ss(.1,.9,S.move);S.cx=o.x+(t.x-o.x)*u;S.cz=o.z+(t.z-o.z)*u;S.cr=o.r+(t.r-o.r)*u;if(S.move>.5)S.pose=t.p;if(S.move>=1){S.st='nap';S.t=rnd(3,4.6)}return}
 // 잠결에 옆으로 꿈지럭. 움직이기 전에 늘 먼저 꿈틀합니다
 if(S.st==='nap'&&S.t<=0&&S.done>=EASY&&S.hold<=0){S.st='warn';S.t=1.25;S.side=S.cx>.55?-1:S.cx<-.55?1:Math.random()<.5?-1:1;Kit.tone([300,390],.14,.12,'triangle');say(S.side<0?'왼쪽으로 꿈지럭거리려나 봐요':'오른쪽으로 꿈지럭거리려나 봐요')}
 else if(S.st==='warn'&&S.t<=0){S.st='toss';S.t=2;Kit.sfx.purr();pop('꿈지럭~',[S.cx,1.3,S.cz],'snore')}
 else if(S.st==='toss'&&S.t<=0){S.st='nap';S.t=rnd(4,6);ask()}
 S.ox=ease(S.ox,S.st==='toss'?S.side*.24:0,S.st==='toss'?4:3,dt)}
const circles=()=>hits(S.cx+S.ox,S.cz,S.cr,S.pose);
function rules(dt,g){if(g.over)return;if(S.move<1){S.pen=0;return}const k=S.turn,l=S.legs[k];if(S.st==='toss')bend(l,k);S.near=gapL(k);S.pen=S.used>.1?Math.max(0,-S.near):0;
 if(S.pen>.015){if(S.touch<=0){S.hits++;S.clean=0;S.row=0;Kit.tire(HIT);Kit.sfx.huh();Kit.buzz([25,20,30]);pop('냥?',[S.cx,1.3,S.cz],'bad');say('고양이를 밀었어요! 옆으로 돌아가요')}S.touch=.55;S.wake=1;Kit.tire(PUSH*dt)}else{if(S.touch>0&&S.touch-dt<=0)ask();S.touch-=dt}
 const ok=S['ok'+k]=Math.hypot(l.F[0]-S.goal[k][0],l.F[1]-S.goal[k][1])<.3&&S.pen<=.015;if(!ok){S.hold=0;return}
 S.hold+=dt;if(S.hold<.18)return;S.hold=0;S.grab=null;S.idle=0;S.used=0;Kit.buzz(14);toFoot(l,k,S.goal[k][0],S.goal[k][1]);bend(l,k);
 if(!k){S.turn=1;Kit.sfx.pop();pop('쏙!',[l.F[0],1.1,l.F[1]],'heart');ask();return}
 S.done++;const c=S.clean;S.row=c?S.row+1:0;S.best=Math.max(S.best,S.row);g.score+=(c?220:130)+S.row*30;Kit.cheer(c?6:3);Kit.sfx.good();pop(c?(S.row>1?`말랑말랑! ${S.row}연속`:'유연하다!'):'쏙!',[0,1.2,-.4],c?'good':'');S.ox=0;
 if(S.done>=N){S.st='end';pop('이불 속으로 쏙!',[0,1.4,.6],'big');Kit.end(true)}else{S.st='nap';plan();Kit.sfx.purr();say(S.done===1?'고양이를 밀면 위쪽 막대가 줄어요':'고양이가 잠결에 데굴!');S.tell=1.9}}
/* ---------- 그리기 ---------- */
// 이불 높이: 바탕 + 누빈 칸의 볼록함 + 다리와 몸이 밀어 올린 만큼 - 고양이 무게
let QC=[],near0=0,near1=0;function bump(x,z){let s=0;near0=near1=9;for(let k=0;k<2;k++){const l=S.legs[k],H=[k?HX:-HX,S.hv],V=l.V||l.K,q=[[segd(x,z,H,V),.56,.58],[segd(x,z,V,l.F),.52,.53],[Math.hypot(x-V[0],z-V[1]),.6,.7],[Math.hypot(x-l.F[0],z-l.F[1]),.58,.7]];if(k)near1=Math.min(q[0][0],q[1][0]);else near0=Math.min(q[0][0],q[1][0]);for(const[d,r,h]of q)if(d<r){const u=1-d*d/r/r,v=h*u*u*(1.5-.5*u);s+=v*v*v*v}}
 const d=segd(x,z,[0,S.hv-1.2],[0,S.hv+.05]);if(d<1.05){const u=1-d*d/1.1025,v=.66*u*u*(1.5-.5*u);s+=v*v*v*v}return Math.sqrt(Math.sqrt(s))}
function Hq(x,z,b=bump(x,z)){const ex=Math.abs(x)/W,e=ex>.86?Math.pow((ex-.86)/.14,2):0,f=z>END-.4?Math.pow((z-END+.4)/.4,2):0;let y=.3-.5*e-.5*f+.055*Math.abs(Math.sin(Math.PI*x/.76)*Math.sin(Math.PI*z/.76))**.5+b*(1-.6*e)*(1-.5*f);for(const[a,c,r]of QC){const d=Math.hypot(x-a,z-c)/(r*1.35);if(d<1)y-=.16*(1-d*d)*(1-Math.min(1,b*2.2))}return y}
function cloth(){const{nx,nz}=quilt,w=nx+1,top=S.top;let n=0;for(let j=0;j<=nz;j++){const v=j/nz,z=top+(END-top)*v;for(let i=0;i<w;i++,n+=3){const x=(i/nx*2-1)*W,b=bump(x,z),roll=v<.045?1-v/.045:0;qp[n]=x*(1+.02*roll);qp[n+1]=Hq(x,z,b)+.1*Math.sin(Math.min(1,v/.07)*Math.PI)-.3*roll*roll;qp[n+2]=z;const o=ss(0,.42,b),e=b>0?Math.exp(-(((b-.1)/.12)**2)):0;qc[n]=.76+.19*o-.05*e;qc[n+1]=.80+.14*o-.075*e;qc[n+2]=.92+.05*o-.04*e;const p=ss(.42,.2,near0)*(S.turn?.4:.85),m=ss(.42,.2,near1)*(S.turn?.85:.4);qc[n]*=(1+.12*p)*(1-.36*m);qc[n+1]*=(1-.34*p)*(1+.04*m);qc[n+2]*=(1-.24*p)*(1-.14*m)}}
 for(let j=0;j<=nz;j++)for(let i=0;i<w;i++){const c=(j*w+i)*3,l=i?c-3:c,r=i<nx?c+3:c,u=j?c-w*3:c,d=j<nz?c+w*3:c,ax=qp[r]-qp[l],ay=qp[r+1]-qp[l+1],bz=qp[d+2]-qp[u+2],by=qp[d+1]-qp[u+1],X=-ay/ax,Z=-by/bz,q=1/Math.hypot(X,1,Z);qn[c]=X*q;qn[c+1]=q;qn[c+2]=Z*q}
 const g=quilt.geometry.attributes;g.position.needsUpdate=g.normal.needsUpdate=g.color.needsUpdate=true}
function pose(dt){const t=S.n,g=S.g,lost=g&&g.over===2,won=g&&g.over===1,e=(k,v,r=9)=>S[k]=ease(S[k]??v,v,r,dt);
 // 몸이 이불 속으로 내려갑니다. 발은 그 자리에, 무릎만 더 굽습니다
 const hz=hipZ(Math.min(S.done,N));e('hv',hz+(won?.12:0),5);if(Math.abs(S.hz-hz)>1e-4){const F=S.legs.map(l=>[...l.F]);S.hz=Math.abs(S.hz-hz)<.004?hz:ease(S.hz,hz,5,dt);S.legs.forEach((l,k)=>toFoot(l,k,F[k][0],F[k][1]))}
 e('top',won?EDGE-.42:EDGE,4);const lv=lost?S.lv=(S.lv||0)+dt:S.lv=0,hop=S.move<1?Math.sin(Math.PI*ss(.1,.9,S.move)):0,wk=S.wake=Math.max(0,S.wake-dt*1.3);
 S.legs.forEach(l=>{l.V=l.V?[ease(l.V[0],l.K[0],16,dt),ease(l.V[1],l.K[1],16,dt)]:[...l.K]});if(S.tell>0&&(S.tell-=dt)<=0&&g&&!g.over)ask();
 const C=QC=lost&&lv>.5?[]:S.move<1&&hop>.3?[]:circles();cloth();
 const br=calm?0:Math.sin(t*2)*.5+.5,tw=S.st==='warn'&&!calm?Math.sin(t*30)*.025:0,go=Math.max(0,lv-.5),sd=S.cx>=0?1:-1,q=POSES[S.pose];
 bodies.forEach((m,i)=>m.visible=i===S.pose);cat.position.set(S.cx+S.ox+tw+sd*go*4.2,.2+hop*.7+S.pen*.6+(lost&&!calm?Math.abs(Math.sin(go*7))*.6-ss(.35,.7,go)*1.2:0),S.cz+go*.6);cat.rotation.set(0,S.cr+(lost?ss(.4,.8,lv)*sd*1.1:0),hop*Math.sin(S.move*Math.PI*2)*.35+S.ox*-.5+(wk>.2&&!calm?Math.sin(t*22)*.03*wk:0));cat.scale.set(1-S.pen*.25,1+br*.03+S.pen*.4,1-S.pen*.1);
 const up=e('up',lost?1:wk>.15?.5:0,10),k=cat.k;cat.h.position.set(q.head[0],.42+up*.3+br*.012,q.head[1]);k.g.rotation.set(-.95+up*.25,-S.cr*.35,-S.cr*.0+(wk>.15&&!calm?Math.sin(t*13)*.09:0));k.face({shut:!(wk>.15||lost),wide:wk>.6,mouth:wk>.8||lost&&lv<.6?1:0,anger:lost?.7:0,lx:0,ly:-.4,sq:tw*.6});
 const bs=e('bs',S.st!=='warn'&&!lost&&wk<=.05&&S.move>=1?.06+.14*br:0,8);cat.bub.visible=bs>.03&&wk<=.05;cat.bub.scale.setScalar(Math.max(.001,bs));cat.bub.position.set(.1+bs*.7,-.2+bs*.3,1.05+bs*.5);
 // 사람
 girl.position.set(0,0,S.hv);girl.head.rotation.z=calm?0:Math.sin(t*1.3)*.03;girl.head.rotation.y=clamp(S.cx*.12,-.15,.15);girl.head.position.y=.72+br*.012;const f=won?1:S.pen>.015||lost?2:S.move<1?1:0;faces.forEach((o,i)=>o.visible=i===f);
 arms.forEach((a,i)=>{const s=i?1:-1;a.position.set(s*.62,.72+(calm?0:Math.sin(t*2)*.01),S.top+.1);a.scale.z=clamp((S.top-(S.hv-1.2))/.7,.55,1.2)});
 // 표시
 const play=g&&!g.over;
 marks.forEach((m,i)=>{const l=S.legs[i],my=play&&S.turn===i&&S.move>=1,[x,z]=l.F,[a,b]=l.V,dir=Math.atan2(x-a,z-b),s=e('m'+i,S.on===i?1.4:my?1.2+(calm?0:Math.sin(t*6)*.09):.95,14);m.f.position.set(x,Hq(x,z)+.03,z);m.f.rotation.set(0,dir*.5+(calm?0:Math.sin(t*5+i)*.04),0);m.f.scale.set(1.15*s,1.2,-1.15*s);m.f.visible=!won});
 goals.forEach((o,i)=>{const[x,z]=S.goal[i],my=!!play&&S.turn===i&&S.move>.7;o.visible=my;const s=e('g'+i,my?1.12+(calm?0:Math.sin(t*5)*.08):0,12);o.position.set(x,Hq(x,z)+.05,z);o.scale.setScalar(Math.max(.001,s))});
 // 길을 알려 주는 점선: 처음 몇 번, 그리고 오래 헤맬 때
 const W=S.way[S.turn],F=S.legs[S.turn].F,show=play&&S.move>=1&&(S.done<EASY||S.idle>HELP);let st=0,bd=9;W.forEach((p,i)=>{const d=Math.hypot(p[0]-F[0],p[1]-F[1]);if(d<=bd){bd=d;st=i}});dots.forEach((m,i)=>{const u=(i+(calm?.5:t*1.5%1))/dots.length,q=st+u*(W.length-1-st),a=W[Math.floor(q)],b=W[Math.min(W.length-1,Math.floor(q)+1)],f=q%1,x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f;m.visible=!!show&&Math.hypot(x-F[0],z-F[1])>.3&&Math.hypot(x-S.goal[S.turn][0],z-S.goal[S.turn][1])>.42;m.material.color.set(FEET[S.turn]);m.position.set(x,Hq(x,z)+.06,z)});
 // 시범 손: 첫 발을 옮기기 전까지
 const gd=play&&S.done===0&&S.move>=1&&!PT.down&&(S.turn===0||S.idle>1.6);guide.visible=!!gd;if(gd){const c=(S.n*.42)%1,u=ss(.12,.8,c),q=u*(W.length-1),a=W[Math.floor(q)],b=W[Math.min(W.length-1,Math.floor(q)+1)],f=q%1,x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f;guide.position.set(x,1.25+.35*(1-ss(0,.1,c)+ss(.86,.98,c)),z+.62)}}
addEventListener('keydown',e=>{const k={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d'}[e.code];if(k&&S&&S.g&&document.getElementById('rest').hidden){e.preventDefault();keys[k]=1}});addEventListener('keyup',e=>{const k={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d'}[e.code];if(k)keys[k]=0});
