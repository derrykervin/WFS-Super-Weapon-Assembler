# WFS Super Weapon Assembler v1.0 · Animation Script Library

## 新增内容

v1.0 保留原有动画模式：

- State 插值动画
- Control Point 控制点动画
- JSON Animation Clip Runner

新增：

- WAS 动画脚本库
- WAS → JSON 编译器
- 编译后自动同步到 JSON Runner
- 更明确的按钮命名

## WAS 基础语法

```text
CLIP id=ANIM-WAS-001 name=TEST duration=0.9 from=STATE-A to=STATE-B
GROUP name=LANCE_HEAD parts=PART-001,PART-002,PART-003
MOVE target=LANCE_HEAD from=[0,0,0] to=[0,0,0.55] start=0.08 duration=0.30 ease=easeOutBack
ROTATE target=LANCE_HEAD axis=z angle=120 start=0.12 duration=0.24 ease=easeOutCubic
SLIDE target=PART-001 axis=z distance=0.25 start=0.42 duration=0.18 ease=easeOutQuad
GLOW target=LANCE_HEAD color=blue_violet intensity=0.45 time=0.00
RECOIL target=PART-001 axis=z distance=-0.035 start=0.68 duration=0.08 ease=easeOutQuad
FORM_LOCK state=STATE-02-LANCE time=0.90
```

## 设计目的

玩家写动画脚本，系统自动生成底层 JSON。

```text
WAS 动画脚本
→ 编译
→ animation_clip.json
→ JSON Runner 播放
```

这样可以减少直接写 JSON 带来的问题。
