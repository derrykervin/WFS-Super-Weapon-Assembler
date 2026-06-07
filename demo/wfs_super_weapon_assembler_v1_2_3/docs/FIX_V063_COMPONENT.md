# v0.6.3 部件合成修复说明

## 修复内容

### 1. 加入 Part 勾选框

旧版本依赖 Shift + 点击多选，容易导致实际只选中一个零件。

v0.6.3 在 Part 卡片左侧加入 checkbox：

- 勾选多个零件
- 点击“合成部件”
- 系统会用勾选零件生成 Component

### 2. Component 现在有内容

旧版本 Component 只是保存 part_ids。

v0.6.3 会生成：

```json
{
  "component_id": "...",
  "part_ids": [],
  "source_parts": [],
  "mesh": {
    "vertices": [],
    "faces": [],
    "normals": []
  },
  "stats": {
    "vertex_count": 0,
    "face_count": 0
  }
}
```

### 3. Component 列表显示详细信息

会显示：

- 来源零件数量
- 合并后顶点数
- 合并后面数
- 来源零件名称
- 统一磨损预览

## 使用方法

1. 在 Part 列表勾选两个或更多零件。
2. 输入部件名称。
3. 点击“合成部件”。
4. 在 Component 列表查看合成结果。
