<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { showToast } from 'vant';
import { getCities } from '../utils/api';
import { demoMode } from '../utils/mode';
import { theme, toggleTheme } from '../utils/theme';

const FAVOURITES_KEY = 'travel-favourites';

const router = useRouter();

const formData = reactive({
  city: '',
  budget: null,
  days: null
});
const showCityPicker = ref(false);
const loading = ref(true);
const search = ref('');
const cities = ref([]); // [{ name, tagline }]
const favourites = ref([]); // city names

const cityColumns = computed(() => cities.value.map((city) => ({ text: city.name, value: city.name })));

const isFavourite = (name) => favourites.value.includes(name);

const persistFavourites = () => {
  try {
    localStorage.setItem(FAVOURITES_KEY, JSON.stringify(favourites.value));
  } catch (e) {
    // Storage blocked: favourites last for this session only.
  }
};

const toggleFavourite = (name) => {
  favourites.value = isFavourite(name)
    ? favourites.value.filter((item) => item !== name)
    : [...favourites.value, name];
  persistFavourites();
};

const keyword = computed(() => search.value.trim().toLowerCase());
const matches = (city) =>
  !keyword.value ||
  city.name.toLowerCase().includes(keyword.value) ||
  city.tagline.toLowerCase().includes(keyword.value);

const favouriteCities = computed(() => cities.value.filter((city) => isFavourite(city.name)).filter(matches));
const otherCities = computed(() => cities.value.filter((city) => !isFavourite(city.name)).filter(matches));
const noMatches = computed(() => !loading.value && !favouriteCities.value.length && !otherCities.value.length);

// The API returns plain names; the offline demo also ships a tagline per city.
const normalizeCities = (list) =>
  list
    .map((item) =>
      typeof item === 'string'
        ? { name: item, tagline: '' }
        : { name: item.name || item.city || '', tagline: item.tagline || '' }
    )
    .filter((city) => city.name);

const loadFavourites = () => {
  try {
    const raw = localStorage.getItem(FAVOURITES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) favourites.value = parsed.filter((name) => typeof name === 'string');
  } catch (e) {
    favourites.value = [];
  }
};

const loadCities = async () => {
  loading.value = true;
  try {
    const res = await getCities();
    cities.value = res && res.success && Array.isArray(res.data) ? normalizeCities(res.data) : [];
  } catch (e) {
    cities.value = [];
  } finally {
    loading.value = false;
  }
};

onMounted(async () => {
  loadFavourites();
  await loadCities();
});

const handleSubmit = () => {
  if (!formData.city) {
    showToast('Please choose your destination city.');
    return;
  }
  if (!formData.budget || Number(formData.budget) <= 0) {
    showToast('Please input a budget greater than 0.');
    return;
  }
  const days = Number(formData.days);
  if (!Number.isInteger(days) || days < 1 || days > 7) {
    showToast('Days must be a whole number from 1 to 7.');
    return;
  }
  router.push({
    name: 'Detail',
    query: {
      city: formData.city,
      budget: formData.budget,
      days: formData.days
    }
  });
};

const goPage = (path) => {
  router.push(path);
};

const handleConfirm = ({ selectedOptions }) => {
  formData.city = selectedOptions[0].value;
  showCityPicker.value = false;
};

