<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { showToast } from 'vant';
import { getTravelRecommend, getTrip, saveTrip } from '../utils/api';
import { demoMode } from '../utils/mode';
import SpotItem from '../components/SpotItem.vue';
import BudgetTable from '../components/BudgetTable.vue';
import BudgetChart from '../components/BudgetChart.vue';
import PackingList from '../components/PackingList.vue';

const loading = ref(false);
const saving = ref(false);
const saved = ref(false);
const errorMsg = ref('');
const router = useRouter();
const route = useRoute();
const tripData = ref(null);
const activeDays = ref([]);

const formData = reactive({
  city: '',
  budget: null,
  days: null
});

// Packing progress follows the trip, not the page: saved trips use their id, fresh plans use their inputs.
const packingKey = computed(() => {
  if (route.query.tripId) return String(route.query.tripId);
  const city = tripData.value ? tripData.value.city : formData.city;
  const days = tripData.value ? tripData.value.days : formData.days;
  const budget = tripData.value ? tripData.value.totalBudget : formData.budget;
  return `${city}:${days}:${budget}`;
});

const goToChat = () => {
  router.push({ name: 'chat', query: { city: tripData.value ? tripData.value.city : '' } });
};

// Hand the whole plan to the assistant so the answer is about this itinerary, not a generic one.
const explainWithAi = () => {
  const plan = tripData.value;
  const summary = plan.dailyItinerary
    .map((day) => `Day ${day.day}: ${day.morning.spot}, ${day.afternoon.spot}, ${day.evening.spot}`)
    .join('; ');
  const ask = `Explain this ${plan.days}-day ${plan.city} plan: why these spots, and what should I change if I have less money?`;
  router.push({
    name: 'chat',
    query: {
      city: plan.city,
      days: plan.days,
      budget: plan.totalBudget,
      plan: summary,
      ask
    }
  });
};

const goBack = () => {
  router.back();
};

onMounted(() => {
  formData.city = route.query.city;
  formData.budget = route.query.budget;
  formData.days = route.query.days;
  fetchRecommend();
});

// Two ways to open this page: a saved trip (?tripId=...) or new parameters (?city=&budget=&days=)
const fetchRecommend = async () => {
  loading.value = true;
  errorMsg.value = '';
  try {
    let res;
    if (route.query.tripId) {
      res = await getTrip(route.query.tripId);
      if (res && res.success && res.data) {
        res.data = res.data.plan;
        saved.value = true;
      }
    } else {
      res = await getTravelRecommend({
        city: formData.city,
        budget: Number(formData.budget),
        days: Number(formData.days)
      });
    }
    if (res && res.success && res.data) {
      tripData.value = res.data;
      activeDays.value = res.data.dailyItinerary.map((day) => day.day);
    } else {
      errorMsg.value = (res && res.message) || 'Failed to load trip plan.';
    }
  } catch (e) {
    errorMsg.value = 'Could not build a plan. Please try again.';
  } finally {
    loading.value = false;
  }
};

const handleSave = async () => {
  if (saved.value || saving.value) return;
  saving.value = true;
  try {
    const res = await saveTrip({
      city: tripData.value.city,
      budget: tripData.value.totalBudget,
      days: tripData.value.days
    });
    if (res.success) {
      saved.value = true;
      showToast(demoMode.value ? 'Saved in this browser' : 'Saved to your profile');
    } else {
      showToast(res.message || 'Could not save');
    }
  } catch (e) {
    showToast('Could not save, please try again');
  } finally {
    saving.value = false;
  }
};

const handleShare = async () => {
  const shareData = {
    title: `${tripData.value.city} · ${tripData.value.days} day plan`,
    text: `My ${tripData.value.city} plan: ${tripData.value.days} days, about ¥${tripData.value.estimatedCost} per person.`,
    url: window.location.href
  };
  if (navigator.share) {
    try {
      await navigator.share(shareData);
    } catch (e) {
      // The user dismissed the share sheet; nothing to report.
    }
    return;
  }
  try {
    await navigator.clipboard.writeText(shareData.url);
    showToast('Link copied to clipboard');
  } catch (e) {
    showToast('Could not copy the link');
  }
};

const handlePrint = () => {
  window.print();
};
</script>

