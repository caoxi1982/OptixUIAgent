# Optix CLI 独立 MCP 工具

使用 .NET 8 和官方 MCP C# SDK，通过 stdio JSON-RPC 提供工具；不是自定义聊天协议或 shell 命令转发器。所有宿主日志写入 stderr，stdout 只用于 MCP。工具不生成 UI YAML，负责 Agent 生成项目后的新建、Studio 打开、导出、部署及本地仿真。

## 完整源码与注释

本目录包含完整工具源码，不是只有编译后的 DLL。阅读顺序建议为入口 → 工具接口 → 路径和安装检查 → 作业执行。关键注释使用中文，工具及参数的中文 Description 也会通过 MCP 暴露给客户端。

| 文件 | 职责 |
| --- | --- |
| [OptixCliMcp.csproj](./OptixCliMcp.csproj) | 目标框架、NuGet 依赖和构建设置 |
| [Program.cs](./Program.cs) | 标准 MCP stdio 宿主、依赖注入、协议与日志通道分离 |
| [OptixTools.cs](./OptixTools.cs) | 11 个工具的定义、参数说明、授权检查、CLI 参数和 MCP 错误映射 |
| [AgentPaths.cs](./AgentPaths.cs) | 工作目录边界、只读参考保护、路径穿越和链接检查、防覆盖 |
| [StudioInstallation.cs](./StudioInstallation.cs) | 安装位置发现、数字版本比较和 CLI 入口选择 |
| [CliJobs.cs](./CliJobs.cs) | 异步作业、超时、日志读取和隐藏、创建/打开报告、Runtime 编排及进程清理 |
| [mcp.example.json](./mcp.example.json) | 可移植的 VS Code stdio 接入配置示例，不属于协议实现 |
| [测试项目](../OptixCliMcp.Tests/OptixCliMcp.Tests.csproj) | 独立于服务的保护、协议、进程及真实 Studio 测试 |

测试源码：[GuardTests.cs](../OptixCliMcp.Tests/GuardTests.cs)、[ProtocolTests.cs](../OptixCliMcp.Tests/ProtocolTests.cs)、[CliJobsTests.cs](../OptixCliMcp.Tests/CliJobsTests.cs)、[StudioWorkflowTests.cs](../OptixCliMcp.Tests/StudioWorkflowTests.cs)。服务构建不依赖测试项目。

## 构建和接入

需要 Windows、.NET 8 SDK（或可构建 net8.0 的较新 SDK）和已安装的 FactoryTalk Optix Studio。

```powershell
dotnet build .\tools\OptixCliMcp\OptixCliMcp.csproj -c Release
```

使用 [mcp.example.json](./mcp.example.json) 的 `servers.optix-cli` 配置接入支持 stdio 的 MCP 客户端。将 OptixUIAgent 作为 VS Code 工作文件夹时，可由用户将配置合并到该工作文件夹的 `.vscode\mcp.json`；其中 `${workspaceFolder}` 由 VS Code 解析。其他客户端应替换为实际 DLL 和工作根目录的绝对路径。不要覆盖已有配置，也不要默认启用自动批准。本机原有 mcp.json 保持不变，但已由 Git 忽略，不随公开仓库上传。

当前只提供独立配置文件，未修改用户的全局 MCP 配置；接入并信任后，客户端才会显示这些工具。正常使用直接运行构建后的 DLL，不使用 `dotnet run` 向协议输出构建日志。

| 环境变量 | 含义 |
| --- | --- |
| OPTIX_AGENT_ROOT | 必填，Agent 已存在的绝对目录；只允许 work 中的工作项目及 output 中的新导出目录 |
| OPTIX_STUDIO_ROOT | 可选，安装根目录；默认 `C:\Program Files\Rockwell Automation\FactoryTalk Optix`，按数字版本选择最高可用的 `Studio <版本>` |
| OPTIX_MCP_ALLOW_NETWORK | 默认关闭；用户手动设为 true 后才允许连接或部署，还需本次调用 confirmed=true |
| OPTIX_MCP_ALLOW_SIMULATION | 默认关闭；用户检查工程、端口和设备依赖后设为 true，再显式确认仿真 |
| OPTIX_STUDIO_DEPLOYMENT_PASSWORD | 部署密码，仅由用户通过服务端环境配置，不在聊天、命令参数或仓库文件中提供 |

