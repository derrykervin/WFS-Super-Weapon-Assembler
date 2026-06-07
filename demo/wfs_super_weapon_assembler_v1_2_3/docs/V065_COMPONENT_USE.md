# v0.6.5 Component 使用说明

## 合成后怎么用？

v0.6.5 开始，Component 不只是列表记录，而是可以作为整体使用。

## 使用流程

1. 在 Component 列表里点击一个部件。
2. 右侧“选中部件 Transform”会显示该部件的位置、旋转、缩放。
3. 修改数值。
4. 点击“应用部件 Transform”。
5. 该部件的所有来源零件会作为一个整体移动、旋转、缩放。

## 新增功能

- 选中 Component
- Component Transform
- 选中来源零件
- 拆散部件
- State 保存 Component Transform
- 导出时保留 Component transform

## 注意

当前版本的 Component 仍然是“逻辑合成 + 合并预览 mesh”。

它不会删除原始零件，也不会执行真正布尔融合。  
这是为了方便之后做动画、形态和套件绑定。
