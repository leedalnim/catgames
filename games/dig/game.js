/* 감자 고구마 캐기: 열면 바로 시작하는 한 판짜리 고양이 화장실 청소 게임.
   모래삽으로 파서 뜨고, 좌우로 살살 흔들어 모래를 털고, 봉투에 넣습니다. 감자는 세게 흔들면 부서집니다.
   다 치우면 다음 고양이가 들어와 새로 묻고 갑니다.
   오래 못 찾으면 모래가 꼼지락거리고(HINT 앞), 더 걸리면 얼굴을 빼꼼 내밉니다(HINT 뒤).
   FIRST 처음 묻혀 있는 감자와 고구마, MORE 고양이가 올 때마다 새로 생기는 수, DEEP 묻힌 깊이, RUSH 초당 인내심 감소 */
const{T,rnd,clamp,ss,ease,calm,clay,blob,puffy,add,curve,PT,pop,say}=Kit,TUX=Kit.CATS.kongi,VISITS=4;
const FIRST=['p','s','p','s','p','p'],MORE=2,DEEP=.2,RUSH=1.25,HINT=[5,9],STAGE={name:'화장실',cat:TUX,room:Kit.ROOM.day,light:Kit.LIGHT.day},TRAY='#a5d6b4',SAND='#e9d5b3';
const NX=56,NZ=90,W=2.04,D=3.3,CZ=0,TOPY=.5,BIN=new T.Vector3(1.42,1,-2.95),UP=new T.Vector3(0,1,0),o3=new T.Object3D(),GR=90;
let cat,body,arms,paws,tray,sand,sg,scoop,mound,bag,grains,S=null,tmpl={};
const sx=i=>(i/(NX-1)*2-1)*W,sz=j=>(j/(NZ-1)*2-1)*D+CZ,at=(x,z)=>{const i=clamp(Math.round((x/W+1)/2*(NX-1)),0,NX-1),j=clamp(Math.round(((z-CZ)/D+1)/2*(NZ-1)),0,NZ-1);return j*NX+i};
Kit.start({id:'dig',direct:true,reach:5.6,title:'감자 고구마 캐기',how:'모래 위를 끌어서 파고, 뜬 다음 좌우로 흔들어 모래를 털고, 봉투로 옮깁니다.',stages:[STAGE],center:[0,1.2,0],music:{bpm:92,key:294},sunAt:[-5,6.5,3],bright:.9,
 goal:g=>`봉투 ${S?S.got:0} / ${S?S.total:0}개`,
 // 위에서 내려다보며 모래가 화면을 거의 채우게
 view(w,h){const cam=Kit.cam,t=Math.tan(12*Math.PI/180),a=1.12,top=84,bt=64,ef=Math.max(200,h-top-bt),d=Math.max(7.1/2/t*h/ef,4.3/2/t/cam.aspect),vh=2*d*t,cy=(top-bt)/2*vh/h,U=[0,Math.cos(a),-Math.sin(a)];cam.position.set(0,.4+Math.sin(a)*d+U[1]*cy,-.1+Math.cos(a)*d+U[2]*cy);cam.lookAt(0,.4+U[1]*cy,-.1+U[2]*cy)},
 build(sc){const mt=clay(2);tray=mt;
  // 화장실: 둥근 테두리와 바닥
  const R=(x,z,r)=>{const s=new T.Shape();s.moveTo(-x+r,-z);s.lineTo(x-r,-z);s.quadraticCurveTo(x,-z,x,-z+r);s.lineTo(x,z-r);s.quadraticCurveTo(x,z,x-r,z);s.lineTo(-x+r,z);s.quadraticCurveTo(-x,z,-x,z-r);s.lineTo(-x,-z+r);s.quadraticCurveTo(-x,-z,-x+r,-z);return s},wall=R(W+.2,D+.2,.55);wall.holes.push(R(W-.01,D-.01,.42));
  const wg=new T.ExtrudeGeometry(wall,{depth:.95,bevelEnabled:true,bevelSize:.11,bevelThickness:.11,bevelSegments:8,curveSegments:16});wg.rotateX(Math.PI/2);add(sc,wg,mt,0,.92,CZ);
  sg=new T.PlaneGeometry(2,2,NX-1,NZ-1);sg.rotateX(-Math.PI/2);{const p=sg.attributes.position;for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)p.setXYZ(j*NX+i,sx(i),0,sz(j))}sand=add(sc,sg,clay(1));sand.castShadow=false;add(sc,new T.BoxGeometry(W*2,.05,D*2),clay(2,{color:'#cdb9a4'}),0,-.36,CZ,false);
  const mat=add(sc,blob(3.1,.12,4.9,40,12,puffy),clay(1,{color:'#f6dfc6'}),0,-.45,.5);mat.castShadow=false;
  // 모래삽: 앞쪽 살 사이로 모래가 빠집니다
  scoop=new T.Group();sc.add(scoop);{// 모래삽: 틀, 살, 손잡이가 이음새 없이 이어진 한 덩어리. 손잡이 끝은 발바닥처럼 동글게
   const{L,E,melt,hex,mix}=Kit,P=[],a=hex('#ffc94f'),b=hex('#ff9fb2'),l=(p,q,r,k=.05)=>P.push(L(p,q,r,r,{k}));for(let i=-2;i<=2;i++)l([i*.18,.03,-.46],[i*.18,.02,.34],.042,.05);l([-.44,.05,-.48],[.44,.05,-.48],.06);for(const s of[-1,1])l([s*.46,.12,-.46],[s*.45,.12,.34],.075,.08);l([-.44,.12,.38],[.44,.12,.38],.09,.1);P.push(L([0,.16,.4],[0,.42,.85],.12,.1,{k:.14}),L([0,.42,.85],[0,.54,1.4],.1,.12,{k:.08}),E([0,.55,1.52],[.19,.15,.18],{k:.1}));
   add(scoop,melt(P,{step:.045,paint:(x,y,z)=>mix(a,b,ss(1.12,1.24,z))}),clay(2,{vertexColors:true,bump:.4,gloss:1.4}))}
  mound=add(scoop,blob(.44,.26,.42,28,18),clay(1),0,.12,-.05,false);
  // 봉투
  // 비닐봉투: 통통한 몸통, 벌어진 입구, 손잡이 두 짝이 이어진 한 덩어리. 앞면이 보이게 뒤로 기대 세웁니다
  bag=new T.Group();bag.position.set(BIN.x+.02,1.05,BIN.z-.12);bag.rotation.set(-.62,-.12,-.06);sc.add(bag);{const{E,L,tube,melt,hex}=Kit,pk=hex('#f7a8b8'),wh=clay(2,{color:'#fff8ee',bump:.3});
   add(bag,melt([E([0,-.12,0],[.56,.52,.36]),E([-.3,-.42,.04],[.26,.2,.26],{k:.12}),E([.3,-.42,.04],[.26,.2,.26],{k:.12}),E([0,.36,0],[.47,.24,.27],{k:.16}),E([0,.6,.02],[.38,.32,.18],{k:.05,sub:1,col:'#cf6f88'}),...[-1,1].flatMap(q=>tube([[q*.47,.3,.02],[q*.5,.62,.02],[q*.46,.95,0],[q*.31,1.06,0],[q*.16,.95,.06],[q*.13,.62,.17],[q*.14,.32,.22]],.068,.068,16))],{step:.05,paint:()=>pk}),clay(2,{vertexColors:true,bump:.35,gloss:1.8}));
   // 앞면의 발바닥 무늬
   for(const[x,y,r]of[[0,-.2,.13],[-.17,-.03,.055],[-.06,.06,.06],[.07,.06,.06],[.18,-.03,.055]])add(bag,blob(r*1.15,r,.035,20,16),wh,x,y,.365-Math.abs(x)*.12,false);}
  // 기다리는 고양이
  cat=Kit.makeCat();cat.g.scale.setScalar(.8);body=new T.Group();sc.add(body);body.scale.setScalar(.47);body.add(cat.g);cat.g.position.set(0,1.62,.2);// 웅크린 몸: 등, 엉덩이, 앞다리가 한 덩어리. 위에서 봐도 머리 뒤로 통통한 몸이 보입니다
  add(body,Kit.melt([Kit.E([0,.85,-.35],[.78,.72,.75]),Kit.E([0,.8,-1.25],[.98,.82,.98],{k:.45}),Kit.E([-.7,.3,-1.15],[.36,.34,.6],{k:.2}),Kit.E([.7,.3,-1.15],[.36,.34,.6],{k:.2}),Kit.L([-.46,.8,.1],[-.46,.3,.72],.24,.2,{k:.2}),Kit.L([.46,.8,.1],[.46,.3,.72],.24,.2,{k:.2})],{step:.085,paint:(x,y,z)=>Kit.mix(Kit.hex(TUX.fur),Kit.hex(TUX.tip),ss(.1,.35,z)*ss(.34,.2,Math.abs(x)))}),clay(0,{vertexColors:true,bump:.2}));
  body.tail=new T.Group();body.tail.position.set(0,1.1,-2.05);body.add(body.tail);add(body.tail,Kit.melt(Kit.tube([[0,-.2,.15],[.05,.35,-.2],[.12,1,-.3],[-.02,1.6,-.25]],.2,.15,12),{step:.06,paint:(x,y)=>Kit.mix(Kit.hex(TUX.fur),Kit.hex(TUX.tip),ss(1.2,1.35,y))}),clay(0,{vertexColors:true,bump:.2}));
  arms=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.46,.24,.82);body.add(g);add(g,Kit.melt([Kit.E([0,0,0],[.25,.18,.3]),...[-1,0,1].map(k=>Kit.E([k*.12,-.01,.2],[.09,.11,.12],{k:.05}))],{step:.05}),clay(0,{color:TUX.tip,bump:.2}));return g});
  // 화장실 턱에 척 올린 두 앞발: 까만 팔에 하얀 양말
  paws=new T.Group();sc.add(paws);for(const q of[-1,1]){const{E,L,melt,hex,mix}=Kit,b=hex(TUX.fur),w=hex(TUX.tip);add(paws,melt([L([q*.34,-.42,-.62],[q*.5,.05,-.12],.17,.16,{k:.1}),E([q*.52,.06,.06],[.2,.145,.22],{k:.1}),...[-1,0,1].map(k=>E([q*.52+k*.1,.045,.22],[.072,.085,.085],{k:.04}))],{step:.042,paint:(x,y,z)=>mix(b,w,ss(-.13,-.03,z))}),clay(0,{vertexColors:true,bump:.2}))}
  tmpl.p=blob(.36,.29,.31,30,22,(x,y,z)=>{const k=1+.06*Math.sin(5*x+2*y)+.05*Math.sin(6*z-3*x);return[x*k,y*k,z*k]});tmpl.s=blob(.5,.2,.21,30,20,(x,y,z)=>{const k=Math.pow(1-Math.min(.98,x*x),.18);return[x,y*k+.12*x*x,z*k+.1*Math.sin(x*2)]});
  tmpl.pm=clay(2,{color:'#e3bd85'});tmpl.sm=clay(2,{color:'#b0718c'});tmpl.e=clay(2,{color:'#5e4037'});tmpl.b=clay(2,{color:'#f79aa0'});
  grains=new T.InstancedMesh(new T.SphereGeometry(.035,8,6),clay(2),GR);grains.frustumCulled=false;sc.add(grains)},
 enter(i,g){if(S)S.items.forEach(q=>Kit.scene.remove(q.m));tray.color.set(TRAY);for(const m of[sand.material,mound.material,grains.material])m.color.set(SAND);cat.dress(TUX);
  S={g,h:new Float32Array(NX*NZ),items:[],got:0,total:FIRST.length,ci:0,load:null,sand:0,x:0,z:.8,vx:0,vz:0,sh:0,crack:0,gr:[],st:'wait',t:0,clean:0,broke:0,n:0,hunt:0,hq:null,bagS:0,said:0,cz:0};
  for(let k=0;k<S.h.length;k++)S.h[k]=TOPY-.06+Math.sin(k*1.7)*.012+Math.random()*.03;FIRST.forEach(k=>bury(k));dirty();if(g)say('볼록한 모래를 끌어서 파 보세요')},
 press(){S.first=0},
 idle(){},
 step(dt,g){S.n+=dt;scene(dt);let on=false;
  if(PT.seen&&!g.over){const p=Kit.onPlane(PT.x,PT.y,UP,.75);if(p){const tx=clamp(p.x,-2,2),tz=clamp(p.z-(PT.mouse?.55:1),-3.3,3.1),ox=S.x,oz=S.z;S.x=ease(S.x,tx,17,dt);S.z=ease(S.z,tz,17,dt);S.vx=(S.x-ox)/dt;S.vz=(S.z-oz)/dt;on=PT.down}}
  const inside=Math.abs(S.x)<W-.1&&Math.abs(S.z-CZ)<D-.05;
  if(S.load){carry(dt,g);pose(dt,1.25+(Math.hypot(S.x-BIN.x,S.z-BIN.z)<1?.25:0))}else{const v=Math.hypot(S.vx,S.vz);if(on&&inside&&S.st==='wait'){dig(dt,v);pose(dt,S.h[at(S.x,S.z-.2)]+.06)}else pose(dt,1.05)}
  if(!g.over)hint(dt);
  if(!g.over){if(S.st==='wait')Kit.tire(dt*RUSH);if(S.got>=S.total&&!S.load){if(S.ci<VISITS-1&&S.st==='wait'){S.st='swap';S.t=0;say('반짝반짝! 그런데 고양이가 또…?')}else if(S.st==='wait'&&S.ci===VISITS-1){pop('화장실 반짝반짝!',[0,1.6,0],'big');Kit.end(true)}}}},
 result(g,w){return{title:w?(S.broke===0&&S.clean>=S.total?'달인의 삽질!':'화장실이 반짝반짝'):'못 기다리고 가 버렸어요',nums:[['캔 것',S.got],['깔끔하게',S.clean],['부서짐',S.broke]],line:w?'인내심을 75 넘게 남기면 방울 셋!':'감자부터 빨리 치워 주세요. 이불이 위험해요.'}}
});
function bury(k,x,z,half){let n=0;if(x==null)do{x=rnd(-W+.5,W-.5);z=rnd(-D+.5,D-.55)+CZ}while((Math.hypot(x-BIN.x,z-BIN.z)<1.15||S.items.some(q=>!q.in&&Math.hypot(q.x-x,q.z-z)<.82))&&n++<60);
 const m=new T.Group();add(m,tmpl[k],tmpl[k+'m']);const y0=k==='p'?.29:.2;for(const s of[-1,1]){add(m,blob(.026,.036,.02,10,8),tmpl.e,s*.1,.05,k==='p'?.29:.2,false);add(m,blob(.035,.02,.012,10,8),tmpl.b,s*.17,-.01,k==='p'?.265:.19,false)}const sm=add(m,new T.TorusGeometry(.03,.009,6,12,Math.PI),tmpl.e,0,.01,k==='p'?.298:.205,false);sm.rotation.z=Math.PI;if(half)m.scale.setScalar(.66);
 const q={k,x,z,y:TOPY-(half?.05:DEEP)-y0*.5,m,half,ry:rnd(-.7,.7),tilt:rnd(-.2,.2),in:0};Kit.scene.add(m);S.items.push(q);raise(x,z,half?.36:.46,half?.18:.26);return q}