服务使用安装目录内的 FTOptixStudio.com 捕获 CLI 输出，不修改安装目录或用户的 Studio 设置。Studio 自身可能访问用户已有的服务配置，工具开关不是网络隔离或操作系统沙箱。

## 复用到其他 Agent

**可以复用，无需依赖本 UI Agent 的技能或参考项目。** 服务没有引用 OptixUIAgent、FeaturesDemo2 或任何 NetLogic 参考仓库的代码；工作根目录由环境变量提供。任何支持启动本地 stdio MCP 服务的 Agent/客户端，都可以按自己的配置格式接入；不需要使用 .NET 编写 Agent。

### 源码复用

1. 将整个 OptixCliMcp 目录复制到新位置；需要测试时一并复制同级的 OptixCliMcp.Tests 目录并保持两者同级。bin 和 obj 是生成目录，无需复制。
2. 在新工具目录运行：

   ```powershell
   dotnet build .\OptixCliMcp.csproj -c Release
   ```

3. 建立一个已存在的独立工作根目录，例如 `C:\OptixAgentWorkspace`，供该 Agent 使用；项目放在其 work 下，导出放在 output 下。这些子目录由新建/导出操作按需产生。
4. 将接入配置中的 DLL 路径改为新构建路径，OPTIX_AGENT_ROOT 改为该工作根目录；非默认安装位置再设置 OPTIX_STUDIO_ROOT。
5. 在目标客户端注册并信任该服务，先调用 optix_studio_info、optix_studio_version、optix_studio_help，再进行工程操作。默认保持网络和仿真关闭。

只运行已构建工具时，也可以共享当前构建产物的绝对路径，或使用 `dotnet publish .\OptixCliMcp.csproj -c Release -o .\publish` 后复制整个 publish 目录。不能只复制一个 DLL，运行时还需要相邻依赖文件；此发布方式仍要求目标机器安装兼容的 .NET 8 运行时。

### 复用限制

- 当前是 **Windows 本地 stdio** 服务，不提供 HTTP/SSE 服务端。云端 Agent 只有在其客户端能启动这台 Windows 机器上的 stdio 服务时才能使用；不能把本机 DLL 路径当作远程服务 URL。
- 目标执行机器必须自行安装 FactoryTalk Optix Studio，并满足相应运行/部署许可；源码和 publish 输出不包含 Rockwell 软件，也不授予其许可。NuGet 依赖仍遵循各自许可。
- [配置示例](./mcp.example.json) 使用 VS Code 的 servers 格式。其他客户端可能使用不同外层结构，应保留 command、args 和 env 的含义，替换工作文件夹变量，不要盲目复制整个 JSON。
- 多个 Agent 可以使用同一份工具程序，但建议各自启动服务进程并配置不同工作根目录。作业只在各自服务内有效；不要并发操作同一工程或导出目录。
- 服务关闭会结束它拥有的 GUI/Runtime，其他 Agent 必须保留服务连接并在关闭前提示保存；它不是脱离客户端运行的持久任务服务。
- 原工作区的验证工程和证据仅用于追溯本机测试，不是编译/运行依赖，不必随工具复制。移植到其他机器或 Studio 版本后，应重新执行适用测试；没有设备时不要把参数测试当作部署已通过。

## 工具

