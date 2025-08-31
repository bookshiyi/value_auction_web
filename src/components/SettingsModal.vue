<script setup>
import { computed } from 'vue'
import { useAuctionStore } from '@/stores/auction'
import draggable from 'vuedraggable'

const emit = defineEmits(['close'])
const store = useAuctionStore()

const items = computed(() => store.items)
const participants = computed(() => store.participants)
const increment = computed({
  get: () => store.settings.increment,
  set: (v) => store.setIncrement(v),
})
const budget = computed({
  get: () => store.settings.budget,
  set: (v) => store.setBudget(v),
})
const currency = computed({
  get: () => store.settings.currency,
  set: (v) => store.setCurrency(v),
})
const showPageSpacing = computed({
  get: () => store.settings.showPageSpacing,
  set: (v) => store.setPageSpacing(v),
})

function addItem() {
  store.addItem()
}
function removeItem(id) {
  store.removeItem(id)
}
function addParticipant() {
  store.addParticipant()
}
function removeParticipant(id) {
  store.removeParticipant(id)
}

function onItemDragEnd(evt) {
  // 拖拽结束后，更新store中的items顺序
  if (evt.oldIndex !== evt.newIndex) {
    store.reorderItems(evt.oldIndex, evt.newIndex)
    console.log('拍品顺序已更新')
  }
}

function onParticipantDragEnd(evt) {
  // 拖拽结束后，更新store中的participants顺序
  if (evt.oldIndex !== evt.newIndex) {
    store.reorderParticipants(evt.oldIndex, evt.newIndex)
    console.log('竞拍者顺序已更新')
  }
}
</script>

<template>
  <div class="overlay" @click.self="emit('close')">
    <div class="panel">
      <div class="header">
        <h2>游戏设置</h2>
        <button class="close" @click="emit('close')">✖</button>
      </div>
      <div class="section">
        <h3>1. 拍品 <span class="drag-hint">拖拽调整顺序</span></h3>
        <div class="rows">
          <draggable
            v-model="items"
            item-key="id"
            handle=".drag-handle"
            @end="onItemDragEnd"
            class="draggable-list"
          >
            <template #item="{ element: item, index }">
              <div class="row">
                <div class="drag-handle">⋮⋮</div>
                <input v-model="item.name" placeholder="词条" />
                <input
                  v-model.number="item.startPrice"
                  type="number"
                  min="0"
                  placeholder="起拍价"
                />
                <button class="btn btn-danger btn-sm" @click="removeItem(item.id)">删除</button>
              </div>
            </template>
          </draggable>
          <button class="btn btn-secondary btn-sm" @click="addItem">➕ 添加拍品</button>
        </div>
      </div>
      <div class="section">
        <h3>2. 竞拍者 <span class="drag-hint">拖拽调整顺序</span></h3>
        <div class="rows">
          <draggable
            v-model="participants"
            item-key="id"
            handle=".drag-handle"
            @end="onParticipantDragEnd"
            class="draggable-list"
          >
            <template #item="{ element: p, index }">
              <div class="row row--participants">
                <div class="drag-handle">⋮⋮</div>
                <input v-model="p.name" placeholder="名字" />
                <button class="btn btn-danger btn-sm" @click="removeParticipant(p.id)">删除</button>
              </div>
            </template>
          </draggable>
          <button class="btn btn-secondary btn-sm" @click="addParticipant">➕ 添加竞拍者</button>
        </div>
      </div>
      <div class="section">
        <h3>3. 规则</h3>
        <div class="row">
          <label>单次加价幅度：</label>
          <input v-model.number="increment" type="number" min="1" />
        </div>
        <div class="row">
          <label>每人总额度：</label>
          <input v-model.number="budget" type="number" min="0" />
        </div>
        <div class="row">
          <label>货币单位：</label>
          <input
            :value="store.settings.currency"
            @input="store.setCurrency($event.target.value)"
            placeholder="输入文字或emoji，如：🪙、💰、💎"
          />
        </div>
      </div>
      <div class="section">
        <h3>4. 页面设置</h3>
        <div class="row row-with-toggle">
          <label>显示页面上下空白栏：</label>
          <div class="toggle-switch">
            <input
              type="checkbox"
              :id="'page-spacing-toggle'"
              :checked="showPageSpacing"
              @change="showPageSpacing = $event.target.checked"
            />
            <label :for="'page-spacing-toggle'" class="toggle-label"></label>
          </div>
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
  overflow: hidden;
  display: flex;
  flex-direction: column;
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

.row-with-toggle {
  grid-template-columns: 1fr auto !important;
  align-items: center;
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
/* 按钮样式已移至全局按钮样式文件 */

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

/* 开关样式 */
.toggle-switch {
  position: relative;
  display: inline-block;
  width: 50px;
  height: 24px;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-label {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--color-border);
  transition: 0.3s;
  border-radius: 24px;
}

.toggle-label:before {
  position: absolute;
  content: '';
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.3s;
  border-radius: 50%;
}

input:checked + .toggle-label {
  background-color: hsla(160, 100%, 37%, 1);
}

input:checked + .toggle-label:before {
  transform: translateX(26px);
}
/* 按钮样式已移至全局按钮样式文件 */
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
