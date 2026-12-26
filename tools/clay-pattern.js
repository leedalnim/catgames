/* 점토 무늬 석 장을 굽는 도구. 게임에서는 불러오지 않습니다.
   한 장에 몇 초씩 걸려서 결과를 shared/clay.js에 담아 둡니다. 무늬를 바꾸려면 bakeClay()를 브라우저에서 돌려 그 결과로 바꿉니다. */
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
// 손으로 빚은 흔적을 높낮이로 그린 뒤, 빛을 받을 방향(r,g)과 높이(b)로 바꿔 둡니다. 0 도구로 새긴 털결, 1 알갱이, 2 손자국 난 점토
function pattern(kind){const N=512,[c,g]=mk(N,N);g.fillStyle='#808080';g.fillRect(0,0,N,N);g.lineCap='round';let e=[17,91,53][kind];const r=()=>(e=e*16807%2147483647)/2147483647,all=(x,y,m,f)=>{for(const a of[-N,0,N])for(const b of[-N,0,N])if(x+a>-m&&x+a<N+m&&y+b>-m&&y+b<N+m)f(x+a,y+b)};
 const dent=(n,lo,hi,al)=>{for(let i=0;i<n;i++){const x=r()*N,y=r()*N,z=lo+r()*(hi-lo),v=r()<.55?0:255;all(x,y,z,(X,Y)=>{const q=g.createRadialGradient(X,Y,0,X,Y,z);q.addColorStop(0,`rgba(${v},${v},${v},${al})`);q.addColorStop(1,`rgba(${v},${v},${v},0)`);g.fillStyle=q;g.beginPath();g.arc(X,Y,z,0,TAU);g.fill()})}};
 dent(kind===1?30:kind===2?60:40,46,120,kind===1?.12:.34);
 if(kind===0){g.filter='blur(1.1px)';for(let i=0;i<1500;i++){const x=r()*N,y=r()*N,l=12+r()*17,b=(r()-.5)*9+Math.sin(y/N*TAU)*7+Math.cos(x/N*TAU)*5,w=3+r()*3;all(x,y,60,(X,Y)=>{for(const[o,v,a]of[[0,0,.13],[w*.75,255,.12]]){g.strokeStyle=`rgba(${v},${v},${v},${a})`;g.lineWidth=w;g.beginPath();g.moveTo(X+o,Y);g.quadraticCurveTo(X+o+b*.2,Y+l*.5,X+o+b,Y+l);g.stroke()}})}g.filter='none'}
 if(kind===1)for(let i=0;i<5200;i++){const x=r()*N,y=r()*N,z=3+r()*6;all(x,y,20,(X,Y)=>{const q=g.createRadialGradient(X,Y,0,X,Y,z);q.addColorStop(0,'rgba(255,255,255,.75)');q.addColorStop(.6,'rgba(150,150,150,.4)');q.addColorStop(1,'rgba(40,40,40,0)');g.fillStyle=q;g.beginPath();g.arc(X,Y,z,0,TAU);g.fill()})}
 if(kind===2){for(let i=0;i<60;i++){const x=r()*N,y=r()*N,l=14+r()*40,b=(r()-.5)*30;all(x,y,70,(X,Y)=>{g.strokeStyle='rgba(0,0,0,.07)';g.lineWidth=1.5+r()*2;g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+l*.5,Y+b,X+l,Y+b*.4);g.stroke()})}}
 const im=g.getImageData(0,0,N,N),d=im.data,h=new Float32Array(N*N);for(let i=0;i<N*N;i++)h[i]=d[i*4]+(r()-.5)*(kind===1?3:1.6);const at=(x,y)=>h[((y+N)%N)*N+(x+N)%N];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;d[i]=clamp(128+(at(x+1,y)-at(x-1,y))*2.2,0,255);d[i+1]=clamp(128-(at(x,y+1)-at(x,y-1))*2.2,0,255);d[i+2]=clamp(h[y*N+x],0,255)}g.putImageData(im,0,0);
 return c}
const bakeClay=()=>'window.CLAY_MAPS='+JSON.stringify([0,1,2].map(k=>pattern(k).toDataURL('image/webp',.9)))+';';
