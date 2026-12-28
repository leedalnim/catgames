/* 다리 사이 고양이: 열면 바로 시작하는 한 판짜리 게임.
   쭉 뻗은 두 다리 사이에서 삼색이가 잡니다. 손을 끌어 고양이를 건드리지 않고 다리 위로 지나가 탁자 위 물건을 바구니로 가져옵니다.
   삼색이는 한쪽으로 뒤척여 길을 막고(roll), 꼬리를 살랑이고, 앞발을 쭉 뻗습니다(paw). 위쪽 막대는 삼색이의 잠입니다.
   DRAIN 다리가 저려 1초마다 줄어드는 잠, BUMP 닿았을 때 줄어드는 잠, MUG 컵을 들었을 때 괜찮은 손 빠르기 */
const{T,rnd,clamp,ss,ease,calm,clay,blob,puffy,add,PT,pop,say,E,L,tube,melt,hex,mix,stick,furOf}=Kit,CAT=Kit.CATS.calico;
const DRAIN=.62,BUMP=18,MUG=2.7,HR=.27,HOME=[1.42,3.1],GOALZ=2.95,TABLE=-3.35,KINDS=['orange','remote','mug','orange','phone'],N=KINDS.length;
const hard=()=>Math.min(1,S.done/(N-1)),napTime=()=>rnd(1.9,3.3)-.9*hard(),warnTime=()=>1.25-.35*hard(),blockTime=()=>rnd(1.5,2.1)+.5*hard(),tailW=()=>1.15+.75*hard();
let S=null,cat,body,tail,paws,hand,legs=[],bolts,basket,items=[],keys={};
Kit.start({id:'legs',direct:true,bright:.96,title:'다리 사이 고양이',how:'손을 끌어 고양이를 피해 물건을 가져오세요. 키보드는 화살표.',
 stages:[{name:'고양이',cat:CAT,room:Kit.ROOM.day,light:Kit.LIGHT.day}],center:[0,1,0],music:{bpm:80,key:277},reach:6.2,sunAt:[-5,8,3],
 goal:()=>S?`챙긴 것 ${S.done} / ${N}`:'',
 // 내 다리를 내려다보는 눈높이. 발끝 너머 탁자까지 한눈에 보입니다
 view(w,h){const a=.98,t=Math.tan(12*Math.PI/180),top=122,bt=62,ef=Math.max(200,h-top-bt),d=Math.max(6.9/2/t*h/ef,4.15/2/t/Kit.cam.aspect),sh=(top-bt)/2*2*d*t/h/Math.sin(a),cz=.05-sh;Kit.cam.position.set(0,Math.sin(a)*d,cz+Math.cos(a)*d);Kit.cam.lookAt(0,0,cz)},
 build(sc){const M=(c,k=2,o={})=>clay(k,{color:c,bump:.35,...o}),V=(k=2,o={})=>clay(k,{vertexColors:true,bump:.35,...o}),one=(g,P,c,step,m=V(),o={})=>add(g,melt(P,{step,paint:typeof c==='function'?c:()=>hex(c),...o}),m);
  // 이불과 멀리 있는 탁자
  one(sc,[E([0,-1.6,-1],[15,1.55,15]),E([-2.7,-.55,1.6],[1.3,.6,3.4],{k:.5}),E([2.7,-.55,1.2],[1.3,.6,3.4],{k:.5}),E([0,-.75,-1.9],[2.2,.62,.8],{k:.5})],'#bfe6d3',.24,V(1,{bump:.8}));
  {const g=new T.Group();g.position.set(0,.35,TABLE);sc.add(g);const b=add(g,blob(2.35,.16,.86,56,14,(x,y,z)=>{const n=5,k=1/Math.pow(Math.abs(x)**n+Math.abs(y)**2+Math.abs(z)**n,1/n);return[x*k,y,z*k]}),M('#e9bd92',2,{bump:.5}),0,0,0);b.scale.set(1,1,1);one(g,[L([-1.95,-.1,.5],[-2,-1,.55],.14,.12),L([1.95,-.1,.5],[2,-1,.55],.14,.12)],'#d9a877',.07)}
  // 두 다리: 아래까지 따로 떨어진 잠옷 바지와 줄무늬 양말
  const dot='vec3 q=fract(p*2.1+vec3(.1,.35,.2))-.5;return .75*smoothstep(.19,.16,length(q));',pm=V(2,{coat:dot,bump:.4});pm.userData.coat.value.set(1/.62,1/.76,1/.93);const sm=V(2,{coat:'return smoothstep(-.12,.12,sin(p.z*11.+p.y*7.));',bump:.4});sm.userData.coat.value.set(1.02,.63,.72);
  legs=[-1,1].map(s=>{const g=new T.Group();sc.add(g);one(g,[L([s*1.52,.02,5.6],[s*1.3,.12,1.7],.66,.56,{k:.1}),L([s*1.3,.12,1.7],[s*1.2,.05,-1.25],.56,.43,{k:.2}),E([s*1.3,.22,1.75],[.6,.56,.66],{k:.3})],'#9ec1ec',.1,pm);one(g,[L([s*1.2,.05,-1.15],[s*1.19,.08,-1.7],.45,.42,{fz:1}),E([s*1.2,.5,-1.95],[.36,.62,.36],{k:.25}),E([s*1.2,.08,-1.72],[.4,.36,.42],{k:.15})],'#fff6ea',.065,sm);return g});
  // 넓은 화면에서 보이는 쿠션과 털실
  {const c=add(sc,blob(1.15,.42,1.05,44,24,(x,y,z)=>{const n=3.4,k=1/Math.pow(Math.abs(x)**n+Math.abs(y)**2+Math.abs(z)**n,1/n);return[x*k,y,z*k]}),M('#ffd3da',2,{bump:.5}),-4.2,.3,-1.1);c.rotation.y=.35;const c2=add(sc,blob(1,.4,.95,44,24,(x,y,z)=>{const n=3.4,k=1/Math.pow(Math.abs(x)**n+Math.abs(y)**2+Math.abs(z)**n,1/n);return[x*k,y,z*k]}),M('#ffe6a8',2,{bump:.5}),4.3,.3,1.4);c2.rotation.y=-.3}
  // 다리 사이에 꼭 낀 삼색이
  body=new T.Group();sc.add(body);const F=hex(CAT.fur);add(body,melt([E([0,.42,-.15],[.78,.6,1.0]),E([0,.44,-.85],[.8,.62,.68],{k:.4}),E([0,.32,.7],[.66,.46,.6],{k:.35}),E([-.62,.14,-1.0],[.28,.2,.42],{k:.15}),E([.62,.14,-1.0],[.28,.2,.42],{k:.15})],{step:.07,paint:()=>F}),furOf(CAT));
  tail=new T.Group();tail.position.set(0,.36,-1.35);body.add(tail);add(tail,melt(tube([[0,0,.15],[.04,.03,-.35],[-.05,.08,-.8],[.08,.14,-1.25]],.18,.145,14),{step:.055,paint:()=>F}),furOf(CAT));
  paws=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.42,.2,1.05);body.add(g);add(g,melt([L([0,0,-.7],[0,-.02,.1],.17,.17),E([0,-.02,.22],[.21,.16,.22],{k:.1}),...[-1,0,1].map(i=>E([i*.1,-.03,.38],[.075,.085,.08],{k:.04}))],{step:.045,paint:()=>F}),clay(0,{vertexColors:true,bump:.2}));for(const i of[-1,0,1])add(g,blob(.032,.036,.02,10,8),M('#f7a3a8',2,{gloss:1.8}),i*.1,.0,.448,false);return{g,s}});
  cat=Kit.makeCat({mouths:[0,1]});cat.dress(CAT);cat.g.scale.setScalar(.7);body.add(cat.g);
  body.bub=add(cat.g,blob(1,1,1,24,18),new T.MeshPhongMaterial({color:'#bfe6fb',transparent:true,opacity:.55,shininess:160,specular:'#ffffff',emissive:'#5a8fb0',emissiveIntensity:.2,depthWrite:false}),.1,-.2,1.1,false);
  // 바구니
  basket=new T.Group();basket.position.set(0,.1,3.5);sc.add(basket);one(basket,[E([0,.1,0],[.72,.44,.52]),E([0,.48,0],[.58,.42,.4],{sub:1,k:.08,col:'#a8764f'}),...Array.from({length:14},(_,i)=>{const a=i/14*6.283;return E([Math.cos(a)*.66,.3,Math.sin(a)*.47],[.15,.1,.13],{k:.05,col:'#f0c993'})})],'#dba673',.05,V(1,{bump:.6}));
  // 물건들
  const make={orange(){const g=new T.Group();add(g,blob(.27,.24,.27,28,22),M('#ffa947',1,{bump:.6}));add(g,blob(.05,.03,.05,10,8),M('#7fb877'),0,.235,0);const l=add(g,blob(.11,.02,.055,14,8),M('#86c79a'),.1,.25,0);l.rotation.z=.3;return g},
   remote(){const g=new T.Group();add(g,melt([L([0,0,-.3],[0,0,.3],.17,.17,{}),E([0,0,0],[.18,.1,.45],{k:.05})],{step:.05,paint:()=>hex('#6b6688')}),V()).scale.y=.62;['#ff8fa8','#ffd46b','#7fd6b0','#fff6e9'].forEach((c,i)=>add(g,blob(.055,.03,.05,12,8),M(c),i%2?.0:0,.1,-.3+i*.17));return g},
   mug(){const g=new T.Group();one(g,[L([0,-.12,0],[0,.18,0],.25,.27),E([0,.36,0],[.21,.2,.21],{sub:1,k:.03,col:'#a86a4c'}),...tube([[.24,.18,0],[.46,.12,0],[.42,-.1,0],[.22,-.12,0]],.048,.048,10)],'#ffb9c6',.042);add(g,blob(.2,.02,.2,20,8),M('#9a5f43',2,{gloss:2.6,bump:.1}),0,.21,0,false);return g},
   phone(){const g=new T.Group();add(g,blob(.23,.055,.42,28,12,(x,y,z)=>{const n=5,k=1/Math.pow(Math.abs(x)**n+Math.abs(y)**2+Math.abs(z)**n,1/n);return[x*k,y,z*k]}),M('#c5b8ea',2,{gloss:1.8}));add(g,blob(.19,.02,.36,24,8,(x,y,z)=>{const n=5,k=1/Math.pow(Math.abs(x)**n+Math.abs(y)**2+Math.abs(z)**n,1/n);return[x*k,y,z*k]}),M('#4a4560',2,{gloss:3,bump:.1}),0,.045,0,false);const h=add(g,Kit.heartGeo(.07),M('#ff9db2'),0,.075,.02,false);h.rotation.x=-Math.PI/2;return g}};
  items=KINDS.map((k,i)=>{const g=make[k]();sc.add(g);return{k,g,home:[-1.5+i*.75,.72,TABLE+.12+(i%2)*.16]}});
  // 손과 긴 소매
  hand=new T.Group();sc.add(hand);hand.in=new T.Group();hand.add(hand.in);const sl=M('#ffc9a8',2,{bump:.4}),hm=Kit.makeHand(sl);hm.rotation.x=Math.PI/2-.12;hm.scale.setScalar(.72);add(hm,melt([L([0,.85,-.03],[0,13,-.4],.37,.56,{fz:1.2})],{step:.13}),sl);add(hm,melt(Array.from({length:9},(_,i)=>{const a=i/9*6.283;return E([Math.cos(a)*.27,.62,Math.sin(a)*.2],[.16,.15,.15],{k:.1})}),{step:.06}),M('#fff4e6',1));hand.in.add(hm);
  // 다리 저림 표시
  bolts=[-1,1].map(s=>{const g=new T.Group();sc.add(g);one(g,[L([.06,.2,0],[-.07,.02,0],.045,.045),L([-.07,.02,0],[.07,-.0,0],.045,.045),L([.07,-.0,0],[-.05,-.2,0],.045,.03)],'#ffd257',.028);g.rotation.x=-.9;return{g,s}})},
 enter(i,g){S={g,done:0,st:'nap',t:2.4,age:0,n:0,x:HOME[0],z:HOME[1],hx:HOME[0],hz:HOME[1],vx:0,vz:0,v:0,lane:1,hold:-1,lx:null,ly:0,safe:0,hits:0,row:0,best:0,quiet:1,bx:0,side:1,paw:0,ph:0,wake:0,spill:0,said:0};items.forEach((q,k)=>{q.st=0;q.t=0;q.g.visible=true;q.g.scale.setScalar(1);q.g.position.set(...q.home);q.g.rotation.set(0,(k%2?.4:-.3),0)});if(g)say('손을 끌어 다리 위로 지나가요');pose(.016)},
 press(){S.lx=null},idle(){},
 step(dt,g){S.n+=dt;S.age+=dt;S.t-=dt;S.safe=Math.max(0,S.safe-dt);if(!g.over){Kit.tire(DRAIN*dt);nap(dt,g)}move(dt,g);pose(dt)},
 result(g,w){return{title:w?(S.hits?'다 가져왔다!':'고양이도 몰랐다냥!'):'고양이가 가 버렸어요',nums:[['챙긴 것',S.done],['연속 성공',S.best],['건드림',S.hits]],line:w?'이제 화장실만 안 가면 돼요…':'다리는 편한데 마음이 허전해요.'}}
});
function to(st,t){S.st=st;S.t=t;S.age=0}
// 삼색이의 잠버릇: 새근새근(nap) → 꿈틀(warn) → 뒤척여 한쪽 막기(roll) 또는 앞발 쭉(paw) → 다시
function nap(dt,g){
 if(S.st==='nap'&&S.t<=0){S.side=Math.random()<.62?S.lane:-S.lane;S.next=Math.random()<(S.done?.4:0)?'paw':'roll';to('warn',warnTime());Kit.tone([300,390],.14,.12,'triangle');say(S.next==='paw'?'앞발이 꿈틀…':S.side<0?'왼쪽으로 뒤척이려나 봐요':'오른쪽으로 뒤척이려나 봐요')}
 else if(S.st==='warn'&&S.t<=0){to(S.next,blockTime());Kit.sfx.purr();pop(S.next==='paw'?'쭈욱~':'뒤척~',[S.side*.7,1.2,S.next==='paw'?1.9:.2],'snore')}
 else if((S.st==='roll'||S.st==='paw')&&S.t<=0){to('nap',napTime());say(S.hold<0?'지금! 살살 뻗어요':'바구니로 살살 가져와요')}
 else if(S.st==='huh'&&S.t<=0)to('nap',napTime()+.4)}
