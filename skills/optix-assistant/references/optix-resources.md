# FactoryTalk Optix 官方资源渠道参考

本参考文件记录 FactoryTalk Optix 的 5 大官方在线资源渠道，包括 URL、内容类型、搜索策略与访问方式。

## 渠道总览（无固定优先级，根据问题类型自主选择入手）

| 渠道 | 主 URL | 定位 | 登录要求 |
|------|--------|------|----------|
| 在线帮助文档 | https://www.rockwellautomation.com/en-us/docs/factorytalk-optix/current/contents-ditamap.html | 最权威的用户手册 | 否 |
| Knowledge Base | https://support.rockwellautomation.com | 客户常见问题处理知识库 | 部分 |
| Literature Library | https://www.rockwellautomation.com/en-us/support/documentation/literature-library.html | 官方文献库（含部分 Optix 文档） | 否 |
| GitHub 代码仓 | https://github.com/orgs/FactoryTalk-Optix/repositories | 样例应用代码库 | 否 |
| YouTube 视频 | https://www.youtube.com/playlist?list=PL3K_BigUXJ1M1-JpRiwIIhzJUbhwtK3yy | 应用/学习视频 | 否 |

---

## 1. FactoryTalk Optix 官方在线帮助文档（最权威的用户手册）

### URL

- 主入口：`https://www.rockwellautomation.com/en-us/docs/factorytalk-optix/current/contents-ditamap.html`
- 此页面为 DITA Map（文档目录树），列出 FactoryTalk Optix 当前版本的全部文档主题
- URL 路径中包含 `current` 表示始终指向最新版本；如需特定版本可替换 `current` 为版本号
- 文档域名更换提示：旧域名 `factorytalkoptix.help.rockwellautomation.com` 上的文档已逐步迁移至 `www.rockwellautomation.com/en-us/docs/factorytalk-optix/`

### 内容类型

- **NetLogic 编程指南**：C# 脚本开发、API 参考、事件处理、异步编程
- **界面开发**：Panel 设计、控件属性、数据绑定、动画
- **驱动与通讯**：OPC UA、EtherNet/IP、Modbus、第三方协议配置
- **部署与运行时**：Windows 部署、Linux 部署、Docker 容器部署
- **授权管理**：License 配置、激活流程、常见授权错误
- **报警与日志**：Alarm 配置、日志系统、审计追踪
- **用户管理**：用户角色、权限配置、LDAP/AD 集成

### 搜索策略

在线帮助是 DITA Map 结构，浏览方式为文档目录导航：

1. **WebFetch**：`https://www.rockwellautomation.com/en-us/docs/factorytalk-optix/current/contents-ditamap.html` — 获取 DITA Map 完整目录结构，了解全部可用文档主题
2. **WebSearch**：`site:rockwellautomation.com/en-us/docs/factorytalk-optix {关键词}` — 在帮助文档中搜索特定主题
3. **WebSearch**：`FactoryTalk Optix documentation {关键词} site:rockwellautomation.com` — 扩域搜索
4. **WebFetch**：根据 DITA Map 中的子主题 URL，直接获取具体文档内容

### 常见文档子路径模式

- NetLogic C# 编程：`/en-us/docs/factorytalk-optix/current/netlogic/`
- 部署指南：`/en-us/docs/factorytalk-optix/current/deployment/`
- OPC UA 通讯：`/en-us/docs/factorytalk-optix/current/communications/opc-ua/`
- 界面设计：`/en-us/docs/factorytalk-optix/current/user-interface/`
- 授权管理：`/en-us/docs/factorytalk-optix/current/licensing/`

### 注意事项

- `current` 路径始终指向最新发布版本，检索时注意确认文档标注的具体版本号
- DITA Map 为英文版本；部分文档可能有多语言版本
- 文档中的代码示例为官方推荐写法，应完整保留
- 旧域名 `factorytalkoptix.help.rockwellautomation.com` 可能存在重定向，如 WebFetch 遇到旧域名则直接使用新域名地址

---

## 2. Rockwell Automation Knowledge Base（客户常见问题知识库）

### URL

- 主入口：`https://support.rockwellautomation.com`
- KB 文章 URL 模式：`https://support.rockwellautomation.com/app/answers/answer_view/a_id/{article_id}`

### 内容类型

- **Tech Notes（技术笔记）**：针对特定问题的分步解决方案、故障排查步骤
- **Application Notes**：特定应用场景的解决方案
- **FAQ**：常见问题与解答
- **Known Issues**：已知缺陷与临时解决方案
- **Patches**：软件补丁与热修复

