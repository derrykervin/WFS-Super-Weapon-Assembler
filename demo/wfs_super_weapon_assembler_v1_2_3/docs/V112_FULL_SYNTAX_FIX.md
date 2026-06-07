# v1.1.2 完整语法修复版

## 修复内容

修复 v1.1 / v1.1.1 中由隐藏 JSON 入口导致的 JS 语法错误：

```text
Uncaught SyntaxError: Unexpected token 'if'
```

具体修复：

- 修复 `const clip=if(...)` 非法语法；
- 让 `playJsonClip()` 在 JSON 编辑器被隐藏时不再报错；
- WAS 播放改为直接播放编译后的 Clip；
- 使用 `node --check` 检查 app.js 语法通过后再打包。

## 主线不变

动画主线仍然是：

```text
Control Point 控制点动画
WAS 动画脚本
```

JSON 仅作为底层 Clip 预览和导出。
