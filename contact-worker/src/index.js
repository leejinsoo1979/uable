const TO = 'admin@uable.co.kr';
const FROM = { email: 'contact@web.uable.co.kr', name: 'U:ABLE 홈페이지' };
const ORIGINS = ['https://uable.co.kr', 'https://www.uable.co.kr', 'https://next.uable.pages.dev'];

const line = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, n);
const body = (v, n) => String(v ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, ' ').trim().slice(0, n);

// 같은 곳에서 1분에 5번까지만 받는다
const seen = new Map();
const busy = (ip) => {
  const now = Date.now(), t = (seen.get(ip) || []).filter((x) => now - x < 60000);
  if (seen.size > 5000) seen.clear();
  seen.set(ip, [...t, now]);
  return t.length >= 5;
};

export default {
  async fetch(req, env) {
    const origin = req.headers.get('origin') || '';
    const ok = ORIGINS.includes(origin);
    const cors = ok ? { 'access-control-allow-origin': origin, vary: 'origin' } : {};
    const out = (status, data) => Response.json(data, { status, headers: { ...cors, 'cache-control': 'no-store' } });

    if (req.method === 'OPTIONS') {
      return new Response(null, {
        status: ok ? 204 : 403,
        headers: { ...cors, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type' },
      });
    }
    if (req.method !== 'POST') return out(405, { ok: false, error: 'method' });
    if (!ok) return out(403, { ok: false, error: 'origin' });

    if (busy(req.headers.get('cf-connecting-ip') || 'none')) return out(429, { ok: false, error: 'limit' });

    const raw = await req.text();
    if (raw.length > 20000) return out(413, { ok: false, error: 'size' });
    let d;
    try { d = JSON.parse(raw); } catch { return out(400, { ok: false, error: 'json' }); }
    if (!d || typeof d !== 'object') return out(400, { ok: false, error: 'json' });

    // 사람에게 보이지 않는 칸이 채워졌으면 자동 입력이다
    if (d.website) return out(200, { ok: true });

    const name = line(d.name, 60), email = line(d.email, 200), phone = line(d.phone, 40), message = body(d.message, 5000);
    if (!name || !message || d.agree !== true || !/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/.test(email)) {
      return out(400, { ok: false, error: 'fields' });
    }

    try {
      await env.EMAIL.send({
        to: TO,
        from: FROM,
        replyTo: email, // 받은 메일에서 답장을 누르면 문의한 사람에게 간다
        subject: `[홈페이지 문의] ${name}`,
        text: `이름: ${name}\n이메일: ${email}\n전화번호: ${phone || '없음'}\n\n${message}\n`,
      });
    } catch (e) {
      console.error('send failed', e.code || '', e.message);
      return out(502, { ok: false, error: 'send' });
    }
    return out(200, { ok: true });
  },
};
