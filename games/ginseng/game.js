/* 자는 고양이 몰래 홍삼 먹기: 열면 바로 시작하는 한 판짜리 게임.
   홍삼 스틱을 오른쪽으로 끌어 뜯고, 위로 밀어 올려 짜 먹습니다. 손이 빠를수록 바스락 소리가 커집니다.
   유자가 코를 골면(콧방울이 커지면) 빨라도 괜찮고, 눈을 뜨면 가만히 있어야 합니다.
   위쪽 막대는 유자의 잠입니다. 홍삼은 사람만 먹습니다. 유자는 츄르인 줄 알 뿐, 먹지 않습니다.
   QUIET 조용할 때 괜찮은 손 빠르기(1초에 몇 점), SNORE 코 골 때 괜찮은 빠르기, TEAR 뜯는 데, PUSH 짜는 데 필요한 거리 */
const{T,rnd,clamp,ss,ease,calm,clay,blob,puffy,add,PT,pop,say,E,L,tube,melt,hex,mix}=Kit,CAT=Kit.CATS.yuja;
const CX=-.72,CY=.62,STICKS=6,QUIET=150,SNORE=620,TEAR=230,PUSH=620,DRAIN=1,hard=n=>Math.min(1,n/(STICKS-1)),warnTime=n=>.85-.33*hard(n),lookTime=n=>rnd(1.2,1.7)+.7*hard(n),napTime=n=>rnd(3.2,5.6)-1.3*hard(n);
const HOME=[.72,-2.02,2.2],LEN=2.1,ME=[1.02,1.02,1.3];
let S=null,me,cat,body,chest,bubble,stick,cap,jelly,thumb,grip,pinch,waves,box,keys={};
Kit.start({id:'ginseng',direct:true,bright:.98,title:'몰래 홍삼 먹기',how:'오른쪽으로 끌어 봉지를 뜯고, 위로 밀어 올려 짜 먹어요. 고양이가 눈을 뜨면 가만히 있으세요. 키보드는 오른쪽과 위쪽 화살표, 빨리는 시프트.',
 stages:[{name:'고양이',cat:CAT,room:Kit.ROOM.pink,light:Kit.LIGHT.pink}],center:[0,1.6,1],music:{bpm:72,key:262},reach:5,
 goal:()=>S?`홍삼 ${Math.min(S.done+1,STICKS)} / ${STICKS}`:'',
 view(w,h){const t=Math.tan(12*Math.PI/180),top=100,bt=50,ef=Math.max(200,h-top-bt),d=Math.max(5.7/2/t*h/ef,3.75/2/t/Kit.cam.aspect),vh=2*d*t,cy=-.18+(top-bt)/2*vh/h;Kit.cam.position.set(0,cy+d*.16,d+.4);Kit.cam.lookAt(0,cy,.4)},
 // 왼쪽 방석에서 자는 유자와 오른쪽 아래 스틱은 또렷하게, 오른쪽 앞에서 이쪽을 보고 먹는 사람은 흐릿하게
 build(sc){const M=(c,k=2,o={})=>clay(k,{color:c,bump:.35,...o}),fur=()=>Kit.furOf(CAT),F=hex(CAT.fur),W=hex(CAT.tip);
  // 몸을 말고 자는 유자: 등, 엉덩이, 앞발이 한 덩어리
  body=new T.Group();body.position.set(CX,CY,-.6);body.scale.setScalar(.66);sc.add(body);
  chest=add(body,melt([E([.1,.1,-.1],[1.4,.82,.95]),E([.85,.16,-.05],[.85,.78,.92],{k:.4}),E([-.6,-.05,.15],[.75,.62,.8],{k:.4}),E([1.05,-.42,.72],[.5,.24,.36],{k:.18}),L([-.75,-.42,.75],[-.35,-.47,1.18],.21,.2,{k:.16}),L([.02,-.42,.8],[.12,-.47,1.18],.21,.2,{k:.16})],{step:.085,paint:(x,y,z)=>mix(F,W,Math.max(ss(1.02,1.16,z)*ss(.5,.3,x),ss(.86,1,z)*ss(.6,.8,x)))}),fur());
  body.tail=add(body,melt(tube([[1.7,-.2,-.2],[1.95,-.42,.45],[1.5,-.5,1.05],[.85,-.52,1.28],[.5,-.5,1.32]],.23,.19,14),{step:.07,paint:x=>mix(F,W,ss(.95,.75,x))}),fur());
  cat=Kit.makeCat({mouths:[0,1]});cat.dress(CAT);cat.g.scale.setScalar(.9);body.add(cat.g);
  bubble=add(cat.g,blob(1,1,1,28,22),new T.MeshPhongMaterial({color:'#bfe6fb',transparent:true,opacity:.5,shininess:160,specular:'#ffffff',emissive:'#5a8fb0',emissiveIntensity:.25,depthWrite:false}),.12,-.22,1.1,false);
  // 방석과 러그
  // 구름 방석과 침대
  const puff=(x,y,r,o={})=>E([x,y,o.z||0],[r,r*.72,r*.8],{k:.16,...o});
  add(sc,melt([E([0,0,-.1],[1.55,.5,1.05]),puff(-1.35,.22,.5),puff(-1.0,.62,.46,{z:-.55}),puff(-.35,.85,.5,{z:-.7}),puff(.4,.82,.48,{z:-.7}),puff(1.02,.55,.46,{z:-.5}),puff(1.4,.12,.48),puff(1.05,-.28,.5,{z:.55}),puff(.35,-.38,.5,{z:.75}),puff(-.4,-.38,.5,{z:.75}),puff(-1.08,-.24,.5,{z:.55})],{step:.085,occ:[E([0,.45,-.1],[1.05,.6,.8])],paint:()=>hex('#f8a9ba')}),clay(2,{vertexColors:true,bump:.4}),CX-.08,CY-.62,-.6);
  const bed=add(sc,melt([E([0,-1.75,-.6],[10,1.45,1.6]),E([-1.7,-1.6,.5],[1.5,.9,.7],{k:.6}),E([1.6,-1.7,.5],[1.6,.9,.7],{k:.6})],{step:.2,occ:[E([CX,.05,-.6],[1.6,.55,1.2])],paint:()=>hex('#fff0df')}),clay(1,{vertexColors:true,bump:.7}));bed.receiveShadow=true;
  add(sc,melt([E([0,-3.55,.9],[10,1.15,1]),E([-1.6,-2.62,1.3],[1.3,.36,.55],{k:.4}),E([1.3,-2.66,1.3],[1.3,.36,.55],{k:.4})],{step:.18,paint:()=>hex('#c5b8ea')}),clay(2,{vertexColors:true,bump:.5}));
  // 홍삼 상자: 남은 스틱이 꽂혀 있습니다
  const red=hex('#c9574a'),gold=hex('#f3c469'),cream=hex('#fff3df');
  const sachet=(q,step)=>melt([L([0,.16,0],[0,LEN-.3,0],.27,.27,{fz:1.75-.0*q}),...(q?[E([0,q*(LEN-.5)*.5,.3],[.6,q*(LEN-.5)*.5+.12,.215],{k:.06,sub:1}),E([0,q*(LEN-.5)*.5,-.3],[.6,q*(LEN-.5)*.5+.12,.215],{k:.06,sub:1})]:[]),E([0,.0,0],[.29,.085,.05],{k:.08}),E([0,LEN-.13,0],[.27,.1,.07],{k:.08})],{step,shade:.6,paint:(x,y)=>{const b=(a,c)=>ss(a-.012,a+.012,y)*ss(c+.012,c-.012,y);return mix(mix(mix(red,gold,b(.3,.36)),gold,b(1.82,1.88)),cream,b(.52,1.42)*ss(.235,.215,Math.abs(x)))}});
  box=new T.Group();box.scale.setScalar(.86);box.position.set(-1.12,-1.78,1.5);box.rotation.y=.24;sc.add(box);{const g=blob(.56,.44,.36,40,30,(x,y,z)=>{const n=6,k=1/Math.pow(Math.abs(x)**n+Math.abs(y)**n+Math.abs(z)**n,1/n);return[x*k,y*k,z*k]});add(box,g,M('#c9574a',2,{gloss:1.3}),0,.42,0);add(box,blob(.4,.24,.05,30,20,puffy),M('#fff3df'),0,.44,.345,false);const mini=sachet(0,.09),mm=clay(2,{vertexColors:true,bump:.3,gloss:1.5});box.minis=[0,1,2,3,4].map(i=>{const m=add(box,mini,mm,-.34+i*.17,.55,.02-(i%2)*.12);m.scale.setScalar(.36);m.rotation.z=(2-i)*.06;return m})}
  // 웃는 홍삼 뿌리 그림
  const root=s=>{const g=new T.Group();add(g,melt([E([0,.08,0],[.15,.19,.07]),L([-.05,-.05,0],[-.13,-.3,0],.062,.022,{k:.06}),L([.05,-.05,0],[.12,-.31,0],.062,.022,{k:.06}),L([-.1,.08,0],[-.22,-.04,0],.036,.016,{k:.05}),L([.1,.08,0],[.22,-.03,0],.036,.016,{k:.05})],{step:.026}),M('#e0a56c',2,{bump:.3}),0,0,0,false);for(const q of[-1,0,1])add(g,blob(.042,.1,.022,14,10),M('#86c79a'),q*.062,.31-Math.abs(q)*.025,0,false).rotation.z=-q*.6;for(const q of[-1,1]){add(g,blob(.017,.021,.014,10,8),M('#4a2f2a',2,{bump:0}),q*.052,.12,.066,false);add(g,blob(.022,.013,.008,10,8),M('#ff9d95'),q*.09,.078,.056,false)}add(g,Kit.stick([[-.025,.082,.068],[0,.068,.071],[.025,.082,.068]],.0065),M('#4a2f2a',2,{bump:0}),0,0,0,false);g.scale.setScalar(s);return g};
  {const r=root(.62);r.position.set(0,.44,.39);box.add(r)}
  // 손에 든 스틱: 짠 정도별로 미리 빚어 바꿔 끼웁니다. 아래 끝이 원점
  stick=new T.Group();sc.add(stick);const sm=clay(2,{vertexColors:true,bump:.35,gloss:1.8});stick.forms=[0,.25,.5,.75,1].map((q,i)=>{const m=add(stick,sachet(q,.05),sm);m.visible=!i;m.receiveShadow=false;return m});stick.root=root(1);stick.root.position.set(0,.97,.165);stick.add(stick.root);
  cap=add(stick,melt([L([-.19,0,0],[.19,0,0],.1,.1,{fz:1.5}),E([0,.03,0],[.24,.1,.07],{k:.05})],{step:.032}),M('#f3c469',2,{gloss:1.8}),0,LEN+.02,0);
  jelly=add(stick,melt([E([0,0,0],[.155,.15,.13]),E([.015,.13,0],[.125,.12,.11],{k:.06}),E([.05,.25,0],[.075,.075,.07],{k:.05})],{step:.03}),M('#8e3322',2,{gloss:4,bump:.1}),0,LEN-.05,0);
  // 손: 뒤에서 받친 손과 앞에서 밀어 올리는 엄지, 뜯을 때만 나오는 오른손
  const sk=hex('#ffdccb'),tp=hex('#ffbfb2'),hm=clay(2,{vertexColors:true,bump:.25});
  grip=new T.Group();stick.add(grip);add(grip,melt([E([-.12,-.1,-.3],[.5,.46,.27]),...[0,1,2].map(i=>L([.2,.12-i*.23,-.22],[.36,.1-i*.23,.13],.135,.125,{k:.08})),L([-.1,-.4,-.3],[-.24,-1.2,-.3],.32,.3,{k:.25}),L([-.24,-1.2,-.3],[-.2,-1.95,-.6],.44,.52,{k:.03,col:'#a9d3ee'}),L([-.2,-1.95,-.6],[.15,-2.1,-1.9],.52,.55,{k:.1,col:'#a9d3ee'}),L([-.23,-1.08,-.3],[-.25,-1.24,-.3],.45,.45,{k:.04,col:'#fff4e6'})],{step:.065,shade:.5,paint:(x,y,z)=>mix(sk,tp,.5*ss(0,.15,z))}),hm);
  thumb=add(stick,melt([L([-.5,-.42,.02],[-.22,-.1,.3],.17,.155,{k:.1}),L([-.22,-.1,.3],[.02,.08,.33],.155,.15,{k:.1})],{step:.045,shade:.5,paint:(x,y)=>mix(sk,tp,.6*ss(-.12,.06,x))}),hm);add(thumb,blob(.085,.1,.03,18,14),M('#ffc9bd',2,{gloss:2.4,bump:.1}),-.0,.1,.462,false).rotation.z=-.5;
  pinch=Kit.makeHand(clay(2,{color:'#a9d3ee',bump:.4}));{const m=clay(2,{color:'#a9d3ee',bump:.4});pinch.remove(pinch.children[1]);add(pinch,melt([L([0,.72,-.03],[.3,1.12,-.3],.33,.4),L([.3,1.12,-.3],[.45,.6,-1.9],.4,.44,{k:.14})],{step:.06}),m)}pinch.scale.setScalar(.82);pinch.rotation.set(.15,-.25,-1.25);stick.add(pinch);
  me=person();sc.add(me);
  // 바스락 소리 물결: 민트는 괜찮은 크기, 분홍은 너무 큰 소리
  waves=new T.Group();sc.add(waves);waves.m=M('#7fd6b0',2,{gloss:1.6,bump:.1});waves.a=[];for(const s of[-1,1])for(let i=0;i<3;i++){const r=.5+i*.24,m=add(waves,Kit.stick(Array.from({length:9},(_,k)=>{const a=(k/8-.5)*1.15;return[s*Math.cos(a)*r,Math.sin(a)*r,0]}),.042),waves.m,0,0,0,false);waves.a.push({m,i,s})}
  sc.traverse(o=>{if(o.isMesh&&(o.parent===thumb||o.parent===stick&&o!==stick.forms[0]))o.receiveShadow=false})},
 enter(i,g){S={g,done:0,st:'nap',t:3.6,age:0,n:0,snore:0,phase:'in',pt:0,tear:0,push:0,v:0,loud:0,row:0,best:0,clean:0,caught:0,dirty:0,lx:null,ly:0,hide:1,wake:0,nz:0,grace:0,told:0};if(g)say('봉지를 오른쪽으로 살살 끌어 뜯어요');pose(.016)},
 press(){S.lx=null},idle(){},
 step(dt,g){S.n+=dt;S.age+=dt;S.pt+=dt;S.t-=dt;nap(dt,g);hand(dt,g);pose(dt)},
 result(g,w){return{title:w?(S.caught?'홍삼 다 먹었다!':'완전 범죄 성공!'):'고양이가 깼다냥!',nums:[['먹은 홍삼',S.done],['조용히',S.clean],['들킴',S.caught]],line:w?'고양이는 아직도 꿈나라예요.':'츄르인 줄 알았는데 홍삼이라 삐졌어요.'}}
});
// 홍삼 먹는 사람. 앞쪽 가까이 있어 초점이 나간 듯 흐릿합니다. 표정별로 한 번씩만 그려 줄였다 늘려 흐리고, 게임 중에는 그림만 바꿔 끼웁니다
function person(){const N=830,cv=document.createElement('canvas'),R3=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true}),sc=new T.Scene(),cm=new T.OrthographicCamera(-3.5,3.5,2.4,-4.6,.1,20),g=new T.Group(),L0=Kit.LIGHT.pink;cm.position.z=8;cm.updateMatrixWorld();sc.add(new T.HemisphereLight(0xffffff,0xffffff,1),g);R3.setSize(N,N,false);
 const sk=hex('#ffdccb'),ck=hex('#ff9d95'),hair='#8a5a48',mk=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
 // 얼굴은 앞을 봅니다. 등 뒤의 유자 쪽으로 살짝만 기울입니다
 const head=q=>melt([E([0,.35,0],[.86,.92,.86]),E([0,.1,.35],[.62,.55,.5],{k:.3}),...[-1,1].map(s=>E([s*.36,.02,.55],[.26+q*.09,.22+q*.08,.24+q*.06],{k:.16})),E([0,.2,.86],[.1,.085,.1],{k:.08}),E([0,.62,-.22],[1.02,.96,.98],{k:.03,col:hair}),E([0,1.0,.32],[.78,.42,.62],{k:.12,col:hair}),E([-.82,.25,-.05],[.27,.62,.42],{k:.12,col:hair}),E([.82,.25,-.05],[.27,.62,.42],{k:.12,col:hair}),E([0,1.72,-.42],[.4,.38,.4],{k:.05,col:hair}),L([0,-.5,-.1],[0,-.9,-.15],.34,.42,{k:.15})],{step:.075,shade:.7,paint:(x,y,z)=>mix(sk,ck,z>.3?.55*ss(1.2,.2,Math.hypot((Math.abs(x)-.42)/.2,(y-.08)/.14)):0)});
 const shots=[0,1,2].map(k=>{while(g.children.length)g.remove(g.children[0]);const h=new T.Group();g.add(h);add(h,head(k===1?1:0),clay(2,{vertexColors:true,bump:.15}));
  for(const s of[-1,1]){if(k===2)add(h,blob(.085,.11,.05,16,12),clay(2,{color:'#4a2f2a',bump:0}),s*.33,.4,.83);else add(h,Kit.stick([[-.1,-.02,0],[0,.045,.02],[.1,-.02,0]],.026),clay(2,{color:'#4a2f2a',bump:0}),s*.33,.38,.86)}
  add(h,blob(k===2?.1:.05,k===2?.09:.045,.04,14,10),clay(2,{color:'#c2586e',bump:0}),0,-.13,.84);h.rotation.set(.1,-.3,.05);h.position.set(-.02,.02,0);
  add(g,melt([E([.05,-1.85,-.3],[1.42,.9,.7]),E([.1,-3.1,-.3],[1.55,1.6,.8],{k:.5}),E([.1,-4.6,-.3],[1.9,1.5,.9],{k:.6}),E([0,-1.0,-.12],[.5,.22,.42],{k:.12,col:'#fff4e6'})],{step:.1,paint:()=>hex('#a9d3ee')}),clay(2,{vertexColors:true,bump:.4}));
  Kit.lit(cm,{sky:hex(L0.amb[0]),gnd:hex(L0.amb[1]),amb:.7,sun:hex(L0.sun[0]),sunK:.5,lamp:hex(L0.lamp[0]),lampK:.2,rl:hex(L0.rim[0]),rr:hex(L0.rim[1]),sunP:new T.Vector3(-5,6.5,6),lampP:new T.Vector3(6,1.5,3)});R3.render(sc,cm);
  let a=cv;for(const w of[415,208,130]){const[c,x]=mk(w);x.imageSmoothingQuality='high';x.drawImage(a,0,0,w,w);a=c}for(const w of[260,520]){const[c,x]=mk(w);x.imageSmoothingQuality='high';x.drawImage(a,0,0,w,w);a=c}const t=new T.CanvasTexture(a);t.generateMipmaps=false;t.minFilter=T.LinearFilter;return t});
 R3.dispose();R3.forceContextLoss&&R3.forceContextLoss();
 const m=new T.Mesh(new T.PlaneGeometry(6.6,6.6).translate(0,-1.037,0),new T.MeshBasicMaterial({map:shots[0],transparent:true,depthWrite:false}));m.renderOrder=1;m.shots=shots;m.position.set(...ME);return m}
