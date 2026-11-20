# miniProjectForAI：最小 UI 基线

公开仓库只包含本学习笔记，不包含用户工程或截图。下文项目与截图相对链接仅用于原工作区追溯，并不表示公开仓库提供相应文件。

## 来源与边界

- 用户于 2026-11-20 提供的 [完整最小项目](./miniProjectForAI/)，仅供 AI 只读参考；不在原目录中打开 Studio、构建、迁移或生成文件。
- [IDEVersion.txt](./miniProjectForAI/IDEVersion.txt) 为 `1.8.1.27-Stable`；[项目声明](./miniProjectForAI/miniProjectForAI.optix) 的 ProductVersion 为 1.8，ProjectNamespaceIndex 为 7，UI 模块版本为 22.0。
- 用户提供设计时和运行时截图，已按原字节保存；Agent 尚未独立打开、编译或运行此项目。
- 此项目来自用户，不是 Rockwell 官方示例；用于核对实际工程写法，属性语义及兼容性仍以对应版本的官方帮助为准。

## 项目入口

[项目声明](./miniProjectForAI/miniProjectForAI.optix) 引用 [根节点](./miniProjectForAI/Nodes/miniProjectForAI.yaml)，后者包含 UI、Model 等分类文件。[UI.yaml](./miniProjectForAI/Nodes/UI/UI.yaml) 配置 NativePresentationEngine，StartWindow 指向 `/Objects/miniProjectForAI/UI/MainWindow`，StyleSheet 指向项目内的 DefaultStyleSheet。

MainWindow 为 Window 的子类型，声明宽 1024、高 768；Caption 通过 DynamicLink 取项目 BrowseName。窗口中 Label1 显示 Hello。窗口尺寸是工程声明，不是包含标题栏的截图像素尺寸。

## 居中必须区分两层、四个属性

以 [UI.yaml](./miniProjectForAI/Nodes/UI/UI.yaml) 第 248 行起的 Label1 和用户设计截图对照：

| 目的 | YAML 属性 | 本项目保存值 | 设计界面显示 |
| --- | --- | --- | --- |
| Label 相对父窗口水平居中 | HorizontalAlignment | 2 | Center |
| Label 相对父窗口垂直居中 | VerticalAlignment | 2 | Center |
| 文字在 Label 内水平居中 | TextHorizontalAlignment | 1 | Center aligned |
| 文字在 Label 内垂直居中 | TextVerticalAlignment | 1 | Center aligned |

这两组属性属于不同枚举，不能把 Center 的数字值混用。生成时按对应属性数据类型和目标版本帮助核对枚举，不根据“居中”统一填写同一个数字。

Text 是 LocalizedText，值为 `{"LocaleId":"en-US","Text":"Hello"}`；FontSize 为 100。Label1 没有显式 Width/Height 子节点，设计属性面板显示 Auto。LeftMargin 和 TopMargin 子节点没有显式 Value，设计面板显示 0；RightMargin/BottomMargin 未显式保存，面板也显示 0。不要因为 YAML 未写出属性就断言它不存在或其值无效，也不要将这一本机实例的默认行为推广到所有控件。

**生成经验**：先让控件相对父容器正确定位，再设置控件内部文字对齐；不通过计算 LeftMargin/TopMargin 来模拟居中。此例中 Auto 大小可能令文字内部对齐的视觉差异不明显，四项属性以 YAML 和设计属性面板共同核对，不能仅凭运行图判定。

## 截图记录

| 原附件 | 保存副本 | PNG 像素 | 可见证据 |
| --- | --- | --- | --- |
| miniProjectRuntime.png | [runtime.png](../screenshots/miniProjectForAI/runtime.png) | 988 × 768 | 桌面窗口，白色内容区中的 Hello 居中 |
| miniProjectDesign.png | [design.png](../screenshots/miniProjectForAI/design.png) | 1307 × 768 | Label 选中；属性面板显示四项居中、宽高 Auto、字号 100 和零边距 |

保存副本未缩放、裁剪或重新编码，已与原附件做 SHA256 一致性核对。截图包含窗口边框或编辑器面板，不是纯 UI 视口；系统显示缩放、编辑器缩放和实际运行内容区尺寸未确认。不要把 PNG 尺寸直接转换成 YAML Width/Height，也不据单张图宣称已验证窗口缩放后的居中。

## 用作后续生成起点

1. 在 `references` 外创建独立工作副本，再进行 UI 修改、Studio 打开、迁移或运行验证；参考原项目保持不变。
2. 简单静态 UI 优先研究此最小工程，再按需要从 FeaturesDemo2 学习导航和复杂组件，避免引入整个 Demo 的依赖。
3. 本工程的 [NetLogic 分类](./miniProjectForAI/Nodes/NetLogic/NetLogic.yaml) 为空，ProjectFiles/NetSolution 当前无文件，项目声明中没有 NetLogic 或 `:Net` 模块。对该纯静态 UI 不能仅因没有 `.csproj`/`.sln` 就判断项目损坏；如以后添加 NetLogic，再在工作副本中通过 Studio 准备相应模块、引用和解决方案。
4. 此例居中无需 NetLogic。保留对齐关系而不是从截图复制绝对坐标；后续在至少两个窗口尺寸下检查居中、文字可见和无截断。
5. 把“用户运行截图”和“Agent 自行执行 Studio 验证”分开记录。当前已完成源码与设计/运行图对照，尚未生成新项目或执行独立运行验证。
