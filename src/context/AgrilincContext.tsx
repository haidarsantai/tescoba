"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { products as seedProducts, type Product, type Review } from "@/data/mockData";
import {
  MINIMUM_ORDER_KG,
  minimumOrderQuantityKg,
  productStockKg,
  quantityToKg,
  type QuantityUnit,
} from "@/lib/product-units";

export type CartItem = { productId: string; quantityKg: number; unit: QuantityUnit };
export type DemoOrder = {
  id: string;
  buyerId: string;
  createdAt: string;
  items: Array<{
    productId: string;
    productName: string;
    supplier: string;
    quantityKg: number;
    pricePerTonne: number;
  }>;
  subtotal: number;
  freight: number;
  fee: number;
  total: number;
  deliveryAddress: string;
  deliveryArea: string;
  transportMethod: "motor" | "partner";
};

type StoreData = {
  products: Product[];
  wishlist: string[];
  cart: CartItem[];
  orders: DemoOrder[];
  ready: boolean;
};

type ContextValue = StoreData & {
  toggleWishlist: (id: string) => void;
  addProduct: (product: Product) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  removeProduct: (id: string) => void;
  addToCart: (productId: string, quantity: number, unit: QuantityUnit) => boolean;
  setCartQuantity: (productId: string, quantity: number, unit: QuantityUnit) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  createOrder: (order: Omit<DemoOrder, "id" | "createdAt">) => DemoOrder;
  addReview: (productId: string, review: Omit<Review, "id" | "date">) => void;
  toggleReviewHelpful: (productId: string, reviewId: string, voterId: string) => void;
};

const STORAGE_KEYS = {
  products: "agrilinc-products",
  wishlist: "agrilinc-wishlist",
  cart: "agrilinc-cart",
  orders: "agrilinc-orders",
} as const;
const CHANGE_EVENT = "agrilinc-store-change";
const SERVER_SNAPSHOT = "__agrilinc_store_server_snapshot__";
const Context = createContext<ContextValue | null>(null);

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

function getSnapshot() {
  return JSON.stringify([
    localStorage.getItem(STORAGE_KEYS.products),
    localStorage.getItem(STORAGE_KEYS.wishlist),
    localStorage.getItem(STORAGE_KEYS.cart),
    localStorage.getItem(STORAGE_KEYS.orders),
  ]);
}

function getServerSnapshot() {
  return SERVER_SNAPSHOT;
}

function parseArray(value: string | null, label: string): unknown[] {
  if (!value) return [];
  const parsed: unknown = JSON.parse(value);
  if (!Array.isArray(parsed)) throw new Error(`Saved ${label} data is invalid.`);
  return parsed;
}

function includeSeedReviews(products: Product[]): Product[] {
  return products.map((product) => {
    const seedProduct = seedProducts.find((seed) => seed.id === product.id);
    if (!seedProduct) return product;

    const savedReviewIds = new Set(product.reviews.map((review) => review.id));
    const missingReviews = seedProduct.reviews.filter((review) => !savedReviewIds.has(review.id));
    return missingReviews.length
      ? { ...product, reviews: [...missingReviews, ...product.reviews] }
      : product;
  });
}

function parseCart(value: string | null): CartItem[] {
  return parseArray(value, "cart").map((item) => {
    if (!item || typeof item !== "object" || !("productId" in item) || typeof item.productId !== "string") {
      throw new Error("Saved cart item is invalid.");
    }
    if ("quantityKg" in item && typeof item.quantityKg === "number" && Number.isFinite(item.quantityKg) && item.quantityKg > 0) {
      return {
        productId: item.productId,
        quantityKg: item.quantityKg,
        unit: "unit" in item && item.unit === "kg" ? "kg" : "tonne",
      };
    }
    if ("quantity" in item && typeof item.quantity === "number" && Number.isFinite(item.quantity) && item.quantity > 0) {
      return { productId: item.productId, quantityKg: item.quantity * 1000, unit: "tonne" };
    }
    throw new Error("Saved cart quantity is invalid.");
  });
}

