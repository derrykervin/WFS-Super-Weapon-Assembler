# v1.2.2 WAS 播放与停止修复版

## 修复内容

### 1. 修复停止 WAS 动画时报错

旧版 `stopJsonClip()` 仍然访问已删除/隐藏的 JSON 时间轴：

```js
$("jsonTimelineSlider").value = 0;
```

v1.2.2 改为存在才访问。

### 2. 修复播放 WAS 动画无反应

WAS 播放不再依赖 JSON 编辑器或 JSON 时间轴 DOM。

现在流程：

```text
WAS 脚本
→ compileWasToJson()
→ state.compiledWasClip
→ playClipObjectDirect(clip)
→ updateJsonClipPlayback()
```

JSON Runner 仍作为底层执行器存在，但不需要手写 JSON 面板。
