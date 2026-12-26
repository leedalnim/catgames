/* 나물이 물먹이기: 열면 바로 시작하는 한 판짜리 게임.
   입을 벌리면 꾹 눌러 물을 주고, 물방울 눈금이 민트 띠에 왔을 때 손을 뗍니다. 넘치면 턱이 젖습니다.
   SIPS 모금 수, 뒤로 갈수록 입을 짧게 벌리고 띠가 좁아집니다 */
const{T,rnd,clamp,ss,ease,calm,clay,blob,puffy,add,curve,PT,pop,say}=Kit,N=Kit.CATS.namul;
const SIPS=12,hard=n=>Math.min(1,n/(SIPS-1)),openTime=n=>3.4-1.5*hard(n),bandSize=n=>.27-.12*hard(n),speed=n=>.42+.2*hard(n);
const Z=1.75,DROPS=70,$=i=>document.getElementById(i),d0=new T.Object3D(),h0={};
let F={},bot,squeeze,inside,drops,fly,S=null;const mouth=new T.Vector3(),LIP=new T.Vector3();
Kit.start({id:'water',direct:true,bright:.97,title:'나물이 물먹이기',how:'나물이가 입을 벌리면 화면을 꾹 누르고, 물방울이 민트 띠에 차면 손을 떼세요. 키보드는 스페이스.',stages:[{name:'나물이',cat:N,room:Kit.ROOM.day,light:Kit.LIGHT.day}],center:[0,1.6,Z],music:{bpm:84,key:262},
 goal:()=>S?`${Math.min(S.done+1,SIPS)} / ${SIPS} 모금`:'',
 // 입이 화면 한가운데 크게 오도록 얼굴만 가까이
 view(w,h){const t=Math.tan(12*Math.PI/180),top=96,bt=56,ef=Math.max(200,h-top-bt),d=Math.max(3.7/2/t*h/ef,2.62/2/t/Kit.cam.aspect),vh=2*d*t,cy=-.3+(top-bt)/2*vh/h;Kit.cam.position.set(0,cy+d*.24,d+1);Kit.cam.lookAt(0,cy,1)},
 build(sc){const M=(c,k=2,o={})=>clay(k,{color:c,...o}),fur=M(N.fur,0),tip=M('#fff1df',0),skin=clay(0,{vertexColors:true}),lip=M('#c98a78'),dark=M('#6d4038',2,{bump:.5}),pink=M('#f08d99',2,{gloss:2.4}),gum=M('#d9707f',2,{gloss:2.2}),deep=M('#8e3348',2,{gloss:1.2}),tooth=M('#fffaf0',2,{gloss:2.6,bump:.4});
  const G=F.g=new T.Group();sc.add(G);
  // 얼굴: 화면 밖까지 꽉 차는 머리
  const hx=2.7,hy=2.75,hz=1.55,A=Kit.hex(N.fur),B=Kit.hex('#fff1df'),D=Kit.hex('#dcb491'),K=Kit.hex('#f59a98');
  const hz_=(x,y)=>hz*Math.pow(Math.max(0,1-Math.abs(x/hx)**2.15-Math.abs(y/hy/(y<0?1.45:1))**2.15),1/2.15);
  const hg=blob(hx,hy,hz,104,84,(x,y,z)=>{[x,y,z]=puffy(x,y,z);if(y<0)y*=1.45;x*=1.4+.16*ss(.6,-1.4,y);if(z>0){z+=.13*Math.exp(-(x*x)/.05)*ss(-.3,.1,y)*ss(1.5,.5,y)}return[x,y,z]});
  Kit.paint(hg,(x,y,z)=>{let c=Kit.mix(A,B,ss(1.25,.5,Math.hypot(x/1.15,(y+.95)/1.1)));c=Kit.mix(c,B,.6*ss(.3,.05,Math.abs(x))*ss(1.7,.2,y)*ss(-.6,0,y));c=Kit.mix(c,D,.35*ss(.56,.36,Math.hypot(Math.abs(x)-.84,y-.62)));return Kit.mix(c,K,.55*ss(1,.15,Math.hypot((Math.abs(x)-1.08)/.36,(y+.12)/.22)))});add(G,hg,skin,0,0,0,false);
  const ear=(x,y,z)=>{const k=y>-.5?1-.56*Math.pow((y+.5)/1.5,1.25):1;return[x*k,y,z*k]};F.ears=[-1,1].map(s=>{const o=new T.Group();o.position.set(s*1.5,2.35,-.1);G.add(o);add(o,blob(.86,.95,.42,40,32,ear),fur,0,.3,0);add(o,blob(.52,.64,.17,32,26,ear),M(N.bean),-s*.04,.2,.28);return{o,s}});
  // 눈: 단순한 점토 눈. 감으면 웃는 선 하나로 바뀝니다
  F.eyes=[-1,1].map(s=>{const o=new T.Group(),x=s*.84,y=.64;o.position.set(x,y,hz_(x,y)-.01);o.rotation.set(-.12,s*.24,0);G.add(o);const e=new T.Group();o.add(e);add(e,blob(.345,.375,.12,36,30),M('#7a5546',2,{bump:.4}));add(e,blob(.31,.34,.15,36,30),M(N.iris,2,{gloss:1.8,bump:.5}),0,0,.02);const pu=new T.Group();pu.position.z=.13;e.add(pu);add(pu,blob(.2,.27,.07,30,26),M('#3b2c28',2,{bump:.3,gloss:1.6}),0,0,0,false);const hl=add(e,blob(.075,.085,.03,16,12),M('#ffffff',2,{bump:.2}),-.08,.13,.2,false);add(e,blob(.035,.04,.02,12,10),M('#ffffff',2,{bump:.2}),.09,-.1,.195,false);
   const c=add(o,new T.TubeGeometry(curve([[-.3,-.09,.02],[-.17,.08,.09],[0,.14,.11],[.17,.08,.09],[.3,-.09,.02]]),26,.042,12),M('#7a5546',2,{bump:.5}));c.visible=false;return{o,e,pu,c,s}});
  // 코: 도톰한 삼각 코, 콧구멍, 인중
  F.nose=new T.Group();F.nose.position.set(0,-.12,hz_(0,-.12)+.2);G.add(F.nose);add(F.nose,blob(.29,.19,.17,40,30,(x,y,z)=>[x*(1+.42*y)*(1-.12*Math.max(0,-y)),y+.12*x*x,z]),M(N.nose,2,{gloss:2.6}),0,0,0);for(const s of[-1,1]){const n=add(F.nose,blob(.05,.034,.03,16,12),dark,s*.125,-.035,.135,false);n.rotation.z=s*.5}add(F.nose,new T.TubeGeometry(curve([[0,-.15,.1],[0,-.27,.1],[0,-.38,.13]]),14,.022,10),lip,0,0,0,false);
  // 볼록한 주둥이 두 짝과 수염 자리, 윗입술, 위 송곳니
  F.up=new T.Group();F.up.position.set(0,-.5,1.42);G.add(F.up);F.pads=[-1,1].map(s=>{const o=new T.Group();o.position.set(s*.36,0,.1);F.up.add(o);add(o,blob(.47,.35,.46,36,28,(x,y,z)=>{[x,y,z]=puffy(x,y,z);return[x,y*(1-.12*x*s),z]}),tip);
   add(o,new T.TubeGeometry(curve([[-s*.34,-.1,.33],[-s*.22,-.25,.36],[s*.02,-.31,.33],[s*.26,-.25,.24],[s*.42,-.1,.08]]),30,.035,12),lip);
   for(let r=0;r<3;r++)for(let k=0;k<3;k++){const px=.02+k*.13+(r%2)*.05,py=.12-r*.12,q=Math.max(0,1-(px/.47)**2-(py/.35)**2);add(o,blob(.02,.02,.014,10,8),lip,s*px,py,.46*Math.sqrt(q)-.002,false)}
   for(let r=0;r<3;r++){const y=.1-r*.11,c=curve([[s*.36,y,.24],[s*.85,y+.12-r*.1,.36],[s*1.45,y+.12-r*.22,.16],[s*2,y-.05-r*.32,-.2]]),g=new T.TubeGeometry(c,24,.026,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=Math.floor(i/7)/24,a=c.getPointAt(u),f=1-.75*u;p.setXYZ(i,a.x+(p.getX(i)-a.x)*f,a.y+(p.getY(i)-a.y)*f,a.z+(p.getZ(i)-a.z)*f)}add(o,g,M('#fffaf0'),0,0,0,false)}return{o,s}});
  F.fang=[-1,1].map(s=>add(F.up,blob(.055,.17,.055,18,16,(x,y,z)=>{const k=y<0?1+y*.72:1;return[x*k,y,z*k]}),tooth,s*.3,-.32,.3));
  // 입안: 어두운 목구멍과 주름진 입천장
  F.in=new T.Group();F.in.position.set(0,-.72,1.18);G.add(F.in);add(F.in,blob(.62,.5,.34,40,30),deep,0,-.16,0);for(let i=0;i<4;i++)add(F.in,new T.TubeGeometry(curve([[-.36+i*.03,.1-i*.02,.3+i*.06],[0,.17-i*.02,.36+i*.06],[.36-i*.03,.1-i*.02,.3+i*.06]]),16,.03,8),gum);
  // 아래턱: 물이 고이는 그릇 모양. 뒤쪽을 축으로 열립니다
  const J=F.jaw=new T.Group();J.position.set(0,-.66,.95);G.add(J);const bowl=(rx,ry,rz,n,m)=>blob(rx,ry,rz,n,m,(x,y,z)=>[x,Math.min(y,0),z]);add(J,blob(.72,.52,.86,40,30,(x,y,z)=>[x*(1-.1*z),Math.min(y,.06),z]),tip,0,-.06,.3);add(J,bowl(.57,.02,.7,44,30),deep,0,.012,.34,false);
  const ring=(rx,rz,r,m,y)=>{const c=new T.CatmullRomCurve3(Array.from({length:30},(_,i)=>{const a=i/30*Kit.TAU;return new T.Vector3(Math.cos(a)*rx*(1-.1*Math.sin(a)),y+.012*Math.sin(a*5),.32+Math.sin(a)*rz)}),true);return add(J,new T.TubeGeometry(c,90,r,14,true),m)};ring(.65,.79,.075,lip,.02);ring(.55,.69,.07,gum,.045);
  for(let i=-3;i<=3;i++){const a=Math.PI/2-i*.17,b=Math.abs(i)===3;add(J,blob(b?.052:.04,b?.13:.055,b?.052:.036,16,14,(x,y,z)=>{const k=b&&y>0?1-y*.72:1;return[x*k,y,z*k]}),tooth,Math.cos(a)*.56,b?.13:.09,.32+Math.sin(a)*.7)}
  // 혀: 가운데 골과 오돌토돌한 돌기
  F.tongue=new T.Group();F.tongue.position.set(0,.06,.3);J.add(F.tongue);add(F.tongue,blob(.37,.15,.58,40,30,(x,y,z)=>[x*(1-.14*z),y*(1-.0)-(y>0?.42*Math.exp(-(x*x)/.02)*(1-z*z):0)+.1*z*z,z]),pink);for(let r=0;r<6;r++)for(let k=-2;k<=2;k++){if(!k)continue;const x=k*.105+(r%2)*.03*Math.sign(k),z=-.32+r*.13,q=1-(x/.37)**2-(z/.58)**2;if(q>.05)add(F.tongue,blob(.021,.016,.024,10,8),M('#fbb3b8',2,{gloss:2.4}),x,.15*Math.sqrt(q)+.03*z*z+.002,z,false)}
  // 입안에 고이는 물
  F.water=add(J,new T.CircleGeometry(1,48),new T.MeshPhongMaterial({color:'#8fd6fb',transparent:true,opacity:.72,shininess:140,specular:'#ffffff',emissive:'#2a6f94',emissiveIntensity:.25,depthWrite:false}),0,.05,.32,false);F.water.rotation.x=-Math.PI/2;F.water.renderOrder=3;F.wring=add(J,new T.TorusGeometry(1,.03,8,40),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.8}),0,0,.4,false);F.wring.rotation.x=Math.PI/2;F.wring.renderOrder=4;
  // 물통: 꼭지 끝이 원점이고 +y로 몸통이 이어집니다
  bot=new T.Group();sc.add(bot);bot.rotation.z=-1.32;bot.rotation.x=.1;bot.scale.setScalar(.78);const lat=(a,n=44)=>new T.LatheGeometry(a.map(p=>new T.Vector2(...p)),n),milk=M('#fbf7ef',2,{gloss:1.6}),glass=M('#f3f8fa',2,{transparent:true,opacity:.42,depthWrite:false,gloss:3});
  add(bot,lat([[.02,0],[.06,.0],[.085,.03],[.09,.08],[.1,.4],[.14,.42],[.14,.48],[.105,.5],[.14,.53],[.14,.59],[.11,.62]]),M('#e4f1f6',2,{gloss:2.4}));add(bot,blob(.045,.02,.045,14,10),M('#7fb9d6'),0,.004,0,false);add(bot,lat([[.001,.6],[.25,.6],[.3,.65],[.31,.95],[.27,1.01],[.001,1.02]]),milk);for(let i=0;i<20;i++){const a=i/20*Kit.TAU;add(bot,blob(.022,.15,.022,6,6),milk,Math.cos(a)*.31,.8,Math.sin(a)*.31,false)}
  squeeze=new T.Group();squeeze.position.y=1;bot.add(squeeze);inside=add(squeeze,lat([[.001,.02],[.24,.05],[.46,.24],[.49,.42],[.49,1.6],[.42,1.74],[.001,1.76]]),new T.MeshPhongMaterial({color:'#a3daf6',transparent:true,opacity:.7,shininess:60}),0,0,0,false);const gl=add(squeeze,lat([[.24,0],[.46,.16],[.55,.4],[.55,1.66],[.46,1.82],[.001,1.85]]),glass);gl.renderOrder=2;for(let i=0;i<7;i++)add(squeeze,blob(i%2?.055:.1,.016,.014,12,8),M('#9fbccb'),-.03,.5+i*.17,.545,false);
  const sk=M('#ffdcc8',2,{gloss:1.3});[[1.5,-.02],[1.78,.03],[2.06,.03],[2.32,-.03]].forEach(([y,q],i)=>{const f=add(bot,blob(.36,.145,.17,28,22,puffy),sk,.32-q,y,.52);f.rotation.y=.5;add(bot,blob(.07,.06,.03,14,10),M('#ffc6b8',2,{gloss:2}),.02-q,y+.01,.665,false)});add(bot,blob(.17,.42,.19,28,22,puffy),sk,-.52,1.72,.18).rotation.z=.12;add(bot,blob(.62,.75,.4,30,24,puffy),sk,.62,2,-.02);
  drops=new T.InstancedMesh(new T.SphereGeometry(.075,16,12),new T.MeshPhongMaterial({color:'#8fd6fb',shininess:140,specular:'#ffffff',emissive:'#2a6f94',emissiveIntensity:.3}),DROPS);drops.frustumCulled=false;sc.add(drops);
  // 나비: 코 위에 앉습니다
  fly=new T.Group();sc.add(fly);for(const s of[-1,1]){const w=new T.Group();fly.add(w);add(w,blob(.24,.2,.03,24,18),M('#ffd46b'),s*.24,.1,0);add(w,blob(.17,.14,.03,24,18),M('#ffb0c0'),s*.18,-.12,0);add(w,blob(.06,.05,.02,12,10),M('#fff6e9'),s*.28,.12,.03,false)}add(fly,blob(.04,.18,.045,16,14),M('#8a5a3c'),0,0,.02);
  $('app').insertAdjacentHTML('beforeend','<svg id="sip" class="off" viewBox="0 0 96 122" aria-hidden="true"><defs><clipPath id="sc1"><path d="M48 8C60 34 84 50 84 78a36 36 0 0 1-72 0C12 50 36 34 48 8Z"/></clipPath></defs><path d="M48 8C60 34 84 50 84 78a36 36 0 0 1-72 0C12 50 36 34 48 8Z" fill="#fffaf2" stroke="#fff" stroke-width="9" stroke-linejoin="round"/><g clip-path="url(#sc1)"><rect id="wat" x="0" width="96" height="122" fill="#8fd3f7"/><rect id="okb" x="0" width="96" fill="#3ccf9b" opacity=".55"/><path id="okl" stroke="#1f9a72" stroke-width="3" stroke-dasharray="7 6"/></g><ellipse cx="31" cy="76" rx="6" ry="13" fill="#fff" opacity=".6" transform="rotate(14 31 76)"/></svg>')},
 enter(i,g){S={g,st:'wait',t:1,age:0,n:0,done:0,amt:0,lo:.5,hi:.8,p:0,acc:0,drops:[],bx:1.2,by:1.4,yaw:.72,pit:-.42,open:0,lick:0,shake:0,row:0,best:0,perfect:0,wet:0,puff:0,first:true};aim(0,.016);S.bx=mouth.x+.95;S.by=mouth.y+.5;if(g)say('나물이가 입을 벌릴 때까지 기다려요')},
 press(){if(S.st==='wait'||S.st==='gulp'||S.st==='look'){S.early=1}},
 release(g){if(S.st==='open'&&S.amt>.04)let_go(g)},
 idle(){},
 step(dt,g){S.t-=dt;S.age+=dt;S.n+=dt;if(!S.first)Kit.tire(dt*.35);if(!g.over)turn(dt,g);
  aim(1,dt);S.bx=ease(S.bx,mouth.x+(S.st==='open'?.12:.8),9,dt);S.by=ease(S.by,mouth.y+(S.st==='open'?.4:.42),9,dt);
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
 pop(p?(S.row>2?`완벽! ${S.row}연속`:'완벽!'):'꿀꺽',[0,1.35,Z],p?'good':'');to('gulp',1.05);say('꿀꺽꿀꺽')}
