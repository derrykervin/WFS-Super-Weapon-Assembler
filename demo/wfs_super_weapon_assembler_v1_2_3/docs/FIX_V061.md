# v0.6.1 修复说明

## 修复 1：恢复 v0.5 进阶命令库

v0.6 装配器原本只保留了基础命令，导致以下命令无法运行：

```text
INSET_FACE
NORMAL_EXTRUDE
TURBO_SMOOTH
MOVE_TARGET
SCALE_TARGET
NOISE
SUBDIVIDE_FACE
DELETE_FACE
ARRAY
MOVE_VERTEX
```

v0.6.1 已全部恢复。

## 修复 2：支持参数续行

现在下面两种写法都可以：

```text
CREATE_CYLINDER radius=0.075 height=1.42 segments=48
```

也可以写成：

```text
CREATE_CYLINDER radius=0.075 height=1.42
segments=48
```

系统会自动把 `segments=48` 拼接到上一条命令。

## 支持的进阶命令示例

```text
INSET_FACE index=0 factor=0.72
NORMAL_EXTRUDE target=face:0 distance=0.10
TURBO_SMOOTH target=all iterations=2 strength=0.12
NOISE target=vertices:0,2,4 amount=0.01 seed=7
MOVE_TARGET target=edge:2 x=0 y=0 z=0.05
SCALE_TARGET target=face:1 factor=0.8
```
