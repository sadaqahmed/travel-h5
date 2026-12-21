<template>
  <div class="budget-chart">
    <div class="chart-main">
      <svg class="donut" viewBox="0 0 120 120" role="img" aria-label="Budget share by category">
        <g transform="rotate(-90 60 60)">
          <circle class="donut-track" cx="60" cy="60" r="46" />
          <circle
            v-for="segment in segments"
            :key="segment.key"
            class="donut-slice"
            cx="60"
            cy="60"
            r="46"
            :stroke="segment.color"
            :stroke-dasharray="`${segment.length} ${CIRCUMFERENCE}`"
            :stroke-dashoffset="-segment.offset"
          />
        </g>
        <text class="donut-value" x="60" y="57">¥{{ estimated }}</text>
        <text class="donut-caption" x="60" y="74">estimated</text>
      </svg>

      <div class="bars">
        <div class="bar-row" v-for="item in items" :key="item.key">
          <div class="bar-head">
            <span class="bar-dot" :style="{ background: item.color }"></span>
            <span class="bar-label">{{ item.label }}</span>
            <span class="bar-amount">¥{{ item.amount }}</span>
            <span class="bar-share">{{ item.share }}%</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill" :style="{ width: item.width + '%', background: item.color }"></div>
          </div>
        </div>
      </div>
    </div>

    <div class="chart-foot">
      <div class="foot-row">
        <span>Your budget</span>
        <span>¥{{ Number(total) || 0 }}</span>
      </div>
      <div class="foot-row" :class="remaining < 0 ? 'over' : 'left'">
        <span>{{ remaining < 0 ? 'Over budget' : 'Remaining' }}</span>
        <span>¥{{ Math.abs(remaining) }}<em v-if="total"> · {{ remainingPercent }}%</em></span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  data: {
    type: Object,
    default: () => ({})
  },
  total: {
    type: [Number, String],
    default: 0
  }
})

const CIRCUMFERENCE = 2 * Math.PI * 46

const LINES = [
  { key: 'accommodation', label: 'Accommodation', color: '#2ce8c0' },
  { key: 'food', label: 'Food', color: '#3fa9f5' },
  { key: 'transportation', label: 'Local transport', color: '#f5b93f' },
  { key: 'tickets', label: 'Tickets', color: '#a97bf0' },
  { key: 'other', label: 'Extras', color: '#8ba0b8' }
]

const amounts = computed(() =>
  LINES.map((line) => ({ ...line, amount: Math.max(0, Number(props.data[line.key]) || 0) }))
)

const estimated = computed(() => amounts.value.reduce((sum, line) => sum + line.amount, 0))
const remaining = computed(() => (Number(props.total) || 0) - estimated.value)
const remainingPercent = computed(() =>
  Number(props.total) ? Math.round((Math.abs(remaining.value) / Number(props.total)) * 100) : 0
)

const items = computed(() => {
  const peak = Math.max(...amounts.value.map((line) => line.amount), 1)
  return amounts.value.map((line) => ({
    ...line,
    share: estimated.value ? Math.round((line.amount / estimated.value) * 100) : 0,
    width: Math.round((line.amount / peak) * 100)
  }))
})

const segments = computed(() => {
  let offset = 0
  return items.value
    .filter((item) => item.amount > 0)
    .map((item) => {
      const length = (item.amount / Math.max(estimated.value, 1)) * CIRCUMFERENCE
      const segment = { key: item.key, color: item.color, length, offset }
      offset += length
      return segment
    })
})
</script>

<style scoped>
.budget-chart {
  margin-top: 8px;
}

.chart-main {
  display: flex;
  gap: 16px;
  align-items: center;
}

.donut {
  width: 116px;
  height: 116px;
  flex: 0 0 116px;
}

.donut-track {
  fill: none;
  stroke: var(--panel-soft);
  stroke-width: 16;
}

.donut-slice {
  fill: none;
  stroke-width: 16;
  stroke-linecap: butt;
  transition: stroke-dasharray 0.3s ease;
}

.donut-value {
  fill: var(--text);
  font-size: 15px;
  font-weight: 600;
  text-anchor: middle;
}

.donut-caption {
  fill: var(--text-muted);
  font-size: 8px;
  letter-spacing: 0.4px;
  text-anchor: middle;
}

.bars {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.bar-head {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--text-muted);
}

.bar-dot {
  width: 8px;
  height: 8px;
  border-radius: 2px;
  flex: 0 0 8px;
}

.bar-label {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bar-amount {
  color: var(--text);
  font-weight: 600;
}

.bar-share {
  width: 34px;
  text-align: right;
}

.bar-track {
  height: 6px;
  border-radius: 3px;
  background: var(--panel-soft);
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.3s ease;
}

.chart-foot {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--panel-soft);
  font-size: 13px;
}

.foot-row {
  display: flex;
  justify-content: space-between;
  color: var(--text-muted);
}

.foot-row + .foot-row {
  margin-top: 4px;
}

.foot-row.over {
  color: var(--danger);
}

.foot-row.left {
  color: var(--success);
}

.foot-row em {
  font-style: normal;
  opacity: 0.7;
}
</style>
