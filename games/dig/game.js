/* 감자 고구마 캐기: 고양이 화장실 청소 게임.
   모래삽으로 파서 뜨고, 좌우로 살살 흔들어 모래를 털고, 봉투에 넣습니다. 감자는 세게 흔들면 부서집니다.
   p 감자 수, s 고구마 수, deep 묻힌 깊이, rush 기다리는 고양이의 초당 인내심 감소, again 치우자마자 다시 쓰는 횟수 */
const{T,rnd,clamp,ss,ease,calm,clay,blob,puffy,add,curve,PT,pop,say}=Kit,C=Kit.CATS,LT=Kit.LIGHT,RM=Kit.ROOM;
const STAGES=[
 {name:'나물이 화장실',line:'얕게 묻어 둬서 캐기 쉬워요',cat:C.namul,room:RM.day,light:LT.day,p:3,s:2,deep:.12,rush:1.9,again:1,tray:'#a5d6b4',sand:'#e9d5b3'},
 {name:'탱자 화장실',line:'깊숙이 파묻는 스타일',cat:C.taeng,room:RM.sunset,light:LT.sunset,p:4,s:2,deep:.3,rush:2.1,again:1,tray:'#a4c8f0',sand:'#e8d0a6'},
 {name:'유자 화장실',line:'고구마 풍년이에요',cat:C.yuja,room:RM.pink,light:LT.pink,p:3,s:5,deep:.24,rush:2.2,again:1,tray:'#f3a9b9',sand:'#ecd9c6'},
 {name:'콩이 화장실',line:'치우면 또 와요, 자꾸 와요',cat:C.kongi,room:RM.night,light:LT.night,p:5,s:4,deep:.32,rush:2.2,again:3,tray:'#b7a6de',sand:'#dccbbd'}
];
const NX=46,NZ=50,W=1.62,D=1.85,CZ=-.25,TOPY=.5,BIN=new T.Vector3(1.12,.35,2.75),UP=new T.Vector3(0,1,0),o3=new T.Object3D(),GR=90;
let cat,body,arms,tray,sand,sg,scoop,mound,bag,grains,S=null,tmpl={};
const sx=i=>(i/(NX-1)*2-1)*W,sz=j=>(j/(NZ-1)*2-1)*D+CZ,at=(x,z)=>{const i=clamp(Math.round((x/W+1)/2*(NX-1)),0,NX-1),j=clamp(Math.round(((z-CZ)/D+1)/2*(NZ-1)),0,NZ-1);return j*NX+i};
Kit.start({id:'dig',title:'감자 고구마 캐기',how:'모래 위를 끌어서 파고, 뜬 다음 좌우로 흔들어 모래를 털고, 봉투로 옮깁니다.',stages:STAGES,center:[0,1.2,0],music:{bpm:92,key:294},sunAt:[-5,6.5,3],bright:.93,
 goal:g=>`봉투 ${S?S.got:0} / ${S?S.total:0}개`,
 view(w,h,play){const cam=Kit.cam,t=Math.tan(12*Math.PI/180),top=play?105:175,bt=play?50:245,ef=Math.max(200,h-top-bt),d=Math.max((play?5.6:4.7)/2/t*h/ef,4.35/2/t/cam.aspect),vh=2*d*t,cy=(top-bt)/2*vh/h,a=.86,y=play?.35:.55,z=play?.35:-.45;const U=[0,Math.cos(a),-Math.sin(a)];cam.position.set(0,y+Math.sin(a)*d+U[1]*cy,z+Math.cos(a)*d+U[2]*cy);cam.lookAt(0,y+U[1]*cy,z+U[2]*cy)},
 build(sc){const mt=clay(2);tray=mt;
  // 화장실: 둥근 테두리와 바닥
  const R=(x,z,r)=>{const s=new T.Shape();s.moveTo(-x+r,-z);s.lineTo(x-r,-z);s.quadraticCurveTo(x,-z,x,-z+r);s.lineTo(x,z-r);s.quadraticCurveTo(x,z,x-r,z);s.lineTo(-x+r,z);s.quadraticCurveTo(-x,z,-x,z-r);s.lineTo(-x,-z+r);s.quadraticCurveTo(-x,-z,-x+r,-z);return s},wall=R(W+.2,D+.2,.55);wall.holes.push(R(W-.01,D-.01,.42));
  const wg=new T.ExtrudeGeometry(wall,{depth:.95,bevelEnabled:true,bevelSize:.09,bevelThickness:.09,bevelSegments:5,curveSegments:10});wg.rotateX(Math.PI/2);add(sc,wg,mt,0,.92,CZ);
  sg=new T.PlaneGeometry(2,2,NX-1,NZ-1);sg.rotateX(-Math.PI/2);{const p=sg.attributes.position;for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)p.setXYZ(j*NX+i,sx(i),0,sz(j))}sand=add(sc,sg,clay(1));sand.castShadow=false;add(sc,new T.BoxGeometry(W*2,.05,D*2),clay(2,{color:'#cdb9a4'}),0,-.36,CZ,false);
  const mat=add(sc,blob(2.6,.12,3.4,40,12,puffy),clay(1,{color:'#f6dfc6'}),0,-.45,.5);mat.castShadow=false;
  // 모래삽: 앞쪽 살 사이로 모래가 빠집니다
  scoop=new T.Group();sc.add(scoop);const sm=clay(2,{color:'#ffcf5a'}),bar=(a,r)=>add(scoop,new T.TubeGeometry(curve(a),12,r,8),sm);for(let i=-2;i<=2;i++)bar([[i*.19,.03,-.5],[i*.19,-.02,-.1],[i*.19,.02,.34]],.045);bar([[-.46,.24,-.38],[-.48,.1,0],[-.44,.1,.36]],.06);bar([[.46,.24,-.38],[.48,.1,0],[.44,.1,.36]],.06);bar([[-.46,.03,-.5],[0,.02,-.55],[.46,.03,-.5]],.055);bar([[-.45,.08,.36],[0,.16,.42],[.45,.08,.36]],.08);bar([[0,.16,.42],[0,.42,.85],[0,.55,1.5]],.105);add(scoop,new T.SphereGeometry(.14,16,12),sm,0,.55,1.52);
  mound=add(scoop,blob(.44,.26,.42,28,18),clay(1),0,.12,-.05,false);
  // 봉투
  bag=new T.Group();bag.position.copy(BIN);bag.position.y=-.35;sc.add(bag);const bm=clay(2,{color:'#8fd0b5',side:T.DoubleSide});add(bag,new T.LatheGeometry([[.001,0],[.4,.02],[.5,.2],[.53,.6],[.5,.9],[.56,1]].map(a=>new T.Vector2(...a)),28),bm);const rim=new T.TorusGeometry(.56,.06,10,32);rim.rotateX(Math.PI/2);add(bag,rim,clay(2,{color:'#c9ecdb'}),0,1,0);add(bag,Kit.heartGeo(.14),clay(2,{color:'#fff6e9'}),0,.5,.53);
  // 기다리는 고양이
  cat=Kit.makeCat();cat.g.scale.setScalar(.8);body=new T.Group();sc.add(body);body.add(cat.g);cat.g.position.set(0,1.62,.2);add(body,blob(.95,1.05,.85,34,26),cat.M.fur,0,.55,-.35);arms=[-1,1].map(s=>add(body,blob(.25,.2,.3,20,16,puffy),cat.M.fur,s*.62,.98,.62));body.wrap=new T.Group();
  tmpl.p=blob(.36,.29,.31,30,22,(x,y,z)=>{const k=1+.06*Math.sin(5*x+2*y)+.05*Math.sin(6*z-3*x);return[x*k,y*k,z*k]});tmpl.s=blob(.5,.2,.21,30,20,(x,y,z)=>{const k=Math.pow(1-Math.min(.98,x*x),.18);return[x,y*k+.12*x*x,z*k+.1*Math.sin(x*2)]});
  tmpl.pm=clay(2,{color:'#e3bd85'});tmpl.sm=clay(2,{color:'#b0718c'});tmpl.e=clay(2,{color:'#5e4037'});tmpl.b=clay(2,{color:'#f79aa0'});
  grains=new T.InstancedMesh(new T.SphereGeometry(.035,8,6),clay(2),GR);grains.frustumCulled=false;sc.add(grains)},
 enter(i,g){const c=STAGES[i];if(S)S.items.forEach(q=>Kit.scene.remove(q.m));tray.color.set(c.tray);sand.material.color.set(c.sand);mound.material.color.set(c.sand);grains.material.color.set(c.sand);cat.dress(c.cat);
  S={i,g,h:new Float32Array(NX*NZ),items:[],got:0,total:c.p+c.s,load:null,sand:0,x:0,z:.4,vx:0,vz:0,px:0,sh:0,crack:0,gr:[],st:'wait',t:0,again:c.again,clean:0,broke:0,n:0,first:1,bagS:0,said:0,cz:0,down:0,lift:1,lv:0};
  for(let k=0;k<S.h.length;k++)S.h[k]=TOPY-.06+Math.sin(k*1.7)*.012+Math.random()*.03;for(let k=0;k<c.p+c.s;k++)bury(k<c.p?'p':'s');dirty();if(g)say('볼록한 모래를 끌어서 파 보세요')},
 press(){S.first=0},
 idle(dt){S.g=null;S.n+=dt;scene(dt);S.x=ease(S.x,Math.sin(S.n*.7)*.9,3,dt);S.z=ease(S.z,.9+Math.cos(S.n*.9)*.3,3,dt);pose(dt,1.05)},
 step(dt,g){S.n+=dt;scene(dt);let on=false;
  if(PT.seen&&!g.over){const p=Kit.onPlane(PT.x,PT.y,UP,.75);if(p){const tx=clamp(p.x,-1.9,1.9),tz=clamp(p.z-(PT.mouse?.55:.95),-1.95,2.9),ox=S.x,oz=S.z;S.x=ease(S.x,tx,17,dt);S.z=ease(S.z,tz,17,dt);S.vx=(S.x-ox)/dt;S.vz=(S.z-oz)/dt;on=PT.down}}
  const inside=Math.abs(S.x)<W-.1&&Math.abs(S.z-CZ)<D-.05;
  if(S.load){carry(dt,g);pose(dt,1.25+(Math.hypot(S.x-BIN.x,S.z-BIN.z)<1?.25:0))}else{const v=Math.hypot(S.vx,S.vz);if(on&&inside&&S.st!=='use'){dig(dt,v);pose(dt,S.h[at(S.x,S.z-.2)]+.06)}else pose(dt,1.05)}
  if(!g.over){if(S.st!=='use')Kit.tire(dt*STAGES[g.i].rush);if(S.got>=S.total&&!S.load){if(S.again>0&&S.st==='wait'){S.again--;S.st='use';S.t=0;say('엇, 방금 치웠는데…?')}else if(S.st==='wait'){pop('화장실 반짝반짝!',[0,1.6,0],'big');Kit.end(true)}}}},
 result(g,w){return{title:w?(S.broke===0&&S.clean>=S.total?'달인의 삽질!':'화장실이 반짝반짝'):'못 기다리고 가 버렸어요',nums:[['캔 것',S.got],['깔끔하게',S.clean],['부서짐',S.broke]],line:w?'인내심을 75 넘게 남기면 방울 셋!':'감자부터 빨리 치워 주세요. 이불이 위험해요.'}}
});
function bury(k,x,z,half){const c=STAGES[S.i];let n=0;if(x==null)do{x=rnd(-W+.5,W-.5);z=rnd(-D+.5,D-.55)+CZ}while(S.items.some(q=>!q.in&&Math.hypot(q.x-x,q.z-z)<.82)&&n++<60);
 const m=new T.Group();add(m,tmpl[k],tmpl[k+'m']);const y0=k==='p'?.29:.2;for(const s of[-1,1]){add(m,blob(.026,.036,.02,10,8),tmpl.e,s*.1,.05,k==='p'?.29:.2,false);add(m,blob(.035,.02,.012,10,8),tmpl.b,s*.17,-.01,k==='p'?.265:.19,false)}const sm=add(m,new T.TorusGeometry(.03,.009,6,12,Math.PI),tmpl.e,0,.01,k==='p'?.298:.205,false);sm.rotation.z=Math.PI;if(half)m.scale.setScalar(.66);
 const q={k,x,z,y:TOPY-(half?.05:c.deep)-y0*.5,m,half,ry:rnd(-.7,.7),tilt:rnd(-.2,.2),in:0};Kit.scene.add(m);S.items.push(q);raise(x,z,.5,half?.1:.17-c.deep*.2);return q}
