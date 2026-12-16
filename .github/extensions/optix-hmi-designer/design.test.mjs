import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, rm, symlink } from 'node:fs/promises';
import { get, request } from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { DesignStore, initialDesign, validateDesign } from './design.mjs';
import { catalog } from './catalog.mjs';
import { startServer } from './server.mjs';

async function fixture(t) {
    const root = await mkdtemp(path.join(os.tmpdir(), 'optix-canvas-test-'));
    t.after(() => rm(root, { recursive: true, force: true }));
    return new DesignStore(root);
}

test('设计保存在稳定 ID，修改使旧确认与验证失效，旧版本不得覆盖', async t => {
    const store = await fixture(t);
    const initial = await store.loadOrCreate('demo');
    assert.equal(initial.revision, 1);
    assert.deepEqual(await store.loadOrCreate('demo'), initial);
    await assert.rejects(store.change('demo', 1, 'approve', false), { code: 'confirmation_required' });
    await store.change('demo', 1, 'approve', true);
    await store.change('demo', 1, 'validation', 'Studio 已打开');
    const design = initialDesign();
    design.title = '新标题';
    const updated = await store.change('demo', 1, 'update', design);
    assert.equal(updated.revision, 2);
    assert.equal(updated.approval, null);
    assert.equal(updated.validation, null);
    await assert.rejects(store.change('demo', 1, 'update', design), { code: 'revision_conflict' });
    assert.equal((await store.read('demo')).design.title, '新标题');
});

test('坏文件、非法 ID 或设计不会被默默覆盖', async t => {
    const store = await fixture(t);
    await assert.rejects(store.loadOrCreate('../escape'), { code: 'invalid_id' });
    await store.loadOrCreate('broken');
    const file = store.location('broken');
    await writeFile(file, '{"version":99}', 'utf8');
    await assert.rejects(store.loadOrCreate('broken'), { code: 'invalid_design' });
    assert.equal(await readFile(file, 'utf8'), '{"version":99}');
    await store.loadOrCreate('safe');
    const invalid = initialDesign();
    invalid.root.children[0].children[0].id = 'Main';
    await assert.rejects(store.change('safe', 1, 'update', invalid), { code: 'invalid_design' });
    assert.equal((await store.read('safe')).revision, 1);
});

test('控件目录支持各类设计占位，拒绝未知类型和非容器子节点', () => {
    assert.equal(catalog.categories.length, 5);
    const entries = catalog.categories.flatMap(group => group.controls);
    assert.equal(new Set(entries.map(control => control.type)).size, entries.length);
    const design = initialDesign();
    const template = design.root.children[0].children[0];
    for (const control of entries) {
        const node = { ...template, id: 'Example', type: control.type, children: [] };
        design.root.children = [node];
        assert.doesNotThrow(() => validateDesign(design), control.type);
        node.children = [{ ...template, id: 'Nested', children: [] }];
        if (control.container) assert.doesNotThrow(() => validateDesign(design), control.type);
        else assert.throws(() => validateDesign(design), { code: 'invalid_design' });
    }
    design.root.children = [{ ...template, id: 'Unknown', type: 'UnknownControl', children: [] }];
    assert.throws(() => validateDesign(design), { code: 'invalid_design' });
});

test('设计可指定布局权重与 Image 图片，并拒绝非法值和路径', () => {
    const design = initialDesign();
    const node = design.root.children[0].children[0];
    node.weight = 4;
    node.type = 'Image';
    node.image = 'overview.bmp';
    assert.doesNotThrow(() => validateDesign(design));
    node.weight = 0;
    assert.throws(() => validateDesign(design), { code: 'invalid_design' });
    node.weight = 4;
    node.image = '../secret.png';
    assert.throws(() => validateDesign(design), { code: 'invalid_design' });
    node.image = 'overview.bmp';
    node.type = 'Label';
    assert.throws(() => validateDesign(design), { code: 'invalid_design' });
});

test('图片接口只提供当前设计引用的普通图片文件', async t => {
    const store = await fixture(t);
    await store.loadOrCreate('demo');
    const design = initialDesign();
    const node = design.root.children[0].children[0];
    node.type = 'Image';
    node.image = 'overview.bmp';
    await store.change('demo', 1, 'update', design);
    const dir = path.join(path.dirname(store.location('demo')), 'demo-assets');
    await mkdir(dir);
    await writeFile(path.join(dir, 'overview.bmp'), 'image');
    await writeFile(path.join(dir, 'private.png'), 'private');
    const { server, url } = await startServer(store, 'demo');
    t.after(() => new Promise(resolve => server.close(resolve)));
    const image = await fetch(`${url}image/demo/overview.bmp`);
    assert.equal(image.status, 200);
    assert.equal(image.headers.get('content-type'), 'image/bmp');
    assert.equal(await image.text(), 'image');
    assert.equal((await fetch(`${url}image/demo/private.png`)).status, 404);
    assert.equal((await fetch(`${url}image/demo/%2e%2e%2fprivate.png`)).status, 400);
});

test('不同服务实例并发保存同一版本时不能相互覆盖', async t => {
    const first = await fixture(t);
    const second = new DesignStore(first.root);
    await first.loadOrCreate('shared');
    const a = initialDesign();
    const b = initialDesign();
    a.title = '第一版';
    b.title = '第二版';
    const results = await Promise.allSettled([
        first.change('shared', 1, 'update', a),
        second.change('shared', 1, 'update', b)
    ]);
    assert.equal(results.filter(result => result.status === 'fulfilled').length, 1);
    const failure = results.find(result => result.status === 'rejected');
    assert.ok(['design_locked', 'revision_conflict'].includes(failure.reason.code));
    assert.equal((await first.read('shared')).revision, 2);
});

