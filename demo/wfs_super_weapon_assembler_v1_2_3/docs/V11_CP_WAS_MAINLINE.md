# WFS Super Weapon Assembler v1.1 · Control Point + WAS 主线版

## 方向调整

v1.1 不再把以下内容作为主要动画创作模式：

- State → State 插值动画
- 直接手写 JSON Animation Clip

它们被降级为底层/兼容能力。

## 主要发展方向

### 1. Control Point 控制点动画

用于机械联动：

```text
控制点移动
→ 绑定零件跟随
→ 适合滑轨、伸缩、机关伞、折叠结构
```

### 2. WAS 动画脚本

用于代码创作动画：

```text
WAS 脚本
→ 编译成底层 Clip JSON
→ 播放
→ 导出
```

## 为什么取消直接 JSON 创作入口？

直接写 JSON 太底层，容易出现：

- 上面动了下面没动；
- 零件没有父子联动；
- 动画僵硬；
- 重复代码太多；
- 玩家不知道该控制哪些 Part。

WAS 负责给玩家写，JSON 负责给机器执行。

## 界面变化

保留：

- Control Point 控制点动画
- WAS 动画脚本库

隐藏/降级：

- State 动画面板
- 直接 JSON 动画编辑器

## 推荐流程

1. 用 Control Point 做联动机构。
2. 用 WAS 写动作顺序。
3. 编译 WAS 为底层 Clip JSON。
4. 播放 WAS 动画。
5. 导出底层 Clip JSON 或超武器工程。