const handleCancel = () => {
  showCityPicker.value = false;
};
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <van-nav-bar title="Intelligent Travel Assistant">
        <template #right>
          <div class="nav-actions">
            <span v-if="demoMode" class="offline-badge">Offline demo</span>
            <van-icon
              name="bulb-o"
              size="20"
              class="theme-toggle"
              :class="{ on: theme === 'dark' }"
              :aria-label="theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
              @click="toggleTheme" />
          </div>
        </template>
      </van-nav-bar>
    </div>
    <van-notice-bar
      v-if="demoMode"
      mode="closeable"
      wrapable
      text="Offline demo: the city list and every plan are generated locally in your browser." />
    <van-notice-bar v-else text="Help you plan your travel." left-icon="volume-o" />
    <div class="page-content">
      <div class="card">
        <div class="section-title">Plan Your Travel</div>
        <van-field
          v-model="formData.city"
          readonly
          is-link
          label="Destination"
          placeholder="Please choose your destination city."
          @click="showCityPicker = true" />
        <van-field v-model="formData.budget" type="number" label="Budget (RMB)" placeholder="Total budget per person, e.g. 3000" />
        <van-field v-model="formData.days" type="digit" label="Days" placeholder="1 to 7 days" />
        <div class="submit-btn">
          <van-button type="primary" round block @click="handleSubmit">Start Planning</van-button>
        </div>
      </div>
      <div class="card">
        <div class="section-title">Shortcut</div>
        <div class="shortcut-grid">
          <div class="shortcut-item" @click="goPage('/chat')">
            <van-icon name="chat-o" size="28" />
            <span>AI Chat</span>
          </div>
          <div class="shortcut-item" @click="goPage('/profile')">
            <van-icon name="user-o" size="28" />
            <span>Profile</span>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="section-title">Destinations</div>
        <van-search v-model="search" shape="round" placeholder="Search a city" />

        <div v-if="loading" class="city-skeletons">
          <van-skeleton v-for="n in 3" :key="n" title :row="1" />
        </div>

        <van-empty v-else-if="noMatches" image="search" description="No destination matches your search." />

        <template v-else>
          <div v-if="favouriteCities.length" class="city-group">
            <div class="city-group-label">Favourites</div>
            <div
              v-for="city in favouriteCities"
              :key="city.name"
              class="city-row"
              :class="{ active: formData.city === city.name }"
              @click="formData.city = city.name">
              <div class="city-info">
                <div class="city-name">{{ city.name }}</div>
                <div class="city-tagline" v-if="city.tagline">{{ city.tagline }}</div>
              </div>
              <van-icon
                name="star"
                class="star on"
                size="18"
                aria-label="Remove from favourites"
                @click.stop="toggleFavourite(city.name)" />
            </div>
          </div>

          <div class="city-group">
            <div class="city-group-label" v-if="favouriteCities.length">All destinations</div>
            <div
              v-for="city in otherCities"
              :key="city.name"
              class="city-row"
              :class="{ active: formData.city === city.name }"
              @click="formData.city = city.name">
              <div class="city-info">
                <div class="city-name">{{ city.name }}</div>
                <div class="city-tagline" v-if="city.tagline">{{ city.tagline }}</div>
              </div>
              <van-icon
                name="star-o"
                class="star"
                size="18"
                aria-label="Add to favourites"
                @click.stop="toggleFavourite(city.name)" />
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
  <van-popup round v-model:show="showCityPicker" position="bottom">
    <van-picker
      title="Choose City"
      :columns="cityColumns"
      @confirm="handleConfirm"
      @cancel="handleCancel" />
  </van-popup>
</template>

<style scoped>
.page-container {
  min-height: 100vh;
  background-color: var(--bg);
  padding-bottom: 70px;
}
.page-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background-color: var(--panel);
}
.nav-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.theme-toggle {
  color: var(--text-muted);
  cursor: pointer;
}
.theme-toggle.on {
  color: var(--accent);
}
.page-content {
  padding: 16px;
}
.card {
  background-color: var(--panel);
  border-radius: var(--radius);
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: var(--shadow);
  transition: background-color 0.2s ease;
}
.section-title {
  font-size: 16px;
  font-weight: bold;
  color: var(--text);
  margin-bottom: 12px;
}
.submit-btn {
  margin-top: 16px;
}
.shortcut-grid {
  display: flex;
  gap: 12px;
}
.shortcut-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 0;
  background-color: var(--panel-soft);
  border-radius: var(--radius);
  font-size: 14px;
  color: var(--text);
  cursor: pointer;
}
.city-skeletons {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-top: 8px;
}
.city-group + .city-group {
  margin-top: 12px;
}
.city-group-label {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.4px;
  text-transform: uppercase;
  color: var(--text-muted);
  margin: 8px 0 4px;
}
.city-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  cursor: pointer;
  border: 1px solid transparent;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}
.city-row:active {
  background-color: var(--panel-soft);
}
.city-row.active {
  background-color: var(--accent-soft);
  border-color: var(--accent);
}
.city-info {
  flex: 1;
  min-width: 0;
}
.city-name {
  font-size: 15px;
  color: var(--text);
}
.city-tagline {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 2px;
}
.star {
  color: var(--text-muted);
}
.star.on {
  color: var(--accent);
}
</style>
