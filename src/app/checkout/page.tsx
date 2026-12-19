"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { ArrowLeft, BadgeCheck, Bike, Minus, Plus, ShieldCheck, Truck } from "lucide-react";
import { useAgrilinc } from "@/context/AgrilincContext";
import { useAuth } from "@/context/AuthContext";
import type { Product } from "@/data/mockData";
import { getApproximateDistanceKm, westJavaAreas } from "@/data/westJavaLocations";
import {
  minimumOrderQuantityKg,
  productStockKg,
  quantityFromKg,
  quantityLabel,
  quantityToKg,
  unitPrice,
  type QuantityUnit,
} from "@/lib/product-units";

function CheckoutContent() {
  const params = useSearchParams();
  const router = useRouter();
  const { products, cart, ready: storeReady, setCartQuantity, clearCart, createOrder } = useAgrilinc();
  const { account, ready: authReady } = useAuth();
  const isCartCheckout = params.get("cart") === "1";
  const directProduct = products.find((item) => item.id === params.get("product"));
  const unit: QuantityUnit = params.get("unit") === "kg" ? "kg" : "tonne";
  const [requestedQty, setRequestedQty] = useState(() => {
    const value = Number(params.get("qty") || 5);
    return Number.isFinite(value) ? Math.floor(value) : 1;
  });
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryArea, setDeliveryArea] = useState("");
  const [checkoutError, setCheckoutError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [confirmation, setConfirmation] = useState<{ buyerId: string; orderId: string } | null>(null);

  const cartItems = useMemo(
    () => cart.flatMap((item) => {
      const product = products.find((candidate) => candidate.id === item.productId);
      return product ? [{ product, quantityKg: item.quantityKg, unit: item.unit }] : [];
    }),
    [cart, products],
  );
  const directQty = directProduct
    ? Math.min(
        quantityFromKg(productStockKg(directProduct), unit),
        Math.max(quantityFromKg(minimumOrderQuantityKg(directProduct, unit), unit), requestedQty),
      )
    : requestedQty;
  const items = isCartCheckout
    ? cartItems
    : directProduct
      ? [{ product: directProduct, quantityKg: quantityToKg(directQty, unit), unit }]
      : [];
  const totalQuantityKg = items.reduce((total, item) => total + item.quantityKg, 0);
  const subtotal = items.reduce((total, item) => total + item.product.price * item.quantityKg / 1000, 0);
  const distances = items.map((item) => ({
    productId: item.product.id,
    productName: item.product.name,
    distanceKm: deliveryArea ? getApproximateDistanceKm(item.product.location, deliveryArea) : null,
  }));
  const motorEligible = totalQuantityKg > 0 &&
    totalQuantityKg <= 100 &&
    distances.length > 0 &&
    distances.every((distance) => distance.distanceKm !== null && distance.distanceKm <= 30);
  const transportMethod = motorEligible ? "motor" : "partner";
  const freight = !deliveryArea
    ? 0
    : motorEligible
      ? 25000
      : items.reduce((total, item) => {
          const distance = getApproximateDistanceKm(item.product.location, deliveryArea) ?? 0;
          return total + item.quantityKg / 1000 * (85000 + distance * 1000);
        }, 0);
  const fee = Math.round(subtotal * 0.08);
  const total = Math.round(subtotal + freight + fee);
  const confirmed = Boolean(account && confirmation?.buyerId === account.id);
  const orderId = confirmed ? confirmation?.orderId : "";
  const checkoutPath = `/checkout${params.toString() ? `?${params.toString()}` : ""}`;
  const hasUnavailableItems = items.some(
    (item) =>
      item.product.status === "Sold" ||
      item.quantityKg > productStockKg(item.product) ||
      item.quantityKg < minimumOrderQuantityKg(item.product, item.unit),
  );
  const returnHref = isCartCheckout ? "/cart" : `/marketplace/${directProduct?.id || ""}`;

  useEffect(() => {
    if (!authReady || !storeReady) return;
    if (!account) {
      router.replace(`/login?next=${encodeURIComponent(checkoutPath)}`);
    }
  }, [account, authReady, checkoutPath, router, storeReady]);

  if (!authReady || !storeReady) {
    return <div className="section py-20 text-slate-500">Checking checkout...</div>;
  }

  if (!account) return <div className="section py-20 text-slate-500">Redirecting to login...</div>;

  if (account.role !== "buyer") {
    return (
      <div className="section min-h-[50vh] py-20">
        <h1 className="text-3xl font-black text-[#0F2E12]">Buyer account required</h1>
        <p className="mt-3 text-slate-600">Only logged-in Buyer accounts can continue to checkout.</p>
        <Link href={isCartCheckout ? "/cart" : "/marketplace"} className="btn-back mt-6">
          <ArrowLeft size={17} />{isCartCheckout ? "Back to Cart" : "Back to Marketplace"}
        </Link>
      </div>
    );
  }

  if (confirmed) {
    return (
      <div className="section grid min-h-[620px] place-items-center py-16">
        <div className="max-w-lg rounded-[28px] border border-[#DCE9D3] bg-[#F6F8F4] p-10 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#A9C78B] text-[#0F2E12]">
            <ShieldCheck size={32} />
          </div>
          <p className="mt-6 text-sm font-bold text-[#245A1F]">Escrow Protected</p>
          <h1 className="mt-2 text-3xl font-black text-[#0F2E12]">Order Confirmed</h1>
          <p className="mt-3 text-slate-600">Your order <strong>{orderId}</strong> is secured while delivery is verified.</p>
          <div className="mx-auto mt-7 flex w-full max-w-sm flex-col gap-3">
            <Link href="/profile" className="btn-primary w-full">View transaction history</Link>
            <Link href="/marketplace" className="btn-back w-full"><ArrowLeft size={17} />Return to Marketplace</Link>
          </div>
        </div>
      </div>
    );
  }

  if (isCartCheckout && items.length === 0) {
    return (
      <div className="section min-h-[50vh] py-20">
        <h1 className="text-3xl font-black text-[#0F2E12]">Your cart is empty</h1>
        <p className="mt-3 text-slate-600">Add a listing before continuing to checkout.</p>
        <Link href="/cart" className="btn-back mt-6"><ArrowLeft size={17} />Back to Cart</Link>
      </div>
    );
  }

  if (!isCartCheckout && !directProduct) {
    return (
      <div className="section min-h-[50vh] py-20">
        <h1 className="text-3xl font-black text-[#0F2E12]">Listing not found</h1>
        <Link href="/marketplace" className="btn-back mt-6"><ArrowLeft size={17} />Back to Marketplace</Link>
      </div>
    );
  }

  if (hasUnavailableItems) {
    return (
      <div className="section min-h-[50vh] py-20">
        <h1 className="text-3xl font-black text-[#0F2E12]">An item needs a quantity update</h1>
        <p className="mt-3 text-slate-600">Remove sold-out items or adjust quantities to meet the minimum order and available stock before continuing.</p>
        <Link href={returnHref} className="btn-back mt-6">
          <ArrowLeft size={17} />{isCartCheckout ? "Back to Cart" : "Back to listing"}
        </Link>
      </div>
    );
  }

  const updateQuantity = (product: Product, quantity: number, itemUnit: QuantityUnit) => {
    if (isCartCheckout) {
      setCartQuantity(product.id, quantity, itemUnit);
      return;
    }
    setRequestedQty(Math.min(
      quantityFromKg(productStockKg(product), itemUnit),
      Math.max(quantityFromKg(minimumOrderQuantityKg(product, itemUnit), itemUnit), quantity),
    ));
  };

  const confirmOrder = () => {
    if (confirming) return;
    if (!deliveryArea || !deliveryAddress.trim()) {
      setCheckoutError("Enter your delivery area and full address to continue.");
      return;
    }
    setConfirming(true);
    setCheckoutError("");
    try {
      const order = createOrder({
        buyerId: account.id,
        items: items.map(({ product, quantityKg }) => ({
          productId: product.id,
          productName: product.name,
          supplier: product.supplier,
          quantityKg,
          pricePerTonne: product.price,
        })),
        subtotal,
        freight: Math.round(freight),
        fee,
        total,
        deliveryAddress: deliveryAddress.trim(),
        deliveryArea,
        transportMethod,
      });
      if (isCartCheckout) clearCart();
      setConfirmation({ buyerId: account.id, orderId: order.id });
    } catch (error) {
      setCheckoutError(error instanceof Error ? error.message : "Could not confirm this order.");
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div className="bg-[#F6F8F4] pb-20">
      <div className="section pt-8">
        <Link href={returnHref} className="btn-back">
          <ArrowLeft size={17} />{isCartCheckout ? "Back to Cart" : "Back to listing"}
        </Link>
        <h1 className="mt-4 text-4xl font-black text-[#0F2E12]">Checkout</h1>
        <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-5">
            <section className="rounded-[20px] bg-white p-6">
              <h2 className="font-black">Order Summary</h2>
              <div className="mt-4 divide-y divide-slate-100">
                {items.map(({ product, quantityKg, unit: itemUnit }) => {
                  const quantity = quantityFromKg(quantityKg, itemUnit);
                  const minOrder = quantityFromKg(minimumOrderQuantityKg(product, itemUnit), itemUnit);
                  const stock = quantityFromKg(productStockKg(product), itemUnit);
                  return (
                    <div key={product.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                      <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl">
                        <Image src={product.image} alt={product.name} fill unoptimized={product.image.startsWith("data:")} sizes="112px" className="object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold">{product.name}</p>
                        <p className="mt-1 text-sm text-slate-500">{product.supplier}</p>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                          <span className="text-sm font-bold">Rp {Math.round(unitPrice(product, itemUnit)).toLocaleString("id-ID")} / {itemUnit === "kg" ? "kg" : "ton"}</span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => updateQuantity(product, quantity - 1, itemUnit)}
                              disabled={quantity <= minOrder}
                              aria-label={`Decrease ${product.name} quantity`}
                              className="grid h-8 w-8 place-items-center rounded bg-slate-100 disabled:opacity-40"
                            ><Minus size={14} /></button>
                            <strong>{quantityLabel(quantity, itemUnit)}</strong>
                            <button
                              type="button"
                              onClick={() => updateQuantity(product, quantity + 1, itemUnit)}
                              disabled={quantity >= stock}
                              aria-label={`Increase ${product.name} quantity`}
                              className="grid h-8 w-8 place-items-center rounded bg-slate-100 disabled:opacity-40"
                            ><Plus size={14} /></button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <form
              id="delivery-details"
              onSubmit={(event) => {
                event.preventDefault();
                confirmOrder();
              }}
            >
              <section className="rounded-[20px] bg-white p-6">
                <h2 className="font-black">Buyer & Delivery Details</h2>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  <input className="field" placeholder="Company / Buyer name" />
                  <input className="field" placeholder="Phone / WhatsApp" />
                  <label className="md:col-span-2">
                    <span className="mb-2 block text-sm font-bold">Delivery area in West Java *</span>
                    <select
                      required
                      value={deliveryArea}
                      onChange={(event) => {
                        setDeliveryArea(event.target.value);
                        setCheckoutError("");
                      }}
                      className="field"
                    >
                      <option value="">Select a city or regency</option>
                      {westJavaAreas.map((area) => <option key={area.value} value={area.value}>{area.label}</option>)}
                    </select>
                  </label>
                  <label className="md:col-span-2">
                    <span className="mb-2 block text-sm font-bold">Full delivery address *</span>
                    <input
                      required
                      value={deliveryAddress}
                      onChange={(event) => {
                        setDeliveryAddress(event.target.value);
                        setCheckoutError("");
                      }}
                      className="field"
                      placeholder="Street, building, village, and postal code"
                    />
                  </label>
                  <textarea className="field md:col-span-2" placeholder="Delivery notes" rows={3} />
                </div>
                {checkoutError && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{checkoutError}</p>}
              </section>
            </form>

            <section className="rounded-[20px] bg-white p-6">
              <h2 className="font-black">Delivery Method</h2>
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#DCE9D3] bg-[#F6F8F4] p-4">
                {motorEligible ? <Bike className="mt-1 text-[#245A1F]" size={21} /> : <Truck className="mt-1 text-[#245A1F]" size={21} />}
                <div>
                  <p className="font-bold">{motorEligible ? "Motorcycle delivery" : "Agrilinc Partner Truck"}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    {!deliveryArea
                      ? "Select a delivery area to calculate the estimated distance and fee."
                      : motorEligible
                        ? "Available for orders up to 100 kg within 30 km."
                        : "Estimated using order weight and distance between area centers."}
                  </p>
                  {deliveryArea && distances.map((distance) => (
                    <p key={distance.productId} className="mt-2 text-xs text-slate-500">
                      {distance.productName}: {distance.distanceKm === null ? "Distance unavailable" : `about ${distance.distanceKm} km`}
                    </p>
                  ))}
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500">Motor: Rp25.000 for up to 100 kg within 30 km. Truck: Rp85.000/ton + Rp1.000/ton/km.</p>
            </section>

            <section className="rounded-[20px] bg-white p-6">
              <h2 className="font-black">Payment Method</h2>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <button type="button" className="rounded-xl border border-[#6E9A47] bg-[#F6F8F4] p-4 text-left">
                  <BadgeCheck className="text-[#245A1F]" size={18} />
                  <p className="mt-2 font-bold">Bank Transfer / Virtual Account</p>
                  <p className="text-xs text-slate-500">Escrow Protected</p>
                </button>
                <button type="button" className="rounded-xl border border-slate-200 p-4 text-left">
                  <p className="font-bold">Corporate Invoice</p>
                  <p className="mt-2 text-xs text-slate-500">For approved buyers</p>
                </button>
              </div>
            </section>
          </div>

          <aside className="h-fit rounded-[20px] bg-white p-6 lg:sticky lg:top-24">
            <h2 className="font-black">Order Summary</h2>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Items ({items.length})</span><strong>{totalQuantityKg < 1000 ? quantityLabel(totalQuantityKg, "kg") : quantityLabel(totalQuantityKg / 1000, "tonne")}</strong></div>
              <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><strong>Rp {subtotal.toLocaleString("id-ID")}</strong></div>
              <div className="flex justify-between"><span className="text-slate-500">Logistics Fee</span><strong>Rp {Math.round(freight).toLocaleString("id-ID")}</strong></div>
              <div className="flex justify-between"><span className="text-slate-500">Platform Fee (8%)</span><strong>Rp {fee.toLocaleString("id-ID")}</strong></div>
              <div className="mt-4 flex justify-between border-t pt-4">
                <span className="font-bold">Total Amount</span>
                <strong className="text-xl text-[#245A1F]">Rp {total.toLocaleString("id-ID")}</strong>
              </div>
            </div>
            <button form="delivery-details" type="submit" disabled={confirming} className="btn-primary mt-6 w-full disabled:opacity-60">{confirming ? "Confirming..." : "Confirm & Pay with Escrow"}</button>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return <Suspense fallback={<div className="section py-20">Loading checkout...</div>}><CheckoutContent /></Suspense>;
}