// 닿는 곳: 몸통, 머리, 꼬리, 뻗은 앞발. [x, z, 반지름 x, 반지름 z]
function shapes(){const b=S.bx,a=[[b,-.3,.76,1.32],[b*1.06,1.5,.84,.74]],th=S.tail;for(let i=2;i<=5;i++){const r=i*.25;a.push([b+Math.sin(th)*r,-1.35-Math.cos(th)*r,.15,.15])}if(S.paw>.1)for(const k of[.5,1]){a.push([b+S.side*(.6+S.paw*.95*k),1.82+S.paw*.12,.2,.2])}return a}
function gap(x,z,r){let m=9;for(const[a,b,p,q]of shapes()){const X=(x-a)/(p+r),Z=(z-b)/(q+r),l=Math.hypot(X,Z);m=Math.min(m,(l-1)*Math.min(p,q))}return m}
function move(dt,g){
 S.bx=ease(S.bx,S.st==='roll'?S.side*.62:S.st==='warn'&&S.next==='roll'?S.side*.1:0,S.st==='roll'?7:4,dt);S.paw=ease(S.paw,S.st==='paw'?1:0,S.st==='paw'?7:5,dt);S.ph+=dt*tailW();S.tail=Math.sin(S.ph)*1.2*(S.st==='huh'?.3:1)+Math.sin(S.ph*2.7)*.08;
 let dx=0,dz=0;if(PT.down&&!g.over){if(S.lx!==null){const u=4.15/Math.min(innerWidth,innerHeight*.56)*1.12;dx=(PT.x-S.lx)*u;dz=(PT.y-S.ly)*u*1.2}S.lx=PT.x;S.ly=PT.y}else S.lx=null;
 const kv=2.5*dt;if(!g.over){dx+=((keys.r||0)-(keys.l||0))*kv;dz+=((keys.d||0)-(keys.u||0))*kv}
 S.x=clamp(S.x+dx,-1.72,1.72);S.z=clamp(S.z+dz,TABLE+.35,3.35);const ox=S.hx,oz=S.hz;S.hx=ease(S.hx,S.x,15,dt);S.hz=ease(S.hz,S.z,15,dt);S.vx=(S.hx-ox)/dt;S.vz=(S.hz-oz)/dt;S.v=ease(S.v,Math.hypot(S.vx,S.vz),10,dt);if(Math.abs(S.hx)>.75)S.lane=Math.sign(S.hx);
 if(g.over)return;
 // 닿으면 화들짝, 손은 바깥으로 살짝 밀려납니다
 const r=HR+(S.hold>=0?.05:0),d=gap(S.hx,S.hz,r);S.near=d;
 if(d<0&&S.safe<=0){S.safe=1.25;S.hits++;S.quiet=0;S.row=0;Kit.tire(BUMP);Kit.sfx.huh();Kit.buzz([30,20,40]);pop('냥?!',[S.bx,1.4,1.2],'bad');say('건드렸다! 손을 다리 위로');S.wake=1;to('huh',.9);const s=S.hx>=S.bx?1:-1;if(S.hz>-1.1){S.x=s*1.68}else S.z=Math.min(S.z,TABLE+.55)}
 else if(d<.13&&S.safe<=0&&!S.tick){S.tick=1;Kit.buzz(5)}else if(d>.25)S.tick=0;
 const q=S.hold>=0?items[S.hold]:null;
 if(!q){let b=-1,bd=.52;items.forEach((o,i)=>{if(o.st)return;const e=Math.hypot(o.home[0]-S.hx,o.home[2]-(S.hz-.42));if(e<bd){bd=e;b=i}});if(b>=0){S.hold=b;items[b].st=1;S.quiet=1;Kit.sfx.pop();Kit.buzz(12);pop({orange:'귤!',remote:'리모컨!',mug:'컵! 살살~',phone:'휴대폰!'}[items[b].k],[S.hx,1.5,S.hz-.3],'heart');say(items[b].k==='mug'?'쏟아지지 않게 천천히!':'바구니로 살살 가져와요')}}
 else{if(q.k==='mug'){S.spill=Math.max(0,S.spill+(S.v>MUG?dt*(S.v/MUG):-dt));if(S.spill>.22){S.spill=-.5;S.quiet=0;Kit.tire(6);Kit.noise(.2,2400,.25,.8);pop('찰랑!',[S.hx,1.5,S.hz-.3],'bad')}}
  if(S.hz>GOALZ){q.st=2;q.t=0;q.from=q.g.position.clone();S.hold=-1;S.done++;const c=S.quiet;S.row=c?S.row+1:0;S.best=Math.max(S.best,S.row);g.score+=(c?200:110)+S.row*30;Kit.cheer(c?9:4);Kit.sfx.good();Kit.buzz(14);pop(c?(S.row>1?`살금살금! ${S.row}연속`:'살금살금!'):'쏙!',[0,1.3,3.1],c?'good':'');if(S.done>=N){to('nap',99);pop('다 챙겼다!',[0,1.6,.4],'big');Kit.end(true)}else say('다음 거! 다시 살살 뻗어요')}}}
