// 评论接口：GET 读取 / POST 发表，数据存 Cloudflare D1，无需登录
const MAX_NAME = 24;
const MAX_BODY = 1200;

const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
};

function reply(payload, status = 200) {
  return new Response(JSON.stringify(payload), { status, headers: JSON_HEADERS });
}

function str(value, max) {
  return String(value == null ? '' : value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, max);
}

function stamp(value) {
  return String(value || '').replace(' ', 'T') + 'Z';
}

function pageKey(request) {
  const raw = new URL(request.url).searchParams.get('page') || '/';
  const key = '/' + String(raw).replace(/^\/+|\/+$/g, '');
  return key.slice(0, 120) || '/';
}

async function hashIp(request) {
  const ip = request.headers.get('cf-connecting-ip') || '0.0.0.0';
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('tensormz::' + ip));
  return [...new Uint8Array(buf)].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function onRequestGet({ request, env }) {
  try {
    const { results } = await env.DB.prepare(
      'SELECT id, name, body, created_at FROM comments WHERE page = ?1 ORDER BY id DESC LIMIT 200'
    ).bind(pageKey(request)).all();
    return reply({
      ok: true,
      total: (results || []).length,
      comments: (results || []).map((r) => ({
        id: r.id,
        name: r.name,
        body: r.body,
        time: stamp(r.created_at),
      })),
    });
  } catch (e) {
    return reply({ ok: false, error: '读取失败，请稍后再试' }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  let data;
  try {
    data = await request.json();
  } catch (e) {
    return reply({ ok: false, error: '请求格式有误' }, 400);
  }

  if (str(data.hp, 4)) return reply({ ok: false, error: '提交失败' }, 400);

  const page = pageKey(request);
  const name = str(data.name, MAX_NAME);
  const body = str(data.body, MAX_BODY);

  if (!name) return reply({ ok: false, error: '请填写昵称' }, 400);
  if (body.length < 2) return reply({ ok: false, error: '评论太短了' }, 400);
  if ((body.match(/https?:\/\//gi) || []).length > 1) {
    return reply({ ok: false, error: '一条评论最多放一个链接' }, 400);
  }

  try {
    const ipHash = await hashIp(request);

    const recent = await env.DB.prepare(
      "SELECT COUNT(*) AS c FROM comments WHERE ip_hash = ?1 AND created_at > datetime('now','-10 minutes')"
    ).bind(ipHash).first();
    if (recent && recent.c >= 5) {
      return reply({ ok: false, error: '发得有点快，歇十分钟再来' }, 429);
    }

    const last = await env.DB.prepare(
      "SELECT id FROM comments WHERE ip_hash = ?1 AND created_at > datetime('now','-30 seconds') LIMIT 1"
    ).bind(ipHash).first();
    if (last) return reply({ ok: false, error: '两次评论至少间隔 30 秒' }, 429);

    const ins = await env.DB.prepare(
      'INSERT INTO comments (page, name, body, ip_hash) VALUES (?1, ?2, ?3, ?4)'
    ).bind(page, name, body, ipHash).run();

    const row = await env.DB.prepare(
      'SELECT id, name, body, created_at FROM comments WHERE id = ?1'
    ).bind(ins.meta.last_row_id).first();

    return reply({
      ok: true,
      comment: { id: row.id, name: row.name, body: row.body, time: stamp(row.created_at) },
    }, 201);
  } catch (e) {
    return reply({ ok: false, error: '保存失败，请稍后再试' }, 500);
  }
}
