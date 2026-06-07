# WFS Super Weapon Assembler v1.2.3 · 超武器多零件装配器

这是在 WFS Code Modeler v0.5 基础上扩展出来的“超武器装配器”原型。

## 本版重点

v0.5 只能生成一个零件。  
v0.6 支持一个工程中管理多个零件脚本，并把这些零件组合成部件、形态和超武器工程。

## 新增核心功能

- 多零件 Part 管理
- 每个零件拥有独立 WMS 建模脚本
- 运行当前零件脚本生成 Mesh
- 复制零件
- RADIAL_ARRAY_PART：环形阵列复制当前零件
- Transform 面板：位置 / 旋转 / 缩放
- Component 部件合成
- State 形态管理
  - closed
  - open
  - spear
  - shield
  - custom
- 每个 State 保存所有零件 Transform
- 加载 State 后恢复零件位置、旋转、缩放
- WebGL 预览全部零件
- 导出：
  - super_weapon_project.json
  - simplified_wfsm_super_weapon.json

## 运行方式

```bash
python backend/simple_server.py
```

然后打开：

```text
http://127.0.0.1:5000
```

## 制作类似机关伞的流程

1. 新建“中轴”零件，写 WMS 脚本生成圆柱轴。
2. 新建“伞骨”零件，写 WMS 脚本生成细长弯曲结构。
3. 使用 RADIAL_ARRAY_PART 复制伞骨 12 或 16 份。
4. 新建“伞面片”零件，写 WMS 脚本生成弯曲面片。
5. 使用 RADIAL_ARRAY_PART 复制伞面片。
6. 新建“握把”“锁定环”“枪尖”等零件。
7. 选择多个零件合成 Component。
8. 创建 closed / open / spear 等 State。
9. 在不同 State 下调整零件 Transform 并保存。
10. 导出 super_weapon_project.json。

## 当前限制

- 还没有时间轴动画，只是 State 形态保存。
- 还没有骨骼系统。
- 还没有真实焊接融合。
- 还没有 UV / 材料 / 审核系统。
- 目前主要解决“多个代码生成零件如何组合成超武器工程”的问题。


## v0.7 新增：Animation Track 动画模块

本版加入第一版动画系统：

```text
State A
→ Transform 插值
State B
```

支持：

- 从两个 State 自动生成动画；
- 播放 / 停止；
- 时间轴拖动预览；
- 导出 animations 数据；
- 机关伞示例会自动生成 closed / open 两个形态，方便直接测试动画。


## v0.7.1 新增：同步伞形闭合

解决 v0.7 中 closed/open 不统一的问题。

新增按钮：

```text
同步伞形闭合
```

它会重新生成统一的 `closed` 和 `open`：

- 伞骨统一围绕 Z 轴收拢/展开；
- 伞面片统一围绕 Z 轴收拢/展开；
- 中轴、枪尖、握把保持稳定；
- 动画看起来更像机关伞展开，而不是零件漂浮。


## v0.8 新增：Control Point 控制点动画

这版新增控制点动画系统：

```text
模型零件
→ 绑定到控制点
→ 控制点沿 Start / Mid / End 路径移动
→ 零件跟随控制点移动
```

路径默认是分段直线，不会自动绕圈。  
这比单纯 State 插值更适合机关伞、折叠结构、伸缩结构。


## v0.9 新增：JSON Animation Clip Runner

保留原有动画模式：

```text
State → State 动画
Control Point 控制点动画
```

新增 JSON timeline 动画：

```text
animation_clip.json
→ timeline
→ action
→ target
→ duration
→ easing
```

支持直接用 JSON 控制 Part / Component / ControlPoint。


## v1.0 新增：Animation Script Library

新增 WAS 动画脚本库：

```text
动画脚本
→ 编译成 JSON
→ JSON Runner 播放
```

按钮也更明确：

- 载入动画脚本示例
- 解析动画脚本
- 编译脚本为 JSON
- 播放编译后的 JSON 动画
- 停止动画播放
- 导出编译后的 JSON


## v1.1 方向调整：Control Point + WAS 主线

v1.1 不再把 State 插值动画和直接手写 JSON 作为主要动画创作方式。

主要保留和发展：

```text
Control Point 控制点动画
WAS 动画脚本
```

JSON 仍然存在，但作为 WAS 编译后的底层 Clip 输出，不建议玩家直接手写。


## v1.1.1

修复浏览器控制台 `Unexpected token 'if'` 语法错误。


## v1.1.2

完整修复 JS 语法错误，并通过 `node --check` 检查。


## v1.1.3

修复按钮不存在时 onclick 绑定导致页面中断的问题，并通过 node --check 检查。


## v1.2

修复 `应用 Transform` / `删除零件` 按钮无效问题，并从主界面删除 State 功能入口。


## v1.2.1

修复删除 State 界面后，renderLists 仍访问 stateList 导致的 innerHTML 报错。


## v1.2.2

修复 WAS 动画播放无反应与停止播放时报 `jsonTimelineSlider.value` 空对象错误。


## v1.2.3

修复 WAS 使用零件名称作为 target 时无法播放的问题，并补充 ENERGY_RAIL 编译支持。
