# FeaturesDemo2：UI 工程参考经验

公开仓库仅包含本学习笔记，不包含参考项目和用户截图。下文源码相对链接需按 [参考资料说明](./README.md) 手动取得对应基线后使用。

## 来源与验证范围

- 官方来源：https://github.com/FactoryTalk-Optix/FeaturesDemo2.git
- 完整离线项目：[FeaturesDemo2](./FeaturesDemo2/)
- 下载日期：2026-11-20
- 分支：`main`
- 参考提交：`5a9bf7ab3a80653df2d20b055c2d9e26db62137a`
- 提交日期：2026-05-21；说明：`Sync standard template files`
- 许可：[MIT LICENSE](./FeaturesDemo2/LICENSE)。字体另附 [LICENSE.txt](./FeaturesDemo2/ProjectFiles/fonts/LICENSE.txt)，采用资源时保留适用的许可。

本次学习包括源码阅读和用户提供的 6 张运行截图；用户报告 Studio 版本为 1.8.1.27。截图与源码对照只保存在原工作区的 screenshots 目录，不随公开仓库上传。尚未由 Agent 执行 Studio 编译或 Runtime 验证，也未核实用户截图工程是否与此提交完全一致。下列“观察”描述此提交中的实现，“生成经验”是据此制定的 Agent 工作建议，不是官方 API 规范。仓库 README 明确要求示例不能原样用于生产。

## 1. YAML 是工程依赖图，不是独立画面文件

**观察**：[FeaturesDemo2.optix](./FeaturesDemo2/FeaturesDemo2.optix) 声明 `ProductVersion: 1.7`、UI/NetLogic 等模块及命名空间索引；[根节点文件](./FeaturesDemo2/Nodes/FeaturesDemo2.yaml) 第 74 行起包含 UI、Model、Converters 等文件。[UI.yaml](./FeaturesDemo2/Nodes/UI/UI.yaml) 第 13133 行起再引用 NavigationSystem、Screens、StyleSheets、Templates 和 Keyboards。

**生成经验**：增加页面时同时维护文件引用和所需模型、模板、转换器及资源。只生成一个可解析 YAML 文件，不代表 Studio 能加载完整工程。新项目不能直接继承 FeaturesDemo2 的项目名称、GUID、节点 Id 或 `ns=8` 等索引；从目标工程识别引用并正确重映射。

## 2. 页面外壳和功能内容分离

**观察**：[UI.yaml](./FeaturesDemo2/Nodes/UI/UI.yaml) 第 505 行定义 1280 × 800 的 MainWindow，包含 Header 和 PanelLoader；PanelLoader 初始指向 FeaturesNavigationScreen。[Common.yaml](./FeaturesDemo2/Nodes/UI/Templates/Common/Common.yaml) 第 5、441、567、2572 行分别定义 BaseScreen、BaseMenuTiles、FeatureTileObject 和 BaseCard；[UIDesign.yaml](./FeaturesDemo2/Nodes/UI/Screens/UIDesign/UIDesign.yaml) 中的 RelativePosition 等页面使用 `Supertype: BaseScreen`。

**生成经验**：先确定窗口、共享页头、导航宿主和页面基类，再生成具体内容。复用模板时追踪其父类型和子节点引用；不要把每页都复制成独立窗口，也不要误把该 Demo 的 1280 × 800 当作所有新项目的固定尺寸。

## 3. 导航包含目标宿主与参数，不只有页面路径

**观察**：[Common.yaml](./FeaturesDemo2/Nodes/UI/Templates/Common/Common.yaml) 第 1090 行起的点击事件通过 `{PanelLoader}@NodeId` 找到宿主，调用 `ChangePanel`，其 NewPanel 动态链接到 Tile_Open_Panel，并声明 AliasNode 参数。

**生成经验**：创建导航项时检查事件类型、ObjectPointer、方法名、参数和目标页面；仅设置按钮文字或目标页面变量是不完整的。移动事件或控件层级后重新计算相对路径。该项目展示了 YAML 方法调用配置，不应为所有页面切换都额外生成 C#。

## 4. 设备组件用 Alias 与模型解耦

**观察**：[ObjectOrientedProgramming.yaml](./FeaturesDemo2/Nodes/UI/Templates/ObjectOrientedProgramming/ObjectOrientedProgramming.yaml) 第 5 行定义 MyMotorWidget，继承 BaseCard；第 64 行定义 MotorWidgetAlias 及 CustomMotor 的 Kind。标题、运行状态和模式分别通过 Alias 访问。[OOP.yaml](./FeaturesDemo2/Nodes/UI/Screens/OOP/OOP.yaml) 第 491 行的实例将 Alias 动态链接到 MotorsDropDown/UISelectedItem。

**生成经验**：对重复设备卡片，先确定模型接口，再定义 Alias 和模板内部链接，最后给每个实例指定模型对象；不要把所有实例都硬绑定同一个绝对设备路径。保持目标类型、属性数据类型和读写方向一致；示例出现 `Mode: 2`，不等于新项目所有链接都应采用相同模式，需按目标版本帮助和授权行为决定。

