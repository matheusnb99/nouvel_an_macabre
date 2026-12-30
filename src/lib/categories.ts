export const CATEGORIES = [
  { id: "food", label: "Nourriture" },
  { id: "alcohol", label: "Alcool" },
  { id: "soft", label: "Softs" },
  { id: "other", label: "Autre" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export function isCategoryId(value: unknown): value is CategoryId {
  return CATEGORIES.some((c) => c.id === value);
}

// Choices offered in the dropdowns. "Autre…" lets people type anything else.
export const GUESTS = [
  "Arthur",
  "Chauve 2",
  "Clems",
  "Loan",
  "Mateo",
  "Matheus",
  "Maxime",
  "Rico",
  "Seb",
  "Tafix",
  "Theo",
  "Thomas",
];

// Picking one of these also selects its category.
export const PRESET_ITEMS: { label: string; category: CategoryId }[] = [
  { label: "Vodka", category: "alcohol" },
  { label: "Whisky", category: "alcohol" },
  { label: "Vody", category: "alcohol" },
  { label: "Bière", category: "alcohol" },
  { label: "Pack de Despe", category: "alcohol" },
  { label: "Pack de Leffe", category: "alcohol" },
  { label: "Pack d'Affligem", category: "alcohol" },
  { label: "Coca-Cola", category: "soft" },
  { label: "Jus", category: "soft" },
  { label: "Énergétique", category: "soft" },
  { label: "Charcuterie", category: "food" },
  { label: "Saumon fumé", category: "food" },
];

export const MAX_QUANTITY = 99;

export type Entry = {
  id: string;
  name: string;
  item: string;
  quantity?: number;
  category: CategoryId;
  createdAt: number;
};
