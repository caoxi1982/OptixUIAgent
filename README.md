# FactoryTalk Optix UI 辅助 Agent

本文件夹是 Optix UI 辅助 Agent 的资料与开发工作区，整合了两个现有技能的完整副本，提供 ME 到 Optix 迁移技能、HMI 设计 Canvas 和独立 .NET MCP 工具。自动将设计转换为 Optix 工程的生成器尚未实现。

## 在当前 VS Code 工作区使用

工作区自定义 Agent 定义在 [OptixUIAgent.agent.md](./.github/agents/OptixUIAgent.agent.md)。以本仓库根目录打开 VS Code，使用 Copilot harness，在 Agent 下拉菜单中选择 **OptixUIAgent**。若未显示，打开 **Chat: Open Customizations** 的 Agents 页检查工作区发现情况和诊断，再重新选择或新建会话；文件创建不代表当前会话已经切换 Agent。

该入口按需读取仓库内的规则、技能指南和独立参考文档，不修改用户级 Agent 或其他工作区。Canvas 和 MCP 的接入仍分别遵循下文说明；Agent 文件不自动安装 Optix、注册 MCP 或开启运行授权。

## HMI 设计 Canvas

[Optix HMI 设计 Canvas](./.github/extensions/optix-hmi-designer/README.md) 支持 Agent 与用户编辑结构化设计、查看等比例概念预览和确认版本。设计稿存于 `work/hmi-designs`，默认不纳入 Git。Canvas 本身不生成 Optix YAML，不运行绑定或交互，也不会自动调用 MCP；Studio 和 Runtime 验证仍由 Agent 按需调用下述工具并记录真实结果。

Canvas 提供依据本机 1.8.1.27 官方帮助整理的五类控件目录和搜索；复杂控件以示意占位显示，Agent 可通过 `get_catalog` 查用途与帮助主题。目标项目版本、实际控件类型和功能仍须另行核对；用户提供的 1.00 在线页面目前无法访问，未声称覆盖该版本。

## Optix 模板库

创建画面时优先检查目标工程、用户自定义库和目标版本官方库，按需选用工业图形、报警、登录、用户管理、文件选择及其他模板，不保证所有版本均有相同条目。本机已找到 Studio 1.8.1.27 的官方库及 Windows Documents 下的用户库。库的定位、版本与依赖检查、Studio 导入和安全边界见 [Optix 库查找与复用](./references/optix-library-guide.md)。Canvas 只能标注拟用组件，不能自动导入或运行库模板。

## 图表集成

[图表集成参考](./references/chart-integration-guide.md) 分别记录原生 Chart 使用项目模型，以及 WebBrowser 加载 ECharts HTML 的两条链路，附用户提供的 NetZero 源码入口与兼容性、安全和许可边界。NetZero 仅作只读源码参考，尚未运行验证；Canvas 也不会执行图表数据交互。

## 独立工具

[Optix CLI MCP 工具](./tools/OptixCliMcp/README.md) 基于 .NET 8 和官方 MCP C# SDK，支持新建、打开、连接、部署下载、本地导出运行仿真、导出、help 和版本查询，提供作业状态及指定作业停止功能。使用 [MCP 配置示例](./tools/OptixCliMcp/mcp.example.json) 接入客户端；默认不启用网络或仿真。

验证项目以 Studio 能打开、用户可继续编辑为基本要求，不以日志零 ERROR 或零 WARNING 为硬性条件，但实际加载、构建或关键功能失败必须报告。MCP 只操作 work 中工作项目和 output 中新导出目录；references 原件保持只读。

## 从 GitHub 获取后

仓库发布 Agent 规则、技能、学习笔记、MCP 完整源码和测试；**不包含**本机离线参考项目、用户截图、工作工程、导出程序、验证日志或本机 MCP 配置。构建 MCP 不依赖这些未发布内容，也不需要复制 FactoryTalk Optix 安装文件。

1. 在 Windows 安装 .NET 8 SDK（或可构建 net8.0 的较新 SDK）和合法许可的 FactoryTalk Optix Studio。
2. 在仓库根目录执行 `dotnet build .\tools\OptixCliMcp\OptixCliMcp.csproj -c Release`。
3. 以仓库根目录作为 VS Code 工作文件夹，按 [工具接入说明](./tools/OptixCliMcp/README.md) 合并配置示例。其他客户端需按其配置格式改用实际绝对路径；不要把密码写入仓库。
4. 按 [参考资料说明](./references/README.md) 手动获取所需官方仓库。参考下载不是构建前提；用户的最小工程和截图不会从公开仓库恢复。
5. 先运行无 GUI 测试：`dotnet test .\tools\OptixCliMcp.Tests\OptixCliMcp.Tests.csproj -c Release --filter "Category!=Studio"`。真实 Studio/Runtime 测试需要另行授权，不连接生产设备。

