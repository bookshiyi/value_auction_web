# 默认游戏配置文件说明

## 文件位置

`src/config/defaultGameConfig.js`

## 作用

该文件定义了网站第一次访问时的默认游戏配置。当用户首次打开网站且本地没有任何缓存时，系统会自动加载这些默认设置。

## 配置内容

### 1. 拍品 (items)

- `id`: 拍品唯一标识
- `name`: 拍品名称
- `startPrice`: 起拍价格

### 2. 竞拍者 (participants)

- `id`: 竞拍者唯一标识
- `name`: 竞拍者姓名
- `avatar`: 头像URL（可为空）
- `budget`: 预算额度（0表示使用全局设置）
- `spent`: 已花费金额
- `wonItemIds`: 已拍下的拍品ID数组

### 3. 游戏设置 (settings)

- `increment`: 单次加价幅度
- `budget`: 每人可用额度
- `currency`: 货币单位（支持文字和emoji）

## 使用方法

### 部署前修改

1. 编辑 `defaultGameConfig.js` 文件
2. 修改拍品列表、竞拍者信息或游戏设置
3. 保存文件并部署

### 注意事项

- 修改后只对新用户（首次访问）生效
- 已有本地缓存的用户不会受到影响
- 建议在测试环境验证配置后再部署到生产环境

## 示例配置

```javascript
export const defaultGameConfig = {
  items: [
    { id: 'item_1', name: '诚实', startPrice: 100 },
    { id: 'item_2', name: '勇敢', startPrice: 150 },
    // 添加更多拍品...
  ],

  participants: [
    { id: 'user_1', name: '张三', avatar: '', budget: 0, spent: 0, wonItemIds: [] },
    { id: 'user_2', name: '李四', avatar: '', budget: 0, spent: 0, wonItemIds: [] },
    // 添加更多竞拍者...
  ],

  settings: {
    increment: 10, // 单次加价幅度
    budget: 1000, // 每人可用额度
    currency: '🪙', // 货币单位
  },
}
```

## 自定义建议

### 拍品设计

- 选择有意义的价值观词汇
- 设置合理的起拍价格
- 数量建议控制在3-8个之间

### 竞拍者设置

- 使用真实的姓名或昵称
- 可以预设一些常见名字
- 数量建议与拍品数量匹配

### 游戏参数

- 加价幅度：建议为总预算的1%-5%
- 总预算：建议为最高起拍价的3-5倍
- 货币单位：可以使用emoji增加趣味性
