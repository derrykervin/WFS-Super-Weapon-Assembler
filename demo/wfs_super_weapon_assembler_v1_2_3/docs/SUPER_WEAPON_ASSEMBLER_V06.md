# WFS Super Weapon Assembler v0.6

## 目标

让 v0.5 生成的“单个零件”升级为“多零件超武器工程”。

## 新概念

### Part 零件

每个 Part 都有：

- part_id
- name
- script
- mesh
- transform

### Component 部件

多个 Part 可以合成 Component。

### State 形态

State 保存每个 Part 的 transform。

例如：

- closed
- open
- spear
- shield

## 环形阵列

用于伞骨、伞面片、机关环等重复结构。

```text
RADIAL_ARRAY_PART count=12 radius=0.75 axis=z
```

目前在界面中通过按钮执行，不写入 WMS 命令。

## 下一步

v0.7 应加入：

- 时间轴 Animation Track
- 每个 State 之间的插值动画
- Socket 挂点
- Kit 套件编辑器
- Transform 关键帧导出
