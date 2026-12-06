<script setup>
import { computed, onMounted, ref } from 'vue'
import { useAuctionStore } from '@/stores/auction'
import draggable from 'vuedraggable'

const emit = defineEmits(['close'])
const store = useAuctionStore()
const panel = ref(null)

onMounted(() => panel.value?.focus())

const increment = computed({
  get: () => store.settings.increment,
  set: (value) => store.setIncrement(value),
})
const budget = computed({
  get: () => store.settings.budget,
  set: (value) => store.setBudget(value),
})
const currency = computed({
  get: () => store.settings.currency,
  set: (value) => store.setCurrency(value),
})
</script>

<template>
  <div class="overlay" @click.self="emit('close')" @keydown.esc="emit('close')">
    <div
      ref="panel"
      class="panel"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      tabindex="-1"
    >
      <div class="header">
        <h2 id="settings-title">游戏设置</h2>
        <button class="close" aria-label="关闭设置" @click="emit('close')">✖</button>
      </div>
      <div class="section">
        <h3>1. 拍品 <span class="drag-hint">拖拽调整顺序</span></h3>
        <div class="rows">
          <draggable :list="store.items" item-key="id" handle=".drag-handle" class="draggable-list">
            <template #item="{ element: item }">
              <div class="row">
                <div class="drag-handle">⋮⋮</div>
                <input v-model="item.name" aria-label="拍品名称" placeholder="词条" />
                <input
                  v-model.number="item.startPrice"
                  type="number"
                  min="0"
                  aria-label="起拍价"
                  placeholder="起拍价"
                />
                <button class="btn btn-danger btn-sm" @click="store.removeItem(item.id)">
                  删除
                </button>
              </div>
            </template>
          </draggable>
          <button class="btn btn-secondary btn-sm" @click="store.addItem">➕ 添加拍品</button>
        </div>
      </div>
      <div class="section">
        <h3>2. 竞拍者 <span class="drag-hint">拖拽调整顺序</span></h3>
        <div class="rows">
          <draggable
            :list="store.participants"
            item-key="id"
            handle=".drag-handle"
            class="draggable-list"
          >
            <template #item="{ element: participant }">
              <div class="row row--participants">
                <div class="drag-handle">⋮⋮</div>
                <input v-model="participant.name" aria-label="竞拍者名字" placeholder="名字" />
                <button
                  class="btn btn-danger btn-sm"
                  @click="store.removeParticipant(participant.id)"
                >
                  删除
                </button>
              </div>
            </template>
          </draggable>
          <button class="btn btn-secondary btn-sm" @click="store.addParticipant">
            ➕ 添加竞拍者
          </button>
        </div>
      </div>
      <div class="section">
        <h3>3. 规则</h3>
        <div class="row">
          <label>单次加价幅度：</label>
          <input v-model.number="increment" aria-label="单次加价幅度" type="number" min="1" />
        </div>
        <div class="row">
          <label>每人总额度：</label>
          <input v-model.number="budget" aria-label="每人总额度" type="number" min="0" />
        </div>
        <div class="row">
          <label>货币单位：</label>
          <input
            v-model="currency"
            aria-label="货币单位"
            placeholder="输入文字或emoji，如：🪙、💰、💎"
          />
        </div>
      </div>
      <div class="footer">
        <button class="btn btn-primary" @click="emit('close')">完成</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.panel {
  width: min(1100px, 96vw);
  max-height: 90vh;
  background: var(--color-background);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  outline: none;
}
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--color-border);
}
.close {
  background: transparent;
  border: none;
  font-size: 18px;
  color: var(--color-text);
  cursor: pointer;
  padding: 4px;
}
.section {
  padding: 12px 16px;
}
.rows {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.row {
  display: grid;
  grid-template-columns: auto 2fr 2fr 1fr auto;
  gap: 8px;
}
.row.row--participants {
  grid-template-columns: auto 2fr auto;
}

.row input {
  padding: 8px 10px;
  background: var(--color-background-soft);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: 8px;
}

.drag-handle {
  cursor: grab;
  color: var(--color-text);
  opacity: 0.6;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  user-select: none;
}

.drag-handle:active {
  cursor: grabbing;
}

.drag-hint {
  font-size: 12px;
  color: var(--color-text);
  opacity: 0.6;
  font-weight: normal;
  margin-left: 8px;
}

.draggable-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.footer {
  padding: 12px 16px;
  border-top: 1px solid var(--color-border);
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 720px) {
  .row {
    grid-template-columns: 1fr;
  }
}
</style>
