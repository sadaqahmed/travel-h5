<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { showToast } from 'vant';
import { getTravelRecommend, getTrip, saveTrip } from '../utils/api';
import { getForecast } from '../utils/weather';
import { findCity } from '../data/cities';
import { demoMode } from '../utils/mode';
import SpotItem from '../components/SpotItem.vue';
import BudgetTable from '../components/BudgetTable.vue';
import BudgetChart from '../components/BudgetChart.vue';
import PackingList from '../components/PackingList.vue';

const loading = ref(false);
const saving = ref(false);
const saved = ref(false);
const weatherLoading = ref(false);
const errorMsg = ref('');
const router = useRouter();
const route = useRoute();
const tripData = ref(null);
const activeDays = ref([]);

const formData = reactive({
  city: '',
  budget: null,
  days: null,
  start: ''
});

const CONFIDENCE_HINT =
  'Starts at 70 and adjusts for live weather, whether the budget covers a typical day in this city, and whether rain forced any stops indoors.';

// Packing progress follows the trip, not the page: saved trips use their id, fresh plans use their inputs.
const packingKey = computed(() => {
  if (route.query.tripId) return String(route.query.tripId);
  const city = tripData.value ? tripData.value.city : formData.city;
  const days = tripData.value ? tripData.value.days : formData.days;
  const budget = tripData.value ? tripData.value.totalBudget : formData.budget;
  return `${city}:${days}:${budget}`;
});

const dateRange = computed(() => {
  const plan = tripData.value;
  if (!plan || !plan.startDate) return '';
  if (!plan.endDate || plan.endDate === plan.startDate) return `Start date: ${plan.startDate}`;
  return `Dates: ${plan.startDate} to ${plan.endDate}`;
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
  formData.start = typeof route.query.start === 'string' ? route.query.start : '';
  fetchRecommend();
});

// Fills the loaded plan in place, so the weather strip, sunrise/sunset and confidence
// appear without rebuilding the itinerary.
const applyForecast = (forecast) => {
  const plan = tripData.value;
  let sunrise = '';
  let sunset = '';
  plan.dailyItinerary.forEach((day) => {
    const today = forecast.byDate[day.date];
    if (!today) return;
    day.weather = {
      code: today.code,
      condition: today.condition,
      icon: today.icon,
      tempMax: today.tempMax,
      tempMin: today.tempMin,
      rain: today.rain,
      sunrise: today.sunrise,
      sunset: today.sunset
    };
    if (!sunrise && today.sunrise) sunrise = today.sunrise;
    if (!sunset && today.sunset) sunset = today.sunset;
  });
  plan.weatherInfo = { sunrise, sunset, source: 'Open-Meteo' };
  plan.confidence = Math.min(100, (Number(plan.confidence) || 0) + 10);
  const base = String(plan.confidenceNote || '')
    .replace(/,?\s*no live forecast for these dates/gi, '')
    .replace(/\.$/, '')
    .trim();
  plan.confidenceNote = base
    ? `${base}, +10 live forecast loaded.`
    : 'Plan confidence: +10 live forecast loaded.';
};

// The plan is shown first and the forecast hydrates it afterwards, so an unreachable or
// slow weather service never delays the itinerary.
const hydrateWeather = async () => {
  const plan = tripData.value;
  if (!plan || plan.weatherInfo || weatherLoading.value) return;
  const city = findCity(plan.city);
  if (!city) return;
  weatherLoading.value = true;
  try {
    const forecast = await getForecast({
      lat: city.lat,
      lon: city.lon,
      timezone: city.timezone,
      start: plan.startDate,
      days: plan.days
    });
    if (plan !== tripData.value) return; // another plan was opened meanwhile
    if (forecast && forecast.ok) applyForecast(forecast);
  } catch (e) {
    // No live weather is not an error: the plan already reads well without it.
  } finally {
    weatherLoading.value = false;
  }
};