function to(st,t){S.st=st;S.t=t;S.age=0}
// 유자의 잠: 새근새근(nap, 사이사이 코 골기) → 뒤척(warn) → 빤히(look) → 다시 잠. 들키면 킁킁(sniff)
function nap(dt,g){
 S.snoreT=S.st==='nap'?(S.snoreT||0)+dt:0;const c=S.snoreT%3.3;S.on=S.st==='nap'&&c>1.35&&c<3;S.snore=ease(S.snore,S.on?1:0,8,dt);
 if(S.on&&!S.was){pop('드르렁~',[-.75,1.95,0],'snore');Kit.noise(.9,170,.5,1.2);Kit.tone([95,130,85],.9,.05,'triangle')}S.was=S.on;
 if(g.over){if(g.over===2&&!S.bye){S.bye=1;Kit.sfx.meow();say('고양이가 벌떡! 츄르인 줄 알았대요')}return}
 if(S.st==='nap'&&S.t<=0&&!S.on){to('warn',warnTime(S.done));Kit.tone([330,470],.14,.14,'triangle');Kit.buzz(10);say('뒤척… 멈출 준비!')}
 else if(S.st==='warn'&&S.t<=0){to('look',lookTime(S.done));S.grace=.2;Kit.tone([560,420],.18,.16,'triangle');say('얼음! 움직이지 말아요')}
 else if(S.st==='look'&&S.t<=0){to('nap',napTime(S.done));S.snoreT=0;Kit.sfx.purr();Kit.cheer(1.5);say('다시 잠들었어요')}
 else if(S.st==='sniff'&&S.t<=0){to('nap',napTime(S.done)+1);say('츄르가 아니라서 다시 자요')}}
