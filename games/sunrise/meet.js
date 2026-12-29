/* 다른 고양이 만나기. 중계(relay/worker.js)에 이어지면 같은 섬의 고양이가 보이고, 안 되면 아무 말 없이 혼자 하기로 이어집니다
   화면 글에는 사람 수나 연결 상태를 쓰지 않습니다. 중계 주소는 아래 RELAY 하나만 바꾸면 됩니다 */
const RELAY=location.hostname=='localhost'?'ws://localhost:8787/meet':'wss://catgames-meet.madelife.workers.dev/meet';
/* 인사. 앞의 둘은 몸짓, 나머지는 덕담. 차례가 중계에 그대로 전해지니 중간에 끼워 넣지 않는다(최대 8개) */
const HEY=[['손 흔들기'],['세배하기'],['새해 복 많이 받아요'],['올해도 건강해요'],['좋은 일만 가득해요'],['바라는 일 다 이뤄져요'],['만나서 반가워요'],['고마워요']];
const Meet=(()=>{
 const others=new Map(),me={C,bub:null,hey:null};let ws=null,on=false,fails=0,again=0,buf=[],last=null,tS=0,tF=0,jump=0,open=false,cool=0,pt=performance.now();
 /* ---- 다른 고양이 한 마리: 부위마다 한 장으로 합쳐 가볍게 */
 const skin=PH({vertexColors:true}),mid=new T.SphereGeometry(1,14,9);
 function make(o){const g=new T.Group(),D={};buildCat(g,D);paintCat(D,o.c);const parts=[D.body,D.head,D.aL,D.aR,D.lL,D.lR,D.tail[0]],I=new T.Matrix4(),X=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3();D.aR.remove(D.broom);g.updateMatrixWorld(true);
  const jobs=parts.map(q=>{const L=[];(function w(e){if(e!==q&&parts.includes(e)||!e.visible)return;if(e.isMesh&&!e.material.map&&!e.material.transparent)L.push(e);e.children.forEach(w)})(q);return[q,L]});
  for(const[q,L]of jobs){const P2=[],N=[],K=[];I.copy(q.matrixWorld).invert();for(const e of L){let s=e.geometry;if(s===G.sph)s=max(e.scale.x,e.scale.y)<.1?G.lo:mid;s=s.index?s.toNonIndexed():s;X.multiplyMatrices(I,e.matrixWorld);nm.getNormalMatrix(X);const p=s.attributes.position,n=s.attributes.normal,c=e.material.color;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(X);P2.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);K.push(c.r,c.g,c.b)}}
   L.forEach(e=>e.parent.remove(e));const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(P2,3));b.setAttribute('normal',new T.Float32BufferAttribute(N,3));b.setAttribute('color',new T.Float32BufferAttribute(K,3));const m=new T.Mesh(b,skin);m.castShadow=true;m.receiveShadow=true;q.add(m)}
  const nt=new T.Sprite(new T.SpriteMaterial({map:tag(o.n,'#2b1a2e','#fff6e6',512),fog:false,depthWrite:false}));nt.position.y=3.05;nt.scale.set(1.5,.375,1);g.add(nt);scene.add(g);
  const[x,z,a]=o.p;return Object.assign(o,{g,C:D,x:x/10,z:z/10,a:a/50,y:H(x/10,z/10),vy:0,sp:0,q:[],s:0})}
 function drop(id){const o=others.get(id);if(!o)return;others.delete(id);scene.remove(o.g);o.g.traverse(e=>{if(e.isMesh&&e.material===skin)e.geometry.dispose();if(e.isSprite){e.material.map&&e.material.map.dispose();e.material.dispose()}});if(o.C.hM.map)o.C.hM.map.dispose()}
 function join(o){if(!o||typeof o.id!='string'||!Array.isArray(o.p)||others.has(o.id)||others.size>=7)return;o.n=cleanNick(o.n)||'복덩이';others.set(o.id,make({id:o.id,n:o.n,c:COAT[o.c]?o.c:'kong',p:o.p}))}
 /* ---- 말풍선: 읽는 글이라 반투명 검정 */
 function say(w,parent,text){if(w.bub){w.bub.parent.remove(w.bub);w.bub.material.map.dispose();w.bub.material.dispose()}const draw=c=>{c.clearRect(0,0,640,128);c.font='46px Jua,sans-serif';const W=min(630,c.measureText(text).width+64),x=320-W/2;c.fillStyle='#170f1cc4';c.beginPath();c.moveTo(x+40,14);c.arcTo(x+W,14,x+W,104,42);c.arcTo(x+W,104,x,104,36);c.arcTo(x,104,x,14,42);c.arcTo(x,14,x+W,14,36);c.fill();c.beginPath();c.moveTo(306,102);c.lineTo(334,102);c.lineTo(320,122);c.fill();c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(text,320,61)};
  const t=tex(640,128,draw);jua('46px Jua',text).then(()=>{draw(t.image.getContext('2d'));t.needsUpdate=true}).catch(()=>{});const b=w.bub=new T.Sprite(new T.SpriteMaterial({map:t,fog:false,depthWrite:false,depthTest:false}));b.renderOrder=6;b.position.y=3.72;b.scale.set(4.4,.88,1);w.bw=min(630,46*text.length+64)*4.4/640;parent.add(b)}
 /* 말풍선이 화면 끝에서 잘리지 않게 안쪽으로 민다 */
 const kv=new T.Vector3();function keep(w){const b=w.bub;if(!b)return;b.getWorldPosition(kv);const l=kv.distanceTo(cam.position),u=1/(l*Math.tan(cam.fov*PI/360)*cam.aspect),e=max(0,.96-w.bw/2*u);kv.project(cam);b.center.x=.5-(abs(kv.x)<1.25&&kv.z<1?(clamp(kv.x,-e,e)-kv.x)/(4.4*u):0)}
 function hey(w,parent,k){if(!HEY[k])return;w.hey={k,t:0};if(k>1)say(w,parent,HEY[k][0]);if(hypot(parent.position.x-P.x,parent.position.z-P.z)<16){pluck(5+k%3,.1);pluck(7,.08,.12)}}
 function pose(w,d){const h=w.hey;if(!h)return;h.t+=d;const t=h.t,D=w.C;if(h.k==0){const e=sm(0,.25,t)*sm(2.2,1.9,t);D.aR.rotation.z=lerp(D.aR.rotation.z,2.35+sin(t*12)*.35,e);D.aR.rotation.x*=1-e;D.head.rotation.z+=sin(t*6)*.07*e}else if(h.k==1){const e=sm(0,.7,t)*sm(2.4,1.7,t);D.body.rotation.x=e*1.05;D.aL.rotation.x=D.aR.rotation.x=-1.5*e}else{const e=sm(0,.3,t)*sm(1.5,1,t);D.body.rotation.x+=e*.22;D.head.rotation.z+=sin(t*7)*.08*e}
  if(t>(h.k>1?4:2.5)){w.hey=null;if(w.bub){w.bub.parent.remove(w.bub);w.bub.material.map.dispose();w.bub.material.dispose();w.bub=null}}}
 /* ---- 고르는 단추 */
 const box=document.createElement('div');box.id='hey';box.hidden=true;HEY.forEach(([t],k)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{close();if(cool>0)return;cool=1.5;hey(me,cat,k);send({t:'hey',k})};box.append(b)});$('hud').append(box);
 function close(){open=false;box.hidden=true}
 /* ---- 잇기. 안 되면 조용히 물러난다 */
 const send=m=>{if(ws&&ws.readyState==1)try{ws.send(JSON.stringify(m))}catch(e){}},spot=()=>[Math.round(P.x*10),Math.round(P.z*10),Math.round(Math.atan2(sin(P.face),cos(P.face))*50),jump?1:0];
 function lose(){const w=ws;ws=null;if(w){w.onopen=w.onmessage=w.onclose=w.onerror=null;try{w.close()}catch(e){}}[...others.keys()].forEach(drop);close()}
 function link(){if(!RELAY||ws||!on||document.hidden||fails>3)return;let w,t;const bad=()=>{clearTimeout(t);if(ws!==w)return;fails++;again=time+[8,30,90,1e9][min(fails-1,3)];lose()};try{w=ws=new WebSocket(RELAY)}catch(e){fails=9;ws=null;return}t=setTimeout(bad,9000);
  w.onopen=()=>{clearTimeout(t);jump=0;last=spot();buf=[];send({t:'hi',n:nk(),c:S.cat,p:last})};w.onclose=w.onerror=bad;
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(m.t=='here'){fails=0;(m.all||[]).forEach(join)}else if(m.t=='in')join(m);else if(m.t=='out')drop(m.id);else{const o=others.get(m.id);if(!o)return;if(m.t=='go'&&Array.isArray(m.p)){for(const p of m.p)if(Array.isArray(p)&&p.every(Number.isFinite))o.q.push(p);if(o.q.length>24)o.q.splice(0,o.q.length-8)}else if(m.t=='hey')hey(o,o.g,m.k)}}}
 /* 화면을 내려두면 잠시 뒤 자리를 비우고, 돌아오면 다시 잇는다 */
 let away;document.addEventListener('visibilitychange',()=>{clearTimeout(away);if(document.hidden)away=setTimeout(lose,8000);else if(on&&!ws){again=0;link()}});addEventListener('pagehide',lose);
 return{
  start(){on=true;link()},
  jump(){jump=1},
  /* 1초에 네 번 재서 한 번에 모아 보낸다. 가만히 있으면 아무것도 보내지 않는다 */
  step(d){const now=performance.now();d=min(.4,(now-pt)/1000);pt=now;cool-=d;pose(me,d);keep(me);if(on&&!ws&&time>again&&P.sp>1)link();
   if((tS+=d)>.25){tS=0;if(ws&&last){const p=spot();if(p[3]||abs(p[0]-last[0])+abs(p[1]-last[1])>1||abs(p[2]-last[2])>5){buf.push(p);last=p;jump=0}}}
   if((tF+=d)>1&&buf.length){tF=0;send({t:'go',p:buf.splice(0,8)})}
   for(const o of others.values()){const n=o.q[0];let v=0;if(n){const T2=.25/(o.q.length>6?1.6:1);if(!o.s){o.fx=o.x;o.fz=o.z;o.fa=o.a;if(n[3]&&!o.vy)o.vy=8.2;if(hypot(n[0]/10-o.x,n[1]/10-o.z)>9){o.fx=o.x=n[0]/10;o.fz=o.z=n[1]/10}}o.s+=d/T2;const s=min(1,o.s),nx=n[0]/10,nz=n[1]/10;let da=n[2]/50-o.fa;da=Math.atan2(sin(da),cos(da));o.x=lerp(o.fx,nx,s);o.z=lerp(o.fz,nz,s);o.a=o.fa+da*s;v=hypot(nx-o.fx,nz-o.fz)/T2;if(o.s>=1){o.q.shift();o.s=0}}
    o.sp=lerp(o.sp,min(v,8),min(1,d*8));const gy=H(o.x,o.z);if(o.vy||o.y>gy+.4){o.vy-=21*d;o.y+=o.vy*d;if(o.y<=gy){o.y=gy;o.vy=0}}else o.y=lerp(o.y,gy,min(1,d*14));
    o.g.position.set(o.x,o.y,o.z);o.g.rotation.y=o.a;const D=o.C,k=clamp(o.sp/7),w=time*11+o.x;D.lL.rotation.x=sin(w)*.9*k;D.lR.rotation.x=-sin(w)*.9*k;D.aL.rotation.set(-sin(w)*.8*k,0,-.35);D.aR.rotation.set(sin(w)*.8*k,0,.35);D.body.position.y=abs(sin(w))*.1*k+sin(time*2+o.x)*.012;D.body.rotation.set(k*.08,0,sin(w)*.05*k);D.head.rotation.z=sin(time*.9+o.z)*.04;D.tail[0].rotation.set(-1+sin(time*2)*.07,0,sin(time*2.3+o.x)*.2);pose(o,d);keep(o)}
   if(open&&(mode!='walk'||busy||!this.near()))close();box.style.pointerEvents=cool>0?'none':'auto'},
  near(){let b=null,q=3.4;for(const o of others.values()){const l=hypot(o.x-P.x,o.z-P.z);if(l<q){q=l;b=o}}return b},
  act(){open=!open;box.hidden=!open},
  get open(){return open},_others:others,_ws:()=>ws}
})();
/* 다 불러왔으니 섬을 연다 */
boot();
