/* 나물이 물먹이기: 열면 바로 시작하는 한 판짜리 게임.
   입을 벌리면 꾹 눌러 물을 주고, 물방울 눈금이 민트 띠에 왔을 때 손을 뗍니다. 넘치면 턱이 젖습니다.
   SIPS 모금 수, 뒤로 갈수록 입을 짧게 벌리고 띠가 좁아집니다 */
const{T,rnd,clamp,ss,ease,calm,clay,blob,puffy,add,curve,PT,pop,say}=Kit,N=Kit.CATS.namul;
const SIPS=12,hard=n=>Math.min(1,n/(SIPS-1)),openTime=n=>3.4-1.5*hard(n),bandSize=n=>.27-.12*hard(n),speed=n=>.42+.2*hard(n);
const Z=1.15,DROPS=70;let cat,body,neck,tail,bot,squeeze,inside,drops,fly,cheeks,S=null,mouth=new T.Vector3(),d0=new T.Object3D(),h0={};
const base=[-.78,.05,0],DIR=new T.Vector3(-.72,-.69,0),$=i=>document.getElementById(i);
Kit.start({id:'water',direct:true,title:'나물이 물먹이기',how:'나물이가 입을 벌리면 화면을 꾹 누르고, 물방울이 민트 띠에 차면 손을 떼세요. 키보드는 스페이스.',stages:[{name:'나물이',cat:N,room:Kit.ROOM.day,light:Kit.LIGHT.day}],center:[0,1.6,Z],music:{bpm:84,key:262},
 goal:()=>S?`${Math.min(S.done+1,SIPS)} / ${SIPS} 모금`:'',
 view(w,h){const t=Math.tan(12*Math.PI/180),top=90,bt=60,ef=Math.max(200,h-top-bt),d=Math.max(5/2/t*h/ef,4.3/2/t/Kit.cam.aspect),vh=2*d*t,cy=-.1+(top-bt)/2*vh/h;Kit.cam.position.set(0,cy+.3,d+1);Kit.cam.lookAt(0,cy,.6)},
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
  cheeks=[-1,1].map(q=>add(cat.g,blob(.46,.38,.3,26,20),F,q*.58,-.34,.46));cheeks.forEach(q=>q.castShadow=false);
  document.getElementById('app').insertAdjacentHTML('beforeend','<svg id="sip" class="off" viewBox="0 0 96 122" aria-hidden="true"><defs><clipPath id="sc1"><path d="M48 8C60 34 84 50 84 78a36 36 0 0 1-72 0C12 50 36 34 48 8Z"/></clipPath></defs><path d="M48 8C60 34 84 50 84 78a36 36 0 0 1-72 0C12 50 36 34 48 8Z" fill="#fffaf2" stroke="#fff" stroke-width="9" stroke-linejoin="round"/><g clip-path="url(#sc1)"><rect id="wat" x="0" width="96" height="122" fill="#8fd3f7"/><rect id="okb" x="0" width="96" fill="#3ccf9b" opacity=".55"/><path id="okl" stroke="#1f9a72" stroke-width="3" stroke-dasharray="7 6"/></g><ellipse cx="31" cy="76" rx="6" ry="13" fill="#fff" opacity=".6" transform="rotate(14 31 76)"/></svg>');
  fly=new T.Group();sc.add(fly);for(const s of[-1,1]){const w=new T.Group();fly.add(w);add(w,blob(.17,.14,.02,16,12),clay(2,{color:'#ffd46b'}),s*.17,.07,0,false);add(w,blob(.12,.1,.02,16,12),clay(2,{color:'#ffb0c0'}),s*.13,-.1,0,false)}add(fly,blob(.025,.13,.025,10,8),clay(2,{color:'#8a5a3c'}),0,0,0,false)},
 enter(i,g){S={g,st:'wait',t:1,age:0,n:0,done:0,amt:0,lo:.5,hi:.8,p:0,acc:0,drops:[],bx:1.2,by:1.4,yaw:.72,pit:-.42,open:0,lick:0,shake:0,row:0,best:0,perfect:0,wet:0,puff:0,first:true};aim(0,.016);S.bx=mouth.x+.42;S.by=mouth.y+.72;if(g)say('나물이가 입을 벌릴 때까지 기다려요')},
 press(){if(S.st==='wait'||S.st==='gulp'||S.st==='look'){S.early=1}},
 release(g){if(S.st==='open'&&S.amt>.04)let_go(g)},
 idle(){},
 step(dt,g){S.t-=dt;S.age+=dt;S.n+=dt;if(!S.first)Kit.tire(dt*.35);if(!g.over)turn(dt,g);
  aim(1,dt);S.bx=ease(S.bx,mouth.x+.42,9,dt);S.by=ease(S.by,mouth.y+(S.st==='open'?.62:.86),9,dt);
  const on=PT.down&&!g.over&&(S.st==='open'||S.early>0);S.p=on?Math.min(.62,S.p+dt*3):Math.max(0,S.p-dt*6);if(on){S.acc+=dt*15;while(S.acc>1){S.acc--;emit(S.p)}}else S.acc=.8;
  move();fall(dt);gauge()},
 result(g,w){return{title:w?(S.perfect===SIPS?'한 방울도 안 흘렸다냥!':'나물이 배 빵빵'):'나물이가 삐졌어요',nums:[['완벽',S.perfect],['연속 완벽',S.best],['흘림',S.wet]],line:w?'인내심을 75 넘게 남기면 방울 셋!':'민트 띠에 닿으면 바로 손을 떼 보세요.'}}
});
function to(st,t){S.st=st;S.t=t;S.age=0}
// 한 모금의 흐름: 기다림(wait) → 입 벌림(open) → 꿀꺽(gulp) 또는 넘침(spill) → 다음. 가끔 나비를 봅니다(look)
function turn(dt,g){
 if(S.early>0&&S.st!=='open'){if(PT.down){S.early+=dt;if(S.early>1.35){S.early=0;PT.down=false;wet('코에 떨어졌다냥!',5)}}else S.early=0}
 if(S.st==='wait'&&S.t<=0){S.early=0;PT.down=false;const n=S.done,b=bandSize(n),c=rnd(.42,.86-b/2);S.lo=c-b/2;S.hi=c+b/2;S.amt=0;to('open',openTime(n));Kit.tone([420,620],.12,.12);say('아~ 지금이에요! 꾹')}
 else if(S.st==='open'){if(PT.down){S.first=false;S.amt+=dt*speed(S.done)*(.55+Math.min(1,(S.hold=(S.hold||0)+dt)*1.6)*.6);const tk=Math.floor(S.amt*12);if(tk!==S.tk){S.tk=tk;Kit.tone([500+S.amt*700,560+S.amt*760],.06,.07,'sine');Kit.buzz(4)}
    if(S.amt>=S.lo&&S.amt<=S.hi)say('지금 떼기!');if(S.amt>S.hi+.1){PT.down=false;S.row=0;S.puff=0;wet('넘쳤다! 주르륵',11);dribble();S.done++;to('spill',1.2);say('조금만 덜 주세요')}}else S.hold=0;
  if(S.st==='open'&&S.t<=0&&!S.first){if(PT.down)let_go(g,true);else miss(g)}}
 else if((S.st==='gulp'||S.st==='spill')&&S.t<=0)after(g);
 else if(S.st==='look'&&S.t<=0){Kit.sfx.meow();to('wait',rnd(.5,1))}}
