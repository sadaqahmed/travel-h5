<template>
  <div class="spot-item" v-if="data">
    <div class="spot-head">
      <div class="spot-name">{{ data.spot || data.name || 'To be decided' }}</div>
      <a
        v-if="mapsUrl"
        class="spot-action no-print"
        :href="mapsUrl"
        target="_blank"
        rel="noopener noreferrer"
        :aria-label="`Open ${data.spot || data.name} in Maps`">Maps</a>
    </div>
    <div class="spot-badge-row" v-if="data.weatherSwapped">
      <span class="spot-badge">Moved indoors for rain</span>
    </div>
    <div class="spot-details" v-if="data.duration || ticketLabel || data.transportation || data.hours">
      <div class="detail-row" v-if="data.duration">
        <van-icon name="clock-o" size="14" />
        <span>{{ data.duration }}</span>
      </div>
      <div class="detail-row" v-if="ticketLabel">
        <van-icon name="ticket-o" size="14" />
        <span :class="{ 'ticket-free': ticketAmount === 0 }">{{ ticketLabel }}</span>
      </div>
      <div class="detail-row" v-if="data.hours">
        <van-icon name="underway-o" size="14" />
        <span>{{ data.hours }}</span>
      </div>
      <div class="detail-row wide" v-if="data.transportation">
        <van-icon name="logistics" size="14" />
        <span>{{ data.transportation }}</span>
      </div>
    </div>
    <div class="spot-desc" v-if="data.description">{{ data.description }}</div>
  </div>
  <div class="spot-item empty" v-else>
    <van-empty description="No plan yet" :image-size="40" />
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  data: {
    type: Object,
    default: () => ({})
  }
})

// The planner sends a numeric ticket amount; a backend plan may only send a formatted string.
const ticketAmount = computed(() =>
  typeof props.data.ticketAmount === 'number' ? props.data.ticketAmount : null
)

const ticketLabel = computed(() => {
  if (ticketAmount.value !== null) return ticketAmount.value === 0 ? 'Free' : `¥${ticketAmount.value}`
  return props.data.ticket || ''
})

// A Maps link works for any spot that carries coordinates, planned here or by the backend.
const mapsUrl = computed(() => {
  if (props.data.mapsUrl) return props.data.mapsUrl
  const { lat, lon } = props.data
  if (typeof lat !== 'number' || typeof lon !== 'number') return ''
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`
})
</script>

<style scoped>
.spot-item {
  padding: 8px 0;
}

.spot-item.empty {
  padding: 16px 0;
}

.spot-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.spot-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--text);
}

.spot-action {
  flex: 0 0 auto;
  padding: 1px 9px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--panel-soft);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.2px;
  color: var(--accent);
  text-decoration: none;
}

.spot-action:active {
  opacity: 0.7;
}

.spot-badge-row {
  margin-bottom: 8px;
}

.spot-badge {
  display: inline-block;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  color: var(--accent);
  background: var(--accent-soft);
}

.spot-details {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 12px;
  margin-bottom: 8px;
}

.detail-row {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: var(--text-muted);
}

.detail-row.wide {
  flex: 1 1 100%;
}

.ticket-free {
  color: var(--accent);
  font-weight: 600;
}

.spot-desc {
  font-size: 14px;
  color: var(--text-muted);
  line-height: 1.5;
}
</style>
