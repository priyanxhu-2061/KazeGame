// Saved values. Some browsers block storage, and the game must still work then.
export function load(storage, key, fallback) {
  try {
    const value = JSON.parse(storage().getItem(`kaze-courier:${key}`));
    return typeof value === typeof fallback ? value : fallback;
  } catch {
    return fallback;
  }
}

export function save(storage, key, value) {
  try {
    storage().setItem(`kaze-courier:${key}`, JSON.stringify(value));
  } catch { /* not saved, and that is fine */ }
}