// Two ways to open this page: a saved trip (?tripId=...) or new parameters (?city=&budget=&days=&start=)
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
        days: Number(formData.days),
        start: formData.start || undefined
      });
    }
    if (res && res.success && res.data) {
      tripData.value = res.data;
      activeDays.value = res.data.dailyItinerary.map((day) => day.day);
      hydrateWeather();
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
      days: tripData.value.days,
      start: tripData.value.startDate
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

// Walking leg that leads into a given section, matched on the spot it arrives at.
const legInto = (day, spot) => {
  if (!day || !day.legs || !spot) return null;
  return day.legs.find((leg) => leg.to === spot.spot) || null;
};

const legDistance = (leg) => (leg.meters < 1000 ? `${leg.meters} m` : `${(leg.meters / 1000).toFixed(1)} km`);

const legLabel = (leg) =>
  leg.walkable ? `${leg.minutes} min walk · ${legDistance(leg)}` : `${legDistance(leg)} apart`;

const temperature = (weather) => {
  if (!weather) return '';
  if (weather.tempMax == null || weather.tempMin == null) return '';
  return `${weather.tempMax}° / ${weather.tempMin}°`;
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
          <div class="trip-date" v-if="tripData.startDate">{{ dateRange }}</div>
          <div class="trip-budget">Budget: {{ tripData.totalBudget }} RMB</div>
          <div class="trip-sub">
            Estimated cost per person: {{ tripData.estimatedCost }} RMB &middot; Plan type: {{ tripData.strategy }}
          </div>
          <div class="confidence-row no-print" v-if="tripData.confidence != null">
            <span class="confidence-chip" :title="CONFIDENCE_HINT">Plan confidence {{ tripData.confidence }}%</span>
            <span class="confidence-note">{{ tripData.confidenceNote || CONFIDENCE_HINT }}</span>
          </div>
          <div class="sun-row" v-if="tripData.weatherInfo && tripData.weatherInfo.sunrise">
            <span class="sun-label">Sunrise</span>
            <span class="sun-value">{{ tripData.weatherInfo.sunrise }}</span>
            <span class="sun-label">Sunset</span>
            <span class="sun-value">{{ tripData.weatherInfo.sunset }}</span>
            <span class="sun-source">{{ tripData.weatherInfo.source }}</span>
          </div>
          <div class="overview-actions no-print">
            <van-button size="small" plain type="primary" icon="share-o" @click="handleShare">Share</van-button>
            <van-button size="small" plain type="primary" icon="printer" @click="handlePrint">Save as PDF</van-button>
            <van-button size="small" plain type="primary" icon="bulb-o" @click="explainWithAi">Explain with AI</van-button>
          </div>
        </div>
        <van-collapse class="trip-collapse" v-model="activeDays">
          <van-collapse-item v-for="day in tripData.dailyItinerary" :key="day.day"
            :title="'Day ' + day.day + (day.label ? ' · ' + day.label : '')" :name="day.day">
            <div class="day-schedule">
              <div class="weather-strip no-print" v-if="day.weather">
                <svg class="wx-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <g v-if="day.weather.icon === 'sun'">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4" />
                  </g>
                  <g v-else-if="day.weather.icon === 'rain'">
                    <path d="M7 15h9.5a3.5 3.5 0 0 0 .3-7A5.2 5.2 0 0 0 6.9 7.6A3.8 3.8 0 0 0 7 15Z" />
                    <path d="M8.5 17.5l-1 2.5M12.5 17.5l-1 2.5M16.5 17.5l-1 2.5" />
                  </g>
                  <g v-else-if="day.weather.icon === 'snow'">
                    <path d="M7 15h9.5a3.5 3.5 0 0 0 .3-7A5.2 5.2 0 0 0 6.9 7.6A3.8 3.8 0 0 0 7 15Z" />
                    <circle class="filled" cx="8.5" cy="19" r="1" />
                    <circle class="filled" cx="12.5" cy="19" r="1" />
                    <circle class="filled" cx="16.5" cy="19" r="1" />
                  </g>
                  <g v-else-if="day.weather.icon === 'storm'">
                    <path d="M7 14h9.5a3.5 3.5 0 0 0 .3-7A5.2 5.2 0 0 0 6.9 6.6A3.8 3.8 0 0 0 7 14Z" />
                    <path class="filled" d="M12.5 15.5l-2.5 4h2l-1 3.5 3.5-4.5h-2z" />
                  </g>
                  <g v-else>
                    <path d="M7 16h9.5a3.5 3.5 0 0 0 .3-7A5.2 5.2 0 0 0 6.9 8.6A3.8 3.8 0 0 0 7 16Z" />
                  </g>
                </svg>
                <span class="wx-condition">{{ day.weather.condition }}</span>
                <span class="wx-temp" v-if="temperature(day.weather)">{{ temperature(day.weather) }}</span>
                <span class="wx-rain">Rain {{ day.weather.rain }}%</span>
              </div>
              <div class="weather-strip weather-checking no-print" v-else-if="weatherLoading">
                <span>Checking the forecast…</span>
              </div>
              <div class="day-meta">
                <span class="day-tickets" v-if="day.ticketTotal != null">Tickets ¥{{ day.ticketTotal }}</span>
                <a
                  v-if="day.routeUrl"
                  class="maps-link no-print"
                  :href="day.routeUrl"
                  target="_blank"
                  rel="noopener noreferrer">Open route in Maps</a>
              </div>
              <div class="schedule-section" v-if="day.morning">
                <div class="section-label morning">Morning</div>
                <SpotItem :data="day.morning" />
              </div>
              <div class="leg-row no-print" v-if="legInto(day, day.afternoon)">
                <span class="leg-line"></span>
                <span class="leg-main">{{ legLabel(legInto(day, day.afternoon)) }}</span>
                <span class="leg-hint">{{ legInto(day, day.afternoon).hint }}</span>
              </div>
              <div class="schedule-section" v-if="day.afternoon">
                <div class="section-label afternoon">Afternoon</div>
                <SpotItem :data="day.afternoon" />
              </div>
              <div class="leg-row no-print" v-if="legInto(day, day.evening)">
                <span class="leg-line"></span>
                <span class="leg-main">{{ legLabel(legInto(day, day.evening)) }}</span>
                <span class="leg-hint">{{ legInto(day, day.evening).hint }}</span>
              </div>
              <div class="schedule-section" v-if="day.evening">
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
          <div class="price-note">Prices are estimates in CNY and were checked in December 2026.</div>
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
.trip-date {
  font-size: 13px;
  color: var(--text-muted);
  margin-top: 4px;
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

/* Plan confidence */
.confidence-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
}
.confidence-chip {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  color: var(--accent);
  background: var(--accent-soft);
  cursor: help;
}
.confidence-note {
  flex: 1;
  min-width: 160px;
  font-size: 12px;
  line-height: 1.4;
  color: var(--text-muted);
}

/* Sunrise and sunset for the whole trip */
.sun-row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px;
  margin-top: 10px;
  font-size: 12px;
  color: var(--text-muted);
}
.sun-label {
  color: var(--text-muted);
}
.sun-value {
  color: var(--text);
  font-weight: 600;
}
.sun-source {
  margin-left: 4px;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--panel-soft);
  border: 1px solid var(--border);
  font-size: 11px;
}