function raise(x,z,r,a){for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const d=Math.hypot(sx(i)-x,sz(j)-z);if(d<r)S.h[j*NX+i]=Math.min(TOPY+.34,S.h[j*NX+i]+a*(1-ss(0,r,d)))}dirty()}
function dirty(){const p=sg.attributes.position,n=sg.attributes.normal,h=S.h,ax=2*W/(NX-1)*2,az=2*D/(NZ-1)*2;for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i;p.setY(k,h[k]);const nx=-(h[j*NX+Math.min(NX-1,i+1)]-h[j*NX+Math.max(0,i-1)])/ax,nz=-(h[Math.min(NZ-1,j+1)*NX+i]-h[Math.max(0,j-1)*NX+i])/az,l=Math.hypot(nx,1,nz);n.setXYZ(k,nx/l,1/l,nz/l)}p.needsUpdate=n.needsUpdate=true}
// 끄는 만큼 모래가 파이고, 파인 모래는 가장자리로 쌓입니다
function dig(dt,v){if(v<.35)return;const x=S.x,z=S.z-.2,a=Math.min(.05,v*dt*.27);let took=0;const ed=[];for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const d=Math.hypot((sx(i)-x)*1.05,sz(j)-z),k=j*NX+i;if(d<.5){const f=a*(1-ss(.2,.5,d)),b=Math.max(-.2,S.h[k]-f);took+=S.h[k]-b;S.h[k]=b}else if(d<.74&&S.h[k]<TOPY+.2)ed.push(k)}for(const k of ed)S.h[k]+=took/ed.length;
 dirty();S.dg=(S.dg||0)+v*dt;if(S.dg>.3){S.dg=0;Kit.sand(clamp(.35+v*.09,.4,.95),.92);Kit.buzz(4);spill(x,.6,z-.3,3,1.2)}
 for(const q of S.items)if(!q.in&&Math.hypot(q.x-x,q.z-z)<.42&&S.h[at(q.x,q.z)]<q.y+.12){q.in=1;S.load=q;S.sand=1;S.crack=0;S.sh=0;S.dir=0;S.runx=0;Kit.sfx.pop();Kit.buzz(14);pop(q.k==='p'?'감자다!':'고구마다!',[q.x,1.4,q.z],'heart');say(q.k==='p'?'감자는 살살 흔들어 털어요':'좌우로 흔들어 모래를 털어요');break}}
