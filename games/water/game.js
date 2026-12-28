/* 나물이 물먹이기: 열면 바로 시작하는 한 판짜리 게임.
   입을 벌리면 꾹 눌러 물을 주고, 물방울 눈금이 민트 띠에 왔을 때 손을 뗍니다. 넘치면 턱이 젖습니다.
   SIPS 모금 수, 뒤로 갈수록 입을 짧게 벌리고 띠가 좁아집니다 */
const{T,rnd,clamp,ss,ease,calm,clay,blob,puffy,add,curve,PT,pop,say}=Kit,N=Kit.CATS.namul;
const SIPS=12,hard=n=>Math.min(1,n/(SIPS-1)),openTime=n=>3.4-1.5*hard(n),bandSize=n=>.27-.12*hard(n),speed=n=>.42+.2*hard(n);
const Z=1.2,DROPS=70,YAW=-.74,TILT=-.24,$=i=>document.getElementById(i),d0=new T.Object3D(),h0={};
let F={},cat,bot,squeeze,inside,drops,fly,S=null;const mouth=new T.Vector3(),LIP=new T.Vector3();
Kit.start({id:'water',direct:true,bright:.97,title:'고양이 물먹이기',how:'고양이가 입을 벌리면 화면을 꾹 누르고, 물방울이 민트 띠에 차면 손을 떼세요. 키보드는 스페이스.',stages:[{name:'고양이',cat:N,room:Kit.ROOM.day,light:Kit.LIGHT.day}],center:[0,1.6,Z],music:{bpm:84,key:262},
 goal:()=>S?`${Math.min(S.done+1,SIPS)} / ${SIPS} 모금`:'',
 // 고개를 든 옆모습. 입이 화면 가운데쯤 오고 몸은 이불에 푹 묻혀 있습니다
 view(w,h){const t=Math.tan(12*Math.PI/180),top=100,bt=70,ef=Math.max(200,h-top-bt),d=Math.max(4.9/2/t*h/ef,3.5/2/t/Kit.cam.aspect),vh=2*d*t,cy=.32+(top-bt)/2*vh/h;Kit.cam.position.set(0,cy+d*.1,d+.4);Kit.cam.lookAt(0,cy,0)},
 build(sc){const M=(c,k=2,o={})=>clay(k,{color:c,bump:.35,...o}),{E,L,melt,hex,mix}=Kit,A=hex(N.fur),B=hex(N.tip),G=F.g=new T.Group();sc.add(G);
  cat=F.cat=Kit.makeCat({mouths:[0,.35,.7,1],big:1.3});cat.dress(N);F.head=new T.Group();G.add(F.head);F.head.add(cat.g);
  // 앉은 몸: 목, 가슴, 등, 앞발이 한 덩어리
  const b=F.body=new T.Group();b.position.set(.52,0,-.25);b.rotation.y=-.6;sc.add(b);
  add(b,melt([E([0,-.75,-.12],[.72,.7,.66]),E([0,-1.5,-.02],[1,.95,.82],{k:.4}),E([0,-2.1,-.6],[1.1,1,1.05],{k:.5}),L([-.62,-1.2,.45],[-.5,-1.72,1.12],.25,.26,{k:.12}),L([.62,-1.2,.45],[.5,-1.72,1.12],.25,.26,{k:.12})],{step:.085,occ:[E([0,.1,.1],[1.1,.95,1])],paint:(x,y,z)=>mix(A,B,Math.max(.95*ss(.1,.65,z)*ss(.8,.25,Math.hypot(x/.85,(y+1.3)/1)),ss(.95,1.12,z)))}),clay(0,{vertexColors:true,bump:.2}));
  F.tail=new T.Group();F.tail.position.set(1.35,-1.75,-.9);sc.add(F.tail);add(F.tail,melt(Kit.tube([[-.2,-.6,.1],[.05,-.2,0],[.18,.35,0],[.14,.9,0],[.22,1.4,0]],.23,.19,12),{step:.08,paint:(x,y)=>mix(A,B,.9*ss(1,1.25,y))}),clay(0,{vertexColors:true,bump:.2}));
  // 푹신한 이불: 한 덩어리로 이어진 둥근 주름
  const q=hex('#a5dcc6'),q2=hex('#fff4e4');add(sc,melt([E([0,-3.35,.9],[4.6,1.05,1.7]),E([-1.7,-2.62,1.35],[1.1,.42,.75],{k:.4}),E([.05,-2.72,1.65],[1.05,.42,.7],{k:.35}),E([1.75,-2.6,1.3],[1.1,.45,.8],{k:.4}),E([-3.3,-2.5,.8],[1.1,.5,.9],{k:.4}),E([3.4,-2.5,.8],[1.1,.5,.9],{k:.4})],{step:.13,paint:(x,y)=>q}),clay(2,{vertexColors:true,bump:.5}),0,.5,0);
  // 물: 벌린 입 안에 차오릅니다
  F.water=add(cat.g,blob(1,1,1,28,20),new T.MeshPhongMaterial({color:'#8fd6fb',transparent:true,opacity:.85,shininess:120,specular:'#ffffff',emissive:'#3a86ad',emissiveIntensity:.3}),0,-.55,1.05,false);
  // 물통: 꼭지 끝이 원점이고 +y로 몸통이 이어집니다
  bot=new T.Group();sc.add(bot);bot.rotation.z=.86;bot.rotation.x=-.05;bot.scale.setScalar(.86);const lat=(a,n=48)=>new T.LatheGeometry(new T.SplineCurve(a.map(p=>new T.Vector2(...p))).getPoints(a.length*5),n);
  add(bot,lat([[.005,-.005],[.05,.0],[.075,.05],[.1,.34],[.13,.42],[.2,.5],[.3,.56],[.33,.68],[.32,.86],[.26,.92],[.01,.93]]),M('#fffaf0',2,{gloss:2}));
  squeeze=new T.Group();squeeze.position.y=.9;bot.add(squeeze);inside=add(squeeze,lat([[.001,.03],[.3,.06],[.42,.24],[.43,.6],[.43,1.2],[.36,1.38],[.001,1.42]]),new T.MeshPhongMaterial({color:'#8fd0f2',transparent:true,opacity:.8,shininess:60}),0,0,0,false);const gl=add(squeeze,lat([[.2,0],[.38,.05],[.5,.24],[.51,.6],[.51,1.2],[.44,1.42],[.2,1.52],[.001,1.53]]),M('#eef8fc',2,{transparent:true,opacity:.42,depthWrite:false,gloss:3,bump:.15}));gl.renderOrder=2;
  // 물통을 쥔 손: 손가락, 손등, 손목이 한 덩어리
  {const sk=hex('#ffdccb'),tp=hex('#ffbfb2'),P=[E([.5,1.78,-.12],[.42,.6,.44]),L([.7,2,-.12],[1.12,2.62,-.16],.34,.3,{k:.3})];[[1.38,.02],[1.66,-.05],[1.94,-.04],[2.19,.05]].forEach(([y,k])=>P.push(L([.46,y+.05,.36],[-.1+k,y,.56],.18,.165,{k:.11})));P.push(L([.3,2.15,.1],[-.38,2.12,.16],.18,.16,{k:.14}));
   // 소매: 접어 올린 끝단까지 한 덩어리
   P.push(L([1.12,2.62,-.16],[1.9,3.8,-.25],.44,.56,{k:.03,col:'#a9d3ee'}),L([1.0,2.5,-.15],[1.12,2.68,-.16],.47,.47,{k:.04,col:'#fff4e6'}));
   add(bot,melt(P,{step:.06,shade:.5,paint:x=>mix(sk,tp,.5*ss(.05,-.3,x))}),clay(2,{vertexColors:true,bump:.25}),0,-.18,0)}
  bot.traverse(o=>o.castShadow=o.receiveShadow=false);
  drops=new T.InstancedMesh(new T.SphereGeometry(.07,16,12),new T.MeshPhongMaterial({color:'#8fd6fb',shininess:140,specular:'#ffffff',emissive:'#2a6f94',emissiveIntensity:.3}),DROPS);drops.frustumCulled=false;sc.add(drops);
  // 나비: 코 위에 앉습니다
  fly=new T.Group();sc.add(fly);for(const s of[-1,1]){const w=new T.Group();fly.add(w);const c=hex('#ffd46b'),e=hex('#ffb0c0');add(w,melt([E([s*.2,.09,0],[.19,.16,.045]),E([s*.15,-.1,0],[.14,.12,.045],{k:.06})],{step:.03,paint:(x,y)=>mix(e,c,ss(-.1,.06,y))}),clay(2,{vertexColors:true,bump:.2}))}add(fly,blob(.035,.15,.04,16,14),M('#8a5a3c'),0,0,.02);
  $('app').insertAdjacentHTML('beforeend','<svg id="sip" class="off" viewBox="0 0 96 122" aria-hidden="true"><defs><clipPath id="sc1"><path d="M48 8C60 34 84 50 84 78a36 36 0 0 1-72 0C12 50 36 34 48 8Z"/></clipPath></defs><path d="M48 8C60 34 84 50 84 78a36 36 0 0 1-72 0C12 50 36 34 48 8Z" fill="#fffaf2" stroke="#fff" stroke-width="9" stroke-linejoin="round"/><g clip-path="url(#sc1)"><rect id="wat" x="0" width="96" height="122" fill="#8fd3f7"/><rect id="okb" x="0" width="96" fill="#3ccf9b" opacity=".55"/><path id="okl" stroke="#1f9a72" stroke-width="3" stroke-dasharray="7 6"/></g><ellipse cx="31" cy="76" rx="6" ry="13" fill="#fff" opacity=".6" transform="rotate(14 31 76)"/></svg>')},
 enter(i,g){S={g,st:'wait',t:1,age:0,n:0,done:0,amt:0,lo:.5,hi:.8,p:0,acc:0,drops:[],bx:1.2,by:1.4,yaw:.72,pit:-.42,open:0,lick:0,shake:0,row:0,best:0,perfect:0,wet:0,puff:0,first:true};aim(0,.016);S.bx=mouth.x-.5;S.by=mouth.y+.62;if(g)say('고양이가 입을 벌릴 때까지 기다려요')},
 press(){if(S.st==='wait'||S.st==='gulp'||S.st==='look'){S.early=1}},
 release(g){if(S.st==='open'&&S.amt>.04)let_go(g)},
 idle(){},
 step(dt,g){S.t-=dt;S.age+=dt;S.n+=dt;if(!S.first)Kit.tire(dt*.35);if(!g.over)turn(dt,g);
  aim(1,dt);S.bx=ease(S.bx,mouth.x+(S.st==='open'?-.1:-.5),9,dt);S.by=ease(S.by,mouth.y+(S.st==='open'?.24:.62),9,dt);
  const on=PT.down&&!g.over&&(S.st==='open'||S.early>0);S.p=on?Math.min(.62,S.p+dt*3):Math.max(0,S.p-dt*6);if(on){S.acc+=dt*15;while(S.acc>1){S.acc--;emit(S.p)}}else S.acc=.8;
  move();fall(dt);gauge()},
 result(g,w){return{title:w?(S.perfect===SIPS?'한 방울도 안 흘렸다냥!':'고양이 배 빵빵'):'고양이가 삐졌어요',nums:[['완벽',S.perfect],['연속 완벽',S.best],['흘림',S.wet]],line:w?'인내심을 75 넘게 남기면 방울 셋!':'민트 띠에 닿으면 바로 손을 떼 보세요.'}}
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
 pop(p?(S.row>2?`완벽! ${S.row}연속`:'완벽!'):'꿀꺽',[.55,1.75,Z],p?'good':'');to('gulp',1.05);say('꿀꺽꿀꺽')}
function miss(g){S.done++;S.row=0;Kit.tire(S.amt>.05?5:8);Kit.sfx.huh();pop(S.amt>.05?'모자라다냥…':'입 아프다냥…',[.55,1.75,Z],'bad');S.amt=0;to('gulp',.8);say('입을 다물기 전에 주세요')}
function after(g){S.amt=0;if(S.done>=SIPS){to('happy',9);pop('배부르다냥 ♥',[.55,1.75,Z],'big');Kit.sfx.purr();Kit.end(true)}else if(S.done%4===3&&!S.saw){S.saw=1;to('look',rnd(1.4,2.2));say('나비다! 돌아볼 때까지 기다려요');Kit.sfx.pop()}else{if(S.done%4!==3)S.saw=0;to('wait',rnd(.45,1.5-.5*hard(S.done)));say('또 벌릴 때까지 기다려요')}}
function wet(s,n){S.wet++;S.shake=.6;Kit.tire(n);Kit.noise(.25,2600,.25,.7);Kit.buzz(25);pop(s,[.55,1.75,Z],'bad')}
function dribble(){for(let i=0;i<6;i++){const x=(i-2.5)*.1+rnd(-.03,.03);S.drops.push({x:LIP.x+x,y:LIP.y+.16-Math.abs(x)*.12,vx:x*.12,vy:0,a:-rnd(0,.45),hit:2,z:LIP.z+.02+x*.6,k:rnd(.6,1.05),g:rnd(.5,1.5)})}}
function gauge(){const e=$('sip'),on=S.st==='open'&&!S.g.over,put=(k,v,f)=>{if(h0[k]!==v){h0[k]=v;f(v)}},y=v=>112-v*96;put('c',on?(S.amt>=S.lo&&S.amt<=S.hi?'in':''):'off',v=>e.setAttribute('class',v));if(!on)return;const[a,b]=Kit.spot(-1.15,-1.05,Z);put('x',Math.round(Math.max(a,60)),v=>e.style.left=v+'px');put('t',Math.round(b),v=>e.style.top=v+'px');put('w',y(S.amt).toFixed(1),v=>$('wat').setAttribute('y',v));put('b',S.hi,()=>{$('okb').setAttribute('y',y(S.hi));$('okb').setAttribute('height',(S.hi-S.lo)*96);$('okl').setAttribute('d',`M0 ${y(S.hi)}H96M0 ${y(S.lo)}H96`)})}
// 고개, 입, 눈, 볼 움직임
function aim(k,dt){const t=S.n,st=S.st,sw=calm?0:.02+.03*hard(S.done),lk=st==='look',e=(v,to,r)=>k?ease(v,to,r,dt):to;S.shake=Math.max(0,S.shake-dt);
 S.open=e(S.open,st==='open'?1:0,st==='open'?11:16);S.puff=e(S.puff,st==='open'?S.amt*.4:st==='gulp'?S.amt*clamp(1-S.age*1.05,0,1):0,12);const o=S.open,mad=clamp(.55-S.g.pat/100,0,.5)*2,H=F.head,gulp=st==='gulp'&&!calm?Math.sin(S.age*15)*.03:0;
 H.rotation.order='YXZ';H.position.set(.5+Math.sin(t*1.1)*sw,.12+Math.sin(t*1.7+1)*sw*.7+gulp,0);H.rotation.set(TILT-o*.1+(st==='happy'?.16:0),YAW+(S.shake&&!calm?Math.sin(t*36)*.13*S.shake*1.6:Math.sin(t*.8)*sw)+(lk?.12:0),Math.sin(t*.9)*sw+(st==='happy'&&!calm?Math.sin(t*4)*.06:0));
 F.body.scale.set(1,1+(calm?0:Math.sin(t*2)*.008)+gulp*.3,1);F.tail.rotation.z=calm?0:Math.sin(t*(mad>.4?5:1.8))*.12;
 const shut=st==='gulp'||st==='happy'||S.shake>0||st==='wait'&&t%2.9<.13;cat.face({mouth:o,shut,wide:lk,anger:mad,lx:lk?0:-.3,ly:lk?-1:st==='open'?.6:.9,sq:S.puff*.05+(st==='wait'&&!calm?Math.sin(t*2.4)*.008:0)});
 cat.nose.scale.setScalar(1+(calm||st!=='wait'?0:Math.max(0,Math.sin(t*9))*Math.max(0,Math.sin(t*1.3))*.12));cat.g.scale.x*=1+S.puff*.07;
 const w=clamp(S.amt,0,1),wl=st==='open'&&w>.03;F.water.visible=wl;if(wl){F.water.position.set(0,-.7+w*.11,.98);F.water.scale.set(.15+w*.075,.03+w*.1,.17)}
 F.g.updateMatrixWorld();mouth.set(0,-.47,1.14);cat.g.localToWorld(mouth);LIP.set(0,-.78,1.06);cat.g.localToWorld(LIP);
 fly.visible=lk;if(lk){const q=Math.min(1,S.age*1.6),u=Math.max(0,1-S.t*3),n=new T.Vector3(0,.02,1.2);cat.g.localToWorld(n);fly.position.set(n.x-1.2*(1-q)-u*1.2,n.y+(1-q)*1+u*1.4+Math.sin(t*3)*.02,n.z+.05);fly.rotation.y=-.5;const f=q<1||u>0?26:5;fly.children[0].rotation.y=Math.sin(t*f)*.8;fly.children[1].rotation.y=-Math.sin(t*f)*.8}}
function move(){bot.position.set(S.bx,S.by,mouth.z+.03);const q=S.p;squeeze.scale.set(1-q*.2,1,1+q*.1);inside.scale.y=Math.max(.12,1-S.done/SIPS*.85)}
function emit(p){const v=p;S.drops.push({x:S.bx,y:S.by,vx:rnd(-.05,.05),vy:-.5-v*.4,a:0,hit:0,z:mouth.z+.03});if(S.drops.length>DROPS)S.drops.shift()}
function fall(dt){S.drops=S.drops.filter(d=>{d.a+=dt;if(d.hit===2){if(d.a>0){d.vy=-d.g*(.35+d.a);d.y+=d.vy*dt;d.x+=d.vx*dt}return d.a<1.3}d.vy-=6.5*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.hit)return d.a<(d.hit>1?.9:.45);if(d.y<mouth.y-.02+S.amt*.1){if(S.st==='open'||S.st==='gulp')return false;d.hit=1;d.a=0;d.y+=.06;d.vx=rnd(-1.2,1.2);d.vy=rnd(.6,1.5)}return true});
 for(let i=0;i<DROPS;i++){const d=S.drops[i];if(d){d0.position.set(d.x,d.y,d.z);const q=d.hit===2?d.k*clamp(4*(1.3-d.a),0,1):d.hit?.55:1;d0.scale.set(q*.85,q*(d.hit===2?1.25+Math.min(.7,-d.vy*.6):1.2),q*(d.hit===2?.6:.85))}else d0.scale.setScalar(0);d0.updateMatrix();drops.setMatrixAt(i,d0.matrix)}drops.instanceMatrix.needsUpdate=true}
// 키보드: 스페이스로 누르고 떼기
addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&S.g&&!S.g.over&&$('rest').hidden&&e.target.tagName!=='BUTTON'){e.preventDefault();PT.down=true;if(S.st!=='open')S.early=1}});addEventListener('keyup',e=>{if(e.code==='Space'&&PT.down){PT.down=false;if(S.st==='open'&&S.amt>.04&&!S.g.over)let_go(S.g)}});
