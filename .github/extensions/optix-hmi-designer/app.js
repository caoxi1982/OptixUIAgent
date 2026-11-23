'use strict';
const editor = document.querySelector('#design');
const preview = document.querySelector('#preview');
const status = document.querySelector('#status');
const validation = document.querySelector('#validation');
const catalogStatus = document.querySelector('#catalog-status');
const catalogView = document.querySelector('#catalog');
const catalogSearch = document.querySelector('#catalog-search');
const basicPreview = new Set(['ScaleLayout', 'RowLayout', 'ColumnLayout', 'GridLayout', 'Panel', 'Label', 'Button', 'TextBox']);
let catalog;
let controls;
let current;
let dirty = false;
let editVersion = 0;

function scalePreview() {
    const page = preview.firstElementChild;
    if (!current || !page) return;
    const { width, height } = current.design;
    page.style.width = `${width}px`;
    page.style.height = `${height}px`;
    page.style.transform = `scale(${Math.min(preview.clientWidth / width, preview.clientHeight / height)})`;
}

function nodeElement(node) {
    const control = controls.get(node.type);
    const element = document.createElement('div');
    element.className = 'node';
    element.style.color = node.color;
    element.style.backgroundColor = node.background;
    element.title = `${node.id} · ${node.type} · 绑定：${node.binding || '待确认'} · 交互：${node.interaction || '待确认'}`;
    if (control.container) {
        element.classList.add('container');
        if (!basicPreview.has(node.type)) {
            element.classList.add('placeholder');
            const caption = document.createElement('span');
            caption.textContent = `${control.label}（示意） · 绑定：${node.binding || '待确认'} · 交互：${node.interaction || '待确认'}`;
            element.append(caption);
        }
        if (node.type === 'RowLayout') element.classList.add('row');
        if (node.type === 'GridLayout') {
            element.classList.add('grid');
            element.style.gridTemplateColumns = `repeat(${node.columns}, minmax(0, 1fr))`;
        }
        element.style.gap = `${node.gap}px`;
        for (const child of node.children) element.append(nodeElement(child));
    } else {
        element.classList.add('leaf');
        if (basicPreview.has(node.type)) {
            element.textContent = node.text || (node.type === 'TextBox' ? '输入框' : node.type);
        } else {
            element.classList.add('placeholder');
            element.textContent = `${control.label}（示意）${node.text ? `\n${node.text}` : ''}\n绑定：${node.binding || '待确认'} · 交互：${node.interaction || '待确认'}`;
        }
        if (node.type === 'Button' || node.type === 'TextBox') element.style.border = '1px solid currentColor';
    }
    return element;
}
function renderCatalog() {
    const query = catalogSearch.value.trim().toLocaleLowerCase();
    let count = 0;
    const groups = [];
    for (const group of catalog.categories) {
        const matches = group.controls.filter(control =>
            `${control.type} ${control.label} ${control.description}`.toLocaleLowerCase().includes(query));
        if (!matches.length) continue;
        count += matches.length;
        const section = document.createElement('section');
        section.className = 'catalog-group';
        const heading = document.createElement('h3');
        heading.textContent = group.name;
        const list = document.createElement('ul');
        for (const control of matches) {
            const item = document.createElement('li');
            item.textContent = `${control.label}（${control.type}）：${control.description}`;
            item.title = `官方帮助主题：${control.source}`;
            list.append(item);
        }
        section.append(heading, list);
        groups.push(section);
    }
    catalogView.replaceChildren(...groups);
    catalogStatus.textContent = `找到 ${count} 个控件或子类型。`;
}
function render(record) {
    current = record;
    editor.value = JSON.stringify(record.design, null, 2);
    dirty = false;
    preview.style.aspectRatio = `${record.design.width} / ${record.design.height}`;
    preview.style.backgroundColor = record.design.background;
    const page = nodeElement(record.design.root);
    page.classList.add('page');
    preview.replaceChildren(page);
    scalePreview();
    status.textContent = `设计 ${record.id} · 版本 ${record.revision} · ${record.approval ? '已确认' : '待确认'}`;
    validation.textContent = record.validation ? `实际验证记录：${record.validation.summary}` : '尚无 Studio / Runtime 验证记录。';
}
async function request(url, options) {
    const response = await fetch(url, options);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || `请求失败：${response.status}`);
    return data;
}
async function refresh(force = false) {
    const startingEditVersion = editVersion;
    try {
        const record = await request('/api/design');
        if (editVersion !== startingEditVersion) return;
        if (dirty && !force) {
            if (record.revision !== current?.revision) status.textContent = '其他操作已更新设计；请先复制未保存内容，再重新读取。';
            return;
        }
        if (!force && JSON.stringify(record) === JSON.stringify(current)) return;
        render(record);
    } catch (error) { status.textContent = `读取失败：${error.message}`; }
}
async function change(path, body) {
    editor.disabled = true;
    for (const button of document.querySelectorAll('button')) button.disabled = true;
    try {
        const record = await request(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        render(record);
    } catch (error) { status.textContent = `操作失败：${error.message}`; }
    finally {
        editor.disabled = false;
        for (const button of document.querySelectorAll('button')) button.disabled = false;
    }
}
editor.addEventListener('input', () => { editVersion++; dirty = true; status.textContent = `设计 ${current?.id || ''} · 有未保存修改`; });
document.querySelector('#save').addEventListener('click', () => {
    if (!current) return;
    try { change('/api/update', { revision: current.revision, design: JSON.parse(editor.value) }); }
    catch (error) { status.textContent = `JSON 格式错误：${error.message}`; }
});
document.querySelector('#refresh').addEventListener('click', () => {
    if (!dirty || window.confirm('重新读取会丢弃未保存的编辑，继续吗？')) refresh(true);
});
document.querySelector('#approve').addEventListener('click', () => {
    if (!current || dirty) { status.textContent = '请先保存当前修改，再确认设计。'; return; }
    if (window.confirm(`确认设计版本 ${current.revision}？这不代表 Studio 或 Runtime 验证通过。`))
        change('/api/approve', { revision: current.revision, confirmed: true });
});
catalogSearch.addEventListener('input', () => { if (catalog) renderCatalog(); });
async function initialize() {
    try {
        catalog = await request('/api/catalog');
        controls = new Map(catalog.categories.flatMap(group => group.controls.map(control => [control.type, control])));
        renderCatalog();
        await refresh();
    } catch (error) {
        catalogStatus.textContent = `控件目录读取失败：${error.message}`;
        status.textContent = '无法加载控件目录，未显示设计。';
    }
}
initialize();
new ResizeObserver(scalePreview).observe(preview);
setInterval(() => { if (controls) refresh(); }, 3000);