本仓库目前是开发工作区与工具集合，不是已注册的自动 UI 生成服务；仅克隆仓库不会自动激活技能或配置 MCP。公开源码不包含 Optix 软件许可，第三方参考与 NuGet 依赖遵循各自许可。

## 语言约定

本 Agent 始终使用中文回答、提问、说明进度和编写文档，允许 UI、Label 等简单英语单词或必要技术术语。新生成界面的用户文案也使用中文；用户指定原文和已有工程文案保持不变。代码标识符、API、命令、路径、日志及官方引用保留原文。详细规则见 [AGENTS.md](./AGENTS.md)，不修改只读参考项目。

## 整合的技能

1. [Optix Assistant](./skills/optix-assistant/SKILL.md)：官方资料渠道、检索策略、来源核对和回答要求。详细渠道见 [Optix 资源参考](./skills/optix-assistant/references/optix-resources.md)。
2. [FT Optix NetLogic Coding](./skills/ft-optix-netlogic-coding/SKILL.md)：项目结构、NetLogic、节点访问、UI 绑定及外部开发约定。其 [references](./skills/ft-optix-netlogic-coding/references/) 目录包含完整参考资料。

两个目录以原技能的完整副本为基础，并调整了离线仓库引用，不会随原技能自动更新；用户级原技能未修改。其他本机项目路径是参考位置，使用前需确认存在且适用于目标项目。复制到此处不等于将技能注册到 Copilot。

## ME 到 Optix 迁移技能

[FT View ME 到 Optix](./.github/skills/ft-view-me-to-optix/SKILL.md) 是仓库级技能，整理资料要求、控件与行为映射、导航、动画、配方、权限和验收的通用思路；单一项目的问题和数据不作为通用规则。技能目录采用工作区技能发现位置，是否可用取决于客户端支持与发现配置；可通过 **Chat: Open Customizations** 检查，不能仅凭文件存在声称已加载。工作区 OptixUIAgent 也按需读取该指南。

技能经验的适用范围及用户确认状态记录在技能内；后续按实际来源、版本、测试和用户确认持续迭代。

## NetLogic 参考顺序

