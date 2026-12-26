export const SKIN_OPTIONS = [
  { id: "duck", label: "Micro Duck" },
  { id: "cat", label: "Mèo" },
  { id: "mage", label: "Pháp sư" },
  { id: "warrior", label: "Hắc Kỵ Sĩ" },
  { id: "avatar", label: "Mặc định" },
];

export function skinLevel(ms) {
  return Number.isFinite(ms) ? Math.max(1, Math.min(12, Math.floor(ms / 3600000))) : 1;
}

/** The sprite atlas contains 4 columns and 3 rows of equal-sized cells. */
export function skinPosition(level) {
  const index = Math.max(0, Math.min(11, Math.floor(level) - 1)) || 0;
  return `${(index % 4) * 100 / 3}% ${Math.floor(index / 4) * 50}%`;
}

export const DEFAULT_SKIN = "avatar";
export const SKIN_PRICE = 20;
export const PAID_SKINS = Object.freeze(SKIN_OPTIONS.filter(({ id }) => id !== DEFAULT_SKIN).map(({ id }) => id));

export function ownedSkins(raw) {
  const ids = Array.isArray(raw) ? raw : [];
  return [...new Set(ids.filter(id => PAID_SKINS.includes(id)))];
}

export function earnedGems(totalMs) {
  return Number.isFinite(totalMs) ? Math.max(0, Math.floor(totalMs / 3600000)) : 0;
}

export function gemBalance(totalMs, owned) {
  return Math.max(0, earnedGems(totalMs) - SKIN_PRICE * ownedSkins(owned).length);
}

export function equippedSkin(value) {
  return PAID_SKINS.includes(value) ? value : DEFAULT_SKIN;
}