function carry(dt,g){const q=S.load,d=Math.sign(S.vx),v=Math.abs(S.vx);S.mv=Math.max((S.mv||0)*(1-dt*3),v);
 if(v>1.1){if(d===S.dir)S.runx+=v*dt;else{if(S.runx>.13&&S.sand>.03){const f=clamp(S.mv/6,.35,1.5);S.sand=Math.max(0,S.sand-.13*f);spill(S.x,1.2,S.z,Math.round(5+5*f),.7);Kit.sand(.5+.35*f,1.18,.28);Kit.buzz(7);
    if(q.k==='p'&&!q.half&&S.mv>6.7){S.crack+=.34;Kit.tone([300,180],.08,.15,'square');if(S.crack>=1)return crumble(q);pop('살살!',[S.x,1.9,S.z],'bad')}if(S.sand<=.1&&!q.ok){q.ok=1;Kit.sfx.good();pop('모래 다 털었다!',[S.x,1.9,S.z],'good');say('이제 봉투에 쏙')}}S.dir=d;S.runx=0;S.mv=v}}
 const bd=Math.hypot(S.x-BIN.x,(S.z-.1)-BIN.z);if(bd>1.1)q.far=1;if(bd<.72&&(q.far||S.sand<=.15)){S.load=null;S.got++;q.in=2;q.t=0;q.fx=S.x;q.fz=S.z;const c=S.sand<=.15,ok=S.sand<=.55;if(c)S.clean++;g.score+=c?200:ok?120:60;c?Kit.cheer(q.half?3:8):ok?Kit.cheer(q.half?1:4):Kit.tire(5);S.bagS=1;pop(c?'깔끔!':ok?'좋아요':'모래가 아까워…',[BIN.x-.75,1.5,BIN.z+1.1],c?'good':ok?'':'bad');Kit.pluck(392*Math.pow(2,[0,2,4,7,9,12][S.got%6]/12),0,.2,.4);if(S.got<S.total)say('다음은 어디 있을까? 볼록한 곳을 찾아요')}}
