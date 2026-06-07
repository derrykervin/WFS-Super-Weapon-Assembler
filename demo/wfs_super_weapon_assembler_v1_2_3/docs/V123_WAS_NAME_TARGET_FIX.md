# v1.2.3 WAS 名称目标修复版

## 修复内容

用户 WAS 中写的是零件名称：

```text
ASTRAL_LANCE_TIP
LANCE_STABILIZER_FIN
LEFT_LANCE_ENERGY_RAIL
RIGHT_LANCE_ENERGY_RAIL
```

旧版只按 `part_id` 查找目标，例如：

```text
PART-xxxx
```

因此动画编译后播放时找不到目标，表现为“播放了但模型不动”。

## v1.2.3 新增

### 1. WAS target 支持零件名称

现在以下写法都可以：

```text
target=PART-xxxx
target=ASTRAL_LANCE_TIP
target=中轴
```

系统会按顺序查找：

```text
part_id
exact name
normalized name
component_id
component name
control_point_id
control_point name
```

### 2. GROUP parts 支持零件名称

```text
GROUP name=LANCE_HEAD parts=ASTRAL_LANCE_TIP,LANCE_STABILIZER_FIN
```

会自动解析成真实 part_id。

### 3. ENERGY_RAIL 支持编译

```text
ENERGY_RAIL target=LEFT_LANCE_ENERGY_RAIL,RIGHT_LANCE_ENERGY_RAIL color=blue_violet intensity=1.00 time=0.40
```

会编译成：

```json
{
  "action": "ENERGY_RAIL_ON"
}
```

## 注意

零件名称必须和 Part 列表中的名称一致，或者下划线规范化后一致。