<template>
  <div class="page-container">
    <van-nav-bar title="Detail" left-arrow @click-left="goBack" />
    <van-notice-bar
      v-if="demoMode"
      mode="closeable"
      wrapable
      text="Offline demo: this plan was generated locally in your browser, no server involved." />
    <div class="page-content">
      <div class="loading-container" v-if="loading">
        <van-loading size="48" type="spinner" text="Loading..." style="margin-top: 20px;" />
      </div>
      <div class="empty-container" v-else-if="errorMsg">
        <van-empty :description="errorMsg" />
        <van-button type="primary" @click="fetchRecommend">Retry</van-button>
        <br><br>
        <van-button type="primary" @click="goBack">Back</van-button>
      </div>
      <template v-else-if="tripData">
        <div class="card overview-card">
          <div class="trip-header">
            <h2>{{ tripData.city }} {{ tripData.days }} Days</h2>
            <span v-if="demoMode" class="offline-badge">Offline demo</span>
          </div>
          <div class="trip-budget">Budget: {{ tripData.totalBudget }} RMB</div>
          <div class="trip-sub">
            Estimated cost per person: {{ tripData.estimatedCost }} RMB &middot; Plan type: {{ tripData.strategy }}
          </div>
          <div class="overview-actions no-print">
            <van-button size="small" plain type="primary" icon="share-o" @click="handleShare">Share</van-button>
            <van-button size="small" plain type="primary" icon="printer" @click="handlePrint">Save as PDF</van-button>
            <van-button size="small" plain type="primary" icon="bulb-o" @click="explainWithAi">Explain with AI</van-button>
          </div>
        </div>
        <van-collapse class="trip-collapse" v-model="activeDays">
          <van-collapse-item v-for="day in tripData.dailyItinerary" :key="day.day"
            :title="'Day ' + day.day" :name="day.day">
            <div class="day-schedule">
              <div class="schedule-section">
                <div class="section-label morning">Morning</div>
                <SpotItem :data="day.morning" />
              </div>
              <div class="schedule-section">
                <div class="section-label afternoon">Afternoon</div>
                <SpotItem :data="day.afternoon" />
              </div>
              <div class="schedule-section">
                <div class="section-label evening">Evening</div>
                <SpotItem :data="day.evening" />
              </div>
            </div>
          </van-collapse-item>
        </van-collapse>
        <div class="card budget-card" v-if="tripData.budgetBreakdown">
          <div class="section-title">
            <h2>Budget Breakdown</h2>
          </div>
          <BudgetChart :data="tripData.budgetBreakdown" :total="tripData.totalBudget" />
          <BudgetTable :data="tripData.budgetBreakdown" :total="tripData.totalBudget" />
        </div>
        <div class="card packing-card">
          <div class="section-title">
            <h2>Packing Checklist</h2>
          </div>
          <PackingList :trip-key="packingKey" />
        </div>
        <div class="card tips-card" v-if="tripData.tips && tripData.tips.length">
          <div class="section-title">
            <h2>Kind Reminder</h2>
          </div>
          <ul class="tips-list">
            <li v-for="(tip, index) in tripData.tips" :key="index">{{ tip }}</li>
          </ul>
        </div>
        <div class="card warnings-card" v-if="tripData.warnings && tripData.warnings.length">
          <div class="section-title">
            <h2>Warnings</h2>
          </div>
          <ul class="warnings-list">
            <li v-for="(warning, index) in tripData.warnings" :key="index">{{ warning }}</li>
          </ul>
        </div>
      </template>
    </div>
    <div class="detail-footer" v-if="tripData">
      <van-button plain type="primary" @click="handleSave" :loading="saving" :disabled="saved" class="footer-btn">
        {{ saved ? 'Saved' : 'Save Trip' }}
      </van-button>
      <van-button type="primary" @click="goToChat" class="footer-btn">Ask AI Assistant</van-button>
    </div>
  </div>
</template>

<style scoped>
.page-container {
  min-height: 100vh;
  background-color: var(--bg);
  padding-bottom: 70px;
}
.card {
  background-color: var(--panel);
  border-radius: var(--radius);
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: var(--shadow);
}
.section-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text);
  margin-bottom: 12px;
}
.page-content {
  padding: 16px;
}
.overview-card {
  margin-bottom: 16px;
}
.trip-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
.trip-header h2 {
  font-size: 20px;
  color: var(--text);
  margin: 0;
}
.trip-budget {
  font-size: 16px;
  color: var(--danger);
  font-weight: 600;
  margin-top: 8px;
}
.trip-collapse {
  margin-bottom: 16px;
}
.day-schedule {
  padding: 8px 0;
}
.schedule-section {
  margin-bottom: 16px;
}
.schedule-section:last-child {
  margin-bottom: 0;
}
.section-label {
  font-size: 14px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 4px;
  display: inline-block;
  margin-bottom: 8px;
}
.section-label.morning {
  background: rgba(250, 140, 22, 0.14);
  color: #d9820c;
}
.section-label.afternoon {
  background: rgba(24, 144, 255, 0.14);
  color: #1683d8;
}
.section-label.evening {
  background: rgba(82, 196, 26, 0.14);
  color: #47a716;
}
[data-theme='dark'] .section-label.morning {
  color: #ffb454;
}
[data-theme='dark'] .section-label.afternoon {
  color: #64b5ff;
}
[data-theme='dark'] .section-label.evening {
  color: #6ede5b;
}
.budget-card,
.packing-card,
.tips-card,
.warnings-card {
  margin-bottom: 16px;
}
.tips-list,
.warnings-list {
  list-style: none;
  padding: 0;
  margin: 0;
}
.tips-list li,
.warnings-list li {
  padding: 8px 0;
  color: var(--text-muted);
  font-size: 14px;
  border-bottom: 1px solid var(--border);
}
.tips-list li:last-child,
.warnings-list li:last-child {
  border-bottom: none;
}
.warnings-list li {
  color: var(--danger);
}
.overview-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}
.detail-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 12px 16px;
  background: var(--panel);
  border-top: 1px solid var(--border);
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.06);
  max-width: 750px;
  margin: 0 auto;
  display: flex;
  gap: 12px;
}
.footer-btn {
  flex: 1;
}
.trip-sub {
  margin-top: 8px;
  font-size: 13px;
  color: var(--text-muted);
}
</style>