function let_go(g,shut){const a=S.amt;S.hold=0;if(a<S.lo){if(!shut){say('조금만 더! 다시 꾹');return}return miss(g)}
 const c=(S.lo+S.hi)/2,p=Math.abs(a-c)<=(S.hi-S.lo)*.36;S.done++;S.row=p?S.row+1:0;S.best=Math.max(S.best,S.row);if(p)S.perfect++;g.score+=(p?200:110)+S.row*20;Kit.cheer(p?6:3);Kit.sfx.good();for(let i=0;i<3;i++)Kit.tone([240,130],.14,.2,'sine',.25+i*.2);Kit.buzz(p?16:9);
 pop(p?(S.row>2?`완벽! ${S.row}연속`:'완벽!'):'꿀꺽',[mouth.x-.8,mouth.y+1.1,Z],p?'good':'');to('gulp',1.05);say('꿀꺽꿀꺽')}
function miss(g){S.done++;S.row=0;Kit.tire(S.amt>.05?5:8);Kit.sfx.huh();pop(S.amt>.05?'모자라다냥…':'입 아프다냥…',[mouth.x-.8,mouth.y+1.1,Z],'bad');S.amt=0;to('gulp',.8);say('입을 다물기 전에 주세요')}
function after(g){S.amt=0;if(S.done>=SIPS){to('happy',9);pop('배부르다냥 ♥',[-.3,1.7,Z],'big');Kit.sfx.purr();Kit.end(true)}else if(S.done%4===3&&!S.saw){S.saw=1;to('look',rnd(1.4,2.2));say('나비다! 돌아볼 때까지 기다려요');Kit.sfx.pop()}else{if(S.done%4!==3)S.saw=0;to('wait',rnd(.45,1.5-.5*hard(S.done)));say('또 벌릴 때까지 기다려요')}}
function wet(s,n){S.wet++;S.shake=.6;Kit.tire(n);Kit.noise(.25,2600,.25,.7);Kit.buzz(25);pop(s,[mouth.x-.7,mouth.y+1.1,Z],'bad')}
function dribble(){for(let i=0;i<16;i++)S.drops.push({x:mouth.x+rnd(-.12,.12),y:mouth.y-.05,vx:rnd(-.9,.9),vy:rnd(-.2,1.3),a:0,hit:2})}
function gauge(){const e=$('sip'),on=S.st==='open'&&!S.g.over,put=(k,v,f)=>{if(h0[k]!==v){h0[k]=v;f(v)}},y=v=>112-v*96;put('c',on?(S.amt>=S.lo&&S.amt<=S.hi?'in':''):'off',v=>e.setAttribute('class',v));if(!on)return;const[a,b]=Kit.spot(mouth.x+.98,mouth.y-.62,Z);put('x',Math.round(Math.min(a,innerWidth-58)),v=>e.style.left=v+'px');put('t',Math.round(b),v=>e.style.top=v+'px');put('w',y(S.amt).toFixed(1),v=>$('wat').setAttribute('y',v));put('b',S.hi,()=>{$('okb').setAttribute('y',y(S.hi));$('okb').setAttribute('height',(S.hi-S.lo)*96);$('okl').setAttribute('d',`M0 ${y(S.hi)}H96M0 ${y(S.lo)}H96`)})}
function aim(k,dt){const t=S.n,st=S.st,sw=calm?0:.05+.07*hard(S.done),lk=st==='look';S.yaw=k?ease(S.yaw,lk?-.35:.72,5,dt):.72;S.pit=k?ease(S.pit,lk?-.5:st==='gulp'?-.52:st==='happy'?-.1:st==='wait'?-.3:-.42,6,dt):-.42;S.shake=Math.max(0,S.shake-dt);
 const h=cat.g;h.position.set(base[0]+Math.sin(t*1.1)*sw*1.5,base[1]+Math.sin(t*1.7+1)*sw+(st==='gulp'?Math.sin(S.age*15)*.018:0),base[2]);h.rotation.set(S.pit,S.yaw+(S.shake&&!calm?Math.sin(t*38)*.4*S.shake:0),.08);
 S.open=ease(S.open,st==='open'?1:0,14,dt);S.puff=ease(S.puff,st==='open'?S.amt:st==='gulp'?S.amt*clamp(1-S.age*1.1,0,1):0,12,dt);const a=clamp(.6-S.g.pat/90,0,1);
 cat.face({anger:S.shake?1:a,shut:st==='gulp'||st==='happy'||S.shake>0||(st==='wait'&&t%2.9<.13),mouth:S.open>.25?.8+S.open*.95:0,lick:S.open>.25?.35+.2*Math.sin(t*6):null,flick:lk&&Math.sin(t*16)>0,wide:lk||(st==='open'&&S.age<.25),lx:lk?-1:.4,ly:.6,sq:S.puff*.05});
 cheeks.forEach(c=>{c.visible=S.puff>.04;c.scale.setScalar(.72+S.puff*.5)});h.updateMatrixWorld();mouth.set(0,-.43,cat.mouthZ+.08);h.localToWorld(mouth);mouth.z=Z;neck.position.x=h.position.x*.5-.37;neck.scale.setScalar(st==='gulp'?1+.05*Math.sin(S.age*16):1);tail.rotation.z=calm?0:Math.sin(t*1.6)*.12;
 fly.visible=lk;if(lk){const q=S.age;fly.position.set(-1.35+Math.sin(q*2.2)*.35,1.75+Math.sin(q*3.1)*.2,1.1);fly.children[0].rotation.y=Math.sin(t*26)*.9;fly.children[1].rotation.y=-Math.sin(t*26)*.9}}
