export const FINISHES = [
  {
    name: "Obsidian",
    swatch: "#3a3b40",
    frame: "#6f6f73",
    back: "#121318",
    priceDelta: 0,
    deliveryDays: 14,
  },
  {
    name: "Champagne",
    swatch: "#a49a8a",
    frame: "#a49a8a",
    back: "#1a1714",
    priceDelta: 0,
    deliveryDays: 14,
  },
  {
    name: "Cobalt",
    swatch: "#3b5076",
    frame: "#5d6f91",
    back: "#101725",
    priceDelta: 0,
    deliveryDays: 18,
  },
  {
    name: "Dune",
    swatch: "#b58b6a",
    frame: "#b58b6a",
    back: "#1d1512",
    priceDelta: 30,
    deliveryDays: 21,
  },
] as const;

export const STORAGE = [
  { value: 128, price: 0 },
  { value: 256, price: 120 },
  { value: 512, price: 240 },
] as const;

export type StorageValue = (typeof STORAGE)[number]["value"];

export const BASE_PRICE = 999;

export const priceFor = (finishIndex: number, storage: StorageValue) =>
  BASE_PRICE +
  FINISHES[finishIndex].priceDelta +
  (STORAGE.find((option) => option.value === storage)?.price ?? 0);