test('格式化后超限的设计拒绝保存并保留原始文件', async t => {
    const store = await fixture(t);
    await store.loadOrCreate('large');
    const design = initialDesign();
    design.notes = '测'.repeat(4000);
    let node = design.root;
    node.children = [];
    for (let i = 0; i < 10; i++) {
        const child = { id: `C${i}`, type: 'Panel', text: '测'.repeat(500), binding: '测'.repeat(500), interaction: '测'.repeat(500), color: '#ffffff', background: '#ffffff', gap: 0, columns: 1, children: [] };
        node.children.push(child);
        node = child;
    }
    for (let i = 0; i < 189; i++) node.children.push({ id: `N${i}`, type: 'Label', text: '测'.repeat(500), binding: '测'.repeat(500), interaction: '测'.repeat(500), color: '#ffffff', background: '#ffffff', gap: 0, columns: 1, children: [] });
    await assert.rejects(store.change('large', 1, 'update', design), { code: 'invalid_design' });
    assert.equal((await store.read('large')).revision, 1);
});

test('目录链接不能将设计写入工作区外', async t => {
    if (process.platform === 'win32') {
        const store = await fixture(t);
        const target = await mkdtemp(path.join(os.tmpdir(), 'optix-canvas-outside-'));
        t.after(() => rm(target, { recursive: true, force: true }));
        await symlink(target, path.join(store.root, 'work'), 'junction');
        await assert.rejects(store.loadOrCreate('demo'), { code: 'unsafe_path' });
    }
});

test('HTTP 界面只接受同源 JSON 写操作并保留版本冲突', async t => {
    const store = await fixture(t);
    await store.loadOrCreate('demo');
    const { server, url } = await startServer(store, 'demo');
    t.after(() => new Promise(resolve => server.close(resolve)));
    const origin = new URL(url).origin;
    const post = (body, extra = {}) => fetch(`${origin}/api/update`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin, ...extra }, body: JSON.stringify({ fromId: 'demo', ...body })
    });
    assert.equal((await fetch(url)).status, 200);
    assert.equal((await fetch(`${origin}/api/design`)).status, 200);
    assert.deepEqual(await (await fetch(`${origin}/api/catalog`)).json(), catalog);
    assert.equal((await post({ revision: 1, design: initialDesign() }, { Origin: 'https://example.com' })).status, 403);
    assert.equal((await post({ revision: 1, design: initialDesign() })).status, 200);
    const design = initialDesign();
    design.title = '设备';
    const bytes = Buffer.from(JSON.stringify({ fromId: 'demo', revision: 2, design }));
    const split = bytes.indexOf(Buffer.from('设备')) + 1;
    const splitResult = await new Promise((resolve, reject) => {
        const req = request(`${origin}/api/update`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin } }, response => {
            let body = '';
            response.setEncoding('utf8');
            response.on('data', chunk => { body += chunk; });
            response.on('end', () => resolve({ status: response.statusCode, body: JSON.parse(body) }));
        });

        req.on('error', reject);
        req.write(bytes.subarray(0, split));
        setTimeout(() => req.end(bytes.subarray(split)), 20);
    });
    assert.equal(splitResult.status, 200);
    assert.equal(splitResult.body.design.title, '设备');
    const stale = await post({ revision: 1, design: initialDesign() });
    assert.equal(stale.status, 400);
    assert.equal((await stale.json()).code, 'revision_conflict');
    const badHost = await new Promise((resolve, reject) => {
        get(url, { headers: { Host: 'example.com' } }, response => {
            response.resume();
            resolve(response.statusCode);
        }).on('error', reject);
    });
    assert.equal(badHost, 403);
});

test('画面导航仅允许已配置的按钮、现存目标和当前版本，切换后不会误写其他设计', async t => {
    const store = await fixture(t);
    await store.loadOrCreate('first');
    await store.loadOrCreate('second');
    const design = initialDesign();
    const button = design.root.children[0].children[0];
    button.type = 'Button';
    button.targetDesignId = 'second';
    await store.change('first', 1, 'update', design);
    const state = { id: 'first' };
    const { server, url } = await startServer(store, 'first', () => {}, state);
    t.after(() => new Promise(resolve => server.close(resolve)));
    const origin = new URL(url).origin;
    const post = (route, body) => fetch(`${origin}/api/${route}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify(body)
    });
    assert.equal((await post('navigate', { fromId: 'first', revision: 1, nodeId: button.id })).status, 400);
    assert.equal((await post('navigate', { fromId: 'first', revision: 2, nodeId: 'Main' })).status, 400);
    const result = await post('navigate', { fromId: 'first', revision: 2, nodeId: button.id });
    assert.equal(result.status, 200);
    assert.equal((await result.json()).id, 'second');
    assert.equal((await (await fetch(`${origin}/api/design`)).json()).id, 'second');
    assert.equal((await post('update', { fromId: 'first', revision: 1, design })).status, 400);
    assert.equal((await store.read('second')).revision, 1);
    button.targetDesignId = 'missing';
    await store.change('first', 2, 'update', design);
    state.id = 'first';
    assert.equal((await post('navigate', { fromId: 'first', revision: 3, nodeId: button.id })).status, 400);
    assert.equal(state.id, 'first');
    button.targetDesignId = '../invalid';
    assert.throws(() => validateDesign(design), { code: 'invalid_design' });
    button.type = 'Label';
    button.targetDesignId = 'second';
    assert.throws(() => validateDesign(design), { code: 'invalid_design' });
});