需要 NetLogic 解决问题时，先查 [NetLogic_CheatSheet](https://github.com/FactoryTalk-Optix/NetLogic_CheatSheet) 的相关完整示例和警告；示例不足以说明完整项目集成，再按需参考 [OptixEdge_WizardApp](https://github.com/FactoryTalk-Optix/OptixEdge_WizardApp)。后者已在本机 `references` 中固定提交并保持只读；其 OptixEdge 设备配置不是通用模板。具体版本/API 仍须以目标工程和 Rockwell 官方帮助核对。来源、提交和注意事项见 [离线参考索引](./references/README.md)。

## 完整离线参考

**只读限制：用户要求添加参考时，AI 可首次克隆 Git 仓库到 `references` 下不存在的目录；克隆完成后不得修改参考项目或仓库（包括 `.git`），也不得在原项目内执行更新、迁移、构建或产生文件的工具操作。开发和 Studio 验证必须先复制到 `references` 之外的独立工作目录；参考项目的更新和提交切换仅由用户手动完成。** 详细规则见 [AGENTS.md](./AGENTS.md)。此限制是 Agent 行为规则，不是操作系统文件权限锁定。

miniProjectForAI 是用户在本机提供的最小静态 UI 工程，未公开发布，适合作为简单 UI 的结构参考。[最小 UI 基线](./references/mini-project-ui-baseline.md) 对照源码和设计/运行截图，记录控件居中与文字居中的区别；不代表 Agent 已独立运行验证。

[NetLogic_CheatSheet](https://github.com/FactoryTalk-Optix/NetLogic_CheatSheet) 是官方参考仓库；本机已保存完整 Git 克隆并保留历史、LICENSE 和原始警告，不随本仓库重复发布。[参考版本与使用说明](./references/README.md) 记录来源、提交版本、主题入口和更新流程。

[FeaturesDemo2](https://github.com/FactoryTalk-Optix/FeaturesDemo2) 是完整 UI 工程参考，用于学习页面、导航、Alias、控件、布局和资源组织。[UI 工程参考经验](./references/features-demo2-ui-patterns.md) 保存带源码位置的观察、生成建议、验证边界及截图清单。参考工程保持不变，生成及 Studio 验证在工作副本中进行。

原工作区已保存用户提供的 Studio 1.8.1.27 运行截图及源码对照，覆盖首页、相对位置调整和 Alias 状态；它们只保留在本机 screenshots 目录，不随公开仓库上传。截图像素尺寸不等于 YAML 逻辑尺寸；视觉参考不代表 Agent 已独立编译和运行验证。

使用顺序：读取技能约束 → 在离线仓库搜索相关主题 → 阅读完整示例及警告 → 对照目标工程和版本 → 验证。不要每次加载全部仓库，也不要在参考仓库中修改或生成应用代码。离线仓库不是完整 UI 手册，不能替代官方控件属性和版本兼容性文档。

## 安装目录中的本地帮助

Optix 安装自带的帮助文档直接从安装目录读取，不复制到此 Agent。

- 固定安装根目录：`C:\Program Files\Rockwell Automation\FactoryTalk Optix`
- 帮助路径格式：`<安装根目录>\Studio <版本号>\Help`
- 示例：`C:\Program Files\Rockwell Automation\FactoryTalk Optix\Studio 1.8.1.27\Help`

每次使用时枚举根目录下的 `Studio <版本号>` 目录，将版本号按数字分段比较（例如使用 PowerShell 的 `[version]`），不要按目录名称的字符串顺序排序。选择包含 `Help` 目录的最高已安装版本；不要将 `1.8.1.27` 写死为唯一版本。

控件属性、UI 布局和 API 用法优先查阅本地帮助，代码示例结合离线 NetLogic_CheatSheet 阅读。记录实际使用的帮助路径及版本；最高版本帮助不代表目标工程具有同样功能，使用新属性或 API 前仍需核对目标工程版本。

若安装根目录或所有候选版本的帮助目录不存在，明确报告本地帮助不可用，再查官方在线帮助，不自动复制或下载帮助文件。

## UI Agent 工作方式

1. 确认目标工程和 Optix 版本，读取现有 UI、样式、模型及相关变量；涉及完整工程、UI YAML 或 NetLogic 时，按 NetLogic 技能检查现有项目和参考项目的模式。
2. 按上述规则查找本地最高版本的帮助，并结合 Optix Assistant 的检索策略和离线示例核对控件、属性、绑定和版本兼容性；本地工程用于了解实际约定，不替代官方 API 行为的权威依据。无法核实的内容明确标注，不编造。
3. 把需求整理为页面、组件、布局、样式和绑定的设计；区分用户提供的信息与尚未确认的信息，不能从截图猜测变量或控制行为。
4. 优先复用目标工程、用户库和官方库中适用的组件、图形及样式，按 [库复用流程](./references/optix-library-guide.md) 核对完整依赖和授权。需要 NetLogic 时遵循对应技能的生命周期、节点访问和项目结构约定；不要为简单的静态 UI 无故引入脚本。
5. 优先在工程副本上修改，输出变更和绑定清单；检查结构后，再通过 Studio 及运行时验证。结构检查不能代替实际编译和预览。
6. 默认以只读界面和测试变量为起点；连接生产设备、写入 PLC、部署或修改原始工程前须获得明确授权。

## UI 布局与等比例适配

生成项目优先使用 HorizontalLayout、VerticalLayout、ScaleLayout 和 GridLayout；FeaturesDemo2 对应的横向、纵向布局节点实际使用 YAML 类型 RowLayout、ColumnLayout，不能仅按节点名称猜类型。

默认采用“外层 ScaleLayout 的 Fit 等比例缩放 + 字体缩放，内层行/列/网格布局”的方式，按设计基准尺寸组织内容。不同宽高比下保持内容比例并居中，允许留白，不强行拉伸铺满；布局重排与保持固定构图是两种不同策略，默认优先后者。详见 [布局学习与验证要求](./references/features-demo2-ui-patterns.md) 和 [Agent 规则](./AGENTS.md)。

后续必须在实际运行视口的设计尺寸、同宽高比其他尺寸及不同宽高比下验证，不能仅凭 YAML 配置声称任意分辨率适配完成。

## 首个建议场景

生成一个 1280 × 720 的只读设备监控页，包含标题、状态卡片和温度数值，绑定到明确指定的测试变量。验收时检查工程可在目标版本的 Studio 中打开和运行、变量变化可见且界面无明显遮挡。
