/**
 * 结算按钮的重复触发保护：同一次手势内的连点 / 键盘重复，以及结算后的短暂冷却期。
 * 结算会立刻推进到下一件拍品，若第二次点击落在「下一件」的同一位置，会误把未拍品判为流拍。
 */
export function createRoundGuard({ cooldownMs = 600, now = () => performance.now() } = {}) {
  let busy = false
  let lastFinishedAt = -Infinity

  return {
    tryEnter() {
      if (busy || now() - lastFinishedAt < cooldownMs) return false
      busy = true
      return true
    },
    release() {
      busy = false
      lastFinishedAt = now()
    },
  }
}
