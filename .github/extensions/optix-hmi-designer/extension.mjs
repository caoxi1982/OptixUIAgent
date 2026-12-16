import { fileURLToPath } from 'node:url';
import { createCanvas, CanvasError, joinSession } from '@github/copilot-sdk/extension';
import { DesignError, DesignStore } from './design.mjs';
import { startServer } from './server.mjs';
import { catalog } from './catalog.mjs';

const store = new DesignStore(fileURLToPath(new URL('../../../', import.meta.url)));
const instances = new Map();
const revision = { type: 'integer', minimum: 1 };
const input = properties => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });

async function call(fn) {
    try { return await fn(); }
    catch (error) {
        if (error instanceof CanvasError) throw error;
        throw new CanvasError(error instanceof DesignError ? error.code : 'storage_error',
            error instanceof Error ? error.message : 'Canvas 操作失败。');
    }
}
function instance(ctx) {
    const entry = instances.get(ctx.instanceId);
    if (!entry) throw new CanvasError('instance_not_open', 'Canvas 尚未打开或已关闭。');
    return entry;
}

await joinSession({
    canvases: [createCanvas({
        id: 'optix-hmi-designer',
        displayName: 'Optix HMI 设计',
        description: '共同编辑 HMI 结构化设计并预览，实际工程验证由 Agent 通过 Optix MCP 完成。',
        inputSchema: input({ designId: { type: 'string', pattern: '^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$', description: '稳定的设计 ID；设计保存在工作区 work/hmi-designs。' } }),
        actions: [
            { name: 'get_catalog', description: '读取本机 1.8.1.27 官方帮助整理的五类控件目录；类型是设计标识，生成工程前须核对目标版本。', handler: () => catalog },
            { name: 'get_design', description: '读取当前设计、版本、用户确认及验证记录。', handler: ctx => call(async () => {
                const record = await store.read(instance(ctx).id);
                if (!record) throw new CanvasError('not_found', '设计文件不存在。');
                return record;
            }) },
            { name: 'update_design', description: '以完整设计替换当前版本；版本冲突时先重新读取。修改将清除旧确认和验证。', inputSchema: input({ revision, design: { type: 'object' } }), handler: ctx => call(() => store.change(instance(ctx).id, ctx.input.revision, 'update', ctx.input.design)) },
            { name: 'approve_design', description: '仅在用户明确确认当前版本后调用；confirmed 必须为 true。', inputSchema: input({ revision, confirmed: { type: 'boolean' } }), handler: ctx => call(() => store.change(instance(ctx).id, ctx.input.revision, 'approve', ctx.input.confirmed)) },
            { name: 'record_validation', description: '记录已实际执行的 Studio/Runtime 验证及结果，不自动调用 MCP。', inputSchema: input({ revision, summary: { type: 'string', minLength: 1, maxLength: 4000 } }), handler: ctx => call(() => store.change(instance(ctx).id, ctx.input.revision, 'validation', ctx.input.summary)) }
        ],
        open: ctx => call(async () => {
            const id = ctx.input.designId;
            let entry = instances.get(ctx.instanceId);
            if (entry && entry.initialId !== id) throw new CanvasError('instance_in_use', '同一 Canvas 实例不能更换初始设计 ID；请打开新实例。');
            if (!entry) {
                entry = { id, initialId: id, ready: (async () => {
                    await store.loadOrCreate(id);
                    return startServer(store, id, error => console.error(error), entry);
                })() };
                instances.set(ctx.instanceId, entry);
            }
            let running;
            try { running = await entry.ready; }
            catch (error) {
                if (instances.get(ctx.instanceId) === entry) instances.delete(ctx.instanceId);
                throw error;
            }
            const record = await store.read(entry.id);
            if (!record) throw new CanvasError('not_found', '设计文件不存在。');
            return { url: running.url, title: record.design.title };
        }),
        onClose: async ctx => {
            const entry = instances.get(ctx.instanceId);
            if (entry) {
                instances.delete(ctx.instanceId);
                const running = await entry.ready;
                await new Promise((resolve, reject) => running.server.close(error => error ? reject(error) : resolve()));
            }
        }
    })]
});
