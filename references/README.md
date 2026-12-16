# 离线参考仓库

## 公开仓库与本机资料的区别

本目录只发布参考索引和学习笔记，不发布参考项目及其 Git 历史，也不发布用户截图。文档中的本地源码链接在取得相应参考后才可用；公开浏览时请使用对应来源。miniProjectForAI 来自用户，仅在原工作区保留，不提供公开下载。

首次需要官方离线资料时，由用户在仓库根目录手动执行以下命令。OptixEdge_WizardApp 的本机只读副本已按下列提交取得；公开仓库不包含这些离线项目：

```powershell
git clone https://github.com/FactoryTalk-Optix/FeaturesDemo2.git .\references\FeaturesDemo2
git -C .\references\FeaturesDemo2 checkout --detach 5a9bf7ab3a80653df2d20b055c2d9e26db62137a
git clone https://github.com/FactoryTalk-Optix/NetLogic_CheatSheet.git .\references\NetLogic_CheatSheet
git -C .\references\NetLogic_CheatSheet checkout --detach 5e65254104bbbc49c1f4f7adde4c6f1e3e2b470f
git clone https://github.com/FactoryTalk-Optix/OptixEdge_WizardApp.git .\references\OptixEdge_WizardApp
git -C .\references\OptixEdge_WizardApp checkout --detach 3836bd02e6dec4680e5f02a442e694086a64de6d
```

用户要求添加参考时，AI 可从 GitHub 或其他 Git 来源首次克隆到尚不存在的目标目录；克隆后立即保持只读，包括 `.git`，不得再由 AI 执行 checkout、更新、迁移、构建、运行或改写。需切换提交时由用户手动操作；克隆失败须报告，不自动清理或修改残留目录。保留原始 LICENSE，不要把嵌套仓库添加到本仓库的提交中。仅构建和复用 MCP 工具时无需下载这些项目。

## 最小 UI 工程：miniProjectForAI

用户提供的 [miniProjectForAI](./miniProjectForAI/) 为只读最小参考，IDE 版本为 `1.8.1.27-Stable`。窗口中的 Hello Label 演示控件相对父容器居中，以及文字在控件内居中。详见 [最小 UI 基线与截图对照](./mini-project-ui-baseline.md)，包含四项对齐属性的不同枚举值、Auto 尺寸及静态 UI 无需 NetLogic 的边界。原项目不修改，开发和 Studio 验证使用目录外的副本；目前仅完成源码与用户截图对照。

## 完整 UI 工程：FeaturesDemo2

- 官方来源：https://github.com/FactoryTalk-Optix/FeaturesDemo2.git
- 离线项目：[FeaturesDemo2](./FeaturesDemo2/README.md)，完整 Git 克隆，保留历史、原始许可及资源。
- 参考提交：`5a9bf7ab3a80653df2d20b055c2d9e26db62137a`；分支 `main`；下载日期 2026-11-20。
- 经验与画面索引：[UI 工程参考经验](./features-demo2-ui-patterns.md)。

已完成源码学习，并保存 [用户提供的 Studio 1.8.1.27 截图与对照经验](../screenshots/FeaturesDemo2/Studio-1.8.1.27/README.md)；尚未由 Agent 执行 Studio/Runtime 验证。此项目用于研究完整 UI 的组织与依赖，不作为可以无条件部署的基础模板。保持克隆不变，工作副本和用户运行截图另存。更新时按下文相同流程，将 Git 命令中的仓库目录换为 `FeaturesDemo2`，审阅更新并记录新的参考提交。

## 来源和参考版本

- 来源：https://github.com/FactoryTalk-Optix/NetLogic_CheatSheet.git
- 本地目录：[NetLogic_CheatSheet](./NetLogic_CheatSheet/)
- 克隆日期：2026-11-20
- 克隆时分支：`main`
- 参考提交：`5e65254104bbbc49c1f4f7adde4c6f1e3e2b470f`
- 提交日期：2026-09-24
- 提交说明：`Added examples for DesigTime API in version 1.8 (#28)`
- 许可：[MIT LICENSE](./NetLogic_CheatSheet/LICENSE)

完整克隆保留 Git 历史及仓库原文件。以上提交是本次参考基线，不代表最新提交，也不代表目标 Optix 版本兼容；使用时检查本地 HEAD 是否与记录一致。

## OptixEdge_WizardApp：完整应用级 NetLogic 参考

