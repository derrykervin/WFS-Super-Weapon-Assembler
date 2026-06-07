# WFS 建模操作规范指南

## 1. 总体流程

```text
购买材料
→ 生成材料实例
→ 使用材料制作零件 Part
→ 多个零件合成部件 Component
→ 绑定 UV / 材质实例
→ 设置控制点 Control Point
→ 编写 WAS 动画
→ 编译底层 Clip JSON
→ 导出超武器工程
→ 审核 / 加密 / 打包
```

## 2. 材料实例

```json
{
  "material_id": "MAT-XXXXX",
  "type": "Dark Iron",
  "rarity": "Epic",
  "wear": 0.1825,
  "owner_uid": "USER-001",
  "status": "AVAILABLE"
}
```

材料字段：

```text
material_id  材料编号
type         材料类型
rarity       稀有度
wear         磨损度，越低越好
owner_uid    绑定玩家
status       是否可用
```

## 3. 零件 Part

```json
{
  "part_id": "PART-XXXXX",
  "name": "ASTRAL_LANCE_TIP",
  "script": "CREATE_CYLINDER ...",
  "mesh": {},
  "material_id": "MAT-XXXXX",
  "transform": {"x":0,"y":0,"z":0,"rx":0,"ry":0,"rz":0,"scale":1}
}
```

命名建议：

```text
ASTRAL_LANCE_TIP
LANCE_STABILIZER_FIN
LEFT_LANCE_ENERGY_RAIL
RIGHT_LANCE_ENERGY_RAIL
CORE_SHAFT
```

## 4. Component 部件

```json
{
  "component_id": "COMP-XXXXX",
  "name": "LANCE_HEAD",
  "part_ids": ["PART-001", "PART-002"],
  "unified_wear": 0.21
}
```

Component 用途：逻辑组织、统一 Transform、动画分组、导出结构层级、WAS target 引用。

## 5. 多零件磨损统一算法建议

```text
unified_wear = average(wear_i) + fusion_penalty
fusion_penalty = min(0.03, 0.005 * (part_count - 1))
```

更完整可以使用：

```text
unified_wear = weighted_average(wear_i, area_i)
```

## 6. UV / 贴图实例

```json
{
  "uv_id": "UV-XXXXX",
  "resolution": "2K",
  "rarity": "Rare",
  "wear": 0.12,
  "owner_uid": "USER-001"
}
```

UV 的磨损度影响贴图清晰度、划痕强度、颜色饱和度、法线细节、反光质量。

## 7. Control Point 控制点

```json
{
  "control_point_id": "CP-001",
  "name": "CP_LANCE_TIP",
  "position": {"x":0,"y":0,"z":0},
  "bound_parts": [
    {"part_id":"PART-001", "offset":{"x":0,"y":0,"z":0}}
  ]
}
```

控制点移动时，绑定零件跟随移动。适合机械联动。

## 8. WAS 动画流程

```text
写 WAS
→ 检查 WAS
→ 编译 WAS 为底层 Clip JSON
→ 播放 WAS 动画
→ 导出 Clip JSON
```

## 9. 导出工程结构建议

```json
{
  "format": "WFS_SUPER_WEAPON_PROJECT",
  "version": "1.2.3",
  "parts": [],
  "components": [],
  "controlPoints": [],
  "compiledWasClip": {},
  "materialsUsed": [],
  "uvsUsed": []
}
```

## 10. 审核与打包流程

```text
玩家提交工程
→ 后台读取工程 JSON
→ 校验材料编号
→ 校验 UV 编号
→ 校验模型复杂度
→ 校验动画是否合法
→ 删除已消耗材料实例
→ 生成武器编号
→ 拆分模型层 / 数据层 / 动画层 / 特效层
→ 加密打包 ZIP
→ 玩家下载或 Steam Cloud 同步
```
