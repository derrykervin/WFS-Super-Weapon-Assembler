# WAS 动画脚本规范

WAS 全称：

```text
WFS Animation Script
```

定位：

```text
给玩家写动画逻辑
给系统编译为底层 animation_clip.json
```

## 1. 基础语法

```text
COMMAND key=value key=value
```

数组：

```text
[x,y,z]
```

多个对象：

```text
PART-A,PART-B,PART-C
```

注释：

```text
# 注释
// 注释
```

## 2. CLIP

```text
CLIP id=ANIM-WAS-001 name=TRANSFORM_SEALED_TO_ASTRAL_LANCE duration=0.90 from=STATE-00-SEALED to=STATE-02-LANCE
```

## 3. GROUP

```text
GROUP name=LANCE_HEAD parts=ASTRAL_LANCE_TIP,LANCE_STABILIZER_FIN,LEFT_LANCE_ENERGY_RAIL,RIGHT_LANCE_ENERGY_RAIL
```

用途：让多个零件一起移动、旋转、发光，避免“上面动了下面不动”。

## 4. MOVE

```text
MOVE target=LANCE_HEAD from=[0,0,0.00] to=[0,0,0.28] start=0.08 duration=0.30 ease=easeOutBack
```

## 5. ROTATE

```text
ROTATE target=LANCE_HEAD axis=z angle=120 start=0.10 duration=0.24 ease=easeOutCubic
```

## 6. SCALE

```text
SCALE target=ASTRAL_LANCE_TIP from=[0.35,0.35,0.65] to=[1,1,1.25] start=0.12 duration=0.20 ease=easeOutBack
```

## 7. SLIDE

```text
SLIDE target=LEFT_LANCE_ENERGY_RAIL axis=x distance=-0.035 start=0.30 duration=0.20 ease=easeOutQuad
```

## 8. MOVE_CP / MOVE_CONTROL_POINT

```text
MOVE_CP target=CP_LANCE_TIP from=[0,0,0] to=[0,0,0.5] start=0.1 duration=0.3 ease=easeOutBack
```

控制点会带着绑定零件走。

## 9. GLOW

```text
GLOW target=ASTRAL_LANCE_TIP color=cyan_blue intensity=1.00 time=0.46
```

## 10. ENERGY_RAIL

```text
ENERGY_RAIL target=LEFT_LANCE_ENERGY_RAIL,RIGHT_LANCE_ENERGY_RAIL color=blue_violet intensity=1.00 time=0.40
```

## 11. RECOIL

```text
RECOIL target=LANCE_HEAD axis=z distance=-0.015 start=0.52 duration=0.06 ease=easeOutQuad
```

## 12. FORM_LOCK

```text
FORM_LOCK state=STATE-02-LANCE time=0.90
```

即使 State 不作为主线功能，FORM_LOCK 仍然可以作为结果标记。

## 13. 当前支持的 Ease

```text
linear
easeOutQuad
easeOutCubic
easeOutBack
easeInOutQuad
```

## 14. 当前版本已支持

```text
CLIP
GROUP
MOVE
ROTATE
SCALE
SLIDE
MOVE_CP
MOVE_CONTROL_POINT
GLOW
ENERGY_RAIL
RECOIL
FORM_LOCK
```

## 15. 后续预留

```text
PARENT
FOLLOW
HINGE
ROTATE_AROUND
STAGGER
SEQUENCE
SHAKE
SPRING
OVERSHOOT
```

## 16. 星枪变形完整示例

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
