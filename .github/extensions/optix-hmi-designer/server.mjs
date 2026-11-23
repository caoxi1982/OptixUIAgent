import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { DesignError } from './design.mjs';
import { catalog } from './catalog.mjs';

const assets = new Map([
    ['/', ['index.html', 'text/html; charset=utf-8']],
    ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
    ['/style.css', ['style.css', 'text/css; charset=utf-8']]
]);

export async function startServer(store, id, reportError = () => {}) {
    let port;
    const server = createServer(async (req, res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'self' vscode-webview: vscode-file: https://*.vscode-cdn.net");
        res.setHeader('Cache-Control', 'no-store');
        const reply = (code, body) => {
            res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify(body));
        };
        try {
            if (req.headers.host !== `127.0.0.1:${port}`) return reply(403, { error: '非法主机。' });
            const url = new URL(req.url, `http://127.0.0.1:${port}`);
            if (req.method === 'GET' && assets.has(url.pathname)) {
                const [file, type] = assets.get(url.pathname);
                const content = await readFile(new URL(file, import.meta.url));
                res.writeHead(200, { 'Content-Type': type });
                return res.end(content);
            }
            if (req.method === 'GET' && url.pathname === '/api/design') {
                const record = await store.read(id);
                if (!record) throw new DesignError('not_found', '设计不存在。');
                return reply(200, record);
            }
            if (req.method === 'GET' && url.pathname === '/api/catalog') return reply(200, catalog);
            if (req.method === 'POST' && ['/api/update', '/api/approve'].includes(url.pathname)) {
                if (req.headers.origin !== `http://127.0.0.1:${port}` || req.headers['content-type'] !== 'application/json')
                    return reply(403, { error: '请求来源或格式不合法。' });
                const chunks = [];
                let size = 0;
                for await (const chunk of req) {
                    size += chunk.length;
                    if (size > 1024 * 1024) return reply(413, { error: '请求超过 1 MB。' });
                    chunks.push(chunk);
                }
                let input;
                try { input = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks))); }
                catch { return reply(400, { error: '请求不是有效的 UTF-8 JSON。' }); }
                if (!input || typeof input !== 'object' || Array.isArray(input)) return reply(400, { error: '请求必须是对象。' });
                const kind = url.pathname === '/api/update' ? 'update' : 'approve';
                const allowed = kind === 'update' ? ['revision', 'design'] : ['revision', 'confirmed'];
                if (Object.keys(input).some(key => !allowed.includes(key))) return reply(400, { error: '请求包含未知字段。' });
                return reply(200, await store.change(id, input.revision, kind, kind === 'update' ? input.design : input.confirmed));
            }
            return reply(404, { error: '路径不存在。' });
        } catch (error) {
            if (!(error instanceof DesignError)) reportError(error);
            return reply(error instanceof DesignError ? 400 : 500, { error: error instanceof Error ? error.message : '服务器错误。', code: error.code });
        }
    });
    await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(0, '127.0.0.1', resolve);
    });
    port = server.address().port;
    return { server, url: `http://127.0.0.1:${port}/` };
}
