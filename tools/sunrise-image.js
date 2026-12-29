/* 첫해 뜨기 전에의 표지(cover.jpg), 카톡 미리보기(share.jpg), 불러오는 그림(loading.webp)을 게임 화면으로 굽습니다.
   쓰는 법: 저장소를 http://localhost:8123 으로 띄운 뒤
   node tools/sunrise-image.js <Jua 글꼴의 index.css가 있는 폴더> <그림을 둘 임시 폴더>
   나온 png를 jpg, webp로 바꿔 games/sunrise/ 에 넣습니다 */
const { chromium } = require('playwright'), fs = require('fs'), [, , JUA, OUT] = process.argv;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
  const css = fs.readFileSync(JUA + '/index.css', 'utf8').replace(/url\(\.\/files\/([^)]+\.woff2)\)/g, (m, f) => `url(data:font/woff2;base64,${fs.readFileSync(JUA + '/files/' + f).toString('base64')})`);
  const shot = async (name, w, h, title, cat) => {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => console.log('ERR', e.message));
    await p.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: css }));
    await p.goto('http://localhost:8123/games/sunrise/index.html'); await p.waitForFunction(() => !document.getElementById('load'), null, { timeout: 60000 }); await p.waitForTimeout(600);
    await p.evaluate(([name, title, cat]) => {
      window.requestAnimationFrame = () => 0; S.cat = cat; dress(); for (const i of ['home', 'pick']) $(i).remove(); document.querySelector('.start').remove(); $('vig').style.opacity = .5;
      if (!title) $('intro').hidden = true; else { const h = document.querySelector('#intro h1'); h.style.cssText = 'font-size:132px;margin:0'; $('intro').style.cssText = 'padding-top:22px;justify-content:flex-start'; }
      for (let i = 0; i < 40; i++) step(1 / 30);
      window.step = () => {}; /* 남아 있던 한 프레임이 카메라를 되돌리지 않게 */
      nameS.visible = false; flakes.material.size = .3; for (const f of flies) f.visible = false;
      const y = H(0, 47);
      if (title) { P.x = 0; cam.fov = 33; cam.position.set(1, y + 2.4, 60); cam.lookAt(0, y + 3.6, 44); }
      else { cam.fov = 43; cam.position.set(.7, y + 1.45, 51.9); cam.lookAt(.12, y + 1.75, 47); }
      cam.updateProjectionMatrix(); R.shadowMap.needsUpdate = true; R.render(scene, cam);
    }, [name, title, cat]);
    await p.screenshot({ path: `${OUT}/${name}.png` }); await p.close();
  };
  await shot('cover', 960, 720, false, 'calico'); await shot('share', 1200, 630, true, 'calico');
  /* 고양이만 오려 내기: 검은 바탕과 흰 바탕을 견주어 투명도를 구합니다 */
  const p = await b.newPage({ viewport: { width: 520, height: 460 } }); await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('http://localhost:8123/games/sunrise/index.html'); await p.waitForFunction(() => !document.getElementById('load'), null, { timeout: 60000 });
  const url = await p.evaluate(() => {
    window.requestAnimationFrame = () => 0; S.cat = 'calico'; dress(); step(.03); scene.children.forEach(o => { if (!o.isLight && o !== cat && o !== sunL.target) o.visible = false }); nameS.visible = false; scene.fog = null; sunL.castShadow = false; cat.rotation.y = .2;
    R.setPixelRatio(1); R.setSize(520, 460, false); cam.aspect = 520 / 460; cam.fov = 26; const q = cat.position; cam.position.set(q.x, q.y + 1.5, q.z + 7.2); cam.lookAt(q.x, q.y + 1.3, q.z); cam.updateProjectionMatrix();
    const gl = R.getContext(), read = c => { R.setClearColor(c); R.render(scene, cam); const a = new Uint8Array(520 * 460 * 4); gl.readPixels(0, 0, 520, 460, gl.RGBA, gl.UNSIGNED_BYTE, a); return a }, k = read(0), w = read(0xffffff), c = document.createElement('canvas'); c.width = 520; c.height = 460; const x = c.getContext('2d'), im = x.createImageData(520, 460);
    for (let j = 0; j < 460; j++) for (let i = 0; i < 520; i++) { const s = ((459 - j) * 520 + i) * 4, d = (j * 520 + i) * 4, a = 255 - Math.max(0, w[s + 1] - k[s + 1]); for (let z = 0; z < 3; z++) im.data[d + z] = a ? Math.min(255, k[s + z] * 255 / a) : 0; im.data[d + 3] = a }
    x.putImageData(im, 0, 0); return c.toDataURL();
  });
  fs.writeFileSync(OUT + '/loading.png', Buffer.from(url.split(',')[1], 'base64')); await b.close();
})();
