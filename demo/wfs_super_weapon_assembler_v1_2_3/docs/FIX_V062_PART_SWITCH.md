# v0.6.2 零件切换修复说明

## 问题

v0.6 / v0.6.1 中，Part 列表点击后虽然能高亮，但脚本编辑区和 Transform 面板有时不会同步到新零件，表现为“切换零件不可用”。

## 原因

旧版使用内联 onclick 事件，并且 renderLists 会重新生成 DOM，状态刷新和脚本框刷新不稳定。

## 修复

v0.6.2 改为：

- 使用 addEventListener 绑定 Part 卡片点击事件；
- 新增 selectPartById(id, multi)；
- 每次切换零件时强制同步：
  - selectedPartId
  - selectedPartIds
  - scriptEditor
  - Transform 输入框
  - 当前视口高亮
  - 日志提示

## 使用方式

单击 Part：切换当前零件。  
Shift + 单击 Part：多选零件，用于合成部件。
