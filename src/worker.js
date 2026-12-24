// 静态资源由 assets 提供；二进制资源（字体、手势模型）在仓库里以 .b64 文本存放，
// 这里在请求时解码回原始字节返回。较大的文件拆成 .part1/.part2 分片存放，
// 请求时拼接。分享链接接口需要 R2，未开通时明确返回 501。
const TYPES = {
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.lzma': 'application/octet-stream',
};

async function fetchText(env, origin, pathname) {
  const res = await env.ASSETS.fetch(new URL(pathname, origin));
  return res.ok ? res.text() : null;
}

async function fetchParts(env, origin, base, suffix) {
  const parts = [];
  for (let i = 1; i <= 8; i++) {
    const text = await fetchText(env, origin, `${base}.part${i}${suffix}`);
    if (text === null) break;
    parts.push(text);
  }
  return parts.length ? parts.join('') : null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/greeting') {
      const json = (body, status = 200) =>
        new Response(JSON.stringify(body), {
          status,
          headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
        });
      if (!env.GREETING_KV) return json({ error: 'kv-not-bound' }, 501);
      if (request.method === 'GET') {
        const greeting = (await env.GREETING_KV.get('greeting')) ?? '';
        return json({ greeting });
      }
      if (request.method === 'POST') {
        let input;
        try {
          input = await request.json();
        } catch {
          return json({ error: 'bad-request' }, 400);
        }
        if (!env.ADMIN_PASSWORD || input?.password !== env.ADMIN_PASSWORD) {
          return json({ error: 'unauthorized' }, 401);
        }
        const greeting =
          typeof input.greeting === 'string'
            ? input.greeting.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 30)
            : '';
        await env.GREETING_KV.put('greeting', greeting);
        return json({ greeting });
      }
      return json({ error: 'method-not-allowed' }, 405);
    }

    if (url.pathname === '/api/captions') {
      const json = (body, status = 200) =>
        new Response(JSON.stringify(body), {
          status,
          headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
        });
      if (!env.GREETING_KV) return json({ error: 'kv-not-bound' }, 501);
      if (request.method === 'GET') {
        const raw = await env.GREETING_KV.get('captions');
        let captions = null;
        try {
          captions = raw ? JSON.parse(raw) : null;
        } catch {}
        return json({ captions: Array.isArray(captions) ? captions : null });
      }
      if (request.method === 'POST') {
        let input;
        try {
          input = await request.json();
        } catch {
          return json({ error: 'bad-request' }, 400);
        }
        if (!env.ADMIN_PASSWORD || input?.password !== env.ADMIN_PASSWORD) {
          return json({ error: 'unauthorized' }, 401);
        }
        if (!Array.isArray(input.captions) || input.captions.length > 8) {
          return json({ error: 'bad-request' }, 400);
        }
        const captions = input.captions.map((caption) =>
          typeof caption === 'string'
            ? caption.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 20)
            : null,
        );
        await env.GREETING_KV.put('captions', JSON.stringify(captions));
        return json({ captions });
      }
      return json({ error: 'method-not-allowed' }, 405);
    }

    if (url.pathname.startsWith('/api/share')) {
      return new Response(JSON.stringify({ error: 'share-not-enabled' }), {
        status: 501,
        headers: { 'content-type': 'application/json; charset=utf-8' },
      });
    }

    if (url.pathname === '/offline.html') {
      const html = await fetchParts(env, url.origin, '/offline.html', '');
      if (html !== null) {
        return new Response(html, {
          headers: {
            'content-type': 'text/html; charset=utf-8',
            'cache-control': 'public, max-age=3600',
          },
        });
      }
    }

    if (url.pathname.startsWith('/assets/')) {
      const ext = Object.keys(TYPES).find((e) => url.pathname.endsWith(e));
      if (ext) {
        const text =
          (await fetchText(env, url.origin, url.pathname + '.b64')) ??
          (await fetchParts(env, url.origin, url.pathname + '.b64', ''));
        if (text !== null) {
          const binary = atob(text);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
          return new Response(bytes, {
            headers: {
              'content-type': TYPES[ext],
              'cache-control': 'public, max-age=31536000, immutable',
            },
          });
        }
      }
    }

    return env.ASSETS.fetch(request);
  },
};