function raise(x,z,r,a){for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const d=Math.hypot(sx(i)-x,sz(j)-z);if(d<r)S.h[j*NX+i]=Math.min(TOPY+.34,S.h[j*NX+i]+a*(1-ss(0,r,d)))}dirty()}
function dirty(){const p=sg.attributes.position,n=sg.attributes.normal,h=S.h,ax=2*W/(NX-1)*2,az=2*D/(NZ-1)*2;for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i;p.setY(k,h[k]);const nx=-(h[j*NX+Math.min(NX-1,i+1)]-h[j*NX+Math.max(0,i-1)])/ax,nz=-(h[Math.min(NZ-1,j+1)*NX+i]-h[Math.max(0,j-1)*NX+i])/az,l=Math.hypot(nx,1,nz);n.setXYZ(k,nx/l,1/l,nz/l)}p.needsUpdate=n.needsUpdate=true}
// 끄는 만큼 모래가 파이고, 파인 모래는 가장자리로 쌓입니다
function dig(dt,v){if(v<.35)return;const x=S.x,z=S.z-.2,a=Math.min(.05,v*dt*.27);let took=0;const ed=[];for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const d=Math.hypot((sx(i)-x)*1.05,sz(j)-z),k=j*NX+i;if(d<.5){const f=a*(1-ss(.2,.5,d)),b=Math.max(-.2,S.h[k]-f);took+=S.h[k]-b;S.h[k]=b}else if(d<.74&&S.h[k]<TOPY+.2)ed.push(k)}for(const k of ed)S.h[k]+=took/ed.length;
 dirty();S.dg=(S.dg||0)+v*dt;if(S.dg>.3){S.dg=0;Kit.noise(.09,rnd(1500,2300),.16,.8);Kit.buzz(4);spill(x,.6,z-.3,3,1.2)}
 for(const q of S.items)if(!q.in&&Math.hypot(q.x-x,q.z-z)<.42&&S.h[at(q.x,q.z)]<q.y+.12){q.in=1;S.load=q;S.sand=1;S.crack=0;S.sh=0;S.dir=0;S.runx=0;Kit.sfx.pop();Kit.buzz(14);pop(q.k==='p'?'감자다!':'고구마다!',[q.x,1.4,q.z],'heart');say(q.k==='p'?'감자는 살살 흔들어 털어요':'좌우로 흔들어 모래를 털어요');break}}