// 힌트: 한참 못 캐면 가장 가까운 것이 꼼지락거리고, 그래도 못 찾으면 빼꼼 나옵니다
function hint(dt){if(S.load||S.st!=='wait'){S.hunt=0;S.hq=null;return}S.hunt+=dt;if(S.hunt<HINT[0])return;
 if(!S.hq||S.hq.in||!S.items.includes(S.hq)){S.hq=null;let b=99;for(const q of S.items){const d=Math.hypot(q.x-S.x,q.z-S.z)+(Math.abs(q.x-S.x)<.4&&q.z>S.z&&q.z<S.z+1.7?3:0);if(!q.in&&d<b){b=d;S.hq=q}}S.ht=0;S.hn=0;if(!S.hq)return}
 const q=S.hq;S.ht-=dt;if(S.ht<=0){S.ht=1.25;S.hn++;raise(q.x,q.z,.42,.045);spill(q.x,S.h[at(q.x,q.z)]+.05,q.z,9,1);Kit.sand(.45,1.1);if(S.hn===1){say('어? 저기 모래가 꼼지락거려요');pop('꼼지락',[q.x,1.35,q.z],'heart')}}
 if(S.hunt>HINT[1]){if(!q.peek){q.peek=1;q.t=0;q.y1=q.y;Kit.sfx.pop();pop('빼꼼!',[q.x,1.6,q.z],'good');say('여기 있어요! 삽으로 떠 주세요')}}}
