---
name: ft-optix-netlogic-coding
description: 'Use for FactoryTalk Optix and FT Optix NetLogic coding, including BaseNetLogic, Project.Current, InformationModel, ResourceUri, OPC UA, Runtime/DesignTime NetLogic, and when suggesting code for the NetLogic_CheatSheet repo or the official Rockwell Optix docs.'
user-invocable: true
---

# FactoryTalk Optix NetLogic Coding

Use this skill when writing, reviewing, or suggesting code for FactoryTalk Optix projects that involve NetLogic, including BaseNetLogic, Project.Current, InformationModel, ResourceUri, OPC UA interactions, Runtime/DesignTime NetLogic patterns, and related topics. This skill is especially relevant when contributing to the NetLogic_CheatSheet repository or referencing the official Rockwell documentation for Optix.

## Primary sources
- 优先参考用户明确提供的目标工程或已验证工作副本；不依赖作者电脑上的私有项目或固定路径。
- 官方参考仓库：[NetLogic_CheatSheet](https://github.com/FactoryTalk-Optix/NetLogic_CheatSheet)，离线副本由用户按下述说明另行获取。
- Reference commit and update policy: [Offline reference guide](../../references/README.md)
- Official documentation root: https://www.rockwellautomation.com/en-us/docs/factorytalk-optix/current/contents-ditamap.html

## Reference files
- [NetLogic basics](./references/netlogic-basics.md)
- [Project and node access](./references/node-access.md)
- [ResourceUri and variables](./references/resource-uri-and-variables.md)
- [OPC UA and runtime patterns](./references/opcua-and-runtime.md)
- [Source map](./references/source-map.md)
- [FeaturesDemo2 UI project patterns](../../references/features-demo2-ui-patterns.md)
- [Minimal static UI baseline](../../references/mini-project-ui-baseline.md)

## When to use
- The project references `FTOptix.Core.Net` or other `FTOptix.*` assemblies.
- The code uses `BaseNetLogic`, `Project.Current`, `InformationModel`, `ResourceUri`, `IUANode`, `IUAVariable`, or `OPCUAClient`.
- The task involves Optix NetLogic patterns, UI bindings, variables, sessions, OPC UA, alarms, recipes, databases, or runtime/design-time logic.

## Procedure
1. Confirm the target project and Optix version by checking its project declaration and `FTOptix.*` dependencies.
2. **For a NetLogic problem, first search the relevant topic in the official [NetLogic_CheatSheet](https://github.com/FactoryTalk-Optix/NetLogic_CheatSheet) reference and read its complete example and warnings before designing a solution.** Use the pinned local copy at `references/NetLogic_CheatSheet` when available; do not load the entire repository.
3. If the CheatSheet does not provide enough end-to-end project context, then consult the official [OptixEdge_WizardApp](https://github.com/FactoryTalk-Optix/OptixEdge_WizardApp), preferably its pinned local read-only copy at `references/OptixEdge_WizardApp`. Treat it as a large OptixEdge-specific application, not a generic template; do not copy device, driver, MQTT, OPC UA, module, or security configuration blindly.
4. Optix reference compatibility uses the first three version components (Major.Minor.Patch): when these match, the reference project may be used even if the fourth build component differs (for example, 1.8.1.21 and 1.8.1.27). A matching triplet permits reference use; it does not guarantee every API, module, or feature is available.
5. Keep both reference repositories unchanged. Do not open, build, migrate, or run the reference originals; adapt only in a separate working copy outside `references`.
6. Inspect the user's target project and dependencies before adapting a pattern. Validate API behavior, attributes, and specific module/feature availability against the target version's official Rockwell documentation; examples are implementation evidence, not the API authority.
7. When suggesting code, keep it aligned with Optix idioms such as `BaseNetLogic`, `ResourceUri`, `Project.Current.Get`, `LogicObject.GetVariable`, `PeriodicTask`, and `ExportMethod`.
8. When creating a new project outside Studio, also verify the `NetSolution` scaffolding and managed `:Net` dependencies, because CLI-created projects can be incomplete for runtime NetLogic.
9. If a snippet is low-level, experimental, or version-sensitive, call that out explicitly.

## UI generation learnings

生成项目优先采用 HorizontalLayout/VerticalLayout（目标工程中核对 RowLayout/ColumnLayout 类型）、ScaleLayout、GridLayout，具体规则见 [布局与缩放经验](../../references/features-demo2-ui-patterns.md)。默认外层 ScaleLayout 使用 Fit 并缩放字体、内层行列或网格排布；不同宽高比允许居中留白而非变形铺满。必须验证设计尺寸、同宽高比其他尺寸及不同宽高比；行列布局、Wrap 或 fr 本身不保证整页比例一致，未经运行不得宣称全分辨率适配完成。

For UI YAML generation, read [FeaturesDemo2 UI project patterns](../../references/features-demo2-ui-patterns.md) and the relevant source pages before editing. Trace inherited templates, file includes, aliases, methods, resources and translations rather than copying a visible control in isolation; for example, MyMotorWidget needs its BaseCard type and a valid MotorWidgetAlias target. Keep the official reference clone unchanged, generate in a separate project, remap project-specific IDs and namespaces, and distinguish source-level checks from Studio/Runtime and screenshot validation.

用户截图和对照仅保存在原工作区，不随公开仓库上传；在其他环境中需要用户另行提供。截图可辅助外观判断，不能作为测量后的 YAML 坐标或交互证据。例如 RelativePosition 使用行列布局、边距和 gap，Aliases 需要真实的目标模型，不能只复制截图显示值。

For simple static UI, first read the [minimal UI baseline](../../references/mini-project-ui-baseline.md). In that project, Label HorizontalAlignment/VerticalAlignment use 2 for Center, while TextHorizontalAlignment/TextVerticalAlignment use 1; keep the two enum families distinct and verify them against target-version help. A static project without NetLogic modules does not need NetSolution scaffolding merely to display a centered Label; apply NetLogic scaffolding requirements only when adding or using NetLogic.

## Evolution loop
- Treat repeated use as a signal to refine this skill.
- When a pattern proves useful more than once, add it to the reference files or style guidance.
- When a suggestion is wrong, brittle, or too generic, revise the skill so the next answer is more specific.
- Keep changes small and Optix-specific; do not generalize the skill into a broad C# or generic AI coding policy.
- Prefer updating examples, reference priorities, and Optix rules based on actual project usage.

## Memory-backed learning
- Use persistent user memory to store durable Optix habits, preferred patterns, and repeated corrections.
- Read and reuse the saved memory before answering if the note exists.
- When the same Optix pattern appears again, update the memory note first, then refine the skill text if needed.
- Keep the memory note short and practical so it stays useful across chats.

## Reference priorities
- For NetLogic solution discovery: **first [NetLogic_CheatSheet](https://github.com/FactoryTalk-Optix/NetLogic_CheatSheet)**; second, when more application context is needed, [OptixEdge_WizardApp](https://github.com/FactoryTalk-Optix/OptixEdge_WizardApp).
- Before adapting any example: inspect the user's target project and its dependencies; the existing project determines compatibility and local conventions.
- For authoritative API behavior, supported properties, and version compatibility: official Rockwell documentation takes precedence over examples in either repository.
- For UI-only work, continue to use the current target project and the [FeaturesDemo2 UI patterns](../../references/features-demo2-ui-patterns.md) as appropriate; the NetLogic source order does not replace UI-specific research.

## NetLogic YAML rules
- 使用目标工程的原生 Optix YAML 风格：Name、Type、Children、Id、DataType、Value 等键，避免发明 JSON 风格的替代结构。
- Under `Nodes/NetLogic/NetLogic.yaml`, define each logic as `- Name: MyLogic` and `Type: NetLogic`.
- Treat `NetLogic node name == C# file stem == public class name` as the default binding rule. Example: `TemperaturePublisher` node maps to `ProjectFiles/NetSolution/TemperaturePublisher.cs` and `public class TemperaturePublisher : BaseNetLogic`.
- 不要仅为绑定 C# 类型而添加 Class 字符串子节点，除非目标工程已经使用这种自定义模式；优先沿用标准的命名映射。
- If the NetLogic exposes callable methods, represent them as child entries with `Class: Method` and `Name: MethodName`.
- If the NetLogic needs configuration or local state, store them as child variables under the NetLogic node or under `Model`, following the existing project pattern.
- Ensure the project root YAML includes `- File: NetLogic/NetLogic.yaml` so the logic folder is actually part of the information model.

## External development rules
- Expect `ProjectFiles/NetSolution` to contain an SDK-style `.csproj`; a `.sln` is also needed for reliable export/build workflows.
- When a project was created from the Studio CLI, verify managed dependencies such as `FTOptix.Core.Net`, `FTOptix.NetLogic`, `FTOptix.UI.Net`, and related `:Net` modules before trusting exported runtime behavior.
- When generating a runnable sample project, prefer model variables with explicit names for UI binding and keep NetLogic lifecycle simple: resolve variables in `Start()`, update them with `PeriodicTask` or `LongRunningTask`, and dispose resources in `Stop()`.

## 可复用的 NetLogic 模式
- Use `LogicObject.GetVariable("ChildVar")` for variables declared as children under the NetLogic node.
- Use `Project.Current.Get("Path/To/Node")` or `Project.Current.GetVariable("Path/To/Var")` for shared model variables.
- For sample simulation logic, a `PeriodicTask` that updates values every second is an idiomatic baseline.
- For exportable helper logics, keep user-tunable paths, booleans, ports, and pointers as node children so they can be edited from Optix UI and inspected in the model.

## Core Optix topics to lean on
- NetLogic lifecycle and method visibility
- Accessing project nodes and variables
- ResourceUri handling
- OPC UA reading, writing, and methods
- Runtime tags and designtime tags import
- Sessions, aliases, and dynamic links
- UI helpers, dialogs, events, and datagrids
- Databases, logging, alarms, trends, recipes, and reports

## Style guidance
- Prefer practical Optix examples over generic C# patterns.
- Favor project-safe APIs and public documentation when possible.
- Use the cheat sheet repo to match the idioms already used in Optix examples.
- Evolve the skill from real Optix usage by promoting repeated, successful patterns into the reference files or guidance.
- Treat the memory note as the durable source of habit learning for this skill.
