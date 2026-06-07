# v1.2.1 无 State DOM 残留修复版

## 修复内容

v1.2 删除了 State 主界面入口，但 `renderLists()` 里仍然尝试渲染：

```js
$("stateList").innerHTML = "";
```

由于页面里已经没有 `stateList`，浏览器报错：

```text
Cannot set properties of null (setting 'innerHTML')
```

v1.2.1 修复：

- stateList 不存在时跳过渲染；
- animationList 不存在时跳过渲染；
- jsonActionList 不存在时跳过渲染；
- fromStateSelect / toStateSelect 不存在时跳过刷新；
- 保持主线：Control Point + WAS；
- State 仅作为旧数据兼容，不再显示入口。