function crumble(q){S.load=null;S.broke++;S.total++;Kit.tire(11);Kit.sfx.huh();pop('감자가 부서졌다!',[S.x,1.9,S.z],'bad');say('작은 감자 두 개가 됐어요. 다시 캐요');q.in=3;Kit.scene.remove(q.m);S.items.splice(S.items.indexOf(q),1);const x=clamp(S.x,-W+.6,W-.6),z=clamp(S.z-.1,CZ-D+.6,CZ+D-.7);bury('p',x-.32,z,1);bury('p',x+.32,z+.12,1)}
function spill(x,y,z,n,f){for(let i=0;i<n;i++)S.gr.push({x:x+rnd(-.4,.4),y,z:z+rnd(-.35,.3),vx:rnd(-f,f),vy:rnd(-.2,.9),vz:rnd(-f,f)*.6});if(S.gr.length>GR)S.gr.splice(0,S.gr.length-GR)}
// 고양이와 물건들의 움직임
function scene(dt){if(S.st==='swap'){S.t+=dt;if(S.t>.7&&!S.sw){S.sw=1;S.ci++}if(S.t>1.3){S.sw=0;S.st='use';S.t=0;S.said=0;say(TUX.name+['','가 또 들어왔어요…','가 또 왔어요. 방금 치웠는데!','가 마지막이래요…'][S.ci])}}
 const g=S.g,t=S.n,pat=g?g.pat:100;
 if(S.st==='use'){S.t+=dt;const q=S.t;S.cz=ease(S.cz,q<2.7?1:0,4,dt);if(q>.9&&!S.said){S.said=1;pop('음…',[0,2.4,-1],'big');Kit.sfx.purr()}if(q>2.4&&S.said===1){S.said=2;for(let k=0;k<MORE;k++){bury(k?'s':'p');S.total++}pop('아이 시원해',[0,2.4,-1],'heart');Kit.sfx.meow()}if(q>3.4){S.st='wait';S.said=0;say('방금 치웠는데! 한 번 더 캐요')}}else S.cz=ease(S.cz,0,4,dt);
 const use=S.st==='use'&&S.t<2.6,hop=S.st==='use'?Math.abs(Math.sin(clamp(S.t*2,0,1)*Math.PI))*.5:0;{const up=S.st==='wait'&&S.cz<.12;S.pw=ease(S.pw??1,up?0:1,10,dt);paws.visible=S.pw<.97;paws.position.set(.12,1.12-S.pw*.9,-D+CZ-.1-S.pw*.35)}body.position.set(.12*(1-S.cz),S.cz*.2+hop+.32,-D+CZ-.42+S.cz*2-(S.st==='swap'?Math.sin(clamp(S.t/1.3,0,1)*Math.PI)*2.4:0));const imp=clamp(1-pat/75,0,1);
 cat.g.rotation.set(-.74+(use?.2:0),clamp(S.x*.22,-.4,.4)*(use?0:1),calm?0:Math.sin(t*(1.2+imp*5))*(.03+imp*.05));cat.face({anger:g?imp:0,shut:use||t%4.1<.13,lx:clamp(S.x,-1,1),ly:-.6,flick:t%5<.25,sq:use?Math.sin(t*9)*.025:Math.sin(t*2.2)*.012});arms.forEach((a,i)=>{const k=use&&!calm?Math.sin(t*13+i*Math.PI):0;a.position.y=.24+Math.max(0,k)*.3;a.position.z=.82+k*.22});body.tail.rotation.set(use?-.1:.35,0,calm?0:Math.sin(t*(use?16:2))*(use?.07:.16));if(use&&!calm&&Math.random()<.35)spill(body.position.x+rnd(-.2,.2),.75,body.position.z+.35,1,.9);
 for(let i=S.items.length;i--;){const q=S.items[i],m=q.m;if(!q.in){const w=q===S.hq&&!calm?Math.sin(t*16)*.09*ss(.55,1.2,S.ht):0;if(q.peek){q.t+=dt;q.y=q.y1+(S.h[at(q.x,q.z)]+.1-q.y1)*ss(0,.35,q.t)}m.position.set(q.x,q.y,q.z);m.rotation.set(-.5+q.tilt,q.ry+w,q.tilt+w)}else if(q.in===2){q.t+=dt;const u=Math.min(1,q.t/.38);m.position.set(q.fx+(BIN.x-q.fx)*u,1.3+Math.sin(u*Math.PI)*.5-u*.75,q.fz+(BIN.z-q.fz)*u);m.scale.setScalar((q.half?.66:1)*(1-u*.35));if(u>=1){Kit.scene.remove(m);S.items.splice(i,1)}}}
 S.bagS=Math.max(0,S.bagS-dt*2.5);const b=S.bagS>.0?Math.sin(S.bagS*9)*S.bagS*.12:0;bag.scale.set(1+b,1-b,1+b);
 S.gr=S.gr.filter(d=>{d.vy-=9*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;const inb=Math.abs(d.x)<W&&Math.abs(d.z-CZ)<D;return d.y>(inb?S.h[at(d.x,d.z)]:-.35)});for(let i=0;i<GR;i++){const d=S.gr[i];if(d){o3.position.set(d.x,d.y,d.z);o3.scale.setScalar(1)}else o3.scale.setScalar(0);o3.updateMatrix();grains.setMatrixAt(i,o3.matrix)}grains.instanceMatrix.needsUpdate=true}
function pose(dt,y){S.ly=ease(S.ly??1,y,14,dt);scoop.position.set(S.x,S.ly,S.z);scoop.rotation.set(S.load?-.05:.16,0,clamp(-S.vx*.035,-.35,.35));const q=S.load;mound.visible=!!q&&S.sand>.04;mound.scale.set(.75+S.sand*.35,.3+S.sand*.9,.75+S.sand*.35);if(q){q.m.position.set(S.x,S.ly+.24,S.z-.06);q.m.rotation.set(-.55,q.ry*.3,scoop.rotation.z);if(S.crack>0)q.m.scale.setScalar(1+Math.sin(S.n*40)*.03*S.crack)}}
