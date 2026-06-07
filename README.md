# WFS Super Weapon Assembler 使用规范

本文档不是项目介绍，而是 **WFS Super Weapon Assembler 的使用规范**。  
使用者应按照本文档完成：零件建模、部件合成、控制点动画、WAS 动画脚本编译、工程导出。

---

## 1. 使用前准备

### 1.1 本地运行环境

需要电脑安装 Python。

推荐版本：

```text
Python 3.10+
```

### 1.2 启动方式

进入 Demo 文件夹：

```bash
cd demo/wfs_super_weapon_assembler_v1_2_3
python backend/simple_server.py
```

如果 `python` 无法识别，使用：

```bash
py backend/simple_server.py
```

启动后在浏览器打开：

```text
http://127.0.0.1:5000
```

如果页面显示旧版本，按：

```text
Ctrl + F5
```

强制刷新浏览器缓存。

---

## 2. 推荐使用流程

WFS 当前推荐流程如下：

```text
1. 创建零件 Part
2. 编写 WMS 建模脚本
3. 运行当前零件
4. 调整 Transform
5. 多个零件合成为 Component
6. 创建 Control Point 控制点
7. 绑定零件到 Control Point
8. 编写 WAS 动画脚本
9. 编译 WAS 为动画 Clip
10. 播放 WAS 动画
11. 导出超武器工程
12. 导出 WFSM Super
```

当前版本不推荐使用 State 动画，也不推荐直接手写底层 JSON 动画。  
当前主线是：

```text
Control Point 控制点动画
+
WAS 动画脚本
```

---

## 3. Part 零件使用规范

### 3.1 Part 是什么

Part 是系统中的最小模型单位。

例如：

```text
ASTRAL_LANCE_TIP
LANCE_STABILIZER_FIN
LEFT_LANCE_ENERGY_RAIL
RIGHT_LANCE_ENERGY_RAIL
CORE_SHAFT
```

每个 Part 都应由一段 WMS 建模脚本生成。

### 3.2 创建零件

在左侧 Part 区域输入零件名称，然后点击：

```text
新建零件
```

建议零件名称使用英文大写和下划线：

```text
ASTRAL_LANCE_TIP
LEFT_LANCE_ENERGY_RAIL
RIGHT_LANCE_ENERGY_RAIL
```

不建议使用：

```text
零件1
新零件
abc
```

原因：WAS 动画脚本会通过名称查找目标，规范命名能减少错误。

### 3.3 运行零件脚本

在当前零件 WMS 脚本区写入建模代码，然后点击：

```text
运行当前零件
```

示例：

```text
CREATE_CYLINDER radius=0.075 height=1.42 segments=48
SCALE x=0.82 y=0.82 z=1.0
ADD_RING position=0.00 width=0.060 radius_add=0.040
TAPER top=0.86 bottom=1.04
TWIST angle=10
TURBO_SMOOTH target=all iterations=2 strength=0.10
```

### 3.4 调整 Transform

当前零件可以通过 Transform 面板调整：

```text
位置 X / Y / Z
旋转 X / Y / Z
缩放
```

调整后必须点击：

```text
应用 Transform
```

否则数值不会写入当前零件。

### 3.5 删除零件

选择一个 Part 后点击：

```text
删除零件
```

删除零件会同时从以下结构中移除关联：

```text
Component
Control Point 绑定
当前选择列表
```

---

## 4. WMS 建模脚本使用规范

WMS 全称：

```text
WFS Modeling Script
```

它用于通过代码生成模型。

### 4.1 基础语法

每行一条命令：

```text
COMMAND key=value key=value
```

示例：

```text
CREATE_CYLINDER radius=0.08 height=1.2 segments=32
ADD_RING position=0.45 width=0.05 radius_add=0.02
TAPER top=0.45 bottom=0.90
```

### 4.2 注释

支持：

```text
# 注释
// 注释
```

### 4.3 常用命令

#### CREATE_CYLINDER

创建圆柱。

```text
CREATE_CYLINDER radius=0.08 height=1.2 segments=32
```

适合：

```text
枪管
中轴
柄部
核心柱
```

#### CREATE_BOX

创建盒体。

