import type { Product } from "@/data/mockData";

export type QuantityUnit = "kg" | "tonne";
export const MINIMUM_ORDER_KG = 100;

export function quantityToKg(quantity: number, unit: QuantityUnit) {
  return Math.round(quantity * (unit === "tonne" ? 1000 : 1));
}

export function quantityFromKg(quantityKg: number, unit: QuantityUnit) {
  return unit === "tonne" ? quantityKg / 1000 : quantityKg;
}

export function productStockKg(product: Product) {
  return Math.floor(product.stock * 1000);
}

export function minimumOrderKg(product: Product) {
  const amount = Number(product.minOrder.match(/\d+(?:\.\d+)?/)?.[0] || 1);
  return product.minOrder.toLowerCase().includes("kg")
    ? Math.max(1, Math.round(amount))
    : Math.max(1, Math.round(amount * 1000));
}

export function minimumQuantity(product: Product, unit: QuantityUnit) {
  if (unit === "kg") return MINIMUM_ORDER_KG;
  return Math.min(productStockKg(product), Math.max(1000, minimumOrderKg(product))) / 1000;
}

export function minimumOrderQuantityKg(product: Product, unit: QuantityUnit) {
  const listingMinimumKg = quantityToKg(minimumQuantity(product, unit), unit);
  return Math.max(MINIMUM_ORDER_KG, listingMinimumKg);
}

export function unitPrice(product: Product, unit: QuantityUnit) {
  return unit === "tonne" ? product.price : product.price / 1000;
}

export function quantityLabel(quantity: number, unit: QuantityUnit) {
  return `${quantity.toLocaleString("id-ID")} ${unit === "tonne" ? "ton" : "kg"}`;
}
