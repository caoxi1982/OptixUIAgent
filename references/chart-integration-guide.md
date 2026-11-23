# Optix 图表集成参考

本文按用户要求记录两条不同的数据展示链路，作为图表选型与设计时的参考。NetZero 只经过源码阅读，**尚未在 Studio 或 Runtime 中验证**；源码观察不等同用户确认的已验证项目经验。创建图表时先确认数据源、目标 Optix 版本、目标运行引擎和刷新需求，并优先检查原生控件是否满足需求。

## 参考来源与边界

- 用户提供的 [NetZero](https://github.com/caoxi1982/NetZero)，本机只读副本位于 [NetZero](./NetZero/)，参考提交 `271d3457fabba3874e656801b5eb655c9bca1480`。它是用户提供的案例，不是 Rockwell 官方参考；不随本仓库发布。
- `NetZero.optix` 声明 `ProductVersion: 1.3`，不能据此确定完整的 Major.Minor.Patch，也不能认定与目标版本兼容。目标版本不同或无法核对时，必须逐项检查相关 API、模块和行为。
- 仓库根目录未发现明确许可文件；复用、分发项目代码前须核实授权。ECharts 及其他第三方资源的版本与许可也须分别核对，保留其要求的声明。
- NetLogic 相关工作仍先查 [NetLogic_CheatSheet](./NetLogic_CheatSheet/) 对应主题、完整示例和警告；NetZero 作为该任务的补充案例。参考项目及其 Git 元数据保持只读，适配和验证在 `references` 外的工作工程进行。

## 方案一：原生 Chart + 项目模型

适合原生图表能够满足显示要求，且需要将查询结果映射为项目模型的场景。数据链路示例：

`数据库 → NetLogic 查询 → 写入项目节点及变量 → Chart Model → 图表刷新`

NetZero 的 [LogicMeterDaily.cs](./NetZero/ProjectFiles/NetSolution/LogicMeterDaily.cs) 查询数据库，将结果写到 `CarbonByShift` 子节点并调用图表的 `Refresh()`；对应 [Report.yaml](./NetZero/Nodes/UI/Template/Report/Report.yaml) 中的 `CarbonByShiftChart` 是 `PieChart`，`Model` 链接到该节点，标签和值分别绑定项目项的 `BrowseName` 和 `Value`。这是源码描述，不代表已验证实际运行效果。

Studio 1.8.1.27 官方帮助 `creating-projects/graphic-objects/predefined/Configure-a-Pie-chart.html` 与 `Configure-a-Histogram-chart.html` 说明：`Model` 可以指向项目节点或数据库；数据源是项目节点时 `Query` 可选，可用 `SELECT * FROM Model WHERE ...` 筛选；数据库数据则需配置查询。**不能断言空 Query 的内部默认字符串是 `SELECT * FROM Model`**。具体控件的 `ItemKind`、`Label`、`Value`、刷新机制及目标版本行为须另行核对。

此链路只是选项，不表示每个原生图表都必须通过 NetLogic 或先把数据库结果写入项目节点；可先核对是否能直接绑定目标数据源。

## 方案二：WebBrowser + ECharts

适合原生控件不能满足复杂图表需求且目标运行环境支持的场景。NetZero 中的示例链路：

`Optix 变量提供查询条件 → NetLogic 查询 InfluxDB → 替换 HTML 模板中的数据占位符 → 写入工程内输出 HTML → WebBrowser Refresh`

[DrawProductionLine.cs](./NetZero/ProjectFiles/NetSolution/DrawProductionLine.cs) 实现上述查询、替换、写文件和刷新；[HTML 模板](./NetZero/ProjectFiles/Templ-line-smooth(Production).html) 引用本地 `echarts.min.js`，使用占位符表示数据。项目中也有雷达图和 Sankey 相关文件，但每个案例是否使用动态数据须分别核对。所读示例未证明网页可反向写入 Optix 变量；如需双向交互，须另行设计和验证。

适配前应处理：

- **数据与安全**：确认数据来源、权限、凭据管理和允许的操作；避免直接拼接不可信查询或 JavaScript 字面量，使用适合目标环境的安全查询与数据序列化方式，不把敏感数据写入公开资源或日志。
- **文件与并发**：原例中生产折线图和饼图的 WebBrowser 指向相同输出路径，存在覆盖风险；设计图表和会话之间的输出隔离，并检查写入、刷新、缓存、清理、文件权限和目标平台对资源目录的限制，不直接覆盖源模板。
- **运行环境**：按目标版本官方帮助检查 WebBrowser、资源路径、Web/Native Presentation Engine 和嵌入限制。1.8.1.27 的 `Web-browser.html` 建议限制浏览到本地托管的可信页面和文件；不能仅凭示例断言所有引擎都支持相同路径和刷新方式。
- **依赖与验证**：检查 ECharts 文件、HTML、脚本及许可是否完整；在授权的工作工程中分别验证 Studio 加载、Runtime 加载、数据变化、刷新、多图及多会话隔离和实际视口。连接外部数据库、运行或部署须先获得相应授权。

Canvas 可记录拟用方案、数据来源、绑定与未知交互，但概念预览不执行数据库查询、ECharts 或 WebBrowser 刷新。