function pose(dt){const t=S.n,g=S.g,lost=g&&g.over===2,won=g&&g.over===1,e=(k,v,r=9)=>S[k]=ease(S[k]??v,v,r,dt),pat=g?g.pat:100;S.tail=S.tail||0;
 const br=calm?0:Math.sin(t*2)*.5+.5,tw=S.st==='warn'&&!calm?Math.sin(t*30)*.03:0;
 // 지면 일어나 탁자 쪽으로 통통 걸어가 버립니다
 const lv=lost?S.lv=(S.lv||0)+dt:S.lv=0,go=Math.max(0,lv-.45);body.position.set(S.bx+tw+go*.9,(lost&&!calm?Math.abs(Math.sin(lv*9))*.35:0),-go*2.6);body.rotation.set(0,lost?ss(.3,.7,lv)*2.7:-S.bx*.22,S.bx*-.22);body.scale.set(1+br*.012,1+br*.03,1);
 tail.rotation.set(0,-S.tail,0);const wk=S.wake=Math.max(0,S.wake-dt*1.1),up=e('up',lost?1:wk>.15?.6:0,10);
 cat.g.position.set(0,.5+up*.42+br*.015,1.42-up*.1);cat.g.rotation.set(lost?-.62+.95*ss(.1,.6,lv):-.62+up*.12,(S.bx?S.bx*-.25:0)+(wk>.15&&!calm?Math.sin(t*12)*.12:0),.1*(1-up)-S.bx*.25+(won&&!calm?Math.sin(t*3)*.05:0));cat.face({shut:!(wk>.15||lost),wide:wk>.15,mouth:wk>.75||lost&&lv<.6?1:0,anger:lost?.7:0,lx:S.hx*.6,ly:-S.hz*.3,sq:tw});
 const bs=e('bs',S.st==='nap'&&!lost&&wk<=.1?.06+.13*br:0,8);body.bub.visible=bs>.03&&wk<=.05&&!lost;body.bub.scale.setScalar(Math.max(.001,bs));body.bub.position.set(.1+bs*.7,-.2+bs*.3,1.05+bs*.5);
 paws.forEach(p=>{const k=p.s===S.side?S.paw:0;p.g.position.set(p.s*(.42+k*.3),.2+k*.72,1.05+k*.62);p.g.rotation.set(0,p.s*(.12+k*1.32),0);p.g.scale.set(1,1,1+k*.75);if(S.st==='warn'&&S.next==='paw'&&p.s===S.side&&!calm)p.g.rotation.y+=Math.sin(t*34)*.12});
 // 다리: 고양이가 밀면 벌어지고, 저리면 떨립니다
 const numb=clamp(1-pat/60,0,1);legs.forEach((l,i)=>{const s=i?1:-1;l.position.x=s*Math.max(0,S.bx*s)*.22+(calm?0:Math.sin(t*38+i)*.012*numb);l.rotation.y=0});bolts.forEach((b,i)=>{const s=i?1:-1;b.g.visible=numb>.05&&(t*1.6+i*.5)%1<.6;b.g.position.set(s*1.86,.85+(calm?0:Math.sin(t*20)*.03),.9+i*.7);b.g.scale.setScalar(.8+numb*.7)});
 // 손: 소매 뿌리는 지나온 다리 쪽에 두어 고양이를 가로지르지 않게
 S.ln=ease(S.ln??1,S.lane,6,dt);const bump=S.safe>.9&&!calm?Math.sin(t*50)*.04:0;hand.position.set(S.hx+bump,.92+(S.hz<-2.2?.22*ss(-2.2,-2.8,S.hz):0),S.hz);hand.rotation.set(0,Math.atan2(S.ln*1.75-S.hx,8.2-S.hz),0);hand.in.rotation.z=clamp(-S.vx*.03,-.25,.25);
 items.forEach((q,i)=>{const p=q.g.position;if(q.st===1){p.set(S.hx+bump,.74+(S.hz<-2.2?.2:0),S.hz-.46);q.g.rotation.z=q.k==='mug'?clamp(-S.vx*.06,-.3,.3)+(S.v>MUG?Math.sin(t*30)*.06:0):ease(q.g.rotation.z,0,8,dt)}else if(q.st===2){q.t+=dt;const u=Math.min(1,q.t/.35),n=items.filter(o=>o.st===2).indexOf(q);p.set(q.from.x+((n%3-1)*.27-q.from.x)*u,q.from.y+Math.sin(u*Math.PI)*.5+(.42+Math.floor(n/3)*.16-q.from.y)*u,q.from.z+(3.48+(n%2)*.12-q.from.z)*u);q.g.scale.setScalar(1-.28*u)}else{p.y=q.home[1]+(calm?0:Math.max(0,Math.sin(t*2.2-i*.9))*.05)}});
 basket.scale.setScalar(1+(items.some(q=>q.st===2&&q.t<.5)&&!calm?Math.sin(t*24)*.03:0))}
addEventListener('keydown',e=>{const k={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d'}[e.code];if(k&&S&&S.g&&document.getElementById('rest').hidden){e.preventDefault();keys[k]=1}});addEventListener('keyup',e=>{const k={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d'}[e.code];if(k)keys[k]=0});
