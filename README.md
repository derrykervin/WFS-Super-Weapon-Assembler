# WFS Super Weapon Assembler

**WFS Super Weapon Assembler** 是一个用于“自制超武器 / 高自由度武器建模 / WAS 动画脚本”的实验性编辑器项目。

当前仓库包含三部分：

```text
1. demo/
   当前系统 Demo 版本，可本地运行。

2. docs/
   建模指令库、操作规范指南、WAS 动画规范指南。

3. examples/
   WMS 建模脚本示例与 WAS 动画脚本示例。
```

## 当前主线

```text
WMS 建模脚本
→ 生成零件 Part
→ Component 部件合成
→ Control Point 控制点动画
→ WAS 动画脚本
→ 编译为底层 Clip JSON
→ 播放 / 导出
```

## 快速运行 Demo

```bash
cd demo/wfs_super_weapon_assembler_v1_2_3
python backend/simple_server.py
```

如果 `python` 不可用：

```bash
py backend/simple_server.py
```

浏览器打开：

```text
http://127.0.0.1:5000
```

建议首次打开或更新后按 `Ctrl + F5` 强制刷新缓存。

## 文档索引

```text
docs/01_modeling_command_library.md        建模指令库
docs/02_modeling_operation_guide.md        建模操作流程指南
docs/03_was_animation_spec.md              WAS 动画脚本规范
docs/04_project_architecture.md            项目结构与路线图
```

## 示例

```text
examples/wms/astral_lance_tip.wms
examples/wms/lance_energy_rail.wms
examples/was/transform_sealed_to_astral_lance.was
```

## 当前版本说明

Demo 基于：

```text
WFS Super Weapon Assembler v1.2.3
```

核心修复：

```text
1. WAS target 支持零件名称和 part_id
2. GROUP parts 支持零件名称
3. ENERGY_RAIL 可编译
4. 主线为 Control Point + WAS
5. State 入口已从主界面删除
```