## 5. 布局、样式、资源及翻译需要一起迁移

**观察**：[Common.yaml](./FeaturesDemo2/Nodes/UI/Templates/Common/Common.yaml) 第 441 行起的 BaseMenuTiles 包含 ScrollView、RowLayout 和 `Wrap: true`；FeatureTileObject 使用 ColumnLayout/RowLayout。[UI.yaml](./FeaturesDemo2/Nodes/UI/UI.yaml) 开头将展示引擎样式指向 FeatureDemo2，第 607 行的页头资源使用 `%PROJECTDIR%/imgs/header_bckg_shw.svg`。[StyleSheets.yaml](./FeaturesDemo2/Nodes/UI/StyleSheets/StyleSheets.yaml) 第 1002 行配置 Roboto，字体文件位于 ProjectFiles/fonts。文本也使用 NamespaceIndex/TextId，而非全部为文字常量。

**生成经验**：优先以容器布局、对齐及边距组织界面，而不是把所有控件写成绝对坐标。移植时同时检查 StyleSheet、图片/SVG、字体和翻译条目；保留资源许可。资源应放入目标 ProjectFiles 对应位置，并按目标工程重新构造 ResourceUri。截图不能揭示缺失的资源依赖或翻译键。

## 6. 复杂控件配置要连同数据源一起读

**观察**：[Data.yaml](./FeaturesDemo2/Nodes/UI/Screens/Data/Data.yaml) 第 3714 行的 VariablesToLog DataGrid 包含 Model、Columns、列模板及 `{Item}@BrowseName` 链接；第 6633 行的 TrendLocalTime 包含 Pens、变量链接、颜色、Thickness 和 YAxis。

**生成经验**：生成表格时不仅描述列标题，还要确认 Model、Item 类型、查询需求和单元格绑定。生成趋势时明确实时或历史数据、变量/记录器、画笔和坐标轴配置；不能只复制可见外观便宣称功能可用。实际采样、查询和交互仍须运行验证。

## 7. 运行时生成示例与静态工程生成不是同一个流程

**观察**：[RuntimeGenerationLogic.cs](./FeaturesDemo2/ProjectFiles/NetSolution/RuntimeGenerationLogic.cs) 第 13 行起在 Start 中创建容器；GenerateInstances 创建 CustomMotor/MyMotorWidget，并赋值 MotorWidgetAlias 后加入布局。其控件生成方法包含随机命名和坐标逻辑。

**生成经验**：这适合研究运行时创建和绑定，不应原样作为静态 YAML 生成器。按用户图片制作可编辑页面时优先输出确定性的名称、布局和模型绑定；仅在确需动态数量或运行时行为时采用 NetLogic，并单独验证生命周期与删除行为。

## 8. 相对布局与等比例缩放：默认生成策略

### 源码与官方帮助依据

- RelativePosition 页面：[UIDesign.yaml](./FeaturesDemo2/Nodes/UI/Screens/UIDesign/UIDesign.yaml) 第 5621 行的 VerticalLayout 为 ColumnLayout，第 6444 行的 HorizontalLayout 为 RowLayout；第 5381 行的 Wrap 控件链接到布局 Wrap，第 5461 行的数值控件链接到 HorizontalGap，第 5568 行链接到 VerticalGap。这是容器排布和属性绑定，不是整页缩放方案。
- Scaling 页面：同文件第 17491 行定义 ScaleLayout，OriginalWidth/OriginalHeight 为 200/44，Width/Height 分别链接到两个调节值。这展示了独立改变宽高的实验，不能据此认定示例默认保持整页比例。
- 本次在 FeaturesDemo2 的 UI YAML 中未找到 `Type: GridLayout`，不把 GridLayout 写法冒称为该项目经验。
- 已读取本机最高安装版本 Studio 1.8.1.27 的官方帮助；安装根目录为 `C:\Program Files\Rockwell Automation\FactoryTalk Optix`，相对 Studio 目录的主题如下：
  - `Help\en\creating-projects\graphic-objects\predefined\Scale-layout.html`
  - `Help\en\creating-projects\graphic-objects\predefined\configure-a-scale-layout.html`
  - `Help\en\creating-projects\graphic-objects\predefined\grid_layout.html`
  - `Help\en\creating-projects\graphic-objects\predefined\configure_a_grid_layout.html`

官方帮助说明 ScaleLayout 的 Fit 保持子对象原始宽高比，Stretch 不保持；Font scaling 控制子对象字体缩放，横纵 Stretch 对齐让容器随父容器改变大小，Original width/height 定义起始尺寸。GridLayout 则提供像素、fr 比例及 Auto 单位；例如 `100;2fr;1fr` 表示首列固定，其余可用空间按 2:1 分配，而非整页按 2:1 缩放。帮助不复制到 Agent，后续使用时按 README 重新定位最高版本，并核对目标工程版本。

### 默认生成约定

以下是为满足用户“分辨率变化时画面比例一致”制定的工作规则，不是声称已实现的运行结果：