// 손놀림: 끈 거리만큼 뜯고 짭니다
function hand(dt,g){
 let dx=0,dy=0;if(PT.down){if(S.lx!==null){dx=PT.x-S.lx;dy=S.ly-PT.y}S.lx=PT.x;S.ly=PT.y}else S.lx=null;
 const kv=(keys.fast?520:120)*dt;if(keys.r)dx+=kv;if(keys.u)dy+=kv;
 const live=!g.over&&S.st!=='sniff'&&(S.phase==='tear'||S.phase==='push'),v=live?Math.hypot(dx,dy)/Math.max(dt,.008):0;S.v=ease(S.v,v,v>S.v?16:9,dt);
 if(!g.over&&S.pt>.1)Kit.tire(DRAIN*dt);
 const allow=QUIET+(SNORE-QUIET)*S.snore,over=S.v/allow-1;S.over=over;S.vol=clamp(S.v/SNORE,0,1.2);
 if(live){
  // 바스락 소리
  S.nz+=S.v*dt;if(S.nz>26){S.nz=0;Kit.noise(.035,S.phase==='tear'?4200:2600,.05+S.vol*.4,1.4)}
  if(S.st==='look'){S.grace-=dt;if(S.grace<=0&&S.v>55)return busted(g)}
  else if(over>0){Kit.tire(dt*(7+20*Math.min(2,over)));S.loud+=dt*(1+over);S.dirty+=dt;if(S.loud>.45){S.loud=-.6;pop(over>1?'부스럭!!':'바스락!',[-.35,-1.0,2],'bad');Kit.buzz(14);S.t-=1.1;if(S.t<0&&!S.on)S.t=0}}else S.loud=Math.max(0,S.loud-dt*2);
  if(S.phase==='tear'){S.tear=clamp(S.tear+Math.max(0,dx)/TEAR,0,1);if(S.tear>=1){S.phase='push';S.pt=0;Kit.sfx.pop();Kit.buzz(12);say(S.told?'위로 밀어 올려요':'이제 위로 밀어 올려 짜 먹어요');S.told=1}}
  else{S.push=clamp(S.push+Math.max(0,dy)/PUSH,0,1);const k=Math.floor(S.push*4);if(k!==S.tk){S.tk=k;if(k)Kit.tone([300+k*60,380+k*70],.09,.09,'sine')}if(S.push>=1)eat(g)}
 }else if(S.phase==='in'&&S.pt>.45){S.phase='tear';S.pt=0;S.tk=0}
 else if(S.phase==='eat'&&S.pt>.95){S.done++;if(S.done>=STICKS){S.phase='end';if(S.st!=='nap')to('nap',9);pop('기운이 펄펄!',[0,.2,2],'big');Kit.end(true)}else{S.phase='in';S.pt=0;S.tear=S.push=S.dirty=0;say(S.st==='look'?'얼음! 움직이지 말아요':'하나 더! 살살 뜯어요')}}}
