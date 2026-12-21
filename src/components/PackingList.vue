<template>
  <div class="packing-list">
    <div class="packing-head">
      <span>{{ packedCount }} of {{ items.length }} packed</span>
      <span class="packing-percent">{{ percent }}%</span>
    </div>
    <van-progress :percentage="percent" :show-pivot="false" stroke-width="6" color="var(--accent)" track-color="var(--panel-soft)" />

    <div class="packing-items">
      <van-checkbox v-for="item in items" :key="item.id" v-model="item.packed" class="packing-item">
        <span :class="{ done: item.packed }">{{ item.label }}</span>
      </van-checkbox>
    </div>

    <form class="packing-add" @submit.prevent="addItem">
      <van-field v-model="draft" placeholder="Add your own item" class="packing-field" />
      <van-button size="small" type="primary" native-type="submit" :disabled="!draft.trim()">Add</van-button>
    </form>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'

const props = defineProps({
  tripKey: {
    type: String,
    required: true
  }
})

const DEFAULTS = [
  'Passport and visa copies',
  'Phone and charger',
  'Power bank',
  'Universal adapter',
  'Transit card or metro app',
  'Comfortable walking shoes',
  'Light rain jacket',
  'Reusable water bottle',
  'Basic medicine kit',
  'Small daypack'
]

const storageKey = computed(() => `packing:${props.tripKey}`)
const items = ref(DEFAULTS.map((label, index) => ({ id: `default-${index}`, label, packed: false })))
const draft = ref('')

const packedCount = computed(() => items.value.filter((item) => item.packed).length)
const percent = computed(() => (items.value.length ? Math.round((packedCount.value / items.value.length) * 100) : 0))

const persist = () => {
  try {
    localStorage.setItem(storageKey.value, JSON.stringify(items.value))
  } catch (e) {
    // Storage blocked or full: the checklist still works for this session.
  }
}

const addItem = () => {
  const label = draft.value.trim()
  if (!label) return
  items.value.push({ id: `custom-${Date.now().toString(36)}`, label, packed: false })
  draft.value = ''
}

onMounted(() => {
  try {
    const raw = localStorage.getItem(storageKey.value)
    const parsed = raw ? JSON.parse(raw) : null
    if (Array.isArray(parsed) && parsed.length) items.value = parsed
  } catch (e) {
    // Corrupted value: keep the defaults.
  }
})

watch(items, persist, { deep: true })
</script>

<style scoped>
.packing-head {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: var(--text-muted);
  margin-bottom: 8px;
}

.packing-percent {
  color: var(--accent);
  font-weight: 600;
}

.packing-items {
  margin-top: 8px;
}

.packing-item {
  padding: 9px 0;
  border-bottom: 1px solid var(--border);
}

.packing-item:last-child {
  border-bottom: none;
}

.packing-item :deep(.van-checkbox__label) {
  color: var(--text);
  font-size: 14px;
}

.packing-item span.done {
  color: var(--text-muted);
  text-decoration: line-through;
}

.packing-add {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-top: 12px;
}

.packing-field {
  flex: 1;
  padding: 6px 12px;
  border-radius: 8px;
  background: var(--panel-soft);
}
</style>