### 访问模型

- 部分内容公开可访问（标记为 "Access Levels: Everyone"）
- 完整 KB 访问需要免费 Rockwell Automation 账户
- 高级技术笔记需要 TechConnect 支持合同
- **Optix 相关 KB 文章通常较多为公开可访问**

### 搜索策略

KB 网页界面是 JavaScript 驱动的，不支持简单 URL 查询参数。使用以下方法：

1. **WebSearch**：`site:support.rockwellautomation.com FactoryTalk Optix {关键词}`
2. **WebSearch**：`Rockwell Automation knowledgebase FTOptix {关键词}`
3. **WebSearch**：`Rockwell KB FTOptix {错误信息/错误代码}`
4. **WebFetch**：若找到 KB 文章 URL，直接获取文章内容

### 搜索技巧

- 使用 Optix 的多种名称变体搜索："FactoryTalk Optix"、"FTOptix"、"FT Optix"
- 错误代码搜索：直接用完整错误代码文本搜索
- 按问题类型搜索：deployment / NetLogic / OPC UA / licensing + FTOptix

### 注意事项

- 若 KB 文章需要登录才能查看完整内容，告知用户并保留文章 URL
- 注意 KB 文章的 "Last Modified" 日期，判断是否仍然有效
- KB 文章可能针对特定 Optix 版本，注意检查兼容性说明

---

## 3. Literature Library — 官方文献库

### URL

- 主入口：`https://www.rockwellautomation.com/en-us/support/documentation/literature-library.html`
- PDF 直接链接基础：`https://literature.rockwellautomation.com/idc/groups/literature/documents/`

### 内容类型

- **User Manuals (UM)**：FactoryTalk Optix 用户手册（安装、配置、使用）
- **Reference Manuals (RM)**：详细技术参考
- **Technical Data (TD)**：技术规格数据
- **Installation Instructions (IN)**：安装说明
- **Release Notes**：版本发布说明（新功能、已修复问题、已知问题）

### 搜索策略

1. **WebSearch**：`site:literature.rockwellautomation.com FactoryTalk Optix {关键词}`
2. **WebSearch**：`site:rockwellautomation.com "FTO" OR "FactoryTalk Optix" {文档类型} {关键词}`
3. **WebFetch**：获取 Literature Library 页面，通过产品筛选导航
4. **WebSearch**：按出版号搜索 `"{publication number}" rockwellautomation`（如已知出版号）

### FactoryTalk Optix 相关出版号前缀

| 出版号前缀 | 文档类型 | 示例 |
|-----------|---------|------|
| FTO-UM | 用户手册 | FTO-UM001-EN-P |
| FTO-RM | 参考手册 | FTO-RM002-EN-P |
| FTO-TD | 技术数据 | FTO-TD001-EN-P |
| FTO-IN | 安装说明 | FTO-IN001-EN-P |
| FTO-RN | 发布说明 | FTO-RN001-EN-P |

### PDF URL 模式

```
https://literature.rockwellautomation.com/idc/groups/literature/documents/{type}/{pub_number}_-{lang}-p.pdf
```

其中 {type} 可能为：`user_manuals`、`reference_manuals`、`instructional_materials` 等

### 注意事项

- Literature Library 中的 PDF 文档通常公开可访问，无需登录
- 检查文档版本号和日期，确保使用最新版本
- 部分文档可能有多语言版本（EN/ZH 等），英文为权威版本

---

## 4. Rockwell 官方 Optix GitHub 仓库（样例应用代码库）

### URL

- FactoryTalk Optix 官方组织仓库列表：`https://github.com/orgs/FactoryTalk-Optix/repositories`
- 此页面列出 `FactoryTalk-Optix` 组织下的所有公开仓库，包括示例项目、SDK、工具等
- 单个仓库 URL 模式：`https://github.com/FactoryTalk-Optix/{repo-name}`

### 内容类型

- **示例项目**：完整的 Optix 工程示例，包含 NetLogic 脚本、界面配置
- **代码片段**：特定功能的参考实现代码
- **最佳实践**：官方推荐的架构模式与代码结构
- **样例 Demo**：功能演示项目
- **SDK / 工具**：开发辅助工具和库

### 搜索策略