```text
CREATE_BOX width=0.12 height=0.08 depth=0.5
```

适合：

```text
导轨
机械盒
装甲板
刀片基础体
```

#### CREATE_PLANE

创建平面。

```text
CREATE_PLANE width=0.4 depth=0.7
```

适合：

```text
伞面片
能量面
薄片结构
```

#### SCALE

缩放模型。

```text
SCALE x=1 y=0.8 z=1.2
```

#### MOVE

移动模型。

```text
MOVE x=0 y=0 z=0.3
```

#### TAPER

锥化模型。

```text
TAPER top=0.45 bottom=0.90
```

#### TWIST

扭转模型。

```text
TWIST angle=8
```

#### BEND

弯曲模型。

```text
BEND axis=x angle=12
```

#### ADD_RING

添加环形结构。

```text
ADD_RING position=0.45 width=0.05 radius_add=0.02
```

#### INSET_FACE

内缩面。

```text
INSET_FACE index=0 factor=0.72
```

#### NORMAL_EXTRUDE

沿法线挤出。

```text
NORMAL_EXTRUDE target=face:0 distance=0.08
```

#### TURBO_SMOOTH

平滑模型。

```text
TURBO_SMOOTH target=all iterations=2 strength=0.10
```

### 4.4 建模顺序建议

建议顺序：

```text
1. CREATE 基础体
2. SCALE / MOVE 调整比例
3. TAPER / BEND / TWIST 做大形
4. ADD_RING / ADD_SPIKES 添加结构
5. INSET_FACE / NORMAL_EXTRUDE 做细节
6. TURBO_SMOOTH 平滑
7. Transform 调整摆放位置
8. 合成为 Component
```

---

## 5. Component 部件使用规范

### 5.1 Component 是什么

Component 是由多个 Part 合成的逻辑部件。

例如：

```text
LANCE_HEAD
ENERGY_RAIL_GROUP
UMBRELLA_RIB_GROUP
```

### 5.2 合成 Component

操作流程：

```text
1. 在 Component 部件合成区选择多个 Part
2. 输入部件名称
3. 点击 合成部件
```

### 5.3 Component 命名规范

推荐：

```text
LANCE_HEAD
CORE_HANDLE
ENERGY_RAIL_SET
```

不推荐：

```text
部件1
aaa
test
```

### 5.4 Component 用途

Component 可用于：

```text
1. 组织复杂结构
2. WAS 动画分组
3. 导出工程层级
4. 后续 Unity 插件识别结构
```

---

## 6. Control Point 控制点使用规范

### 6.1 Control Point 是什么

Control Point 是动画驱动点。  
零件绑定到控制点后，控制点移动时，零件会跟随移动。

适合：

```text
枪尖伸缩
导轨滑出
伞骨展开
折叠刀片
机械翼展开
```

### 6.2 创建控制点

操作流程：

```text
1. 选择一个 Part
2. 点击 创建控制点并绑定当前零件
3. 系统创建一个 Control Point
4. 当前零件自动绑定到该 Control Point
```

### 6.3 绑定更多零件

操作流程：

```text
1. 选择已有 Control Point
2. 切换到另一个 Part
3. 点击 把当前零件绑定到选中控制点
```

### 6.4 设置控制点路径

需要设置：

```text
Start 初始位置
Mid 中间位置
End 结束位置
Duration 持续时间
Path Mode 路径模式
```

路径模式建议：

```text
分段直线 Start → Mid → End
```

不要让系统生成复杂绕圈路径。当前动画以机械直线运动为主。

### 6.5 播放控制点动画

点击：

```text
播放 Control Point 动画
```

如果没有动，检查：

```text
1. 是否创建了 Control Point
2. 是否绑定了 Part
3. Start / Mid / End 是否不同
4. duration 是否大于 0
```

---

## 7. WAS 动画脚本使用规范

WAS 全称：

```text
WFS Animation Script
```

WAS 是当前推荐动画创作方式。

### 7.1 WAS 的作用

WAS 用来写动画逻辑，然后系统自动编译成底层 Clip JSON。

流程：

```text
写 WAS
→ 检查 WAS 脚本
→ 编译 WAS 为动画 Clip
→ 播放 WAS 动画
→ 导出底层 Clip JSON
```

