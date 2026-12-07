export const PALETTES = [
  { id: "red", label: "Đỏ", swatch: "#b91c1c" },
  { id: "blue", label: "Xanh dương", swatch: "#1d4ed8" },
  { id: "violet", label: "Tím", swatch: "#6d28d9" },
  { id: "orange", label: "Cam", swatch: "#c2410c" },
  { id: "green", label: "Xanh lá", swatch: "#15803d" },
];

const IDS = new Set(PALETTES.map((item) => item.id));

export function normalizePalette(value) {
  return IDS.has(value) ? value : "red";
}
