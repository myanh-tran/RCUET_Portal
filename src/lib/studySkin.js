export const SKIN_OPTIONS = [
  { id: "duck", label: "Micro Duck" },
  { id: "cat", label: "Mèo" },
  { id: "mage", label: "Pháp sư" },
  { id: "warrior", label: "Chiến binh" },
  { id: "avatar", label: "Avatar" },
];

export function skinLevel(ms) {
  return Number.isFinite(ms) ? Math.max(1, Math.min(12, Math.floor(ms / 3600000))) : 1;
}

/** The sprite atlas contains 4 columns and 3 rows of equal-sized cells. */
export function skinPosition(level) {
  const index = Math.max(0, Math.min(11, Math.floor(level) - 1)) || 0;
  return `${(index % 4) * 100 / 3}% ${Math.floor(index / 4) * 50}%`;
}