| 工具名称 | 功能 |
| --- | --- |
| optix_studio_info | 查最高可用 Studio、程序路径、Help 路径和功能开关 |
| optix_studio_version | 执行 --version |
| optix_studio_help | 执行 --help，返回原始帮助 |
| optix_new_project | work 内创建新目录，支持 main/optixPanel 模板和窗口基准尺寸 |
| optix_open_project | Studio 打开 work 中的 .optix，供用户继续编辑 |
| optix_connect | Studio 连接运行中的应用，按官方命令传 IP 地址，不是 OPC UA 读写工具 |
| optix_deploy_project | 下载到本地网络设备；可选择部署后运行、证书指纹和文档支持的传输选项 |
| optix_export_project | 导出到 output 下全新目录；支持 Win32_x64、Ubuntu_22_x64、Yocto_arm64、Yocto_x64 |
| optix_simulate_project | 导出 Win32_x64 后启动导出目录中的 FTOptixRuntime.exe |
| optix_job_status | 查询阶段、原始日志、退出码和明确的错误状态；每次最多等待 30 秒 |
| optix_stop_job | 用户确认后停止本 MCP 启动的指定进程树，不接管用户已有进程；关闭 Studio 前先保存 |

新建和打开是可写操作：Studio 可能迁移或保存项目。它们只接受 work 内项目，拒绝 reference 原件、目录穿越、现有目标及符号链接/目录联接。工具没有任意命令、额外 CLI 参数或任意可执行文件路径入口；参数用 ProcessStartInfo.ArgumentList 传递，不通过 shell 拼接。

不要并发修改、打开、导出同一项目。新建后的 Studio 如果仍占用项目，先保存并关闭该项目，再进行导出或其他写入操作。作业只在当前服务进程中登记，服务重启后不能按旧 jobId 恢复或停止进程。

## 作业和验收

耗时调用返回 jobId，不会等待整个 Studio GUI 生命周期。继续用 optix_job_status 检查：

- `State=running`：提交后仍在执行，不代表成功。
- `State=completed`：进程结束且退出码为 0；新建另检查 .optix 存在，导出另检查输出目录非空。
- `State=failed`：MCP 结果 `isError=true`，保留退出码、错误说明和原始输出，不能当作成功。
- `State=stopped`：用户停止，可能有部分结果，不代表操作完成。
- `ProjectExists` 只证明文件存在，不证明工程正确。
- `ProjectCreatedReported` 表示 CLI 明确报告已创建预期项目。GUI 仍运行时，应同时检查此项及 ProjectExists；不能因为文件刚出现就停止新建作业。
- `StudioOpenedReported` 只表示此 CLI 日志明确报告已打开该项目，不证明全部画面或交互都已验证。
- `Stage=本地 Runtime` 且进程存活，只证明已进入仿真进程；还需检查窗口、日志、数据和交互，不能只看启动调用返回。

每路输出最多保留 65536 个字符，超过后 OutputTruncated=true；有截断时不能声称已查看所有诊断。部署密码从其他子进程环境中移除，部署输出中与密码相同的文本会隐藏，但仍应避免把含业务敏感数据的完整输出对外分享。

服务关闭会停止它拥有的活动 Studio/CLI/仿真进程，因此请先保存；不影响服务启动前用户已有的 Studio 进程。运行时停止是针对已登记的 Process 对象，而不是按可复用 PID 或进程名称盲目杀进程。

### 最低可用性标准

Agent 的默认验证流程是：在 work 中生成或复制项目 → 打开 Studio 并确认项目加载 → 按需导出/本地运行 → 检查关键画面 → 保留可编辑源码和验证结果。

不要求日志完全没有 ERROR 或 WARNING；保留并分类项目错误、环境/登录诊断和可接受警告。CLI 非零退出、项目无法加载、导出失败或关键 UI 不工作，仍需明确报告失败。部署和导出需要应用本身构建成功，不能以“允许 warning”为由忽略构建错误。

## 本地仿真与部署边界

