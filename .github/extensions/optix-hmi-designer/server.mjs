import { createServer } from 'node:http';
import { lstat, readFile } from 'node:fs/promises';
import path from 'node:path';
import { DesignError } from './design.mjs';
import { catalog } from './catalog.mjs';

const assets = new Map([
    ['/', ['index.html', 'text/html; charset=utf-8']],
    ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
    ['/style.css', ['style.css', 'text/css; charset=utf-8']]
]);

export async function startServer(store, id, reportError = () => {}, state = { id }) {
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
                const record = await store.read(state.id);
                if (!record) throw new DesignError('not_found', '设计不存在。');
                return reply(200, record);
            }
            if (req.method === 'GET' && url.pathname === '/api/catalog') return reply(200, catalog);
            if (req.method === 'GET' && url.pathname.startsWith('/image/')) {
                const [imageId, name, extra] = url.pathname.slice('/image/'.length).split('/');
                if (extra !== undefined || imageId !== state.id || !name) return reply(404, { error: '图片不属于当前设计。' });
                const match = /^[A-Za-z0-9][A-Za-z0-9_-]{0,80}\.(png|jpe?g|bmp|webp)$/i.exec(name);
                if (!match) return reply(400, { error: '图片文件名不合法。' });
                const record = await store.read(imageId);
                if (!record) throw new DesignError('not_found', '设计不存在。');
                const referenced = node => node.image === name || node.children.some(referenced);
                if (!referenced(record.design.root)) return reply(404, { error: '设计未引用该图片。' });
                const dir = path.join(path.dirname(store.location(imageId)), `${imageId}-assets`);
                const dirInfo = await lstat(dir);
                if (dirInfo.isSymbolicLink() || !dirInfo.isDirectory()) throw new DesignError('unsafe_path', '图片目录不是普通目录。');
                const file = path.join(dir, name);
                const info = await lstat(file);
                if (info.isSymbolicLink() || !info.isFile() || info.size > 10 * 1024 * 1024)
                    throw new DesignError('unsafe_path', '图片不是普通文件或超过 10 MB。');
                const type = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', bmp: 'image/bmp', webp: 'image/webp' }[match[1].toLowerCase()];
                res.writeHead(200, { 'Content-Type': type });
                return res.end(await readFile(file));
            }
            if (req.method === 'POST' && ['/api/update', '/api/approve', '/api/navigate'].includes(url.pathname)) {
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
                const kind = url.pathname.slice('/api/'.length);
                const allowed = kind === 'update' ? ['revision', 'design', 'fromId'] : kind === 'approve' ? ['revision', 'confirmed', 'fromId'] : ['revision', 'fromId', 'nodeId'];
                if (Object.keys(input).some(key => !allowed.includes(key))) return reply(400, { error: '请求包含未知字段。' });
                const activeId = state.id;
                if (input.fromId !== activeId) return reply(400, { error: '当前画面已改变，请重新读取。' });
                if (kind === 'navigate') {
                    if (typeof input.nodeId !== 'string') return reply(400, { error: '导航控件 ID 不合法。' });
                    const source = await store.read(activeId);
                    if (!source || source.revision !== input.revision) throw new DesignError('revision_conflict', '设计已改变，请重新读取。');
                    const find = node => node.id === input.nodeId ? node : node.children.map(find).find(Boolean);
                    const node = find(source.design.root);
                    if (!node || node.type !== 'Button' || !node.targetDesignId)
                        throw new DesignError('invalid_navigation', '该控件没有可用的画面导航。');
                    const target = await store.read(node.targetDesignId);
                    if (!target) throw new DesignError('not_found', '目标设计不存在。');
                    if (state.id !== activeId) throw new DesignError('revision_conflict', '当前画面已改变，请重新读取。');
                    state.id = target.id;
                    return reply(200, target);
                }
                return reply(200, await store.change(activeId, input.revision, kind, kind === 'update' ? input.design : input.confirmed));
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