1. **WebFetch**：`https://github.com/orgs/FactoryTalk-Optix/repositories` — 获取完整仓库列表，浏览所有可用仓库
2. **WebSearch**：`site:github.com/FactoryTalk-Optix {关键词}` — 在官方组织中搜索特定内容
3. **WebSearch**：`FactoryTalk Optix GitHub samples {关键词}` — 扩域搜索
4. **WebFetch**：直接获取具体仓库的 README.md 和代码文件（.cs、.json 等）

### 检索重点

- 仓库的 README.md 通常包含使用说明和前提条件
- 搜索 `site:github.com/FactoryTalk-Optix NetLogic` 获取 NetLogic 相关示例
- 搜索 `site:github.com/FactoryTalk-Optix "OPC UA" OR "WebSocket"` 获取通讯相关示例
- 注意仓库的 License 信息（通常为 Rockwell 官方许可证）

### 注意事项

- `FactoryTalk-Optix` 是 Rockwell 官方 Optix 产品线的 GitHub 组织，可信任其内容
- GitHub 仓库中的代码示例为官方发布，可作为权威参考
- 但代码示例可能针对特定 Optix 版本，注意检查兼容性
- 示例代码通常以英文注释为主，保留原版不翻译
- 仓库可能不包含所有功能的示例，部分功能需依赖在线帮助文档

---

## 5. Rockwell Automation YouTube 官方 Optix 教学视频

### URL

- FactoryTalk Optix 官方播放列表：`https://www.youtube.com/playlist?list=PL3K_BigUXJ1M1-JpRiwIIhzJUbhwtK3yy`
- 此播放列表为 Rockwell Automation 官方频道下专注于 FactoryTalk Optix 的视频合集
- 主频道：`https://www.youtube.com/@RockwellAutomationInc`（通用频道入口，Optix 相关视频已收录至上述播放列表）

### 内容类型

- **功能介绍视频**：新功能概览、产品介绍
- **实操演示视频**：分步操作演示（部署、配置、编程）
- **教学系列视频**：从入门到进阶的系列教程
- **网络研讨会录制**：技术深入讲解

### 搜索策略

1. **WebFetch**：`https://www.youtube.com/playlist?list=PL3K_BigUXJ1M1-JpRiwIIhzJUbhwtK3yy` — 获取播放列表中的全部视频标题和描述
2. **WebSearch**：`site:youtube.com "FactoryTalk Optix" Rockwell Automation {关键词}` — 在 YouTube 上搜索 Optix 相关视频
3. **WebSearch**：`Rockwell Automation Optix tutorial {关键词}` — 扩域搜索
4. **WebFetch**：获取具体视频页面，提取视频描述、章节标记和关键信息

### 使用规则

- YouTube 视频作为补充参考来源，操作步骤需与在线帮助/KB 交叉验证
- 在输出中的引用格式：`[序号] YouTube Optix 播放列表 | 具体视频链接 | 视频标题 | 发布日期`

### 注意事项

- YouTube 视频内容可能随 Optix 版本更新而过时
- 视频标题和描述是可检索的主要文本信息
- WebFetch 可能无法获取视频内的语音内容，依赖视频描述和章节标记
- 视频作为补充参考时，需明确标注其为「可视化操作参考」而非权威步骤来源

---

## 通用检索注意事项

### 版本兼容性

FactoryTalk Optix 有多个版本（如 2.0、2.05、2.10、2.15 等），不同版本功能可能有差异：
- 检索时注意记录每个来源标注的适用版本
- 若用户未提及版本，默认搜索最新版本文档
- 跨版本差异需在「三、风险提示」中明确标注

### Optix 名称变体

Rockwell 对该产品使用过多种名称，搜索时需覆盖所有变体：
- "FactoryTalk Optix"
- "FTOptix"（无空格）
- "FT Optix"（带空格缩写）
- "Optix"（简短形式，需搭配 Rockwell 或 FactoryTalk 以避免歧义）

### 第三方内容排除

严格排除以下来源：
- 个人技术博客（CSDN、博客园、知乎个人文章等）
- 非官方论坛帖子
- 第三方教程网站
- 个人 GitHub 仓库（非 Rockwell 官方组织）
- 第三方视频频道

### WebFetch 重定向处理

若 WebFetch 报告重定向到不同域名，立即用新 URL 发起新的 WebFetch 请求。常见情况：
- `rockwellautomation.com` 旧页面路径 → 可能重定向至新版文档路径
- 如遇到 `https://factorytalkoptix.help.rockwellautomation.com/` 旧域名，应直接使用新域名 `https://www.rockwellautomation.com/en-us/docs/factorytalk-optix/current/` 下的文档地址