function miss(g){S.done++;S.row=0;Kit.tire(S.amt>.05?5:8);Kit.sfx.huh();pop(S.amt>.05?'모자라다냥…':'입 아프다냥…',[0,1.35,Z],'bad');S.amt=0;to('gulp',.8);say('입을 다물기 전에 주세요')}
function after(g){S.amt=0;if(S.done>=SIPS){to('happy',9);pop('배부르다냥 ♥',[0,1.35,Z],'big');Kit.sfx.purr();Kit.end(true)}else if(S.done%4===3&&!S.saw){S.saw=1;to('look',rnd(1.4,2.2));say('나비다! 돌아볼 때까지 기다려요');Kit.sfx.pop()}else{if(S.done%4!==3)S.saw=0;to('wait',rnd(.45,1.5-.5*hard(S.done)));say('또 벌릴 때까지 기다려요')}}
function wet(s,n){S.wet++;S.shake=.6;Kit.tire(n);Kit.noise(.25,2600,.25,.7);Kit.buzz(25);pop(s,[0,1.35,Z],'bad')}
function dribble(){for(let i=0;i<11;i++){const x=(i-5)*.085+rnd(-.03,.03);S.drops.push({x:LIP.x+x,y:LIP.y+.16-Math.abs(x)*.12,vx:x*.12,vy:0,a:-Math.abs(i-5)*.03-rnd(0,.12),hit:2,z:LIP.z-.2,k:rnd(.6,1.05),g:rnd(.5,1.5)})}}
function gauge(){const e=$('sip'),on=S.st==='open'&&!S.g.over,put=(k,v,f)=>{if(h0[k]!==v){h0[k]=v;f(v)}},y=v=>112-v*96;put('c',on?(S.amt>=S.lo&&S.amt<=S.hi?'in':''):'off',v=>e.setAttribute('class',v));if(!on)return;const[a,b]=Kit.spot(-1.1,-1.75,Z);put('x',Math.round(Math.max(a,60)),v=>e.style.left=v+'px');put('t',Math.round(b),v=>e.style.top=v+'px');put('w',y(S.amt).toFixed(1),v=>$('wat').setAttribute('y',v));put('b',S.hi,()=>{$('okb').setAttribute('y',y(S.hi));$('okb').setAttribute('height',(S.hi-S.lo)*96);$('okl').setAttribute('d',`M0 ${y(S.hi)}H96M0 ${y(S.lo)}H96`)})}
// 얼굴 움직임: 턱, 혀, 볼, 눈꺼풀, 코를 따로 움직입니다
function aim(k,dt){const t=S.n,st=S.st,sw=calm?0:.03+.05*hard(S.done),lk=st==='look',e=(v,to,r)=>k?ease(v,to,r,dt):to;S.shake=Math.max(0,S.shake-dt);
 S.open=e(S.open,st==='open'?1:0,st==='open'?11:16);S.puff=e(S.puff,st==='open'?S.amt*.5:st==='gulp'?S.amt*clamp(1-S.age*1.05,0,1):0,12);S.yaw=e(S.yaw,0,6);const o=S.open,mad=clamp(.55-S.g.pat/100,0,.5)*2,G=F.g;
 G.position.set(Math.sin(t*1.1)*sw,Math.sin(t*1.7+1)*sw*.7+(st==='gulp'&&!calm?Math.sin(S.age*15)*.025:0),0);G.rotation.set(-.05-o*.06+(st==='gulp'?-.05:0),S.shake&&!calm?Math.sin(t*36)*.13*S.shake*1.6:Math.sin(t*.8)*sw*.5,Math.sin(t*.9)*sw*.4);
 F.jaw.rotation.x=-.3+o*.72;F.jaw.position.y=-.52-o*.2;F.jaw.position.z=.72+o*.26;F.jaw.scale.set(.9+o*.12,1,.86+o*.14);F.in.visible=o>.08;F.in.scale.set(1,.3+o*.8,1);F.up.position.y=-.5+o*.05;F.up.rotation.x=-o*.12;F.fang.forEach(f=>f.scale.y=.25+o*.75);
 const lap=st==='open'&&S.amt<.05?.5+.5*Math.sin(t*5):0;F.tongue.position.y=.06+lap*.05;F.tongue.position.z=.3+lap*.1;F.tongue.rotation.x=-lap*.12;
 F.pads.forEach(p=>{p.o.scale.setScalar(1+S.puff*.26);p.o.position.x=p.s*(.36+S.puff*.07)});const sn=calm?0:st==='wait'?Math.max(0,Math.sin(t*9))*Math.max(0,Math.sin(t*1.3)):0;F.nose.scale.set(1+sn*.06,1-sn*.05,1);F.nose.position.y=-.12+sn*.015;
 const w=clamp(S.amt,0,1),wl=st==='open'&&w>.03;F.water.visible=wl;if(wl){F.water.position.y=.1+w*.15;const r=.3+w*.26;F.water.scale.set(r,r*1.24,1);F.wring.visible=PT.down&&!calm;const q=t*2.6%1;F.wring.position.y=F.water.position.y+.01;F.wring.scale.setScalar(.06+q*.2);F.wring.material.opacity=.8*(1-q)}else F.wring.visible=false;
 const shut=st==='gulp'||st==='happy'||S.shake>0?1:st==='wait'&&t%2.9<.13?1:st==='open'?.1:.12+mad*.4;S.lid=e(S.lid??.12,shut,18);const lx=lk?0:.1+.12*o,ly=lk?-.5:st==='open'?-.15:0,cl=S.lid>.7;F.eyes.forEach(q=>{q.e.visible=!cl;q.c.visible=cl;q.e.scale.y=clamp(1.12-S.lid*.95,.12,1);q.pu.position.x=lx*.3+(lk?-q.s*.06:0);q.pu.position.y=ly*.14;const w=e(q.pu.scale.x,lk?1.2:st==='open'?1.08:.8,8);q.pu.scale.set(w,.9+w*.1,1);q.e.rotation.z=q.s*mad*-.12});
 F.ears.forEach(q=>q.o.rotation.set(-.08,0,-q.s*(.16+mad*.4+(lk&&Math.sin(t*16)>0?.12:0)+(S.shake?.25:0))));
 G.updateMatrixWorld();mouth.set(0,.12,.34);F.jaw.localToWorld(mouth);LIP.set(0,-.1,1.18);F.jaw.localToWorld(LIP);
 fly.visible=lk;if(lk){const q=Math.min(1,S.age*1.6),u=Math.max(0,1-S.t*3);fly.position.set(-1.6*(1-q)+u*1.6,.55+(1-q)*1.2+u*1.5+Math.sin(t*3)*.02,2.25);const f=q<1||u>0?26:5;fly.children[0].rotation.y=Math.sin(t*f)*.8;fly.children[1].rotation.y=-Math.sin(t*f)*.8}}