function eat(g){S.phase='eat';S.pt=0;const c=S.dirty<.4;if(c)S.clean++;S.row=c?S.row+1:0;S.best=Math.max(S.best,S.row);g.score+=(c?200:110)+S.row*30;Kit.cheer(c?7:3);Kit.sfx.good();for(let i=0;i<3;i++)Kit.tone([230,125],.13,.18,'sine',.2+i*.19);pop(c?(S.row>1?`감쪽같이! ${S.row}연속`:'감쪽같이!'):'꿀꺽',[-.45,-.75,2],c?'good':'')}
function busted(g){S.caught++;S.row=0;S.dirty=1;S.v=0;PT.down=false;to('sniff',1.9);Kit.sfx.meow();Kit.buzz([40,30,60]);pop('츄르냥?!',[-.75,2.1,0],'bad');say('들켰다! 얼른 숨겨요');Kit.tire(23)}
function pose(dt){const t=S.n,g=S.g,lost=g&&g.over===2,won=g&&g.over===1,st=lost?'lost':S.st,look=st==='look'||st==='sniff'||lost,e=(k,v,r=9)=>S[k]=ease(S[k]??v,v,r,dt);
 // 숨쉬기와 코 골기
 const br=calm?0:Math.sin(t*1.9)*.5+.5;chest.scale.set(1+br*.012,1+br*.03+S.snore*.02,1);
 const up=e('up',lost?1:look?.8:st==='warn'?.22:0,look?13:5),H=cat.g;H.position.set(-.34+up*.16,-.02+up*.62+br*.02*(1-up),1.02+up*.12);const tw=st==='warn'&&!calm?Math.sin(t*26)*.05:0;H.rotation.set(.16-up*.3+S.snore*(calm?0:Math.sin(t*20)*.012),(look&&!calm?Math.sin(t*(st==='sniff'?7:2.2))*.16:0)+tw,.2*(1-up)+tw);
 cat.face({shut:!look&&!(st==='warn'&&S.age>.12&&Math.sin(t*9)>.2),wide:look,anger:lost?.8:0,mouth:st==='sniff'&&S.age<.7||lost&&(t%1.2<.5)?1:0,lx:look?Math.sin(t*2.2)*.8:0,ly:look?-1:0,sq:won?Math.sin(t*8)*.02:0});
 const bs=S.st==='nap'&&!lost?.04+.2*S.snore+.05*br:0;e('bs',bs,S.st==='nap'?7:40);bubble.visible=S.bs>.03;bubble.scale.setScalar(Math.max(.001,S.bs));bubble.position.set(.1+S.bs*.75,-.2+S.bs*.35,1.08+S.bs*.5);
 if(S.pst==='nap'&&S.st==='warn')Kit.sfx.pop();S.pst=S.st;body.position.y=CY+(lost&&!calm?Math.abs(Math.sin(t*8))*.12:0);body.tail.rotation.y=calm?0:Math.sin(t*(look?5:1.1))*(look?.05:.02);
 // 스틱: 들어오기, 숨기기, 입으로 가져가기
 const eat=S.phase==='eat'?ss(.1,.6,S.pt):0,inn=S.phase==='in'?1-ss(0,.45,S.pt):0,hide=e('hide',st==='sniff'||lost||S.phase==='end'?1:0,10),shiver=st==='look'&&!calm?Math.sin(t*44)*.012:0;const mo=e('mo',S.phase==='push'||S.phase==='eat'&&S.pt<.55?1:0,8),down=S.phase==='eat'?ss(.55,.95,S.pt):0;stick.position.set(HOME[0]+shiver+hide*.3+mo*.2,HOME[1]-inn*2.6-hide*2.6-down*2.6+mo*.6,HOME[2]);stick.rotation.set(-.08,-.1,.13-mo*.1+(S.phase==='push'&&!calm?Math.sin(S.push*40)*.012:0));
 // 사람: 오물오물 먹다가 유자가 깨면 눈이 동그래져 굳습니다
 {const k=look?2:S.phase==='eat'||S.phase==='push'&&(S.push*4)%1<.35&&S.push>.2?1:0;if(me.k!==k){me.k=k;me.material.map=me.shots[k]}const nib=(S.phase==='push'&&S.v>30||S.phase==='eat')&&!calm&&!look?Math.sin(t*14)*.018:0;me.position.set(ME[0]+hide*.12+shiver,ME[1]+nib+(calm||look?0:Math.sin(t*1.6)*.02)-(S.phase==='tear'?.06:0),ME[2]);me.rotation.z=e('mz',S.phase==='push'?.05:look?-.05:0,6)}
 const q=S.phase==='in'?0:S.push,n=Math.round(q*4);stick.forms.forEach((m,i)=>m.visible=i===n);stick.root.position.z=[.165,.15,.12,.1,.1][n];stick.root.scale.z=n>1?.6:1;
 const tr=S.phase==='in'?0:S.tear;cap.visible=S.phase==='in'||S.phase==='tear'||S.phase==='push'&&S.pt<.7;const fl=S.phase==='push'?S.pt:0;cap.position.set(tr*.16+fl*1.1,LEN+.02+tr*.1+fl*.7-fl*fl*5,.02+fl*.3);cap.rotation.z=-tr*.75-fl*5;
 const jq=S.phase==='push'||S.phase==='eat'?.25+.95*Math.min(1,(q*3.2)%1.0001+.0)*(q>0?1:0):0;e('jq',jq,14);jelly.visible=S.jq>.05&&S.phase!=='in'&&S.phase!=='tear';jelly.scale.setScalar(Math.max(.01,S.jq));
 thumb.position.y=.42+q*(LEN-.95);grip.position.y=thumb.position.y-.1;{const lo=e('lo',S.phase==='push'||S.phase==='eat'?1:0,7);pinch.position.set((.58+tr*.42)*(1-lo)+.56*lo,(LEN+.16+tr*.14)*(1-lo)+.16*lo,.12+.12*lo);pinch.rotation.z=-1.25+lo*.1}
 // 소리 물결
 const lv=(S.vol||0)*3.4;waves.position.set(stick.position.x,HOME[1]+(S.phase==='tear'?LEN:.42+q*(LEN-.95)+.2+S.mo*.6),HOME[2]+.2);waves.m.color.set(S.over>0||S.st==='look'?'#ff8398':S.on?'#ffd06a':'#7fd6b0');waves.a.forEach(w=>{const f=S.phase==='tear'||S.phase==='push'?clamp(lv-w.i*.8,0,1):0;w.m.visible=f>.06;w.m.scale.setScalar(.7+.3*f+(calm?0:Math.sin(t*18-w.i)*.03));});
 box.minis.forEach((m,i)=>m.visible=i<STICKS-1-S.done)}
addEventListener('keydown',e=>{if(!S||!S.g)return;const k={ArrowRight:'r',ArrowUp:'u'}[e.code];if(k&&document.getElementById('rest').hidden){e.preventDefault();keys[k]=1}keys.fast=e.shiftKey});addEventListener('keyup',e=>{const k={ArrowRight:'r',ArrowUp:'u'}[e.code];if(k)keys[k]=0;keys.fast=e.shiftKey});