1. 确定设计基准宽高 W0/H0；外层 ScaleLayout 使用 Fit、父容器双向 Stretch 对齐并开启字体缩放，内容居中，背景覆盖实际视口。实际属性名及枚举按目标版本帮助或 Studio 验证，不猜数字。
2. 内层按语义使用 ColumnLayout/RowLayout 分区、GridLayout 分配网格；仅在需要时使用各容器，不为满足类型清单强行嵌套。边距和 gap 是设计尺寸的一部分，避免整页依赖绝对坐标或多重 ScaleLayout 导致重复缩放。
3. 不混淆 ScaleLayout 的 Fill Mode、容器 Stretch 对齐和 Image 的 FillMode：前者决定缩放方式，对齐决定容器占用区域，图片自身还需保持其显示比例。
4. 当视口宽高比变化时，默认保持同一构图，允许水平或垂直留白；不自动通过 Wrap、网格列数变化或独立拉伸宽高改变画面比例。若用户另要自适应重排，则作为不同布局目标处理。
5. 不保证无限小视口的文字仍可读；记录可用尺寸范围，小尺寸限制或重排需求明确说明，不能偷偷通过变形、裁切或改变构图解决。

### GridLayout 项目案例

已由用户确认的 1.8.1.27 行列数组案例及验证边界，单独记录在 [GridLayout 项目经验](./grid-layout-project-experience.md)。

### 验收方法

对实际内容视口 W/H，等比适配的几何检查基准为 `s = min(W/W0, H/H0)`，内容尺寸应为 `W0*s`、`H0*s`，居中偏移应为剩余宽高的一半。此公式是设计验收基准，不代表已经实现了相应 Optix 绑定或应忽略像素取整。

至少测试设计尺寸、同宽高比另一尺寸和一种不同宽高比；例如基准为 1280 × 720 时，测试 1280 × 720、1920 × 1080、1024 × 768，并按使用场景补充窄屏。比较客户区而非标题栏或屏幕总尺寸；检查内容长宽比、字体和图标缩放、文字截断、控件重叠、留白居中以及交互命中位置。记录实际截图及日志，未执行前仅记为计划，不标记适配通过。

## 验证和后续生成检查表

1. 不在参考克隆中打开并保存迁移或生成结果；另建工作副本，记录所用参考提交和目标 Studio 版本。
2. 检查 YAML 文件引用、类型/节点引用、Alias、动态链接、资源、翻译及必要模块；解析通过不等于功能有效。
3. [FeaturesDemo2.csproj](./FeaturesDemo2/ProjectFiles/NetSolution/FeaturesDemo2.csproj) 使用 net8.0，并导入 `FeaturesDemo2.references`；本次克隆未包含该文件。使用 Studio 在副本中检查引用准备和编译结果，不能据此声称独立 `dotnet build` 已可用，也不要盲目伪造程序集路径。
4. Studio 打开、编译、启动后，检查日志、页面切换、数据变化、Alias 选择、资源显示和不同尺寸下的布局。
5. [原始 README](./FeaturesDemo2/README.md) 说明多数页面不需外部工具，但少数页面有外部依赖，且 Demo 配置了 OPC UA 服务。运行前检查端口、设备、网络和权限，避免在共享环境中无意启动服务或连接设备。
6. 已核对源码、仓库完整性，并将用户运行截图与相关源码对照；Agent 自行执行 Studio 打开、编译、运行及跨版本兼容性验证仍未完成。静态截图不能替代交互和日志检查。

## 建议提供的运行截图

源码学习不以截图为前提，但视觉验收需要运行图辅助。优先提供以下页面，每张附实际导航入口或节点名：

| 画面 | 核对目标 |
| --- | --- |
| 首页 FeaturesNavigationScreen，以及 UI Design 分类菜单 | 页头、导航、磁贴、间距和返回行为 |
| UIDesign/Style | 样式与控件外观；如切换样式，提供前后两张 |
| UIDesign/RelativePosition | 对齐、边距、布局；建议原尺寸和调整窗口后的两张 |
| OOP/Aliases | 设备组件和选择绑定；建议切换两个模型对象的前后图 |
| Data/Trends | 画笔、坐标轴和实际数据 |
| Data/Dataloggers | 表格、列标题和数据呈现 |

采用原始分辨率、无损 **PNG**，避免聊天软件压缩或缩放；尽量包含整个运行界面，必要时另附局部细节。记录 Studio 版本、Native/Web、UI 窗口或浏览器视口尺寸、显示缩放和浏览器缩放、界面语言与样式、产生截图的操作步骤。1280 × 800 是此提交中的窗口声明，并不保证实际截图像素尺寸与其一致。

动画、导航或交互可用两张前后 PNG，必要时补充 MP4 短视频；截图本身不能证明绑定和权限正确。文件名建议 `UIDesign_RelativePosition_1280x800_native.png`，按实际尺寸填写。可先发送首页、RelativePosition 和 Aliases，其余后续补充；不要包含敏感数据。收到后在本 Agent 的独立截图目录保存，并记录与源码页面及参考提交的对应关系，不加入上游参考克隆。
