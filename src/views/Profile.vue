<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { showConfirmDialog, showToast } from 'vant'
import { deleteTrip, getTrips } from '../utils/api'
import { demoMode } from '../utils/mode'
import { theme, toggleTheme } from '../utils/theme'
import { getUserId } from '../utils/request'
import { clearLlmConfig, getLlmConfig, setLlmConfig } from '../utils/llm'

const router = useRouter()
const trips = ref([])
const loading = ref(false)
const errorMsg = ref('')
const userId = getUserId()

// The key is kept in this browser only; the fields below start from whatever is saved.
const savedConfig = getLlmConfig()
const aiForm = reactive({
  baseUrl: savedConfig.baseUrl,
  model: savedConfig.model,
  apiKey: savedConfig.apiKey
})
const savedKey = ref(savedConfig.apiKey)

const keyStatus = computed(() => {
  if (!savedKey.value) return 'No key saved'
  return `Connected key ending in ••••${savedKey.value.slice(-4)}`
})

const saveAiSettings = () => {
  const config = setLlmConfig({
    baseUrl: aiForm.baseUrl,
    model: aiForm.model,
    apiKey: aiForm.apiKey
  })
  aiForm.baseUrl = config.baseUrl
  aiForm.model = config.model
  aiForm.apiKey = config.apiKey
  savedKey.value = config.apiKey
  showToast(config.apiKey ? 'AI settings saved' : 'Saved without a key')
}

const clearAiSettings = () => {
  const config = clearLlmConfig()
  aiForm.baseUrl = config.baseUrl
  aiForm.model = config.model
  aiForm.apiKey = ''
  savedKey.value = ''
  showToast('AI settings cleared')
}

const totalDays = computed(() => trips.value.reduce((sum, t) => sum + t.plan.days, 0))

const loadTrips = async () => {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await getTrips()
    if (res && res.success) {
      trips.value = res.data || []
    } else {
      errorMsg.value = (res && res.message) || 'Failed to load saved trips.'
    }
  } catch (e) {
    errorMsg.value = 'Could not load saved trips.'
  } finally {
    loading.value = false
  }
}

const openTrip = (trip) => {
  router.push({ name: 'Detail', query: { tripId: trip.id } })
}

const removeTrip = async (trip) => {
  try {
    await showConfirmDialog({ title: 'Delete trip', message: `Delete your ${trip.plan.city} trip?` })
  } catch (e) {
    return // cancelled
  }
  const res = await deleteTrip(trip.id)
  if (res && res.success) {
    trips.value = trips.value.filter(t => t.id !== trip.id)
    showToast('Deleted')
  } else {
    showToast((res && res.message) || 'Could not delete')
  }
}

const formatDate = (iso) => new Date(iso).toLocaleDateString()

onMounted(loadTrips)
</script>

<template>
  <div class="page-container">
    <van-nav-bar title="My Profile">
      <template #right>
        <span v-if="demoMode" class="offline-badge">Offline demo</span>
      </template>
    </van-nav-bar>
    <div class="page-content">
      <div class="card profile-card">
        <van-icon name="user-circle-o" size="48" color="var(--accent)" />
        <div class="profile-info">
          <div class="profile-name">Traveller</div>
          <div class="profile-id">ID: {{ userId.slice(0, 12) }}</div>
        </div>
        <div class="profile-stats">
          <div><b>{{ trips.length }}</b><span>Trips</span></div>
          <div><b>{{ totalDays }}</b><span>Days</span></div>
        </div>
      </div>

      <div class="card theme-card">
        <van-cell title="Dark mode" :border="false">
          <template #right-icon>
            <van-switch :model-value="theme === 'dark'" size="20" @update:model-value="toggleTheme" />
          </template>
        </van-cell>
      </div>

      <div class="card ai-card">
        <div class="section-title">AI settings</div>
        <div class="ai-hint">
          Add any OpenAI-compatible endpoint and key to get real answers in Chat. Nothing else in the app needs it.
        </div>
        <van-field v-model="aiForm.baseUrl" label="Endpoint" placeholder="https://api.openai.com/v1" />
        <van-field v-model="aiForm.model" label="Model" placeholder="gpt-4o-mini" />
        <van-field
          v-model="aiForm.apiKey"
          class="ai-key-field"
          type="password"
          label="API key"
          placeholder="sk-..."
          autocomplete="off" />
        <div class="ai-status">{{ keyStatus }}</div>
        <div class="ai-actions">
          <van-button size="small" type="primary" @click="saveAiSettings">Save</van-button>
          <van-button size="small" plain type="primary" @click="clearAiSettings">Clear</van-button>
        </div>
        <div class="ai-privacy">
          The key stays in this browser and is sent only to the endpoint above.
        </div>
      </div>

      <div class="section-title">Saved Trips</div>
      <van-loading v-if="loading" type="spinner" class="center" />
      <div v-else-if="errorMsg" class="center">
        <van-empty :description="errorMsg" />
        <van-button type="primary" size="small" @click="loadTrips">Retry</van-button>
      </div>
      <van-empty v-else-if="!trips.length" description="No saved trips yet. Plan one on the Home page and tap Save Trip." />
      <template v-else>
      <van-swipe-cell v-for="trip in trips" :key="trip.id">
        <van-cell
          :title="`${trip.plan.city} - ${trip.plan.days} days`"
          :label="`Estimated ¥${trip.plan.estimatedCost} per person | Budget ¥${trip.plan.totalBudget} | ${formatDate(trip.createdAt)}`"
          is-link
          @click="openTrip(trip)" />
        <template #right>
          <van-button square type="danger" text="Delete" class="delete-btn" @click="removeTrip(trip)" />
        </template>
      </van-swipe-cell>
      </template>
    </div>
  </div>
</template>

<style scoped>
.page-container { min-height: 100vh; background-color: var(--bg); padding-bottom: 70px; }
.page-content { padding: 16px; }
.card { background: var(--panel); border-radius: var(--radius); padding: 16px; margin-bottom: 16px; box-shadow: var(--shadow); }
.profile-card { display: flex; align-items: center; gap: 12px; }
.profile-info { flex: 1; }
.profile-name { font-size: 18px; font-weight: 600; color: var(--text); }
.profile-id { font-size: 12px; color: var(--text-muted); margin-top: 4px; }
.profile-stats { display: flex; gap: 20px; text-align: center; }
.profile-stats b { display: block; font-size: 20px; color: var(--accent); }
.profile-stats span { font-size: 12px; color: var(--text-muted); }
.theme-card { padding: 0; }
.ai-card { padding: 16px 0 16px; }
.ai-card .section-title { padding: 0 16px; }
.ai-hint { padding: 0 16px 8px; font-size: 13px; color: var(--text-muted); line-height: 1.5; }
.ai-key-field :deep(input) { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; letter-spacing: 0.5px; }
.ai-status { padding: 4px 16px; font-size: 13px; color: var(--text-muted); }
.ai-actions { display: flex; gap: 8px; padding: 8px 16px 0; }
.ai-privacy { padding: 12px 16px 0; font-size: 12px; color: var(--text-muted); line-height: 1.5; }
.section-title { font-size: 16px; font-weight: bold; color: var(--text); margin-bottom: 12px; }
.center { text-align: center; padding: 24px 0; }
.delete-btn { height: 100%; }
</style>