- 官方来源：[FactoryTalk-Optix/OptixEdge_WizardApp](https://github.com/FactoryTalk-Optix/OptixEdge_WizardApp)
- 本地只读目录：[OptixEdge_WizardApp](./OptixEdge_WizardApp/)
- 参考提交：`3836bd02e6dec4680e5f02a442e694086a64de6d`；分支 `main`；获取日期 2026-11-23。
- 仓库 README 标注 WizardApp 1.2.2.29、FTOptix 1.8.1.21；项目声明 ProductVersion 为 1.8。Optix 参考版本按前三段比较，1.8.1.21 与当前工作站 Studio 1.8.1.27 的前三段一致，因此可使用该项目作为参考。
- 三段一致只表示允许参考，不承诺所有 API、模块或功能都可用；具体行为仍按目标版本官方帮助和工程依赖核对。
- 仓库包含 MIT LICENSE；采用或分发代码时保留版权和许可声明。README 表示不接受 forks 和 pull requests；本 Agent 只作本地只读参考，不重新发布项目源码。
- 简要索引：[OptixEdge_WizardApp 参考说明](./optixedge-wizardapp-guide.md)。

NetLogic 问题的阅读顺序：先在 NetLogic_CheatSheet 按主题查完整示例和警告；示例不足以说明完整项目集成时，再读 OptixEdge_WizardApp 的相关 NetLogic、关联模型、模块和调用页面。不要因项目体量大而默认全库搜索或照搬配置。

## RecipeX：配方生命周期示例

- 官方来源：[FactoryTalk-Optix/Optix_Demo_RecipeX](https://github.com/FactoryTalk-Optix/Optix_Demo_RecipeX)；本机只读副本：[Optix_Demo_RecipeX](./Optix_Demo_RecipeX/)。
- 本地参考提交：`e041abd73945a01482cfc23e5174952147dbdaae`；核对日期 2026-12-15。
- 项目描述为 RecipeX 模块及类似 21 CFR 配方生命周期的演示；这不等于已验证法规合规。工程声明 `ProductVersion: 1.7`，并依赖 `FTOptix.RecipeX` 1.1、SQLiteStore 和 EventLogger；未确认完整 Studio 版本，与目标版本的 API 和行为须另行核对。
- 仓库包含 MIT LICENSE；采用或分发时须遵守许可并保留版权声明。官方 README 明确示例不能原样用于生产。
- 已只读检查本地源码、README 和项目声明，未在 Studio 或 Runtime 加载、运行或验证。参考副本保持只读；开发和验证使用 `references` 外的独立工作副本。

## 用户提供的图表案例：NetZero

- 来源：[caoxi1982/NetZero](https://github.com/caoxi1982/NetZero)，非 Rockwell 官方项目。
- 本机只读副本：[NetZero](./NetZero/)，参考提交 `271d3457fabba3874e656801b5eb655c9bca1480`，获取日期 2026-11-23；不随本仓库发布。
- 两条图表数据链路、许可和版本限制见 [图表集成参考](./chart-integration-guide.md)。只作源码观察，未在 Studio 或 Runtime 验证。

## 按需阅读

先读 [原始 README 和警告](./NetLogic_CheatSheet/README.md)，再搜索与当前任务相关的主题，而不是一次加载全部仓库。

| 需求 | 原文入口 |
| --- | --- |
| 信息模型、类型和实例 | [InformationModel](./NetLogic_CheatSheet/pages/information-model.md)、[Objects](./NetLogic_CheatSheet/pages/creating-objects.md) |
| NetLogic 生命周期、节点访问 | [Lifecycle](./NetLogic_CheatSheet/pages/netlogic-lifecycle.md)、[Node access](./NetLogic_CheatSheet/pages/accessing-project-nodes.md) |
| UI 数据绑定、设备模板 | [Dynamic links](./NetLogic_CheatSheet/pages/dynamic-links.md)、[Aliases](./NetLogic_CheatSheet/pages/managing-aliases.md) |
| 弹窗和事件 | [Dialog boxes](./NetLogic_CheatSheet/pages/dialog-boxes.md)、[Events](./NetLogic_CheatSheet/pages/events.md) |
| 颜色、SVG 和动画 | [Colors](./NetLogic_CheatSheet/pages/colors.md)、[Advanced SVG](./NetLogic_CheatSheet/pages/advanced-svg.md)、[Animations](./NetLogic_CheatSheet/pages/ui-animations.md) |
| 表格和趋势 | [DataGrid](./NetLogic_CheatSheet/pages/datagrids.md)、[Trends](./NetLogic_CheatSheet/pages/trends.md) |
| 模板库、Studio CLI | [Template library](./NetLogic_CheatSheet/pages/template-library.md)、[Studio CLI](./NetLogic_CheatSheet/pages/fto-studio-cli.md) |

保留英文原始代码和警告。仓库可能包含非公开 API、非官方支持的低层功能及版本限定示例，不能直接用于生产，也不能代替完整 UI 手册或官方公开 API 参考。需要采用的示例在目标工程中适配并验证，不在参考仓库内修改。

## 用户手动更新（AI 禁止执行）

参考项目对 AI 为只读，包括 `.git` 和生成文件；详见 [Agent 保护规则](../AGENTS.md)。以下更新步骤仅供用户手动执行，不授权 AI 执行。开发、迁移、构建和 Studio 验证必须使用 `references` 目录外的独立工作副本。

从 `OptixUIAgent` 工作目录执行：

```powershell
git -C .\references\NetLogic_CheatSheet status --porcelain
git -C .\references\NetLogic_CheatSheet rev-parse HEAD
git -C .\references\NetLogic_CheatSheet fetch origin
git -C .\references\NetLogic_CheatSheet --no-pager log --oneline HEAD..origin/main
```

若工作区不干净，先停止更新并调查，不能覆盖本地修改。记录旧提交并审阅新增内容后，决定是否采用更新：

```powershell
git -C .\references\NetLogic_CheatSheet merge --ff-only origin/main
git -C .\references\NetLogic_CheatSheet rev-parse HEAD
```

更新成功后记录此文件中的提交、日期和说明，重新核对相关技能摘要和已采用示例，并在目标版本的 Studio 中验证受影响行为。不要自动更新参考基线或自动运行仓库代码。
