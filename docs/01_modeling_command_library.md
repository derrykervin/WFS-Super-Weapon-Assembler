# WMS 建模指令库规范

WMS 全称建议定义为：

```text
WFS Modeling Script
```

它用于用代码生成武器零件模型。WMS 的定位是：

```text
程序化建模为主
手动调整为辅
最后导出工程 JSON / WFSM
```

## 1. 基础语法

每一行是一条命令：

```text
COMMAND key=value key=value
```

示例：

```text
CREATE_CYLINDER radius=0.08 height=1.2 segments=32
ADD_RING position=0.45 width=0.05 radius_add=0.02
TAPER top=0.85 bottom=1.05
```

规则：

```text
1. 每行一个命令
2. 命令建议大写
3. 参数使用 key=value
4. 数组使用 [x,y,z]
5. 注释使用 # 或 //
```

## 2. 基础体命令

### CREATE_CYLINDER

```text
CREATE_CYLINDER radius=0.08 height=1.2 segments=32
```

适合：枪管、枪柄、中轴、能量核心柱。

### CREATE_BOX

```text
CREATE_BOX width=0.12 height=0.08 depth=0.5
```

适合：导轨、刀片基础块、机械盒、装甲板。

### CREATE_PLANE

```text
CREATE_PLANE width=0.4 depth=0.7
```

适合：伞面片、能量面、轻薄护甲片。

## 3. Transform 命令

```text
MOVE x=0 y=0 z=0.3
SCALE x=1 y=0.8 z=1.2
ROTATE x=0 y=0 z=45
```

## 4. 形变命令

```text
TAPER top=0.45 bottom=0.90
TWIST angle=8
BEND axis=x angle=18
```

适合：枪尖、刀刃、锥形推进器、伞骨、弧形刀片、机械翼。

## 5. 结构添加命令

```text
ADD_RING position=0.45 width=0.05 radius_add=0.02
ADD_SPIKES end=front count=6 length=0.12 radius=0.02
```

## 6. 面编辑命令

```text
INSET_FACE index=0 factor=0.72
NORMAL_EXTRUDE target=face:0 distance=0.08
EXTRUDE_FACE index=0 distance=0.1
SCALE_FACE index=0 factor=0.8
```

## 7. 点 / 边 / 面目标编辑

```text
MOVE_VERTEX index=3 x=0.1 y=0 z=0.2
MOVE_TARGET target=vertex:1 x=0 y=0.1 z=0
MOVE_TARGET target=edge:2 x=0 y=0 z=0.05
MOVE_TARGET target=face:0 x=0 y=0 z=0.1
SCALE_TARGET target=face:0 factor=0.8
```

## 8. 高级修改器

```text
TURBO_SMOOTH target=all iterations=1 strength=0.12
SUBDIVIDE_FACE index=0
NOISE target=all amount=0.006 seed=18
```

## 9. 阵列与镜像

```text
MIRROR axis=x
ARRAY count=4 offsetX=0.1 offsetY=0 offsetZ=0
RADIAL_ARRAY_PART target=PART-001 count=12 radius=0.75 axis=z
```

## 10. 推荐建模流程

```text
1. 先用 CREATE_CYLINDER / CREATE_BOX / CREATE_PLANE 创建基础体
2. 用 SCALE / MOVE 调整比例
3. 用 TAPER / BEND / TWIST 做大形
4. 用 ADD_RING / ADD_SPIKES 增加结构
5. 用 INSET_FACE / NORMAL_EXTRUDE 做细节
6. 用 TURBO_SMOOTH 平滑
7. 用 NOISE 做非完全规则感
8. 复制或环形阵列成复杂部件
9. 合成为 Component
10. 导出工程
```

## 11. 星枪枪尖示例

```text
CREATE_CYLINDER radius=0.075 height=1.42 segments=48
SCALE x=0.82 y=0.82 z=1.0
ADD_RING position=-0.58 width=0.055 radius_add=0.028
ADD_RING position=-0.28 width=0.035 radius_add=0.018
ADD_RING position=0.00 width=0.060 radius_add=0.040
ADD_RING position=0.28 width=0.035 radius_add=0.018
ADD_RING position=0.58 width=0.055 radius_add=0.028
TAPER top=0.86 bottom=1.04
TWIST angle=10
INSET_FACE index=0 factor=0.72
NORMAL_EXTRUDE target=face:0 distance=0.10
TURBO_SMOOTH target=all iterations=2 strength=0.10
```
