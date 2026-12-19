"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useAgrilinc } from "@/context/AgrilincContext";
import { useAuth } from "@/context/AuthContext";
import {
  minimumOrderQuantityKg,
  productStockKg,
  quantityFromKg,
  quantityLabel,
  unitPrice,
} from "@/lib/product-units";

export default function CartPage() {
  const { products, cart, ready, setCartQuantity, removeFromCart } = useAgrilinc();
  const { account } = useAuth();
  const items = cart.flatMap((item) => {
    const product = products.find((candidate) => candidate.id === item.productId);
    return product ? [{ ...item, product }] : [];
  });
  const subtotal = items.reduce((total, item) => total + item.product.price * item.quantityKg / 1000, 0);
  const hasUnavailableItems = items.some(
    (item) =>
      item.product.status === "Sold" ||
      item.quantityKg > productStockKg(item.product) ||
      item.quantityKg < minimumOrderQuantityKg(item.product, item.unit),
  );
  const buyerRequired = Boolean(account && account.role !== "buyer");

  if (!ready) return <div className="section py-20 text-slate-500">Loading cart...</div>;

  return (
    <div className="min-h-[65vh] bg-[#F6F8F4] pb-20">
      <div className="section pt-10">
        <Link href="/marketplace" className="btn-back"><ArrowLeft size={17} />Continue shopping</Link>
        <div className="mt-6 flex items-center gap-3">
          <ShoppingCart className="text-[#245A1F]" size={28} />
          <h1 className="text-4xl font-black text-[#0F2E12]">Shopping Cart</h1>
        </div>

        {items.length === 0 ? (
          <div className="mt-8 rounded-[22px] bg-white p-10 text-center">
            <p className="text-lg font-bold text-[#0F2E12]">Your cart is empty</p>
            <p className="mt-2 text-sm text-slate-500">Add a listing to your cart and it will appear here.</p>
            <Link href="/marketplace" className="btn-primary mt-6">Explore Marketplace</Link>
          </div>
        ) : (
          <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_360px]">
            <section className="space-y-4">
              {items.map((item) => {
                const { product, quantityKg, unit } = item;
                const sold = product.status === "Sold";
                const quantity = quantityFromKg(quantityKg, unit);
                const minimumOrderKg = minimumOrderQuantityKg(product, unit);
                const minimum = quantityFromKg(minimumOrderKg, unit);
                const belowMinimum = quantityKg < minimumOrderKg;
                return (
                  <article key={product.id} className="flex flex-col gap-4 rounded-[20px] bg-white p-5 sm:flex-row">
                    <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-xl sm:w-36">
                      <Image src={product.image} alt={product.name} fill unoptimized={product.image.startsWith("data:")} sizes="(max-width: 640px) 100vw, 144px" className="object-cover" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 sm:flex-row">
                      <div>
                        <p className="text-sm font-bold text-[#6E9A47]">{product.category}</p>
                        <Link href={`/marketplace/${product.id}`} className="mt-1 block font-black text-[#0F2E12] hover:text-[#245A1F]">{product.name}</Link>
                          <p className="mt-1 text-sm text-slate-500">{product.supplier} · {product.location}</p>
                          <p className="mt-2 font-bold text-[#245A1F]">Rp {Math.round(unitPrice(product, unit)).toLocaleString("id-ID")} / {unit === "kg" ? "kg" : "ton"}</p>
                          {belowMinimum && <p className="mt-2 text-sm font-bold text-red-700">Minimum order is {quantityLabel(minimum, unit)}. Increase quantity before checkout.</p>}
                          {(sold || quantityKg > productStockKg(product)) && <p className="mt-2 text-sm font-bold text-red-700">This listing is no longer available in the requested quantity. Update or remove it before checkout.</p>}
                      </div>
                      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                        <div className="flex items-center gap-2 rounded-lg border p-1">
                          <button
                            type="button"
                            aria-label={`Decrease ${product.name} quantity`}
                            disabled={sold || quantity <= minimum}
                            onClick={() => setCartQuantity(product.id, quantity - 1, unit)}
                            className="grid h-8 w-8 place-items-center rounded bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                          ><Minus size={15} /></button>
                          <span className="min-w-16 text-center text-sm font-bold">{quantityLabel(quantity, unit)}</span>
                          <button
                            type="button"
                            aria-label={`Increase ${product.name} quantity`}
                            disabled={sold || quantityKg >= productStockKg(product)}
                            onClick={() => setCartQuantity(product.id, quantity + 1, unit)}
                            className="grid h-8 w-8 place-items-center rounded bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                          ><Plus size={15} /></button>
                        </div>
                        <button type="button" onClick={() => removeFromCart(product.id)} className="flex items-center gap-1 text-sm font-bold text-red-700 hover:text-red-900">
                          <Trash2 size={15} />Remove
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>

            <aside className="h-fit rounded-[20px] bg-white p-6 lg:sticky lg:top-24">
              <h2 className="text-lg font-black text-[#0F2E12]">Order Summary</h2>
              <div className="mt-5 flex justify-between border-b pb-4 text-sm">
                <span className="text-slate-500">Items ({items.length})</span>
                <strong>{quantityLabel(items.reduce((total, item) => total + item.quantityKg, 0) / 1000, "tonne")}</strong>
              </div>
              <div className="mt-4 flex justify-between">
                <span className="text-slate-500">Subtotal</span>
                <strong>Rp {subtotal.toLocaleString("id-ID")}</strong>
              </div>
              <p className="mt-2 text-xs text-slate-500">Logistics and platform fees are calculated at checkout.</p>
              {buyerRequired && (
                <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Checkout requires a Buyer account.</p>
              )}
              {!account ? (
                <p className="mt-4 text-sm text-slate-500">Log in as a Buyer to continue to checkout.</p>
              ) : hasUnavailableItems || buyerRequired ? (
                <button disabled className="mt-6 w-full cursor-not-allowed rounded-lg bg-slate-300 px-4 py-3 text-sm font-extrabold text-slate-600">
                  {hasUnavailableItems ? "Update cart quantities to continue" : "Buyer account required"}
                </button>
              ) : (
                <Link href="/checkout?cart=1" className="btn-primary mt-6 w-full">Proceed to Checkout</Link>
              )}
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
