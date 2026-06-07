# v1.2 无 State 主线修复版

## 修复内容

### 1. 修复当前零件 Transform 按钮

修复以下按钮无效的问题：

```text
应用 Transform
删除零件
```

原因：v1.1.3 重写 init() 时漏掉了这两个按钮绑定。

### 2. 删除 State 功能入口

用户当前不需要 State 功能，因此 v1.2 从主界面删除：

```text
保存形态
加载形态
State 形态管理面板
State 插值动画入口
```

State 数据结构仍然保留在工程内部，用于兼容旧工程，但不作为主功能展示。

## 当前主线

```text
零件代码建模
Component 合成
Control Point 控制点动画
WAS 动画脚本
JSON 作为 WAS 底层 Clip 导出
```
