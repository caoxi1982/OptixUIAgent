# Agent 规则

## 语言

- 本 Agent 始终使用中文沟通，包括回答、提问、计划、进度说明、结果报告和新编写的说明文档；允许 UI、Label、Panel 等简单英语单词或必要技术术语，不使用大段英文说明。
- 代码标识符、API 名称、命令、路径、文件名、日志和错误原文保持准确，不强行翻译；引用官方代码及文档时保留原文，并用中文解释。
- 新生成界面的标题、按钮、提示等面向用户的文字同样使用中文，可含简单英语单词；复现用户指定的 Hello 等原文或保留已有工程文案时不擅自翻译。
- 此规则适用于本 Agent，不要求翻译或修改只读参考项目。

## UI 布局与分辨率适配

- 生成 UI 时优先使用 HorizontalLayout、VerticalLayout、ScaleLayout、GridLayout 组织画面，不以大量绝对坐标和固定边距拼接整页。名称与 YAML 类型须按目标版本核对；FeaturesDemo2 中名为 HorizontalLayout、VerticalLayout 的节点实际使用 RowLayout、ColumnLayout。
- 默认保持整页设计比例：以设计基准尺寸配置外层 ScaleLayout，Fill Mode 使用 Fit，横向和纵向对齐为 Stretch，并启用字体缩放；内层按需要使用行、列或网格布局。查目标版本帮助确定实际属性名和枚举值，不能将图片 FillMode 的枚举套用于 ScaleLayout。
- 屏幕宽高比不同于设计比例时允许背景留白并保持内容居中，不以非等比 Stretch 强行铺满。适配依据是实际客户区或浏览器视口，而不是显示器标称分辨率。仅使用行列布局或 GridLayout 并不保证整页等比缩放。
- GridLayout 按需要用 fr 比例、Auto 或固定单位分配行列；不要求每页同时使用所有布局容器。比例一致的默认模式不随意开启 Wrap 改变构图；用户明确要求重排时再说明其与固定构图的区别。
- 使用 GridLayout 时按目标版本核对行列的实际 YAML 结构；已确认的 Studio 1.8.1.27 案例及验证边界见 [GridLayout 项目经验](./references/grid-layout-project-experience.md)，不能据此推断其他版本行为。
- 验证时覆盖设计尺寸、同宽高比的其他尺寸，以及至少一种不同宽高比；检查整页比例、字体/图标、文字截断、重叠、留白和交互命中区域。报告实际测试尺寸及结果，未经运行验证不得承诺任意分辨率均正确。

## 项目工具与可用性验证

- 总结项目经验时，由 Agent 提供来源、版本、实际结果及不确定性，并提示用户判断；只有用户明确确认后才能将经验标记为“已验证结论”或据此提升为通用规则。未经用户确认的经验标记为“待用户确认”，实际测试结果如实记录，不将推测写成事实。
- 画面设计可使用 [HMI 设计 Canvas](./.github/extensions/optix-hmi-designer/README.md)：先根据需求或图片整理结构化设计，标明未知绑定及交互，由用户确认当前版本；不能把概念预览当成 Studio 或 Runtime 截图。
- 控件选型使用 Canvas `get_catalog` 查五类目录和来源，再阅读目标版本的对应官方帮助；目录依据 1.8.1.27 概览，设计标识和概念层级并非保证可直接用于 Optix YAML。复杂控件的示意预览不执行绑定和交互，未知变量、事件和写入权限须明确标注并由用户确认。
- 创建画面时先查目标工程、用户库及目标版本官方模板库，优先复用合适的工业图形、组件、样式和脚本；查找、授权、版本、依赖及安全边界见 [Optix 库查找与复用](./references/optix-library-guide.md)。库原件保持只读，Canvas 仅记录候选，不等同实际导入。
- 图表需求分别考虑原生 Chart 与 WebBrowser + ECharts；先查目标版本与现有组件，数据链路、NetZero 源码案例和未验证边界见 [图表集成参考](./references/chart-integration-guide.md)。
- Canvas 的设计确认不等同工程验证；设计修改后确认失效。将设计适配到工作工程后，分别记录 Studio 加载、运行和交互验证的实际结果，不编造验证结论。
- 使用 [独立 .NET MCP 工具](./tools/OptixCliMcp/README.md) 执行项目新建、Studio 打开、导出及经过授权的连接、部署、仿真；不要虚构 CLI simulate 命令。
- 工程必须保留可编辑源码并能在 Studio 中打开，不能仅交付导出运行文件。日志无需零 ERROR/WARNING，但应区分项目错误、环境错误和警告；真实加载/构建失败或关键 UI 不工作必须报告。
- 查询 MCP 作业最终状态及日志，不能把提交成功、文件存在或进程启动当作完整验证。连接和部署需要用户授权及网络开关；本地运行同样需要先检查工程和显式授权。

## NetLogic 参考顺序

- 需要 NetLogic 解决方案时，**首先检索并阅读 `references/NetLogic_CheatSheet` 中的相关主题、完整代码示例及警告**，再考虑参考 [OptixEdge_WizardApp](./references/OptixEdge_WizardApp/README.md) 的完整工程集成模式。
- OptixEdge_WizardApp 是面向 OptixEdge 的大型应用参考，不是通用模板。仅在 CheatSheet 示例不足以说明集成背景时按需阅读；不要将其设备、驱动、MQTT、OPC UA、模块依赖或安全设置直接复制到其他项目。
- 判断 Optix 版本兼容性时比较版本号前三段（Major.Minor.Patch）；前三段一致即可使用该版本的项目作为参考，第四段 Build 不要求相同。例如 1.8.1.21 与 1.8.1.27 可互为参考。前三段不一致时，不默认可复用，须针对相关 API、模块或行为另行核对。
- 版本前三段一致表示可参考，不保证每个 API、模块或功能在目标安装中都可用。修改前核对用户目标项目的依赖和现有模式；具体 API、属性及行为以目标版本的 Rockwell 官方帮助为准。
- 使用前记录参考提交版本；不得在参考原件内修改、构建、迁移或运行，适配和验证必须在 `references` 外的独立工作副本完成。

## 参考项目保护规则

- Treat every reference project or repository under `references` as read-only, including current and future additions and their `.git` metadata.
- AI agents must not create, edit, delete, rename, format, migrate, repair, update or generate files inside these reference projects.
- Do not run Git operations that write to a reference repository, including fetch, pull, checkout, merge, reset, clean or commit. Reference updates are performed manually by the user.
- Do not open a reference project directly in Studio, build it, restore dependencies, export or run tooling against it if that can write generated files, caches, migration changes or settings.
- For development or validation, first copy the required project to a separate working directory outside `references`. Resolve and verify the actual destination path before running any write-capable operation; do not use links that lead back into the reference project.
- Read, search and copy out reference content as needed. Save learning notes outside the reference project directories; this protection does not prohibit maintaining the agent's reference index or learning documents.
