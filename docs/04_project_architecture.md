# 项目结构与路线图

## 1. 当前仓库结构

```text
WFS-Super-Weapon-Assembler-GitHub-Repo/
├── README.md
├── LICENSE
├── .gitignore
├── demo/
│   └── wfs_super_weapon_assembler_v1_2_3/
├── docs/
│   ├── 01_modeling_command_library.md
│   ├── 02_modeling_operation_guide.md
│   ├── 03_was_animation_spec.md
│   └── 04_project_architecture.md
├── examples/
│   ├── wms/
│   └── was/
└── scripts/
```

## 2. 主线模块

```text
WMS 脚本 → Mesh → Part
Part 多选 → Component
Control Point 控制点 → WAS 动画脚本 → 底层 Clip JSON
```

## 3. 路线图

### v1.3

```text
1. WAS 编译器继续完善
2. HINGE 铰链命令实现
3. STAGGER 错峰命令实现
4. Control Point 可视化轨迹
```

### v1.4

```text
1. 非均匀 scale 支持
2. Component 真实层级 Transform
3. PARENT / FOLLOW 编译实现
4. WAS 错误定位到行号
```

### v1.5

```text
1. 材料实例与磨损系统接入
2. UV 实例与清晰度系统接入
3. 审核导出 manifest
```

### v2.0

```text
1. Unity 插件读取 WFSM
2. Unity 中重建 Mesh / Material / Animation
3. Steam Cloud 武器包同步流程
```

## 4. GitHub 上传命令

```bash
git init
git add .
git commit -m "Initial commit: WFS Super Weapon Assembler demo and docs"
git branch -M main
git remote add origin https://github.com/YOUR_NAME/WFS-Super-Weapon-Assembler.git
git push -u origin main
```
