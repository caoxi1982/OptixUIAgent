# Optix HMI 设计 Canvas

这是 workspace 级 Copilot Canvas 扩展，用于用户与 Agent 协作编辑结构化 HMI 设计并查看概念预览。它不是 Optix Studio，也不会生成 YAML、执行绑定、运行交互、启动 MCP 或连接设备。

## 开启与使用

1. 在 VS Code 中将 **OptixUIAgent 仓库根目录**作为工作文件夹，开启支持 Canvas 的 Copilot harness 会话，发送首条消息以初始化会话。扩展位于仓库 `.github/extensions/optix-hmi-designer`，需按 VS Code 的信任与 Canvas 设置启用；在父目录打开的会话未必会发现该仓库的扩展。
2. 请 Agent 打开 `optix-hmi-designer` Canvas，提供稳定的 `designId`，例如 `demo`；使用不同的 instanceId 可打开不同面板。首次打开会创建 `work/hmi-designs/demo.json`；相同 ID 再次打开会读取已有设计。
3. 提出文字需求或提供图片，由 Agent 分析并通过 `get_design` / `update_design` 整理设计；需要显示图片时，将授权使用的图片副本放在下述设计资源目录。Canvas 不猜测变量及控制行为；未知内容放到 `notes`、`binding`、`interaction` 中标明待确认。
4. 用户可在 Canvas 中直接编辑 JSON 并保存、重新读取、确认当前版本。更改会清除先前的确认和验证记录；多人/多面板保存冲突会拒绝覆盖，请先复制未保存内容再重新读取。界面约每 3 秒刷新，未保存编辑不会自动覆盖。
5. 确认仅表示用户认可当前设计版本。Agent 仍应先检查目标工程、模块及目标版本帮助，在 `work` 的项目副本中生成 Optix YAML，再以独立 MCP 工具执行 Studio 打开及用户授权的导出/Runtime 验证；按实际结果使用 `record_validation` 记录证据。Canvas 不会自动调用 MCP，不能声称预览等同 Optix Runtime。

## 格式与动作

`designId` 是 1～64 位英文字母、数字、下划线或连字符，以字母或数字开头。每个设计以该 ID 为身份，保存为 `work/hmi-designs/<designId>.json`，包含格式标识、版本、递增的 revision、设计、确认记录和验证摘要。文件默认受仓库 `.gitignore` 忽略；如需版本控制，请先审阅内容及敏感数据并由用户决定。

Canvas 的面板标题在打开时读取设计的 `title`；修改标题后重新打开面板可刷新标题，不改变稳定的 `designId`。

设计包含 `title`、`width`、`height`、`background`（`#RRGGBB`）、`notes` 和 `root`。根节点为 `ScaleLayout`。五类控件目录及每项用途、设计标识和官方帮助主题见 [控件目录](./catalog.mjs)，界面支持搜索，Agent 可调用 `get_catalog`；其中有 44 个分类条目及 3 种按钮子类型。每个节点都有唯一 `id`、`type`、`text`、`binding`、`interaction`、`color`、`background`、`gap`、`columns`、`children`。目录中标记为容器的概念节点可以包含子节点，其他节点的 children 必须为空。

节点可选 `weight`（1～1000），控制同一行或列的相对伸缩权重；图片控件可选 `image`，填写保存在 `work/hmi-designs/<designId>-assets` 中的安全文件名（PNG、JPG、BMP、WebP，最大 10 MB）。预览图片以 cover 等比裁切，无法加载时显示错误。仅当前设计引用的图片可由该设计的本机服务读取；图片同样受下述共享机器限制。图片和权重仅为概念预览，不自动导入 Optix 工程。

目录基于本机 `Studio 1.8.1.27/Help/en/creating-projects/graphic-objects/predefined/` 中五类汇总及各控件主题；用户提供的 1.00 在线页面返回 HTTP 403，尚未核对 1.00 清单。目录标识是本 Canvas 的中立设计格式，**不是**经过验证的 Optix YAML 类型或属性；包括 Window、DialogBox 等在内的概念嵌套不代表目标工程允许同样结构。Window 在 Optix 中是根容器，而设计的 ScaleLayout 根节点仅表示页面内容。实际类型、层级、属性、版本和目标引擎支持必须查目标版本帮助与项目依赖。

Button 可选 `targetDesignId` 指定已有设计的稳定 ID；点击该按钮在同一面板切换设计，存在未保存编辑时先提示。目标不存在或来源设计已更新时拒绝切换。每个设计仍独立保存及确认；面板标题不会随切换自动更新，当前设计名称显示在状态栏。此功能仅模拟页面导航，不执行设备交互。其他复杂控件仍以名称和示意标签表示，图表、媒体和交互不执行。通过 `binding` 和 `interaction` 记录已知信息，不得由示意预览推断设备写入或实际行为。

使用控件时尤其注意：按钮事件与延时/保持时间需单独确认；单选按钮按同一容器分组；ListView 行应固定尺寸且无水平滚动条；网页需可信来源并核对 Web 引擎的导航与嵌入限制；视频格式依目标系统而异；多状态图片无匹配时显示首个状态；高级 SVG 需要 SVG Tiny 1.2 和目标部件 ID。这些是 1.8.1.27 帮助中的概览，具体配置及安全条件仍须查看目标版本完整主题。

| Action | 输入 | 作用 |
| --- | --- | --- |
| `get_catalog` | 无 | 查询五类控件、用途、帮助主题及设计标识 |
| `get_design` | 无 | 读取设计及当前 revision |
| `update_design` | `{revision, design}` | 完整替换设计；revision 不一致时拒绝保存 |
| `approve_design` | `{revision, confirmed}` | 仅用户明确确认后设 `confirmed: true` |
| `record_validation` | `{revision, summary}` | 记录已实际执行的验证结果，不自动验证 |

预览按基准宽高整体等比缩放，内部行、列和网格为示意布局；并非 Studio 真实渲染、控件精确尺寸或最终界面交互。用户确认后的任何设计变更都必须重新确认。生成项目时，Agent 仍须依据目标版本帮助及既有项目配置布局和绑定，并测试实际视口尺寸。

设计文件采取校验、独立锁文件、临时文件与原子替换。崩溃可能留下 `.lock` 文件；确认没有其他会话正在修改后由用户手动检查和删除该具体锁文件，不要绕过错误覆盖。目录/文件链接被拒绝；此检查不是操作系统沙箱。

**共享机器安全限制：**Canvas HTTP 服务只监听本机 loopback，但没有本机用户身份认证。其他本机进程若发现端口，可读取、修改和确认设计；不要在不可信的共享机器上运行或存放敏感设计。浏览器嵌入受 CSP 限制，仅允许自身和 VS Code 常用 Webview 来源；其他 Copilot 宿主的兼容性尚未验证。

## 测试与限制

从仓库根目录执行：

```powershell
node --check .\.github\extensions\optix-hmi-designer\extension.mjs
node --test .\.github\extensions\optix-hmi-designer\design.test.mjs
```

扩展由 Copilot 运行时提供 SDK，无需安装 npm 依赖。运行时 Canvas 接口为实验性接口；须在目标 VS Code/Copilot 版本中验证发现、打开、动作和重新打开。仓库现阶段仍无自动把设计转换为 Optix 工程的生成器，Agent 需要根据设计和参考手工完成工程生成与验证。