function parseSnapshot(snapshot: string): StoreData {
  if (snapshot === SERVER_SNAPSHOT) {
    return { products: seedProducts, wishlist: [], cart: [], orders: [], ready: false };
  }
  const values: unknown = JSON.parse(snapshot);
  if (!Array.isArray(values) || values.length !== 4) {
    throw new Error("Saved marketplace data has an invalid shape.");
  }
  const [savedProducts, savedWishlist, savedCart, savedOrders] = values as Array<string | null>;
  const products = includeSeedReviews(parseArray(savedProducts, "product") as Product[]);
  const wishlist = parseArray(savedWishlist, "wishlist");
  if (!wishlist.every((item) => typeof item === "string")) {
    throw new Error("Saved wishlist data is invalid.");
  }
  return {
    products: savedProducts ? products : seedProducts,
    wishlist: wishlist as string[],
    cart: parseCart(savedCart),
    orders: parseArray(savedOrders, "order") as DemoOrder[],
    ready: true,
  };
}

function saveValues(values: Partial<Record<keyof typeof STORAGE_KEYS, unknown>>) {
  for (const [key, value] of Object.entries(values) as Array<[keyof typeof STORAGE_KEYS, unknown]>) {
    localStorage.setItem(STORAGE_KEYS[key], JSON.stringify(value));
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function resetAccountDemoData(account: { id: string; name: string }) {
  const savedProducts = localStorage.getItem(STORAGE_KEYS.products);
  const products = savedProducts
    ? parseArray(savedProducts, "product") as Product[]
    : seedProducts;
  const ownedProducts = products.filter((product) =>
    product.ownerId === account.id ||
    (!product.ownerId && product.id.startsWith("listing-") && product.supplier === account.name),
  );
  const ownedProductIds = new Set(ownedProducts.map((product) => product.id));
  const orders = parseArray(localStorage.getItem(STORAGE_KEYS.orders), "order") as DemoOrder[];
  const remainingProducts = products
    .filter((product) => !ownedProductIds.has(product.id))
    .map((product) => ({
      ...product,
      reviews: product.reviews
        .filter((review) =>
          review.reviewerId !== account.id &&
          (review.reviewerId !== undefined || review.name !== account.name),
        )
        .map((review) => ({
          ...review,
          helpfulBy: review.helpfulBy?.filter((voterId) => voterId !== account.id),
        })),
    }));

  saveValues({
    products: remainingProducts,
    wishlist: [],
    cart: [],
    orders: orders.filter((order) =>
      order.buyerId !== account.id &&
      !order.items.some((item) => ownedProductIds.has(item.productId)),
    ),
  });
}

export function AgrilincProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const data = useMemo(() => parseSnapshot(snapshot), [snapshot]);

  const toggleWishlist = (id: string) => {
    if (!data.ready) return;
    const wishlist = data.wishlist.includes(id)
      ? data.wishlist.filter((item) => item !== id)
      : [...data.wishlist, id];
    saveValues({ wishlist });
  };

  const addProduct = (product: Product) => {
    if (!data.ready) return;
    saveValues({ products: [product, ...data.products] });
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    if (!data.ready) return;
    saveValues({
      products: data.products.map((product) => product.id === id ? { ...product, ...updates, id } : product),
    });
  };

  const removeProduct = (id: string) => {
    if (!data.ready) return;
    saveValues({
      products: data.products.filter((product) => product.id !== id),
      wishlist: data.wishlist.filter((productId) => productId !== id),
      cart: data.cart.filter((item) => item.productId !== id),
    });
  };

  const addToCart = (productId: string, quantity: number, unit: QuantityUnit) => {
    if (!data.ready || !Number.isFinite(quantity)) return false;
    const product = data.products.find((item) => item.id === productId);
    if (!product || product.status === "Sold" || product.stock < 1) return false;
    const stockKg = productStockKg(product);
    if (stockKg < MINIMUM_ORDER_KG) return false;
    const minimumOrderKg = minimumOrderQuantityKg(product, unit);
    const requestedQuantityKg = quantityToKg(quantity, unit);
    const quantityKg = Math.min(stockKg, Math.max(minimumOrderKg, requestedQuantityKg));
    const existing = data.cart.find((item) => item.productId === productId);
    const cart = existing
      ? data.cart.map((item) => item.productId === productId
        ? { ...item, quantityKg: Math.min(stockKg, item.quantityKg + quantityKg), unit }
        : item)
      : [...data.cart, { productId, quantityKg, unit }];
    saveValues({ cart });
    return true;
  };

  const setCartQuantity = (productId: string, quantity: number, unit: QuantityUnit) => {
    if (!data.ready || !Number.isFinite(quantity)) return;
    const product = data.products.find((item) => item.id === productId);
    if (!product || product.status === "Sold" || product.stock < 1) return;
    const stockKg = productStockKg(product);
    if (stockKg < MINIMUM_ORDER_KG) return;
    const minimumOrderKg = minimumOrderQuantityKg(product, unit);
    const requestedQuantityKg = quantityToKg(quantity, unit);
    const quantityKg = Math.min(stockKg, Math.max(minimumOrderKg, requestedQuantityKg));
    saveValues({
      cart: data.cart.map((item) => item.productId === productId ? { ...item, quantityKg, unit } : item),
    });
  };

  const removeFromCart = (productId: string) => {
    if (!data.ready) return;
    saveValues({ cart: data.cart.filter((item) => item.productId !== productId) });
  };

  const clearCart = () => {
    if (data.ready) saveValues({ cart: [] });
  };

  const createOrder = (order: Omit<DemoOrder, "id" | "createdAt">) => {
    if (!data.ready) throw new Error("Marketplace data is still loading.");
    const invalidItem = order.items.some((item) => {
      const product = data.products.find((candidate) => candidate.id === item.productId);
      return !product ||
        product.status === "Sold" ||
        !Number.isFinite(item.quantityKg) ||
        item.quantityKg < MINIMUM_ORDER_KG ||
        item.quantityKg > productStockKg(product);
    });
    if (invalidItem) throw new Error("Each order item must meet the 100 kg minimum and available stock.");
    const created: DemoOrder = {
      ...order,
      id: `AGL-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      createdAt: new Date().toISOString(),
    };
    saveValues({ orders: [created, ...data.orders] });
    return created;
  };

  const addReview = (productId: string, review: Omit<Review, "id" | "date">) => {
    if (!data.ready) return;
    saveValues({
      products: data.products.map((product) =>
        product.id === productId
          ? { ...product, reviews: [...product.reviews, { ...review, id: crypto.randomUUID(), date: "17 Dec 2026", helpfulBy: [] }] }
          : product
      ),
    });
  };

  const toggleReviewHelpful = (productId: string, reviewId: string, voterId: string) => {
    if (!data.ready) return;
    saveValues({
      products: data.products.map((product) =>
        product.id !== productId
          ? product
          : {
              ...product,
              reviews: product.reviews.map((review) => {
                if (review.id !== reviewId) return review;
                const helpfulBy = review.helpfulBy || [];
                return {
                  ...review,
                  helpfulBy: helpfulBy.includes(voterId)
                    ? helpfulBy.filter((id) => id !== voterId)
                    : [...helpfulBy, voterId],
                };
              }),
            },
      ),
    });
  };

  const value: ContextValue = {
    ...data,
    toggleWishlist,
    addProduct,
    updateProduct,
    removeProduct,
    addToCart,
    setCartQuantity,
    removeFromCart,
    clearCart,
    createOrder,
    addReview,
    toggleReviewHelpful,
  };

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useAgrilinc() {
  const value = useContext(Context);
  if (!value) throw new Error("useAgrilinc must be used within AgrilincProvider");
  return value;
}