function move(){bot.position.set(S.bx,S.by,mouth.z+.78);const q=S.p;squeeze.scale.set(1-q*.24,1,1+q*.14);inside.scale.y=Math.max(.12,1-S.done/SIPS*.85)}
function emit(p){const v=p;S.drops.push({x:S.bx,y:S.by,vx:rnd(-.12,.04)-.12,vy:-.5-v*.4,a:0,hit:0,z:mouth.z+.76});if(S.drops.length>DROPS)S.drops.shift()}
function fall(dt){S.drops=S.drops.filter(d=>{d.a+=dt;if(d.hit===2){if(d.a>0){d.vy=-d.g*(.35+d.a);d.y+=d.vy*dt;d.x+=d.vx*dt}return d.a<1.3}d.vy-=6.5*dt;if(!d.hit)d.z-=1.1*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.hit)return d.a<(d.hit>1?.9:.45);if(d.y<mouth.y-.02+S.amt*.1){if(S.st==='open'||S.st==='gulp')return false;d.hit=1;d.a=0;d.y+=.06;d.vx=rnd(-1.2,1.2);d.vy=rnd(.6,1.5)}return true});
 for(let i=0;i<DROPS;i++){const d=S.drops[i];if(d){d0.position.set(d.x,d.y,d.z);const q=d.hit===2?d.k*clamp(4*(1.3-d.a),0,1):d.hit?.55:1;d0.scale.set(q*.85,q*(d.hit===2?1.25+Math.min(.7,-d.vy*.6):1.2),q*(d.hit===2?.6:.85))}else d0.scale.setScalar(0);d0.updateMatrix();drops.setMatrixAt(i,d0.matrix)}drops.instanceMatrix.needsUpdate=true}
// 키보드: 스페이스로 누르고 떼기
addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&S.g&&!S.g.over&&$('rest').hidden&&e.target.tagName!=='BUTTON'){e.preventDefault();PT.down=true;if(S.st!=='open')S.early=1}});addEventListener('keyup',e=>{if(e.code==='Space'&&PT.down){PT.down=false;if(S.st==='open'&&S.amt>.04&&!S.g.over)let_go(S.g)}});