function carry(dt,g){const q=S.load,d=Math.sign(S.vx),v=Math.abs(S.vx);S.mv=Math.max((S.mv||0)*(1-dt*3),v);
 if(v>1.1){if(d===S.dir)S.runx+=v*dt;else{if(S.runx>.13&&S.sand>.03){const f=clamp(S.mv/6,.35,1.5);S.sand=Math.max(0,S.sand-.13*f);spill(S.x,1.2,S.z,Math.round(5+5*f),.7);Kit.noise(.1,rnd(3000,4200),.22,.8);Kit.buzz(7);
    if(q.k==='p'&&!q.half&&S.mv>6.7){S.crack+=.34;Kit.tone([300,180],.08,.15,'square');if(S.crack>=1)return crumble(q);pop('살살!',[S.x,1.9,S.z],'bad')}if(S.sand<=.1&&!q.ok){q.ok=1;Kit.sfx.good();pop('모래 다 털었다!',[S.x,1.9,S.z],'good');say('이제 봉투에 쏙')}}S.dir=d;S.runx=0;S.mv=v}}
 if(Math.hypot(S.x-BIN.x,(S.z-.1)-BIN.z)<.72){S.load=null;S.got++;q.in=2;q.t=0;q.fx=S.x;q.fz=S.z;const c=S.sand<=.15,ok=S.sand<=.55;if(c)S.clean++;g.score+=c?200:ok?120:60;c?Kit.cheer(q.half?3:8):ok?Kit.cheer(q.half?1:4):Kit.tire(5);S.bagS=1;pop(c?'깔끔!':ok?'좋아요':'모래가 아까워…',[BIN.x-.3,1.4,BIN.z-.4],c?'good':ok?'':'bad');Kit.pluck(392*Math.pow(2,[0,2,4,7,9,12][S.got%6]/12),0,.2,.4);if(S.got<S.total)say('다음은 어디 있을까? 볼록한 곳을 찾아요')}}
