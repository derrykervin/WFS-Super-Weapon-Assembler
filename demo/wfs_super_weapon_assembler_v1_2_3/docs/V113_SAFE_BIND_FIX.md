# v1.1.3 空按钮绑定修复版

## 修复内容

修复 v1.1.2 页面报错：

```text
Cannot set properties of null (setting 'onclick')
```

原因：界面隐藏了 State / JSON 手写入口后，app.js 仍然尝试给不存在的按钮绑定 onclick。

## 解决方式

重写初始化函数 `init()`，所有按钮都使用安全绑定：

```js
safeBind("btnXXX", "click", handler);
```

按钮不存在时自动跳过，不会中断页面加载。

## 主线方向不变

- Control Point 控制点动画
- WAS 动画脚本
- JSON 只作为底层 Clip 预览和导出
