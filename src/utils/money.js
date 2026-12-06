import { DEFAULT_CURRENCY } from '@/domain/auction'

/** 统一金额展示：`100 🪙`。 */
export function formatMoney(amount, currency = DEFAULT_CURRENCY) {
  return `${Number(amount) || 0} ${currency || DEFAULT_CURRENCY}`
}
