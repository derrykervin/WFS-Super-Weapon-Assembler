# WFS Super Weapon Assembler v0.7 · Animation Track

## 新增功能

v0.7 在 v0.6.5 的基础上加入第一版动画模块：

- Animation Track 动画模块
- From State / To State
- duration 动画时长
- 从两个 State 自动生成动画
- 播放动画
- 停止动画
- 时间轴滑块预览
- 导出 animations 数据

## 使用方式

1. 先制作零件或载入机关伞示例。
2. 保存一个 State，例如 `closed`。
3. 调整零件或 Component 的 Transform。
4. 保存另一个 State，例如 `open`。
5. 在 Animation Track 面板选择：
   - From State = closed
   - To State = open
   - duration = 1.5
6. 点击“生成动画”。
7. 点击“播放动画”。

## 数据结构

```json
{
  "animation_id": "ANIM-XXXX",
  "name": "open_umbrella",
  "from_state": "closed",
  "to_state": "open",
  "duration": 1.5,
  "tracks": [
    {
      "target_type": "part",
      "target_id": "PART-XXX",
      "property": "transform",
      "keyframes": [
        {"time": 0, "transform": {}},
        {"time": 1.5, "transform": {}}
      ]
    }
  ]
}
```

## 当前限制

- 目前是 Transform 插值动画，不是骨骼动画。
- 还没有曲线编辑器。
- 还没有粒子 VFX 触发点。
- 还没有声音 SFX 触发点。
- 还没有 Unity Animator Controller 导出。
