export const defaultGameConfig = {
  // 默认拍品
  items: [
    { id: 'item_1', name: '诚实', startPrice: 100 },
    { id: 'item_2', name: '勇敢', startPrice: 150 },
    { id: 'item_3', name: '善良', startPrice: 120 },
    { id: 'item_4', name: '智慧', startPrice: 200 },
    { id: 'item_5', name: '坚持', startPrice: 180 },
  ],
  
  // 默认竞拍者
  participants: [
    { id: 'user_1', name: '张三', avatar: '', budget: 0, spent: 0, wonItemIds: [] },
    { id: 'user_2', name: '李四', avatar: '', budget: 0, spent: 0, wonItemIds: [] },
    { id: 'user_3', name: '王五', avatar: '', budget: 0, spent: 0, wonItemIds: [] },
    { id: 'user_4', name: '赵六', avatar: '', budget: 0, spent: 0, wonItemIds: [] },
  ],
  
  // 默认游戏设置
  settings: {
    increment: 10,      // 单次加价幅度
    budget: 1000,       // 每人可用额度
    currency: '🪙',     // 货币单位
  }
}
