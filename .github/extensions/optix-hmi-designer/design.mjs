import { randomUUID } from 'node:crypto';
import { lstat, mkdir, open, readFile, rename, unlink } from 'node:fs/promises';
import path from 'node:path';
import { controls } from './catalog.mjs';

export class DesignError extends Error {
    constructor(code, message) { super(message); this.code = code; }
}

function fail(message) { throw new DesignError('invalid_design', message); }
function text(value, label, max = 500) {
    if (typeof value !== 'string' || value.length > max) fail(`${label}必须是长度不超过 ${max} 的字符串。`);
}
function integer(value, label, min, max) {
    if (!Number.isInteger(value) || value < min || value > max) fail(`${label}必须是 ${min}～${max} 的整数。`);
}
function fields(value, allowed, label) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) fail(`${label}必须是对象。`);
    for (const key of Object.keys(value)) if (!allowed.includes(key)) fail(`${label}包含不支持的字段：${key}`);
}

export function validateDesign(design) {
    fields(design, ['title', 'width', 'height', 'background', 'notes', 'root'], '设计');
    text(design.title, '标题', 120);
    if (!design.title.trim()) fail('标题不能为空。');
    integer(design.width, '宽度', 100, 7680);
    integer(design.height, '高度', 100, 4320);
    if (!/^#[0-9a-f]{6}$/i.test(design.background)) fail('背景色必须是 #RRGGBB。');
    text(design.notes, '待确认事项', 4000);
    let count = 0;
    const ids = new Set();
    function check(node, depth) {
        fields(node, ['id', 'type', 'text', 'binding', 'interaction', 'color', 'background', 'gap', 'columns', 'children', 'weight', 'image', 'targetDesignId'], '控件');
        if (++count > 200 || depth > 12) fail('设计最多包含 200 个控件、12 层嵌套。');
        text(node.id, '控件 ID', 60);
        if (!/^[A-Za-z][A-Za-z0-9_-]*$/.test(node.id) || ids.has(node.id)) fail('控件 ID 必须唯一，且以英文字母开头。');
        ids.add(node.id);
        const control = controls.get(node.type);
        if (!control) fail(`不支持的控件类型：${node.type}`);
        for (const key of ['text', 'binding', 'interaction']) text(node[key], `${node.id}.${key}`, 500);
        for (const key of ['color', 'background']) if (!/^#[0-9a-f]{6}$/i.test(node[key])) fail(`${node.id}.${key}必须是 #RRGGBB。`);
        integer(node.gap, `${node.id}.gap`, 0, 100);
        integer(node.columns, `${node.id}.columns`, 1, 12);
        if (node.weight !== undefined) integer(node.weight, `${node.id}.weight`, 1, 1000);
        if (node.image !== undefined && (node.type !== 'Image' || typeof node.image !== 'string'
            || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,80}\.(png|jpe?g|bmp|webp)$/i.test(node.image)))
            fail(`${node.id}.image 必须是 Image 控件的安全图片文件名。`);
        if (node.targetDesignId !== undefined && (node.type !== 'Button' || typeof node.targetDesignId !== 'string'
            || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/.test(node.targetDesignId)))
            fail(`${node.id}.targetDesignId 必须是 Button 的有效设计 ID。`);
        if (!Array.isArray(node.children)) fail(`${node.id}.children 必须是数组。`);
        if (!control.container && node.children.length) fail(`${node.id}不是容器，不能包含子控件。`);
        for (const child of node.children) check(child, depth + 1);
    }
    check(design.root, 1);
    if (design.root.type !== 'ScaleLayout') fail('根节点必须是 ScaleLayout。');
    return design;
}

export function initialDesign() {
    return {
        title: '新建 HMI 页面', width: 1280, height: 720, background: '#e8eef4',
        notes: '请确认页面需求、数据绑定和交互。预览不是 Optix Runtime。',
        root: { id: 'Main', type: 'ScaleLayout', text: '', binding: '', interaction: '', color: '#182b42', background: '#e8eef4', gap: 12, columns: 1, children: [
            { id: 'Content', type: 'ColumnLayout', text: '', binding: '', interaction: '', color: '#182b42', background: '#e8eef4', gap: 16, columns: 1, children: [
                { id: 'Title', type: 'Label', text: '设备监控', binding: '', interaction: '', color: '#ffffff', background: '#1d4567', gap: 0, columns: 1, children: [] },
                { id: 'Status', type: 'Label', text: '状态：待确认', binding: '', interaction: '', color: '#182b42', background: '#ffffff', gap: 0, columns: 1, children: [] }
            ] }
        ] }
    };
}

function validateRecord(record, id) {
    fields(record, ['format', 'version', 'id', 'revision', 'design', 'approval', 'validation'], '设计文件');
    if (record.format !== 'optix-hmi-design' || record.version !== 1 || record.id !== id) fail('设计文件格式、版本或 ID 不匹配。');
    integer(record.revision, 'revision', 1, Number.MAX_SAFE_INTEGER);
    validateDesign(record.design);
    if (record.approval !== null) {
        fields(record.approval, ['revision', 'confirmedAt'], '确认记录');
        if (record.approval.revision !== record.revision || typeof record.approval.confirmedAt !== 'string') fail('确认记录无效。');
    }
    if (record.validation !== null) {
        fields(record.validation, ['revision', 'summary', 'recordedAt'], '验证记录');
        if (record.validation.revision !== record.revision || typeof record.validation.recordedAt !== 'string') fail('验证记录无效。');
        text(record.validation.summary, '验证说明', 4000);
    }
    return record;
}

export class DesignStore {
    constructor(root) { this.root = path.resolve(root); }
    location(id) {
        if (typeof id !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/.test(id)) throw new DesignError('invalid_id', '设计 ID 必须是 1～64 位英文字母、数字、下划线或连字符。');
        return path.join(this.root, 'work', 'hmi-designs', `${id}.json`);
    }
    async prepare() {
        // 每一级单独检查，禁止通过目录联接或符号链接跳出工作区。
        for (const dir of [this.root, path.join(this.root, 'work'), path.join(this.root, 'work', 'hmi-designs')]) {
            if (dir !== this.root) await mkdir(dir, { recursive: false }).catch(error => { if (error.code !== 'EEXIST') throw error; });
            const info = await lstat(dir);
            if (info.isSymbolicLink() || !info.isDirectory()) throw new DesignError('unsafe_path', `设计目录不是普通目录：${dir}`);
        }
    }
    async read(id) {
        const file = this.location(id);
        await this.prepare();
        try {
            const info = await lstat(file);
            if (info.isSymbolicLink() || !info.isFile()) throw new DesignError('unsafe_path', '设计文件不是普通文件。');
            const content = await readFile(file, 'utf8');
            if (Buffer.byteLength(content) > 1024 * 1024) throw new DesignError('invalid_design', '设计文件超过 1 MB。');
            let record;
            try { record = JSON.parse(content); } catch { throw new DesignError('invalid_design', '设计文件不是有效 JSON，未覆盖原文件。'); }
            return validateRecord(record, id);
        } catch (error) {
            if (error.code === 'ENOENT') return null;
            throw error;
        }
    }
    async locked(id, fn) {
        const file = this.location(id);
        await this.prepare();
        const lock = `${file}.lock`;
        let handle;
        try { handle = await open(lock, 'wx'); }
        catch (error) {
            if (error.code === 'EEXIST') throw new DesignError('design_locked', '设计正在由其他会话修改，或上次异常退出留下锁文件；请检查后再处理。');
            throw error;
        }
        try { return await fn(file); }
        finally { await handle.close(); await unlink(lock); }
    }
    async saveFile(file, record) {
        const temp = `${file}.${randomUUID()}.tmp`;
        const content = `${JSON.stringify(record, null, 2)}\n`;
        if (Buffer.byteLength(content) > 1024 * 1024) throw new DesignError('invalid_design', '设计文件超过 1 MB，未保存修改。');
        try {
            const handle = await open(temp, 'wx');
            try { await handle.writeFile(content, 'utf8'); }
            finally { await handle.close(); }
            await rename(temp, file);
        } finally { await unlink(temp).catch(error => { if (error.code !== 'ENOENT') throw error; }); }
    }
    async loadOrCreate(id) {
        return this.locked(id, async file => {
            const existing = await this.read(id);
            if (existing) return existing;
            const record = { format: 'optix-hmi-design', version: 1, id, revision: 1, design: initialDesign(), approval: null, validation: null };
            await this.saveFile(file, record);
            return record;
        });
    }
    async change(id, revision, kind, value) {
        integer(revision, 'revision', 1, Number.MAX_SAFE_INTEGER);
        return this.locked(id, async file => {
            const current = await this.read(id);
            if (!current) throw new DesignError('not_found', '设计不存在，请先打开 Canvas。');
            if (current.revision !== revision) throw new DesignError('revision_conflict', '设计已被其他操作修改，请重新读取后再保存。');
            if (kind === 'update') {
                validateDesign(value);
                current.design = value;
                current.revision++;
                current.approval = null;
                current.validation = null;
            } else if (kind === 'approve') {
                if (value !== true) throw new DesignError('confirmation_required', '必须获得用户对当前版本的明确确认。');
                current.approval = { revision: current.revision, confirmedAt: new Date().toISOString() };
            } else if (kind === 'validation') {
                text(value, '验证说明', 4000);
                if (!value.trim()) fail('验证说明不能为空。');
                current.validation = { revision: current.revision, summary: value, recordedAt: new Date().toISOString() };
            } else fail('未知操作。');
            await this.saveFile(file, current);
            return current;
        });
    }
}