function move(){bot.position.set(S.bx,S.by,Z);const q=S.p;squeeze.scale.set(1-q*.24,1,1+q*.14);inside.scale.y=Math.max(.12,1-S.done/SIPS*.85)}
function emit(p){const v=.9+p*.9;S.drops.push({x:S.bx,y:S.by,vx:DIR.x*v+rnd(-.05,.05),vy:DIR.y*v,a:0,hit:0});if(S.drops.length>DROPS)S.drops.shift()}
function fall(dt){S.drops=S.drops.filter(d=>{d.a+=dt;d.vy-=6.5*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.hit)return d.a<(d.hit>1?.9:.45);if(Math.hypot(d.x-mouth.x,d.y-mouth.y)<.25||d.y<mouth.y-.1){if(S.st==='open'||S.st==='gulp')return false;d.hit=1;d.a=0;d.vx=rnd(-1.2,1.2);d.vy=rnd(.6,1.5)}return true});
 for(let i=0;i<DROPS;i++){const d=S.drops[i];if(d){d0.position.set(d.x,d.y,Z+.05);d0.scale.setScalar(d.hit===1?.55:1)}else d0.scale.setScalar(0);d0.updateMatrix();drops.setMatrixAt(i,d0.matrix)}drops.instanceMatrix.needsUpdate=true}
// 키보드: 스페이스로 누르고 떼기
addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&S.g&&!S.g.over&&$('rest').hidden&&e.target.tagName!=='BUTTON'){e.preventDefault();PT.down=true;if(S.st!=='open')S.early=1}});addEventListener('keyup',e=>{if(e.code==='Space'&&PT.down){PT.down=false;if(S.st==='open'&&S.amt>.04&&!S.g.over)let_go(S.g)}});
