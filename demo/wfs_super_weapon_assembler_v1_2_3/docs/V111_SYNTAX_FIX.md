# v1.1.1 语法修复版

## 修复内容

v1.1 中因为隐藏 JSON 手写入口后，部分 `validateJsonClip()` 调用被自动替换进了 `else if` 结构中，导致浏览器报：

```text
Uncaught SyntaxError: Unexpected token 'if'
```

v1.1.1 修复了该问题。

## 当前主线保持不变

主要动画创作模式仍然是：

```text
Control Point 控制点动画
WAS 动画脚本
```

JSON 仍然只作为 WAS 编译后的底层 Clip 预览与导出，不作为主要手写入口。