### 7.2 基础语法

每行一条命令：

```text
COMMAND key=value key=value
```

示例：

```text
MOVE target=LANCE_HEAD from=[0,0,0] to=[0,0,0.28] start=0.08 duration=0.30 ease=easeOutBack
```

### 7.3 CLIP

定义动画。

```text
CLIP id=ANIM-WAS-002 name=TRANSFORM_SEALED_TO_ASTRAL_LANCE duration=0.90 from=STATE-00-SEALED to=STATE-02-LANCE
```

说明：

```text
id        动画 ID
name      动画名称
duration  动画总时长
from      起始标记
to        结束标记
```

当前版本虽然不使用 State 作为主功能，但 `from` 和 `to` 可以作为动画标记保留。

### 7.4 GROUP

将多个零件组成动画组。

```text
GROUP name=LANCE_HEAD parts=ASTRAL_LANCE_TIP,LANCE_STABILIZER_FIN,LEFT_LANCE_ENERGY_RAIL,RIGHT_LANCE_ENERGY_RAIL
```

GROUP 的作用：

```text
1. 多个零件一起动
2. 避免枪尖单独飞走
3. 减少重复代码
```

### 7.5 MOVE

移动目标。

```text
MOVE target=LANCE_HEAD from=[0,0,0.00] to=[0,0,0.28] start=0.08 duration=0.30 ease=easeOutBack
```

### 7.6 ROTATE

旋转目标。

```text
ROTATE target=LANCE_HEAD axis=z angle=120 start=0.10 duration=0.24 ease=easeOutCubic
```

### 7.7 SCALE

缩放目标。

```text
SCALE target=ASTRAL_LANCE_TIP from=[0.35,0.35,0.65] to=[1,1,1.25] start=0.12 duration=0.20 ease=easeOutBack
```

### 7.8 SLIDE

沿轴滑动。

```text
SLIDE target=LEFT_LANCE_ENERGY_RAIL axis=x distance=-0.035 start=0.30 duration=0.20 ease=easeOutQuad
```

### 7.9 MOVE_CP

移动控制点。

```text
MOVE_CP target=CP_LANCE_TIP from=[0,0,0] to=[0,0,0.5] start=0.1 duration=0.3 ease=easeOutBack
```

### 7.10 GLOW

发光。

```text
GLOW target=ASTRAL_LANCE_TIP color=cyan_blue intensity=1.00 time=0.46
```

### 7.11 ENERGY_RAIL

能量轨发光。

```text
ENERGY_RAIL target=LEFT_LANCE_ENERGY_RAIL,RIGHT_LANCE_ENERGY_RAIL color=blue_violet intensity=1.00 time=0.40
```

### 7.12 RECOIL

后坐 / 回弹。

```text
RECOIL target=LANCE_HEAD axis=z distance=-0.015 start=0.52 duration=0.06 ease=easeOutQuad
```

### 7.13 FORM_LOCK

动画结束标记。

```text
FORM_LOCK state=STATE-02-LANCE time=0.90
```

### 7.14 Ease 缓动

支持：

```text
linear
easeOutQuad
easeOutCubic
easeOutBack
easeInOutQuad
```

推荐：

```text
机械滑出：easeOutCubic
弹出展开：easeOutBack
锁定回弹：easeOutQuad
整体变形：easeInOutQuad
普通移动：linear
```

---

## 8. WAS 完整示例

