/**
 * 拍卖领域纯逻辑：不依赖 Vue / Pinia / 浏览器，便于单元测试。
 */

const DEFAULT_CURRENCY = '🪙'

export function createId(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}_${Date.now().toString(36)}`
}

export function indexById(records) {
  // 无原型对象：避免 id 为 __proto__ 时意外读到 Object.prototype。
  const map = Object.create(null)
  for (const record of records) map[record.id] = record
  return map
}

/** 把任意来源的本轮出价归一为 { participantId: 数字金额>0 }。 */
export function normalizeBids(rawBids) {
  const bids = {}
  if (!rawBids || typeof rawBids !== 'object' || Array.isArray(rawBids)) return bids
  for (const [participantId, rawAmount] of Object.entries(rawBids)) {
    if (!participantId || participantId === '__proto__') continue
    const amount = Number(rawAmount)
    if (Number.isFinite(amount) && amount > 0) bids[participantId] = amount
  }
  return bids
}

/** 可用于下一次加价的余额（已扣除本轮出价）。 */
export function availableBudget(budget, spent, committed = 0) {
  return Math.max(0, (Number(budget) || 0) - (Number(spent) || 0) - (Number(committed) || 0))
}

/** 已结算后的余额（不含本轮未结算出价）。 */
export function settledBalance(budget, spent) {
  return availableBudget(budget, spent)
}

/**
 * 依据本轮出价快照判定拍品结果。
 * 规则（与重构前一致）：严格最高价者成交；并列时先出价者成交；
 * 最高价低于起拍价或无人出价则流拍。胜者数据缺失时按流拍兜底。
 */
export function resolveItemResult(item, bids, participantsById) {
  const snapshot = { ...(bids || {}) }
  let winnerId = null
  let amount = 0
  for (const [participantId, rawAmount] of Object.entries(snapshot)) {
    const bidAmount = Number(rawAmount) || 0
    if (bidAmount > amount) {
      amount = bidAmount
      winnerId = participantId
    }
  }

  const startPrice = Number(item?.startPrice) || 0
  const winnerExists = winnerId !== null && Object.hasOwn(participantsById, winnerId)
  if (!winnerExists || amount <= 0 || amount < startPrice) {
    return { status: 'unsold', bids: snapshot }
  }
  return { status: 'sold', bids: snapshot, winnerId, amount }
}

/**
 * 汇总每位竞拍者的出价记录（只包含出价大于 0 的拍品，与重构前一致）。
 */
export function buildParticipantSummaries(items, participants, resultsByItemId) {
  const itemNames = new Map(items.map((item) => [item.id, item.name]))
  const entries = Object.entries(resultsByItemId || {})

  return participants.map((participant) => ({
    id: participant.id,
    name: participant.name,
    spent: participant.spent || 0,
    bidItems: entries.flatMap(([itemId, result]) => {
      const bidAmount = Number(result?.bids?.[participant.id]) || 0
      if (bidAmount <= 0) return []
      const won = result?.status === 'sold' && result.winnerId === participant.id
      return [{ id: itemId, name: itemNames.get(itemId) || itemId, bidAmount, won }]
    }),
  }))
}

function normalizeItemResult(result) {
  if (!result || typeof result !== 'object') return null
  const bids = result.bids && typeof result.bids === 'object' ? { ...result.bids } : {}
  if (result.status === 'sold' && typeof result.winnerId === 'string') {
    return {
      status: 'sold',
      winnerId: result.winnerId,
      amount: Number(result.amount) || 0,
      bids,
    }
  }
  return { status: 'unsold', bids }
}

function normalizeResultsByItemId(rawByItemId) {
  const byItemId = {}
  for (const [itemId, rawResult] of Object.entries(rawByItemId)) {
    if (!itemId || itemId === '__proto__') continue
    const result = normalizeItemResult(rawResult)
    if (result) byItemId[itemId] = result
  }
  return byItemId
}

/**
 * 把旧版三数组结果（soldRecords / unsoldItemIds / itemBidRecords）迁移为
 * 以 itemId 为唯一键的结果表。旧缓存里的成交记录优先于流拍标记。
 */
export function migrateResults(rawResults) {
  if (!rawResults || typeof rawResults !== 'object') return { byItemId: {} }
  if (
    rawResults.byItemId &&
    typeof rawResults.byItemId === 'object' &&
    Object.keys(rawResults.byItemId).length > 0
  ) {
    return { byItemId: normalizeResultsByItemId(rawResults.byItemId) }
  }

  const byItemId = {}
  const isUnsafeItemId = (itemId) => typeof itemId !== 'string' || !itemId || itemId === '__proto__'

  const bidRecords = Array.isArray(rawResults.itemBidRecords) ? rawResults.itemBidRecords : []
  for (const record of bidRecords) {
    if (!record || isUnsafeItemId(record.itemId)) continue
    byItemId[record.itemId] = { status: 'unsold', bids: { ...(record.bids || {}) } }
  }

  const soldRecords = Array.isArray(rawResults.soldRecords) ? rawResults.soldRecords : []
  for (const record of soldRecords) {
    if (!record || isUnsafeItemId(record.itemId)) continue
    const normalized = normalizeItemResult({
      status: 'sold',
      winnerId: record.winnerId,
      amount: record.amount,
      bids: byItemId[record.itemId]?.bids || {},
    })
    if (normalized) byItemId[record.itemId] = normalized
  }

  const unsoldItemIds = Array.isArray(rawResults.unsoldItemIds) ? rawResults.unsoldItemIds : []
  for (const itemId of unsoldItemIds) {
    if (isUnsafeItemId(itemId)) continue
    if (!Object.hasOwn(byItemId, itemId)) byItemId[itemId] = { status: 'unsold', bids: {} }
    else if (byItemId[itemId].status !== 'sold') byItemId[itemId].status = 'unsold'
  }

  return { byItemId }
}

export { DEFAULT_CURRENCY }
