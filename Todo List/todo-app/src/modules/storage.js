const STORAGE_KEY = 'docket.projects';
const ACTIVE_KEY = 'docket.activeProjectId';

function storageAvailable() {
  try {
    const test = '__docket_test__';
    window.localStorage.setItem(test, test);
    window.localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
}

export function saveProjects(projects) {
  if (!storageAvailable()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  } catch (e) {
    // Storage might be full or blocked — fail silently, app still works in-memory.
    console.warn('Could not save projects to localStorage:', e);
  }
}

export function loadProjects() {
  if (!storageAvailable()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed;
  } catch (e) {
    console.warn('Could not read projects from localStorage:', e);
    return null;
  }
}

export function saveActiveProjectId(id) {
  if (!storageAvailable()) return;
  try {
    window.localStorage.setItem(ACTIVE_KEY, id);
  } catch (e) {
    console.warn('Could not save active project id:', e);
  }
}

export function loadActiveProjectId() {
  if (!storageAvailable()) return null;
  try {
    return window.localStorage.getItem(ACTIVE_KEY);
  } catch (e) {
    return null;
  }
}