```text
CLIP id=ANIM-WAS-002 name=TRANSFORM_SEALED_TO_ASTRAL_LANCE duration=0.90 from=STATE-00-SEALED to=STATE-02-LANCE

GROUP name=LANCE_HEAD parts=ASTRAL_LANCE_TIP,LANCE_STABILIZER_FIN,LEFT_LANCE_ENERGY_RAIL,RIGHT_LANCE_ENERGY_RAIL

GLOW target=ASTRAL_LANCE_TIP color=blue_violet intensity=0.40 time=0.00

MOVE target=LANCE_HEAD from=[0,0,0.00] to=[0,0,0.28] start=0.08 duration=0.30 ease=easeOutBack

ROTATE target=LANCE_HEAD axis=z angle=120 start=0.10 duration=0.24 ease=easeOutCubic

ROTATE target=LANCE_STABILIZER_FIN axis=x angle=70 start=0.24 duration=0.18 ease=easeOutQuad

SLIDE target=LEFT_LANCE_ENERGY_RAIL axis=x distance=-0.035 start=0.30 duration=0.20 ease=easeOutQuad
SLIDE target=RIGHT_LANCE_ENERGY_RAIL axis=x distance=0.035 start=0.30 duration=0.20 ease=easeOutQuad

ENERGY_RAIL target=LEFT_LANCE_ENERGY_RAIL,RIGHT_LANCE_ENERGY_RAIL color=blue_violet intensity=1.00 time=0.40

GLOW target=ASTRAL_LANCE_TIP color=cyan_blue intensity=1.00 time=0.46

RECOIL target=LANCE_HEAD axis=z distance=-0.015 start=0.52 duration=0.06 ease=easeOutQuad

FORM_LOCK state=STATE-02-LANCE time=0.90
```

---

## 9. 导出规范

### 9.1 导出超武器工程

点击：

```text
导出超武器工程
```

导出内容包括：

```text
parts
components
controlPoints
compiledWasClip
wasGroups
wasParents
```

### 9.2 导出 WFSM Super

点击：

```text
导出 WFSM Super
```

用于后续 Unity 插件或独立加载器读取。

### 9.3 导出底层 Clip JSON

在 WAS 区点击：

```text
导出底层 Clip JSON
```

该 JSON 是 WAS 编译后的机器执行文件，不建议手写。

---

## 10. 常见问题排查

### 10.1 页面没有更新

按：

```text
Ctrl + F5
```

### 10.2 运行不了本地服务

尝试：

```bash
python backend/simple_server.py
```

或：

```bash
py backend/simple_server.py
```

### 10.3 WAS 播放后模型不动

检查：

```text
1. target 名称是否和 Part 名称一致
2. GROUP parts 是否写对
3. 是否已经点击 编译 WAS 为动画
4. 是否点击 播放 WAS 动画
5. from 和 to 是否不同
6. duration 是否大于 0
```

### 10.4 Control Point 动画不动

检查：

```text
1. 是否创建控制点
2. 是否绑定 Part
3. Start / Mid / End 是否不同
4. 是否点击 保存控制点路径
5. 是否点击 播放 Control Point 动画
```

### 10.5 Transform 不生效

检查：

```text
1. 是否选中 Part
2. 是否修改了数值
3. 是否点击 应用 Transform
```

---

## 11. 不推荐使用的旧流程

当前版本不推荐：

```text
1. 手写底层 JSON 动画
2. 使用 State → State 插值动画
3. 用“新零件1、新零件2”这种名称制作正式动画
```

推荐：

```text
1. 使用规范 Part 名称
2. 使用 GROUP 组织零件
3. 使用 Control Point 做联动
4. 使用 WAS 写动画
5. 让系统自动编译底层 Clip JSON
```

---

## 12. 推荐命名规范

### 12.1 Part

```text
ASTRAL_LANCE_TIP
LANCE_STABILIZER_FIN
LEFT_LANCE_ENERGY_RAIL
RIGHT_LANCE_ENERGY_RAIL
CORE_SHAFT
```

### 12.2 Component

```text
LANCE_HEAD
ENERGY_RAIL_SET
CORE_BODY
```

### 12.3 Control Point

```text
CP_LANCE_TIP
CP_LEFT_RAIL
CP_RIGHT_RAIL
CP_CORE
```

### 12.4 WAS Animation

```text
ANIM-WAS-001
ANIM-WAS-OPEN-UMBRELLA
ANIM-WAS-TRANSFORM-LANCE
```

---

## 13. GitHub 上传后使用建议

GitHub 仓库首页的 README 应该作为使用规范，而不是宣传介绍。  
建议仓库结构：

```text
README.md
docs/
demo/
examples/
scripts/
LICENSE
.gitignore
```

其中：

```text
README.md        当前使用规范
docs/            详细规范
demo/            可运行 Demo
examples/        示例脚本
scripts/         启动脚本
```
