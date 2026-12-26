/* 나물이 물먹이기: 입을 벌리고 할짝일 때 물통을 눌러 물방울을 떨어뜨립니다.
   goal 마셔야 할 양(ml), open·gulp 할짝이는 시간과 삼키는 시간(초), sway 머리가 움직이는 정도, look 딴청(나비), doze 졸기 */
const{T,rnd,clamp,ss,ease,calm,clay,blob,puffy,add,curve,PT,pop,say}=Kit,N=Kit.CATS.namul,L=Kit.LIGHT,M=Kit.ROOM;
const STAGES=[
 {name:'목마른 아침',line:'할짝일 때 살살 눌러요',cat:N,room:M.day,light:L.day,goal:90,open:[2,2.8],gulp:.8,sway:.05},
 {name:'나비 온 오후',line:'한눈팔면 잠깐 기다려요',cat:N,room:M.sunset,light:L.sunset,goal:110,open:[1.6,2.4],gulp:.8,sway:.13,look:1},
 {name:'졸린 밤',line:'꾸벅꾸벅, 깨면 다시',cat:N,room:M.night,light:L.night,goal:120,open:[1.4,2.2],gulp:.85,sway:.17,look:1,doze:1}
];
const Z=1.15,BOTTLE=190,DROPS=70;let cat,body,neck,tail,bot,squeeze,inside,drops,fly,S=null,mouth=new T.Vector3(),d0=new T.Object3D();
const base=[-.78,.05,0],DIR=new T.Vector3(-.72,-.69,0);
Kit.start({id:'water',title:'나물이 물먹이기',how:'화면을 누르면 물이 나오고 떼면 멈춥니다. 끌면 물통이 움직입니다.',stages:STAGES,center:[0,1.6,Z],music:{bpm:84,key:262},
 goal:g=>`${Math.min(S?Math.floor(S.drunk):0,STAGES[g.i].goal)} / ${STAGES[g.i].goal}ml`,
 view(w,h,play){const t=Math.tan(12*Math.PI/180),top=play?90:120,bt=play?60:250,ef=Math.max(200,h-top-bt),d=Math.max(5/2/t*h/ef,4.3/2/t/Kit.cam.aspect),vh=2*d*t,cy=-.1+(top-bt)/2*vh/h;Kit.cam.position.set(0,cy+.3,d+1);Kit.cam.lookAt(0,cy,.6)},
 build(sc){cat=Kit.makeCat();cat.dress(N);sc.add(cat.g);const F=cat.M.fur,tip=clay(0,{color:N.tip});
  body=new T.Group();sc.add(body);add(body,blob(1.3,1.75,1,48,38,(x,y,z)=>{[x,y,z]=puffy(x,y,z);return[x*(1-.2*y),y,z]}),F,-.78,-2.55,-.35);add(body,blob(.72,1.05,.4,32,26),tip,-.56,-1.95,.42);
  neck=add(body,blob(.86,1.1,.72,36,28),F,-.76,-1.1,-.14);for(const s of[-1,1])add(body,blob(.36,.95,.38,28,22,puffy),F,-.62+s*.45,-3.2,.75);
  tail=new T.Group();tail.position.set(-1.72,-2.6,-.5);sc.add(tail);add(tail,new T.TubeGeometry(curve([[.3,-.8,0],[-.35,-.5,0],[-.5,.3,0],[-.25,.95,0]]),32,.2,12),F);add(tail,new T.SphereGeometry(.2,18,14),F,-.25,.95,0);
  // 물통: 꼭지 끝이 원점이고 +y로 몸통이 이어집니다
  bot=new T.Group();sc.add(bot);bot.rotation.z=-.81;const lat=(a,n=30)=>new T.LatheGeometry(a.map(p=>new T.Vector2(...p)),n),milk=clay(2,{color:'#fbfaf6'}),glass=clay(2,{color:'#f2f8fb',transparent:true,opacity:.5,depthWrite:false});
  add(bot,lat([[.001,0],[.05,.01],[.07,.06],[.075,.34],[.1,.36],[.1,.4],[.08,.42],[.1,.45],[.1,.49],[.085,.51]]),clay(2,{color:'#e9f3f7'}));add(bot,lat([[.001,.5],[.2,.5],[.23,.54],[.23,.8],[.2,.84],[.001,.84]]),milk);for(let i=0;i<14;i++){const a=i/14*Kit.TAU;add(bot,blob(.02,.13,.02,8,8),milk,Math.cos(a)*.232,.67,Math.sin(a)*.232,false)}
  squeeze=new T.Group();squeeze.position.y=.82;bot.add(squeeze);inside=add(squeeze,lat([[.001,.02],[.2,.04],[.36,.2],[.38,.34],[.38,1.2],[.32,1.3],[.001,1.32]]),clay(2,{color:'#a9dcf5',transparent:true,opacity:.75}),0,0,0,false);const gl=add(squeeze,lat([[.2,0],[.38,.16],[.43,.32],[.43,1.25],[.36,1.38],[.001,1.4]]),glass);gl.renderOrder=2;for(let i=0;i<5;i++)add(squeeze,blob(i%2?.05:.08,.012,.012,10,8),clay(2,{color:'#b9ccd4'}),-.02,.42+i*.17,.425,false);
  const hd=Kit.makeHand(clay(1,{color:'#f3a9b6'}));hd.scale.setScalar(.7);hd.position.set(.2,1.98,.42);hd.rotation.set(.1,.1,1.05);bot.add(hd);const th=add(bot,blob(.11,.26,.12,20,16,puffy),clay(2,{color:'#ffdcc8'}),-.36,1.72,.2);th.rotation.z=.3;
  drops=new T.InstancedMesh(new T.SphereGeometry(.052,12,10),clay(2,{color:'#8fd3f7',emissive:'#1d4a66',emissiveIntensity:.3}),DROPS);drops.frustumCulled=false;sc.add(drops);
  fly=new T.Group();sc.add(fly);for(const s of[-1,1]){const w=new T.Group();fly.add(w);add(w,blob(.17,.14,.02,16,12),clay(2,{color:'#ffd46b'}),s*.17,.07,0,false);add(w,blob(.12,.1,.02,16,12),clay(2,{color:'#ffb0c0'}),s*.13,-.1,0,false)}add(fly,blob(.025,.13,.025,10,8),clay(2,{color:'#8a5a3c'}),0,0,0,false)},
 enter(i,g){S={i,g,st:'lap',t:rnd(...STAGES[i].open),drunk:0,water:BOTTLE,out:0,wet:0,row:0,best:0,p:0,acc:0,drops:[],bx:mouth.x+.36,by:mouth.y+.62,shake:0,gl:0,n:0,yaw:.72,pit:-.42,lick:0,open:0,look:0,first:0};aim(0,.016);S.bx=1.35;S.by=1.15;if(g)say('화면을 누르면 물이 나와요. 끌어서 입 위에 맞춰요')},
 press(){PT.dx=PT.dy=0},
 idle(dt){S.g=null;S.t0=(S.t0||0)+dt;act(dt);const k=Math.sin(S.t0*.9);S.bx=mouth.x+.4+k*.04;S.by=mouth.y+.7;move(dt);S.acc+=dt;if(S.acc>.5&&S.st==='lap'){S.acc=0;emit(0)}fall(dt)},
 step(dt,g){act(dt);
  // 물통: 마우스는 가리키는 곳으로, 손가락은 끈 만큼만 움직여 손에 가리지 않습니다
  if(PT.seen){const u=(Kit.onPlane(100,0,ZV,Z).x-Kit.onPlane(0,0,ZV,Z).x)/100;if(PT.mouse){const q=Kit.onPlane(PT.x,PT.y,ZV,Z);S.bx=ease(S.bx,q.x-.75,16,dt);S.by=ease(S.by,q.y-.72,16,dt)}else{S.bx+=PT.dx*u*1.15;S.by-=PT.dy*u*1.15}PT.dx=PT.dy=0}
  S.bx=clamp(S.bx,-1.2,1.6);S.by=clamp(S.by,-1.1,1.9);
  const on=PT.down&&!g.over&&S.water>0;S.p=on?Math.min(1,S.p+dt*(S.p<.25?2.2:.42)):Math.max(0,S.p-dt*4);
  if(S.p>.2&&!g.over){S.acc+=dt*(4+S.p*10);while(S.acc>1&&S.water>0){S.acc--;S.water--;emit(S.p)}if(S.p>.86&&!S.warn){S.warn=1;pop('너무 세요!',[S.bx,S.by+.3,Z],'bad')}}else{S.acc=.7;S.warn=0}
  move(dt);fall(dt);Kit.tire(dt*.5);
  if(!g.over){if(S.drunk>=STAGES[S.i].goal){S.st='happy';S.t=9;pop('배부르다냥 ♥',[-.3,1.7,Z],'big');Kit.sfx.purr();Kit.end(true)}else if(S.water<=0&&!S.drops.length){pop('물통이 비었어요',[0,1.6,Z],'bad');Kit.end(false)}}},
 result(g,w){return{title:w?(S.wet<4?'한 방울도 아까워!':'나물이 배 빵빵'):S.water<=0?'물통이 텅 비었어요':'나물이 삐졌어요',nums:[['마신 물',Math.floor(S.drunk)],['흘린 물',S.wet+S.out],['연속 할짝',S.best]],line:w?'인내심을 75 넘게 남기면 방울 셋!':'입을 다물면 손을 떼고 기다려 주세요.'}}
});
const ZV=new T.Vector3(0,0,1);
function next(st,t){S.st=st;S.t=t;S.gl=0}
// 나물이의 하루: 할짝(lap) → 꿀꺽(gulp) → 가끔 딴청(look)이나 졸기(doze)
function act(dt){const c=STAGES[S.i],g=S.g;S.t-=dt;S.n+=dt;S.age=(S.age||0)+dt;
 if(S.t<=0||(S.st==='lap'&&S.gl>=12)){S.age=0;if(S.st==='lap'){next('gulp',c.gulp);if(g){Kit.tone([240,130],.16,.22,'sine');pop('꿀꺽',[mouth.x-.7,mouth.y+.9,Z])}}
  else if(S.st==='gulp'&&g&&(S.turn=(S.turn||0)+1)%3===0&&(c.look||c.doze)){const dz=c.doze&&(!c.look||S.turn%2===0);next(dz?'doze':'look',rnd(1.5,2.4));say(dz?'꾸벅… 깰 때까지 기다려요':'나비다! 돌아볼 때까지 기다려요');if(!dz)Kit.sfx.pop()}
  else{if(g&&S.st!=='gulp')Kit.sfx.meow();next('lap',rnd(...c.open));if(g)say(S.p>.7?'살살 눌러요':'지금 할짝! 물을 주세요')}}
 else if(S.st==='gulp'&&g)say('삼키는 중… 손을 떼요');aim(dt?1:0,dt)}
