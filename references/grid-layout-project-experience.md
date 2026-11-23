# GridLayout 行列配置经验

## 状态与范围

- **状态**：用户已确认本案例为已验证经验（2026-11-23）。
- **版本**：FactoryTalk Optix Studio 1.8.1.27；目标项目 UI 模块版本 22.0。
- **验证范围**：用户确认本工程的 Studio 设计画面中两张卡片正常并排。修正后的视口尺寸未记录；Runtime、不同视口及其他版本未验证。

## 问题与处理

Canvas 第 2 版生成的设备监控画面中，`GridLayout` 的 `Columns` 被写成单一字符串 `"1fr;1fr"`，`Rows` 写成 `"1fr"`。用户提供的 75% Studio 设计画面显示，下方卡片未按预期并排。

本机 Studio 1.8.1.27 安装文件的以下官方实例中，`Columns` 和 `Rows` 均按一维字符串数组保存：

- `Files/Libraries/Widgets/Nodes/Types/Types.yaml`：`Details` 网格。
- `Files/Libraries/Keyboards/Nodes/Types/Types.yaml`：`Key Layout` 网格。

参照该版本实例，将本工程的行列配置调整为：

```yaml
- Name: Columns
  Type: BaseDataVariableType
  DataType: String
  ValueRank: OneDimension
  ArrayDimensions: [0]
  Value: ["1fr","1fr"]
- Name: Rows
  Type: BaseDataVariableType
  DataType: String
  ValueRank: OneDimension
  ArrayDimensions: [0]
  Value: ["1fr"]
```

修改后重新打开 Studio，用户确认两张卡片正常并排。该结果支持本案例中的处理方式，不证明它是所有类似问题的唯一原因，也不保证其他版本采用相同格式。

## 后续使用

为目标版本生成 GridLayout 时，先核对该版本官方示例或 Studio 保存的 YAML，避免将帮助文档中以分号展示的列配置直接当作 YAML 标量。还需检查网格尺寸、子项尺寸和对齐、单元格占位及文本截断；跨行跨列时核对目标版本的 `GridLayoutProperties`，不要猜测命名空间或索引。Studio 打开和 YAML 可解析不能代替实际画面验证。
