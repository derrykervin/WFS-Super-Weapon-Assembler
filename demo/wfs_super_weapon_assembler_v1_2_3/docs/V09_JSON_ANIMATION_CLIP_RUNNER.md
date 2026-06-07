# WFS Super Weapon Assembler v0.9 · JSON Animation Clip Runner

## 目标

v0.9 保留现有动画模式：

- State → State 插值动画
- Control Point 控制点动画

同时新增：

- JSON Animation Clip Runner

## JSON 动画是什么？

JSON 动画是一张 timeline 动作表：

```json
{
  "clip_id": "ANIM-JSON-001",
  "duration": 1.2,
  "timeline": [
    {
      "time": 0.1,
      "action": "TRANSFORM",
      "target": "PART-001",
      "from": {
        "position": [0,0,0],
        "rotation": [0,0,0],
        "scale": [1,1,1]
      },
      "to": {
        "position": [0,0.4,0.2],
        "rotation": [0,0,90],
        "scale": [1.1,1.1,1.1]
      },
      "duration": 0.5,
      "easing": "easeOutCubic"
    }
  ]
}
```

## 支持 action

- TRANSFORM
- MOVE_SCALE
- MOVE_ROTATE_SCALE
- ROTATE
- MICRO_RECOIL
- GLOW
- CORE_GLOW
- ENERGY_RAIL_ON
- TIP_EMISSION_ON
- FORM_LOCK
- MOVE_CONTROL_POINT

## 支持 easing

- linear
- easeOutQuad
- easeOutCubic
- easeOutBack
- easeInOutQuad

## 使用流程

1. 在 JSON Animation Clip Runner 中粘贴 JSON。
2. 点击“检查 JSON”。
3. 点击“播放 JSON 动画”。
4. 也可以拖动 JSON 时间轴预览。
