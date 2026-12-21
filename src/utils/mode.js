import { ref } from 'vue';

// Set as soon as a call has to fall back to the local demo engine, so views can
// show the "Offline demo" badge to the user.
export const demoMode = ref(false);

export function enableDemoMode() {
  demoMode.value = true;
}