用户提供的 9 篇官方 CLI 文档没有 simulate 命令。这里的“部署仿真”是工具编排的“export Win32_x64 → 启动该输出中的 FTOptixApplication\FTOptixRuntime.exe”，不是 Studio F5 内置仿真，也不声称与 F5 的许可或行为完全相同。需要相应的本机运行条件与许可，具体运行限制由 Runtime 输出报告。

仿真会运行工程代码、驱动及可能的网络服务。开启仿真前检查目标项目，不得对未经检查的生产项目自动运行。部署依赖设备可达、账号、证书、Runtime Tools/Update Service 等条件；无目标设备时不能冒称部署验证成功。

新建只暴露常用内置模板和尺寸，不封装需要额外交互的加密/自定义模板。实际 --help 的 `--encrypt-secrets=<encryption_mode>` 与本地 new 文档存在差异，未猜测支持方式。export 的 Yocto_x64 来自本机 1.8.1.27 实际 --help；其他版本仍以其原始帮助及退出结果为准。未暴露本机 --help 未列出的 `--transfer-optimized-project`。

## 测试

不启动 GUI 或连接设备的保护与 MCP 协议测试：

```powershell
dotnet test .\tools\OptixCliMcp.Tests\OptixCliMcp.Tests.csproj -c Release --filter "Category!=Studio"
```

显式执行会启动本机 Studio 和静态示例 Runtime 的工作流测试（先确认可运行；不部署设备）：

```powershell
$env:OPTIX_AGENT_ROOT = (Get-Location).Path
dotnet test .\tools\OptixCliMcp.Tests\OptixCliMcp.Tests.csproj -c Release --filter "Category=Studio" --logger "console;verbosity=detailed"
```

从 OptixUIAgent 目录执行以上命令。真实工作流测试保留 work 和 output 下唯一命名的工程、导出及 work\McpValidation 中的证据；不在 references 内运行。测试会停止本次创建的 GUI/Runtime，不影响原有 Studio。不要省略测试筛选条件后误运行 GUI 测试。

## 本机验证结果

已在 Studio **1.8.1.27**、Windows 和 .NET 8 下完成 Release 构建，**13 项测试全部通过**：

- 12 项无 GUI 测试：路径和参考保护、参数校验、授权、标准 MCP 工具发现和错误返回，以及子进程失败和密码日志隐藏。
- 1 项真实闭环测试：标准 MCP 客户端调用版本、帮助、新建、打开和仿真；等待 CLI 确认创建完成，确认 Studio 加载预期工程且有窗口，导出 Win32_x64 后确认 Runtime 持续运行并显示同名窗口，最后停止自有作业。

原工作区保留了可编辑验证工程 `work\McpSmoke20261120154122\McpSmoke20261120154122.optix`、导出结果 `output\McpSmoke20261120154122` 和验证记录 `work\McpValidation\McpSmoke20261120154122.json`；这些本机产物不随公开仓库上传。这是默认模板的工具闭环测试，不代表复杂 UI、NetLogic 或分辨率适配验收。

日志中有既有 GitLab 连接超时和 Remote Access 授权警告，但本次工程已实际加载并导出、运行；未修改用户的全局 Studio 配置来隐藏这些信息。没有目标设备，`connect` 和 `deploy` **尚未进行真实设备测试**；其他平台导出同样未实测。

## 官方依据

已读取本机 Studio 1.8.1.27 安装帮助中的 9 篇正文，目录为：

`Help\en\getting-started\overview\cli`

主题为 cli、run_a_cli_command、open_cli_command、new_cli_command、connect_cli_command、deploy_cli_command、export_cli_command、help_cli_command、version_cli_command。帮助文件保留在安装目录，不复制进工具。命令使用本机 --help/--version 交叉核对；本地安装帮助是本次直接依据，在线补查使用 [官方帮助入口](https://www.rockwellautomation.com/en-us/docs/factorytalk-optix/current/contents-ditamap.html)。
