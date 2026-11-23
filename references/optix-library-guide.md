# Optix 库查找与复用

创建画面时，先查目标工程现有组件，再按需检索用户自定义库和目标版本的官方模板库；找到适合的组件后优先考虑复用，而不是重新制作。库内容只作为候选，实际功能、授权和兼容性必须逐项核对。

## 查找库

- **用户本地库**：Studio 1.8.1.27 官方帮助 `creating-projects/libraries/Libraries.html` 和 `Configure-a-local-library.html` 指出，库保存在用户 Documents 下的 `Rockwell Automation\FactoryTalk Optix\Libraries`。Documents 可能由 Windows 重定向，使用 `[Environment]::GetFolderPath('MyDocuments')` 获取实际位置，不要硬编码用户名或 OneDrive 路径。例如：

  ```powershell
  $documents = [Environment]::GetFolderPath('MyDocuments')
  $libraries = Join-Path $documents 'Rockwell Automation\FactoryTalk Optix\Libraries'
  if (Test-Path -LiteralPath $libraries) {
      Get-ChildItem -LiteralPath $libraries -Directory | Select-Object Name, FullName
  } else {
      Write-Warning "用户库目录不存在：$libraries；请在 Studio 中核对库配置，或请用户提供库位置。"
  }
  ```

  本机已在重定向的 Documents 中找到用户库；其名称、路径、内容和来源可能随用户及机器变化，不写入公共索引。用户库可能来自第三方或远程仓库，不能仅凭目录名称断定作者、许可或功能。远程库先让用户提供已授权的本地副本；未经授权不要登录、拉取或更新。
- **官方库**：本机 Studio 1.8.1.27 的模板位于 `C:\Program Files\Rockwell Automation\FactoryTalk Optix\Studio 1.8.1.27\Files\Libraries`。使用其他安装时先枚举 `Studio <版本号>`，优先检查目标版本对应的安装及其 `Files\Libraries`，不可将此示例写死成唯一位置。没有对应版本时应报告，不假定最新版库可直接用于目标工程。
- 官方库和用户库均只读：不修改、构建、运行、迁移或更新库原件，也不操作其 Git 元数据；仅按需求读取相关条目的定义、资源和说明。不得将本机库源码、图片或用户库索引上传到仓库或外部服务，除非用户明确授权且许可允许。

## 官方库示例（Studio 1.8.1.27）

以下名称来自该安装的 `Files\Libraries`，并非跨版本完整清单：

| 目录 | 候选内容 |
| --- | --- |
| `GraphicElements` | `Nodes\Items` 中含工业图形分类，例如 `Pumps`、`Motors`、`Valves`、`TanksAndContainers`、`Sensors`、`Conveyors`，具体图形还需按需求搜索。 |
| `Widgets` | `Nodes\Items\Items.yaml` 包含 `AlarmGrid`、`AlarmHistoryGrid`、`LoginForm`、`ChangeUserForm`、`UserEditor`、`FilesystemBrowser`、`FileSelectorDialog` 和 `SelectFileDialog` 等条目；名称相近的条目不一定功能相同。 |
| `Scripts` | `ProjectFiles\NetSolution` 包含预定义 C# NetLogic，例如 `AlarmsHistoryExporter.cs`、`DataLoggerExporter.cs`、`ClockLogic.cs`；先查具体用途与依赖。 |
| `Misc`、`StyleSheets`、`Keyboards` | 其他组件、样式与键盘模板；是否适用需按具体需求检查。 |

`Widgets` 的模板还可能依赖其他节点、资源和 `ProjectFiles\NetSolution` 中的脚本。例如上述登录、报警和文件相关条目在该安装中有对应的脚本文件；不能仅复制一个 YAML 节点或 C# 文件就假定组件完整可用。

## 选型、设计和集成

1. 明确目标版本、目标引擎、需求、用户库来源和授权；按名称或功能有针对性地查目标工程、用户库与官方库。记录候选条目、库名、来源、版本、用途、许可及是否找到完整依赖。若版本前三段无法从可靠来源确认，不要把项目声明中的两段 `ProductVersion` 当作完整版本。
2. 查对应库条目的完整定义和目标版本官方帮助，核对类型或实例、依赖节点、图片、NetLogic、模块、动态链接、资源路径、样式、语言、平台和 Web/Native UI 适用性。需要 NetLogic 时仍先检索并阅读 `NetLogic_CheatSheet` 相关主题、完整代码及警告；库脚本是额外候选，不替代该参考顺序。
3. 报警、用户管理、文件选择等组件可能涉及账户权限、路径访问或数据修改。先明确用户意图与权限边界，检查组件实际行为，不为方便而降低权限、添加默认凭据或自动连接设备。
4. 在 Canvas 设计的 `notes`、`binding`、`interaction` 中记录拟用库条目、未知绑定及交互，作为概念占位；Canvas 目前不导入或渲染真实库组件，设计确认也不是组件运行验证。
5. 优先使用目标版本 Studio 的 **Template Libraries** 导入到工作工程，而非手工拼接库内部 YAML。1.8.1.27 官方帮助 `Apply-a-template.html` 说明可以拖入模板，对对象类型选择 **Import as type** 或 **Import as instance**；导入带依赖模板时可按需要选择 **Preserve paths on library elements**。该选项和项目结构须在实际工程中检查，不保证自动解决所有依赖。若无法执行受支持的导入，应明确报告并请用户协助，不声称已导入。
6. 检查导入结果、库引用和依赖；将授权允许的必要资源保留在可编辑工作工程内。分别记录 Studio 加载、运行和交互验证结果；运行须先取得明确授权。验证受影响组件、账户权限和文件访问，并按项目布局规则检查实际视口；未执行的验证明确标注。

Studio 1.8.1.27 帮助 `manage_library_references.html` 说明可在 **Manage library references** 中查看项目使用的条目及其版本、更新或缺失状态。库版本更新、替换与迁移不是本流程的自动操作。
