# 价值观拍卖会（主持端）

线下「价值观拍卖会」的辅助网页：主持人配置拍品与竞拍者，逐件主持加价、结算成交或流拍，最后展示每位参与者的花费、出价记录与讨论话题。纯前端，数据保存在浏览器 `localStorage`。

## 流程

1. `/` 欢迎页：设置拍品、竞拍者、加价幅度与总额度，然后「开始」。
2. `/items` 拍品总览 → `/rules` 竞拍规则 → `/auction` 逐件竞拍。
3. 每件拍品点「结束本轮」结算；全部结束后进入 `/summary` 汇总与讨论话题。

## 竞拍规则

- 每人有一个总额度；能否继续加价按「总额度 − 已花费 − 本轮出价」计算，而画面上的「余额」展示的是已结算余额（不含本轮出价，结算后才变化）。
- 加价幅度固定；剩余额度不足一个幅度时，按剩余额度出价。
- 最高价低于起拍价（或无人出价）则流拍；并列最高价时本轮最早出价者成交。
- 点头像可让某位竞拍者本轮暂停加价，但**不影响其已出价与结算结果**。
- 「结束本轮」带 0.6 秒防连点保护，双击不会把下一件误判为流拍。
- 内容高于视口时页面可滚动；换页或进入下一件拍品时会自动回到顶部，底部按钮始终可达。

## 本地运行

需要 Node `^22.12.0 || ^24.0.0 || >=26.0.0`（与 Vitest 5 的要求一致）。

```sh
npm install
npm run dev        # 开发服务器
npm run build      # 生产构建
npm run test       # Vitest 单测（结算/预算/汇总/旧缓存迁移）
npm run lint         # 只检查
npm run lint:fix     # 自动修复
npm run format       # 格式化
npm run format:check # 格式检查
```

## 数据与配置

- 默认拍品 / 竞拍者 / 设置：`src/config/defaultGameConfig.js`，说明见 `src/config/README.md`。
- 运行时数据保存在 `localStorage` 的 `auction_store_v1`；旧版（三数组结果）会自动迁移。
- 修改默认配置只对新访客生效；已有缓存可在浏览器控制台执行
  `localStorage.removeItem('auction_store_v1')` 后刷新。

## 结构

```
src/
  domain/        # 纯领域逻辑（结算、预算、汇总、旧缓存迁移），有单测
  stores/        # Pinia store：状态、持久化、动作
  router/        # 5 条路由 + 兜底重定向
  composables/   # 主题
  components/    # SettingsModal / BidBar / BidAmount
  views/         # Welcome / ItemsList / Rules / Auction / Summary
  utils/         # 金额格式化、结算防连点
```