function crumble(q){S.load=null;S.broke++;S.total++;Kit.tire(11);Kit.sfx.huh();pop('감자가 부서졌다!',[S.x,1.9,S.z],'bad');say('작은 감자 두 개가 됐어요. 다시 캐요');q.in=3;Kit.scene.remove(q.m);S.items.splice(S.items.indexOf(q),1);const x=clamp(S.x,-W+.6,W-.6),z=clamp(S.z-.1,CZ-D+.6,CZ+D-.7);bury('p',x-.32,z,1);bury('p',x+.32,z+.12,1)}
function spill(x,y,z,n,f){for(let i=0;i<n;i++)S.gr.push({x:x+rnd(-.4,.4),y,z:z+rnd(-.35,.3),vx:rnd(-f,f),vy:rnd(-.2,.9),vz:rnd(-f,f)*.6});if(S.gr.length>GR)S.gr.splice(0,S.gr.length-GR)}
// 고양이와 물건들의 움직임
function scene(dt){const g=S.g,t=S.n,c=STAGES[S.i],pat=g?g.pat:100;
 if(S.st==='use'){S.t+=dt;const q=S.t;S.cz=ease(S.cz,q<2.7?1:0,4,dt);if(q>.9&&!S.said){S.said=1;pop('음…',[0,2.7,-.4],'big');Kit.sfx.purr()}if(q>2.4&&S.said===1){S.said=2;bury(Math.random()<.5?'p':'s',rnd(-.7,.7),rnd(-.6,.2));S.total++;pop('아이 시원해',[0,2.7,-.6],'heart');Kit.sfx.meow()}if(q>3.4){S.st='wait';S.said=0;say('방금 치웠는데! 한 번 더 캐요')}}else S.cz=ease(S.cz,0,4,dt);
 const use=S.st==='use'&&S.t<2.6,hop=S.st==='use'?Math.abs(Math.sin(clamp(S.t*2,0,1)*Math.PI))*.5:0;body.position.set(0,S.cz*.25+hop,-D+CZ-.6+S.cz*1.7);const imp=clamp(1-pat/75,0,1);
 cat.g.rotation.set(-.52+(use?.2:0),clamp(S.x*.22,-.4,.4)*(use?0:1),calm?0:Math.sin(t*(1.2+imp*5))*(.03+imp*.05));cat.face({anger:g?imp:0,shut:use||t%4.1<.13,lx:clamp(S.x,-1,1),ly:-.6,flick:t%5<.25,sq:use?Math.sin(t*9)*.025:Math.sin(t*2.2)*.012});arms.forEach((a,i)=>a.position.y=.98+(imp>.3&&!calm?Math.max(0,Math.sin(t*9+i*Math.PI))*.13:0));
 for(let i=S.items.length;i--;){const q=S.items[i],m=q.m;if(!q.in){m.position.set(q.x,q.y,q.z);m.rotation.set(-.5+q.tilt,q.ry,q.tilt)}else if(q.in===2){q.t+=dt;const u=Math.min(1,q.t/.38);m.position.set(q.fx+(BIN.x-q.fx)*u,1.3+Math.sin(u*Math.PI)*.45-u*1.1,q.fz+(BIN.z-q.fz)*u);m.scale.setScalar((q.half?.66:1)*(1-u*.35));if(u>=1){Kit.scene.remove(m);S.items.splice(i,1)}}}
 S.bagS=Math.max(0,S.bagS-dt*2.5);const b=S.bagS>.0?Math.sin(S.bagS*9)*S.bagS*.12:0;bag.scale.set(1+b,1-b,1+b);
 S.gr=S.gr.filter(d=>{d.vy-=9*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;const inb=Math.abs(d.x)<W&&Math.abs(d.z-CZ)<D;return d.y>(inb?S.h[at(d.x,d.z)]:-.35)});for(let i=0;i<GR;i++){const d=S.gr[i];if(d){o3.position.set(d.x,d.y,d.z);o3.scale.setScalar(1)}else o3.scale.setScalar(0);o3.updateMatrix();grains.setMatrixAt(i,o3.matrix)}grains.instanceMatrix.needsUpdate=true}
function pose(dt,y){S.ly=ease(S.ly??1,y,14,dt);scoop.position.set(S.x,S.ly,S.z);scoop.rotation.set(S.load?-.05:.16,0,clamp(-S.vx*.035,-.35,.35));const q=S.load;mound.visible=!!q&&S.sand>.04;mound.scale.set(.75+S.sand*.35,.3+S.sand*.9,.75+S.sand*.35);if(q){q.m.position.set(S.x,S.ly+.24,S.z-.06);q.m.rotation.set(-.55,q.ry*.3,scoop.rotation.z);if(S.crack>0)q.m.scale.setScalar(1+Math.sin(S.n*40)*.03*S.crack)}}