function aim(k,dt){const c=STAGES[S.i],t=S.n,st=S.st,sw=calm?0:c.sway,lk=st==='look',dz=st==='doze';S.yaw=k?ease(S.yaw,lk?-.35:.72,5,dt):.72;S.pit=k?ease(S.pit,lk?-.5:dz?.28+Math.sin(t*2)*.05:st==='gulp'?-.5:st==='happy'?-.1:-.42,dz?2.5:6,dt):-.42;S.shake=Math.max(0,S.shake-dt);
 const h=cat.g;h.position.set(base[0]+Math.sin(t*1.1)*sw*1.6,base[1]+Math.sin(t*1.7+1)*sw+(st==='gulp'?Math.sin(Math.min(1,S.age*2)*Math.PI)*.05:0)-(dz?.14:0),base[2]);h.rotation.set(S.pit,S.yaw+(S.shake&&!calm?Math.sin(t*38)*.22*S.shake*2:0),.08);
 S.open=ease(S.open,st==='lap'?1:0,14,dt);S.lick=ease(S.lick,st==='lap'?.55+.45*Math.sin(t*17):0,20,dt);const a=S.g?clamp(.6-S.g.pat/90,0,1):0;
 cat.face({anger:S.shake?1:a,shut:st==='gulp'||dz||st==='happy'||S.shake>0,mouth:S.open>.25?.7+S.open*.75:0,lick:S.open>.25?S.lick:null,flick:lk&&Math.sin(t*16)>0,wide:lk,lx:lk?-1:.4,ly:.6});
 h.updateMatrixWorld();mouth.set(0,-.43,cat.mouthZ+.08);h.localToWorld(mouth);mouth.z=Z;neck.position.x=h.position.x*.5-.37;neck.scale.setScalar(st==='gulp'?1+.05*Math.sin(S.age*16):1);tail.rotation.z=calm?0:Math.sin(t*1.6)*.12;
 fly.visible=lk;if(lk){const q=S.age;fly.position.set(-1.35+Math.sin(q*2.2)*.35,1.75+Math.sin(q*3.1)*.2,1.1);fly.children[0].rotation.y=Math.sin(t*26)*.9;fly.children[1].rotation.y=-Math.sin(t*26)*.9}}
