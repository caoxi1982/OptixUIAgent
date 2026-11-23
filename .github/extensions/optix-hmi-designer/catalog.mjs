const topicRoot = 'creating-projects/graphic-objects/predefined/';
const groups = [
    ['基本控件', [
        ['Label', '标签', '显示静态或动态文本。', 'Label.html'],
        ['TextBox', '文本框', '输入文本；需明确校验和授权。', 'Text-box.html'],
        ['SpinBox', '数值选择框', '输入或增减数值。', 'Spin-box.html'],
        ['EditableLabel', '可编辑标签', '允许授权用户编辑显示值。', 'Editable-label.html'],
        ['LED', 'LED', '以亮灭表示布尔状态。', 'LED.html'],
        ['Button', '按钮', '通过事件触发方法。', 'Button.html'],
        ['DelayedButton', '延时按钮', '按住指定时间后触发长按事件。', 'delayed-button.html'],
        ['MomentaryButton', '瞬时按钮', '支持最短及最长保持时间。', 'momentary-button.html'],
        ['ToggleButton', '切换按钮', '切换状态并生成值变化事件。', 'toggle-button.html'],
        ['Switch', '开关', '设置和显示布尔值。', 'Switch.html'],
        ['CheckBox', '复选框', '选中或清除布尔值。', 'Check-box.html'],
        ['OptionButton', '单选按钮', '同一容器中的选项互斥。', 'Option-button.html'],
        ['LinearGauge', '线性仪表', '在范围内设置或显示数值，可配置警戒区。', 'Linear-gauge.html'],
        ['CircularGauge', '圆形仪表', '在范围内设置或显示数值，可配置警戒区。', 'Circular-gauge.html'],
        ['DateTime', '日期和时间', '按指定输入格式显示日期时间。', 'Date-and-time.html'],
        ['Duration', '时长', '显示或编辑时长。', 'Duration.html']
    ]],
    ['容器', [
        ['Panel', '面板', '承载一组对象；默认固定尺寸。', 'Panel.html', true],
        ['Screen', '画面', '组织界面，可定义画面类型和实例。', 'Screens.html', true],
        ['RowLayout', '水平布局', '横向排列子对象。', 'Horizontal-layout.html', true],
        ['ColumnLayout', '垂直布局', '纵向排列子对象。', 'Vertical-layout.html', true],
        ['GridLayout', '网格布局', '按网格排列子对象。', 'grid_layout.html', true],
        ['ScaleLayout', '缩放布局', '随容器大小缩放子对象。', 'Scale-layout.html', true],
        ['PanelLoader', '面板加载器', '按应用逻辑显示面板。', 'Panel-loader.html', true],
        ['NavigationPanel', '导航面板', '以标签页组织和导航面板。', 'Navigation-panel.html', true],
        ['DropdownButton', '下拉按钮', '点击后打开或关闭面板。', 'Dropdown-button.html', true],
        ['Window', '窗口', '界面的根容器；实际工程中不能作为普通子控件。', 'Window.html', true],
        ['DialogBox', '对话框', '模态窗口；关闭前阻止其他界面交互。', 'Dialog-box.html', true],
        ['ScrollView', '滚动视图', '显示超出视图大小的内容。', 'Scroll-view.html', true],
        ['Accordion', '折叠面板', '展开或折叠内容块。', 'Accordion.html', true]
    ]],
    ['内容', [
        ['WebBrowser', '网页浏览器', '嵌入网页；限制可信来源并核对展示引擎限制。', 'Web-browser.html'],
        ['Video', '视频', '播放视频；支持格式依操作系统而异。', 'Video.html'],
        ['PDFViewer', 'PDF 查看器', '显示本地或 HTTP/HTTPS PDF。', 'PDF-Viewer.html']
    ]],
    ['数据控件', [
        ['ComboBox', '下拉列表', '从下拉列表选择数据项。', 'Combo-box.html'],
        ['ListBox', '列表框', '从列表选择数据项。', 'List-box.html'],
        ['DataGrid', '数据网格', '以表格显示节点或数据库数据。', 'Data-grid.html'],
        ['Trend', '趋势图', '显示实时采样或数据库中的历史值。', 'Trends.html'],
        ['XYChart', 'XY 图', '在图表中显示二维变量。', 'XY-chart.html'],
        ['PieChart', '饼图', '以饼图显示数据。', 'Pie-chart.html'],
        ['HistogramChart', '柱状图', '以柱状图显示数据。', 'Historgram-chart.html'],
        ['ListView', 'ListView', '展示大型数据集；行需固定尺寸且无水平滚动条。', 'list_view.html']
    ]],
    ['绘图', [
        ['Rectangle', '矩形', '绘制矩形，可用于背景或分组。', 'Rectangle.html'],
        ['Ellipse', '椭圆', '绘制椭圆，可用于背景或分组。', 'Ellipse.html'],
        ['Image', '图片', '显示 PNG、JPG、JPEG、BMP 或 SVG。', 'Image.html'],
        ['MultistateImage', '多状态图片', '按输入值选择图片和透明度；无匹配时显示首个状态。', 'Multistate-image.html'],
        ['AdvancedSVGImage', '高级 SVG 图片', '使用 SVG Tiny 1.2，可修改有 ID 的图像部分。', 'Advanced-SVG-image.html'],
        ['Line', '直线', '绘制直线作为分隔或强调。', 'line.html'],
        ['Polyline', '折线', '绘制折线或多边形。', 'polyline.html']
    ]]
];

export const catalog = {
    sourceVersion: '1.8.1.27',
    sourceRoot: topicRoot,
    disclaimer: '类型是 Canvas 设计标识，不保证是 Optix YAML 类型；请按目标版本核对。',
    categories: groups.map(([name, entries]) => ({
        name,
        controls: entries.map(([type, label, description, source, container = false]) => ({
            type, label, description, source: topicRoot + source, container
        }))
    }))
};

export const controls = new Map(catalog.categories.flatMap(group => group.controls.map(control => [control.type, control])));
