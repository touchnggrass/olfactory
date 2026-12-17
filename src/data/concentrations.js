const CONCENTRATIONS = [
  "eau fraîche",
  "eau de cologne",
  "eau de toilette",
  "eau de parfum",
  "parfum",
  "extrait de parfum"
];

function normalizeConcentration(value) {
  if (typeof value !== "string") return "";
  const normalizedValue = value.trim().replace(/\s+/g, " ").toLocaleLowerCase();
  if (!normalizedValue) return "";
  if (normalizedValue.includes("cologne")) return "eau de cologne";
  return CONCENTRATIONS.find(concentration =>
    concentration.localeCompare(normalizedValue, undefined, { sensitivity: "base" }) === 0
  ) || "";
}
