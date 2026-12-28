# 카톡 미리보기 그림(shared/share.jpg)과 아이콘(favicon.ico, shared/icon-*.png)을 게임 속 고양이로 굽습니다.
# 쓰는 법: python3 tools/share-image.py <Jua 글꼴의 index.css가 있는 폴더>
import subprocess,time,sys,os,base64,io,re
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sv=subprocess.Popen(['python3','-m','http.server','8201','--directory',R],stdout=-3,stderr=-3);time.sleep(1);U='http://localhost:8201/'
CATS="""([list,w,h,dist,y])=>{const s=Kit.scene;s.children.forEach(o=>{if(!o.isLight)o.visible=false});for(const[k,x,py,z,ry,rz,face]of list){const c=Kit.makeCat({mouths:[0]});c.dress(Kit.CATS[k]);c.face(face);c.g.position.set(x,py,z);c.g.rotation.set(.06,ry,rz);s.add(c.g)}
 const m=Kit.cam;m.clearViewOffset();m.aspect=w/h;m.position.set(0,y,dist);m.lookAt(0,y,0);m.updateProjectionMatrix();Kit.test.draw();return document.getElementById('cv').toDataURL()}"""
def png(d):return Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGBA')
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    def cats(w,h,l,dist,y):
        g=b.new_page(viewport={'width':w,'height':h});g.set_default_timeout(90000);g.on('pageerror',lambda e:print('ERR',e.stack[:400]));g.route(re.compile('fonts.g'),lambda r:r.abort());g.goto(U+'games/legs/index.html');g.wait_for_function("!document.getElementById('load')");g.evaluate("()=>{window.requestAnimationFrame=()=>0;Kit.test.quiet()}");i=png(g.evaluate(CATS,[l,w,h,dist,y]));g.close();return i
    o,s={},{'shut':1}
    row=cats(1200,630,[['taeng',-4.75,-.1,-.5,.22,.08,o],['kongi',4.75,-.1,-.5,-.22,-.08,o],['yuja',-2.4,-.35,.5,.12,.05,s],['calico',2.4,-.35,.5,-.12,-.05,s],['namul',0,-.5,1.3,0,0,o]],18.4,1.4);row.save('/tmp/cats.png')
    face=cats(1024,1024,[['calico',0,0,0,0,0,o]],7,0)
    # 아이콘: 얼굴만 꽉 차게
    face=face.crop(face.getchannel('A').point(lambda a:255 if a>60 else 0).getbbox());N=1024
    def icon(rad,fill):
        a=Image.new('RGBA',(N,N),(0,0,0,0));ImageDraw.Draw(a).rounded_rectangle((0,0,N-1,N-1),rad,fill='#f79fb3');k=N*fill/max(face.size);f=face.resize((int(face.width*k),int(face.height*k)),3);a.alpha_composite(f,((N-f.width)//2,(N-f.height)//2));return a
    icon(0,.84).convert('RGB').resize((180,180),3).save(R+'/shared/icon-180.png');icon(230,.9).resize((192,192),3).save(R+'/shared/icon-192.png');icon(210,.97).resize((256,256),3).save(R+'/favicon.ico',sizes=[(16,16),(32,32),(48,48)])
    # 미리보기: 메인과 같은 방, 같은 제목 글씨
    g=b.new_page(viewport={'width':1200,'height':630});g.route(re.compile('fonts.g'),lambda r:r.abort());g.route('**/_jua/**',lambda r:r.fulfill(path=os.path.join(sys.argv[1],r.request.url.split('/_jua/')[1])));g.goto(U);g.add_style_tag(url=U+'_jua/index.css')
    g.evaluate("""async d=>{document.getElementById('list').remove();document.querySelector('header').style.cssText='padding:44px 0 0;position:relative;z-index:2';document.querySelector('h1').style.cssText='font-size:150px;-webkit-text-stroke-width:26px;padding:6px 40px 24px';const q=document.querySelector('header p');q.style.cssText='font-size:38px;-webkit-text-stroke-width:12px;margin-top:-6px';const i=new Image();i.src=d;i.style.cssText='position:absolute;inset:0;width:1200px;height:630px;filter:drop-shadow(0 12px 12px #5b3f4740)';document.body.append(i);document.body.style.overflow='hidden';await i.decode();await document.fonts.load('40px Jua','캣게임즈고양이로만든작고말랑한들');await document.fonts.ready}""",'data:image/png;base64,'+base64.b64encode(open('/tmp/cats.png','rb').read()).decode())
    g.wait_for_timeout(500);g.screenshot(path=R+'/shared/share.jpg',type='jpeg',quality=88);b.close()
finally: sv.terminate()
