/* 첫해 뜨기 전에: 같은 섬에 있는 고양이들의 위치와 인사를 서로에게 전해 주는 중계
   - 한 섬에 8명. 차면 다음 섬으로 보내고, 빈자리가 난 앞 섬부터 다시 채웁니다
   - 아무것도 저장하지 않습니다. 나가면 흔적이 남지 않습니다
   - 아무 말이 없을 때는 잠들어서(hibernation) 무료 한도를 아낍니다 */
import { DurableObject } from 'cloudflare:workers';
import '../games/sunrise/nick.js';

const PER_ISLE = 8, MAX = 240, GREETS = 8;
const HOMES = [/^https:\/\/([a-z0-9-]+\.)?catgames\.pages\.dev$/, /^https:\/\/leedalnim\.github\.io$/, /^http:\/\/localhost(:\d+)?$/];
const COATS = ['kong', 'tang', 'cheese', 'white', 'calico', 'cow'];
const int = (v, a, b) => Number.isFinite(v) ? Math.max(a, Math.min(b, Math.round(v))) : null;
/* 위치 하나: [x×10, z×10, 방향×50, 폴짝] */
const spot = p => { if (!Array.isArray(p)) return null; const q = [int(p[0], -900, 900), int(p[1], -900, 900), int(p[2], -400, 400), p[3] ? 1 : 0]; return q.includes(null) ? null : q; };

export default {
  async fetch(req, env) {
    if (new URL(req.url).pathname !== '/meet') return new Response('첫해 뜨기 전에', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('', { status: 426 });
    if (!HOMES.some(h => h.test(req.headers.get('Origin') || ''))) return new Response('', { status: 403 });
    return env.SEA.get(env.SEA.idFromName('sea')).fetch(req);
  },
};

export class Sea extends DurableObject {
  all() { return this.ctx.getWebSockets().map(ws => [ws, ws.deserializeAttachment()]).filter(([, a]) => a); }
  tell(isle, from, msg) { const s = JSON.stringify(msg); for (const [ws, a] of this.all()) if (a.isle === isle && ws !== from) try { ws.send(s); } catch (e) {} }

  async fetch() {
    if (this.ctx.getWebSockets().length >= MAX) return new Response('', { status: 503 });
    const [mine, theirs] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(theirs);
    return new Response(null, { status: 101, webSocket: mine });
  }

  webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > 400) return ws.close(1008);
    let m; try { m = JSON.parse(raw); } catch (e) { return ws.close(1003); }
    const now = Date.now(); let a = ws.deserializeAttachment();
    if (!a) {
      const p = m.t === 'hi' && spot(m.p); if (!p) return ws.close(1008);
      const here = this.all(), count = {}; for (const [, o] of here) count[o.isle] = (count[o.isle] || 0) + 1;
      let isle = 1; while ((count[isle] || 0) >= PER_ISLE) isle++;
      a = { id: Math.random().toString(36).slice(2, 8), isle, n: globalThis.cleanNick(m.n) || '복덩이', c: COATS.includes(m.c) ? m.c : 'kong', p, w: now, k: 0, g: 0 };
      ws.serializeAttachment(a);
      ws.send(JSON.stringify({ t: 'here', all: here.filter(([, o]) => o.isle === isle).map(([, o]) => ({ id: o.id, n: o.n, c: o.c, p: o.p })) }));
      return this.tell(isle, ws, { t: 'in', id: a.id, n: a.n, c: a.c, p });
    }
    /* 너무 자주 보내면 끊습니다. 평소에는 1초에 한 번입니다 */
    if (now - a.w > 10000) { a.w = now; a.k = 0; }
    if (++a.k > 40) return ws.close(1008);
    if (m.t === 'go' && Array.isArray(m.p) && m.p.length && m.p.length <= 8) {
      const p = m.p.map(spot); if (p.includes(null)) return ws.close(1008);
      a.p = [...p[p.length - 1].slice(0, 3), 0]; ws.serializeAttachment(a); this.tell(a.isle, ws, { t: 'go', id: a.id, p });
    } else if (m.t === 'hey') {
      const k = int(m.k, 0, GREETS - 1); const ok = k !== null && now - a.g > 1200; if (ok) a.g = now;
      ws.serializeAttachment(a); if (ok) this.tell(a.isle, ws, { t: 'hey', id: a.id, k });
    } else ws.serializeAttachment(a);
  }

  webSocketClose(ws) { this.bye(ws); }
  webSocketError(ws) { this.bye(ws); }
  bye(ws) { const a = ws.deserializeAttachment(); if (a) { ws.serializeAttachment(null); this.tell(a.isle, ws, { t: 'out', id: a.id }); } try { ws.close(); } catch (e) {} }
}
