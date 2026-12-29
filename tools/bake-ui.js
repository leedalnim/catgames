/* 점토 단추와 아이콘을 굽는 도구. 게임에서는 불러오지 않습니다.
   물먹이기 게임을 브라우저에 연 뒤 이 파일을 넣고 bakeUI()를 부르면 { 이름: 그림 주소 }가 나옵니다. 결과는 shared/ui/에 담아 둡니다. */
function bakeUI(){
 const{T,E,L,tube,melt,clay,add,hex,mix,lit,blob,heartGeo,Tri,stick}=Kit,out={},cv=document.createElement('canvas'),R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});
 const BL={sky:hex('#ffffff'),gnd:hex('#f0c4ac'),amb:.7,sun:hex('#fff8ea'),sunK:.5,lamp:hex('#ffd9c6'),lampK:.14,rl:hex('#fff8dc'),rr:hex('#ffdccb'),sunP:new T.Vector3(-3,6,5),lampP:new T.Vector3(5,1,3)};
 const shot=(name,build,w,h,px,rot=[0,0,0],tone)=>{BL.gnd=tone?mix(hex(tone),hex('#ffffff'),.35):hex('#f0c4ac');const S=new T.Scene(),g=new T.Group(),C=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,30);S.add(new T.HemisphereLight(0xffffff,0xffffff,1),g);build(g);g.rotation.set(...rot);C.position.z=9;C.updateMatrixWorld();lit(C,BL);R.setPixelRatio(1);R.setSize(px*w/h,px,false);R.render(S,C);out[name]=cv.toDataURL('image/png')};
 const M=(c,o={})=>clay(2,{color:c,bump:.35,gloss:1.3,...o}),flat=o=>o.traverse(m=>{m.castShadow=m.receiveShadow=false});
 // 단추: 손으로 굴려 살짝 누른 도톰한 알약. 가운데를 늘려 쓰므로 양 끝만 동그랗습니다
 const pill=melt([L([-1.52,0,0],[1.52,0,0],.455,.455,{fz:1.5}),E([-1.2,.015,0],[.5,.468,.3],{k:.1}),E([.3,-.01,0],[.9,.466,.31],{k:.1}),E([1.25,.01,0],[.5,.468,.3],{k:.1})],{step:.045});
 for(const[n,c]of Object.entries({pink:'#ff9db2',mint:'#9fdcc0',milk:'#ffdf9f',blue:'#a3d6f3',yellow:'#ffcf6b'}))shot('btn-'+n,g=>{add(g,pill,M(c,{gloss:.9}));flat(g)},4,1,280,[.08,0,0],c);
 // 동그란 단추
 const disc=melt([E([0,0,0],[.47,.465,.24]),E([-.16,.12,0],[.3,.31,.235],{k:.1}),E([.18,-.1,0],[.27,.3,.235],{k:.1})],{step:.03});
 for(const[n,c]of Object.entries({milk:'#ffdf9f',mint:'#9fdcc0',pink:'#ff86a0'}))shot('dot-'+n,g=>{add(g,disc,M(c,{gloss:.9}));flat(g)},1,1,280,[.08,0,0],c);
 // 아이콘
 const icon=(n,P,c,more)=>shot('ic-'+n,g=>{if(P)add(g,melt(P,{step:.02}),M(c,{gloss:1.8,bump:.2}));more&&more(g);flat(g)},1,1,320,[-.12,.18,0]);
 icon('play',[Tri([-.17,0,0],.2,.36,.13,-Math.PI/2,{k:.02})],'#3f9f7a');
 const arc=(a,b,r,x=0,y=0,n=9)=>Array.from({length:n},(_,i)=>{const t=a+(b-a)*i/(n-1);return[x+Math.cos(t)*r,y+Math.sin(t)*r,0]});
 const rod=(a,r,c)=>g=>a.forEach(q=>add(g,stick(q,r,0,60),M(c,{gloss:1.8,bump:.2})));
 icon('redo',[Tri([.27,.2,0],.13,.17,.06,Math.PI+.3,{k:.03})],'#d9883a',rod([arc(.62,5.5,.27,0,-.02,14)],.082,'#d9883a'));
 const spk=[E([-.27,0,0],[.13,.13,.1]),L([-.27,0,0],[-.08,0,0],.12,.2,{k:.06}),E([-.05,0,0],[.09,.27,.12],{k:.08})];
 icon('on',spk,'#d9883a',rod([arc(-.75,.75,.18,.04),arc(-.8,.8,.35,.03)],.047,'#d9883a'));
 icon('off',[...spk,L([.13,.11,0],[.35,-.11,0],.048,.048,{k:.01}),L([.13,-.11,0],[.35,.11,0],.048,.048,{k:.02})],'#b59a86');
 icon('share',[E([-.23,0,0],[.135,.135,.13]),E([.2,.24,0],[.135,.135,.13],{k:.01}),E([.2,-.24,0],[.135,.135,.13],{k:.01}),L([-.23,0,0],[.2,.24,0],.05,.05,{k:.05}),L([-.23,0,0],[.2,-.24,0],.05,.05,{k:.05})],'#3f7fc9');
 icon('cat',[E([0,-.06,0],[.36,.29,.2]),Tri([-.2,.1,0],.09,.17,.065,.28,{k:.05}),Tri([.2,.1,0],.09,.17,.065,-.28,{k:.05})],'#e8637f',g=>{for(const s of[-1,1])add(g,blob(.045,.055,.03,16,12),M('#fff6ee'),s*.13,-.03,.19);add(g,blob(.035,.024,.02,12,10),M('#fff6ee'),0,-.12,.2)});
 icon('paw',[E([0,-.13,0],[.25,.2,.15]),...[[-.29,.06],[-.11,.24],[.11,.24],[.29,.06]].map(([x,y])=>E([x,y,0],[.092,.115,.1],{k:.01}))],'#fffaf2');
 icon('pause',[L([-.15,-.2,0],[-.15,.2,0],.095,.095,{k:.01}),L([.15,-.2,0],[.15,.2,0],.095,.095,{k:.01})],'#a9673f');
 icon('churu',null,'',g=>{const q=Kit.makeChuru();g.add(q);q.scale.setScalar(.8);q.rotation.z=-.6;q.position.set(.31,.44,0)});
 return out}