/* Weather strip per day */
.weather-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  margin-bottom: 10px;
  border-radius: 8px;
  background: var(--panel-soft);
  font-size: 12px;
  color: var(--text-muted);
}
.wx-icon {
  width: 18px;
  height: 18px;
  flex: 0 0 18px;
  fill: none;
  stroke: var(--accent);
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.wx-icon .filled {
  fill: var(--accent);
  stroke: var(--accent);
}
.wx-condition {
  color: var(--text);
  font-weight: 600;
}
.wx-temp {
  color: var(--text);
}
.wx-rain {
  margin-left: auto;
}
.weather-checking {
  opacity: 0.7;
  font-style: italic;
}

/* Day meta and walking legs */
.day-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0 0 8px;
  font-size: 12px;
  color: var(--text-muted);
}
.day-tickets {
  padding: 1px 8px;
  border-radius: 999px;
  background: var(--panel-soft);
}
.maps-link {
  color: var(--accent);
  text-decoration: none;
  font-weight: 600;
}
.maps-link:active {
  opacity: 0.7;
}
.leg-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: -4px 0 12px;
  padding-left: 4px;
  font-size: 12px;
  color: var(--text-muted);
}
.leg-line {
  width: 2px;
  height: 18px;
  border-radius: 1px;
  background: var(--border);
}
.leg-main {
  color: var(--text);
  font-weight: 600;
}
.leg-hint {
  flex: 1;
  min-width: 140px;
}
.price-note {
  margin-top: 12px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-muted);
}
</style>
