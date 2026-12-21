export const LIMIT_PRESETS = [
  { id: "none", label: "No limit" },
  { id: "x-post", label: "X post", unit: "characters", max: 280 },
  { id: "meta-title", label: "Meta title", unit: "characters", max: 60 },
  { id: "meta-description", label: "Meta description", unit: "characters", max: 160 },
  { id: "instagram", label: "Instagram caption", unit: "characters", max: 2200 },
  { id: "linkedin", label: "LinkedIn post", unit: "characters", max: 3000 },
  { id: "custom", label: "Custom…" },
];

export const LIMIT_KEY = "word-counter:limit";

export function loadLimit() {
  try {
    const saved = JSON.parse(localStorage.getItem(LIMIT_KEY));
    if (saved && LIMIT_PRESETS.some((p) => p.id === saved.id)) return saved;
  } catch {
    // Missing or corrupt: fall through to the default.
  }
  return { id: "none", unit: "words", max: 500 };
}

/** The unit and max that apply for a saved limit choice, or null for "No limit". */
export function resolveLimit(limit) {
  if (limit.id === "none") return null;
  if (limit.id === "custom") {
    const max = Math.floor(Number(limit.max));
    return max > 0 ? { unit: limit.unit === "characters" ? "characters" : "words", max } : null;
  }
  const preset = LIMIT_PRESETS.find((p) => p.id === limit.id);
  return { unit: preset.unit, max: preset.max };
}
