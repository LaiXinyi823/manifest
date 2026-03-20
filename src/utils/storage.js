// LocalStorage utility for data persistence
const STORAGE_KEYS = {
  PLANS: 'manifest_plans',
  HABITS: 'manifest_habits',
  DRAW_HISTORY: 'manifest_draw_history',
  SETTINGS: 'manifest_settings',
};

export function loadData(key) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function saveData(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('Failed to save data:', e);
  }
}

export function loadPlans() {
  return loadData(STORAGE_KEYS.PLANS) || { year: [], month: [], week: [], day: [] };
}

export function savePlans(plans) {
  saveData(STORAGE_KEYS.PLANS, plans);
}

export function loadHabits() {
  return loadData(STORAGE_KEYS.HABITS) || [];
}

export function saveHabits(habits) {
  saveData(STORAGE_KEYS.HABITS, habits);
}

export function loadDrawHistory() {
  return loadData(STORAGE_KEYS.DRAW_HISTORY) || [];
}

export function saveDrawHistory(history) {
  saveData(STORAGE_KEYS.DRAW_HISTORY, history);
}

export { STORAGE_KEYS };
