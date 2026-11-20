# Source Map

## Local cheat sheet repository
Repository: https://github.com/FactoryTalk-Optix/NetLogic_CheatSheet.git
离线副本由用户按 [参考资料说明](../../../references/README.md) 手动获取，不随公开仓库发布。
Provenance, reference commit, topic links and update workflow: [Offline reference guide](../../../references/README.md)

Search only the relevant pages, then read the full examples and warnings. Keep the reference repository unchanged; adapt selected examples in the target project. This repository does not replace official product documentation, and some examples use non-public or unsupported APIs.

Use this repo for:
- NetLogic overview and lifecycle
- Accessing project nodes
- Variables, aliases, ResourceUri, dynamic links
- OPC UA patterns and companion specifications
- UI patterns such as dialogs, events, datagrids, colors, and animations
- Databases, alarms, trends, recipes, reports, and serial port examples
- Advanced low-level features like node manipulation and OPC/UA observers

## Official Rockwell documentation
Root: https://www.rockwellautomation.com/en-us/docs/factorytalk-optix/current/contents-ditamap.html

Use the official docs for:
- Authoritative API behavior
- Version-specific details
- Features not covered in the cheat sheet repo
- Safety and support boundaries for low-level or experimental APIs

## Complete UI project reference

Official source: https://github.com/FactoryTalk-Optix/FeaturesDemo2.git
离线工程由用户按 [参考资料说明](../../../references/README.md) 手动获取，不随公开仓库发布。
Evidence-linked UI patterns, version baseline and screenshot guidance: [FeaturesDemo2 UI project patterns](../../../references/features-demo2-ui-patterns.md)

Use this project for page shells, PanelLoader navigation, reusable Alias-based widgets, layout containers, styles, resources, DataGrid and Trend configuration. Read inherited types and referenced model/resources with the selected page. 原工作区曾对照源码及用户截图；截图不公开，也不代表 Agent 已独立编译和运行此参考工程。

## Review order
1. Current workspace code
2. NetLogic_CheatSheet repo examples
3. Official Rockwell documentation
