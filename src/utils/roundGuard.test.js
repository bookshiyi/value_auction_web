import { describe, expect, it } from 'vitest'

import { createRoundGuard } from './roundGuard'

describe('createRoundGuard', () => {
  it('首次触发放行，冷却期内再次触发被拒绝', () => {
    let time = 1000
    const guard = createRoundGuard({ cooldownMs: 600, now: () => time })

    expect(guard.tryEnter()).toBe(true)
    guard.release()
    time += 200
    expect(guard.tryEnter()).toBe(false)
    time += 500
    expect(guard.tryEnter()).toBe(true)
  })

  it('上一次尚未 release 时，任何再次触发都被拒绝', () => {
    const guard = createRoundGuard({ now: () => 0 })
    expect(guard.tryEnter()).toBe(true)
    expect(guard.tryEnter()).toBe(false)
    guard.release()
  })

  it('冷却结束后可以正常结算下一件', () => {
    let time = 0
    const guard = createRoundGuard({ cooldownMs: 600, now: () => time })
    guard.tryEnter()
    guard.release()
    time = 601
    expect(guard.tryEnter()).toBe(true)
  })
})
