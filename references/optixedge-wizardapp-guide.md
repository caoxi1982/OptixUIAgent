# OptixEdge_WizardApp：完整应用级参考

## 来源与边界

- 官方仓库：[FactoryTalk-Optix/OptixEdge_WizardApp](https://github.com/FactoryTalk-Optix/OptixEdge_WizardApp)
- 本地只读副本：[OptixEdge_WizardApp](./OptixEdge_WizardApp/)
- 参考提交：`3836bd02e6dec4680e5f02a442e694086a64de6d`（main，2026-11-12）。
- 仓库 README 标注 WizardApp 1.2.2.29、FTOptix 1.8.1.21；项目声明 ProductVersion 为 1.8。Optix 版本兼容按前三段比较；本机 Studio 1.8.1.27 与其前三段一致，因此可用该项目作参考，第四段 build 不要求相同。
- 三段一致不保证每项 API、模块或功能均可用；落地前仍需根据目标工程依赖和目标版本官方帮助核对具体能力。
- 项目声明记录 24,609 个节点，包含 NetLogic、多个通信驱动、OPC UA、MQTT、DataLogger 和 WebUI 等模块。规模较大，按问题定位文件和调用关系，不要默认读取整个仓库。
- 许可文件为 MIT；复制或分发受许可文本约束，必须保留版权和许可声明。仓库 README 表示不允许 forks 和 pull requests，因此仅作为本地只读参考，不要复制/发布其完整源码或尝试贡献上游。
- README 明确示例不应原样用于生产。尚未在本机 Studio 中打开、迁移、构建或运行此参考项目。

## 在 NetLogic 工作中的位置

**先查 NetLogic_CheatSheet，再按需查本项目。** CheatSheet 用来先找聚焦的 API/模式示例及其警告；当需要理解真实完整工程里的模块、模型节点、NetLogic 调用者、UI 和配置如何协同时，再从此项目沿引用关系阅读。

可用于研究的应用背景（来自仓库 README 和项目声明）包括 OptixEdge 网关配置、OPC UA、MQTT、通信驱动及 Web dashboard。它们是本应用的功能，不代表一般 NetLogic 都需要这些模块，也不代表适用于目标设备或用户需求。

建议检查顺序：

1. 在 CheatSheet 搜索目标主题，阅读完整代码和 README 警告，记录参考提交。
2. 如果仍缺少集成背景，在此项目搜索相关 NetLogic 类、`Nodes/NetLogic/NetLogic.yaml` 声明和调用它的模型/UI 节点；同时检查项目模块与 `ProjectFiles/NetSolution` 依赖。
3. 把观察到的模式与用户目标工程及其 Studio 版本比较；不要复制项目 GUID、NamespaceIndex、NodeId、路径、设备配置、凭据或网络端点。
4. API 合法性、属性含义及版本支持以目标版本 Rockwell 官方帮助为准；在 `references` 外的独立工作副本中修改，并通过 Studio/Runtime 验证。

本说明只记录仓库元数据和首轮结构检查，不构成对其全部代码的审计，也不声称该参考工程已在 Studio 1.8.1.27 验证。