function move(){bot.position.set(S.bx,S.by,Z);const q=S.p;squeeze.scale.set(1-q*.2,1,1+q*.12);inside.scale.y=Math.max(.03,S.water/BOTTLE)}
function emit(p){const w=.05+Math.max(0,p-.8)*3.2,v=.9+p*.9;S.drops.push({x:S.bx,y:S.by,vx:DIR.x*v+rnd(-w,w),vy:DIR.y*v+rnd(-w,w)*.5,a:0,hit:0});if(S.drops.length>DROPS)S.drops.shift();if(S.g&&S.water%3===0)Kit.tone([rnd(900,1300),rnd(1500,1900)],.05,.05,'sine')}
function fall(dt){const g=S.g;S.drops=S.drops.filter(d=>{d.a+=dt;d.vy-=6.5*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.hit)return d.a<.45;const m=Math.hypot(d.x-mouth.x,d.y-mouth.y);
  if(m<.27){const ok=S.st==='lap'||(S.st==='gulp'&&S.age<.28);if(ok){if(g&&!g.over){S.drunk++;S.gl++;S.row++;S.best=Math.max(S.best,S.row);g.score+=10+Math.min(S.row,40);Kit.cheer(.2);Kit.pluck(523*Math.pow(2,[0,2,4,7,9][S.row%5]/12),0,.05,.2);if(S.row===15||S.row%30===0)pop('할짝할짝 '+S.row,[mouth.x-.8,mouth.y+1,Z],'good')}return false}splash(d,1);return true}
  if(d.y<mouth.y-.42&&d.x<.4){splash(d,1);return true}if(d.y<-2.6){if(g&&!g.over){S.out++;S.row=0;Kit.tire(.25)}return false}return true});
 const n=S.drops.length;for(let i=0;i<DROPS;i++){const d=S.drops[i];if(d){d0.position.set(d.x,d.y,Z+.05);d0.scale.setScalar(d.hit?.55:1);d0.updateMatrix()}else{d0.scale.setScalar(0);d0.updateMatrix()}drops.setMatrixAt(i,d0.matrix)}drops.instanceMatrix.needsUpdate=true}
function splash(d,wet){d.hit=1;d.a=0;d.vx=rnd(-1.3,1.3);d.vy=rnd(.6,1.6);const g=S.g;if(!g||g.over)return;S.wet++;S.row=0;Kit.tire(1.5);S.wd=(S.wd||0)+1;if(S.wd>=6){S.wd=0;S.shake=.5;pop(['앗 차거!','턱 다 젖었다냥','도리도리'][S.wet/6%3|0],[mouth.x-.6,mouth.y+1.1,Z],'bad');Kit.noise(.25,2600,.25,.7);Kit.buzz(25)}}
