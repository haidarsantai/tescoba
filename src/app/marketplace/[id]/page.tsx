"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import {
  ArrowLeft,
  Heart,
  MapPin,
  Minus,
  Plus,
  ShoppingCart,
  Star,
  ThumbsUp,
} from "lucide-react";
import { useAgrilinc } from "@/context/AgrilincContext";
import { useAuth } from "@/context/AuthContext";
import { getAverageRating, moistureCondition, type Review } from "@/data/mockData";
import { normalizeWestJavaArea } from "@/data/westJavaLocations";
import {
  MINIMUM_ORDER_KG,
  minimumOrderQuantityKg,
  productStockKg,
  quantityFromKg,
  quantityLabel,
  unitPrice,
  type QuantityUnit,
} from "@/lib/product-units";

const EMPTY_REVIEWS: Review[] = [];

function ProductDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const {
    products,
    wishlist,
    ready,
    toggleWishlist,
    addToCart,
    addReview,
    toggleReviewHelpful,
  } = useAgrilinc();
  const { account } = useAuth();
  const product = products.find((item) => item.id === params.id);
  const [unit, setUnit] = useState<QuantityUnit>("tonne");
  const [requestedQty, setRequestedQty] = useState(5);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [cartNotice, setCartNotice] = useState("");
  const saved = product ? wishlist.includes(product.id) : false;
  const reviews = product ? product.reviews : EMPTY_REVIEWS;
  const score = useMemo(
    () => getAverageRating(reviews, product?.rating || 0),
    [product?.rating, reviews],
  );
  const ratingCounts = useMemo(
    () => [5, 4, 3, 2, 1].map((stars) => ({
      stars,
      count: reviews.filter((review) => review.rating === stars).length,
    })),
    [reviews],
  );

  if (!product) {
    return (
      <div className="section py-24">
        <h1 className="text-3xl font-black">Listing not found</h1>
        <Link href="/marketplace" className="btn-back mt-5"><ArrowLeft size={17} />Back to marketplace</Link>
      </div>
    );
  }

  const minimumOrderKg = minimumOrderQuantityKg(product, unit);
  const minOrder = quantityFromKg(minimumOrderKg, unit);
  const stockQuantity = quantityFromKg(productStockKg(product), unit);
  const qty = Math.min(stockQuantity, Math.max(minOrder, requestedQty));
  const outOfStock = product.status === "Sold" || product.stock < 1;
  const belowMinimumStock = productStockKg(product) < MINIMUM_ORDER_KG;

  const handleWishlist = () => {
    if (!account) {
      const returnTo = `${window.location.pathname}${window.location.search}`;
      router.push(`/login?next=${encodeURIComponent(returnTo)}`);
      return;
    }
    toggleWishlist(product.id);
  };

  const changeQuantity = (nextQuantity: number) => {
    setRequestedQty(Math.min(stockQuantity, Math.max(minOrder, nextQuantity)));
  };

  const handleAddToCart = () => {
    if (addToCart(product.id, qty, unit)) {
      setCartNotice(`${quantityLabel(qty, unit)} added to your cart.`);
    } else {
      setCartNotice("This listing is not available to add to your cart.");
    }
  };

  const handleReviewSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !comment.trim()) return;
    addReview(product.id, {
      name: name.trim(),
      rating,
      comment: comment.trim(),
      reviewerId: account?.id,
    });
    setName("");
    setRating(5);
    setComment("");
  };

  return (
    <div className="bg-[#F6F8F4] pb-20">
      <div className="section pt-8">
        <Link href="/marketplace" className="btn-back"><ArrowLeft size={17} />Marketplace</Link>
        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <div className="relative aspect-square w-full overflow-hidden rounded-[22px] bg-white">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  unoptimized={product.image.startsWith("data:")}
                  className="object-cover"
                />
                <button
                  onClick={handleWishlist}
                  className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white text-[#245A1F] shadow"
                  aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
                >
                  <Heart fill={saved ? "currentColor" : "none"} />
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-[22px] bg-white p-7 lg:col-span-5">
            <p className="text-sm font-bold text-[#6E9A47]">{product.category}</p>
            <h1 className="mt-2 text-3xl font-black text-[#0F2E12]">{product.name}</h1>
            <div className="mt-3 flex items-center gap-3 text-sm">
              <span className="flex items-center gap-1 font-bold">
                <Star size={16} fill="#F6C453" color="#F6C453" />{score.toFixed(1)}
              </span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-500">{product.sold} orders completed</span>
            </div>
            <div className="mt-6">
              <p className="text-3xl font-black text-[#245A1F]">
                Rp {Math.round(unitPrice(product, unit)).toLocaleString("id-ID")}
                <span className="text-sm font-normal text-slate-500"> / {unit === "kg" ? "kg" : "ton"}</span>
              </p>
            </div>

            <div className="mt-6 rounded-xl bg-[#F6F8F4] p-4">
              <p className="font-bold">{product.supplier}</p>
              <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                <MapPin size={14} />{normalizeWestJavaArea(product.location)}
              </p>
              <span className="mt-3 inline-block rounded-full bg-[#A9C78B] px-3 py-1 text-xs font-bold text-[#245A1F]">
                Verified supplier
              </span>
            </div>

            <h2 className="mt-7 font-black text-[#0F2E12]">Technical Specifications</h2>
            <dl className="mt-3 divide-y divide-slate-100 text-sm">
              {[
                ["Moisture Condition", moistureCondition(product.moisture)],
                ["Contamination", product.contamination],
                ["Harvest Window", product.harvestWindow],
                ["Minimum Order", product.minOrder],
                ["Supply Status", product.status],
                ["Packaging", product.packaging],
              ].map(([key, value]) => (
                <div key={key} className="flex justify-between gap-4 py-3">
                  <dt className="text-slate-500">{key}</dt>
                  <dd className="text-right font-bold">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <aside className="h-fit rounded-[22px] border border-slate-100 bg-white p-6 lg:col-span-3 lg:sticky lg:top-24">
            {outOfStock ? (
              <p className="rounded-xl bg-slate-100 p-4 text-center font-bold text-slate-600">This listing is sold out.</p>
            ) : (
              <>
                <p className="font-black text-[#0F2E12]">Purchase quantity</p>
                <p className="mt-1 text-xs text-slate-500">Stock: {quantityLabel(stockQuantity, unit)}</p>
                <p className="mt-1 text-xs text-slate-500">Minimum order: {quantityLabel(minOrder, unit)}</p>
                {belowMinimumStock && <p className="mt-3 text-sm font-semibold text-red-700">Available stock is below the 100 kg minimum order.</p>}
                <div className="mt-4 flex items-center rounded-xl border p-2">
                  <button
                    onClick={() => changeQuantity(qty - 1)}
                    disabled={qty <= minOrder}
                    aria-label="Decrease quantity"
                    className="grid h-9 w-9 place-items-center rounded-lg bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  ><Minus size={16} /></button>
                  <input
                    type="number"
                    min={minOrder}
                    max={stockQuantity}
                    step="1"
                    value={qty}
                    onChange={(event) => changeQuantity(Number(event.target.value))}
                    aria-label="Purchase quantity"
                    className="w-full min-w-0 bg-transparent text-center font-black outline-none"
                  />
                  <button
                    onClick={() => changeQuantity(qty + 1)}
                    disabled={qty >= stockQuantity}
                    aria-label="Increase quantity"
                    className="grid h-9 w-9 place-items-center rounded-lg bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  ><Plus size={16} /></button>
                  <div className="ml-2 flex shrink-0 rounded-lg border border-slate-200 p-1" role="group" aria-label="Select purchase unit">
                    {(["kg", "tonne"] as const).map((option) => (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={unit === option}
                        onClick={() => {
                          setUnit(option);
                          setRequestedQty(quantityFromKg(minimumOrderQuantityKg(product, option), option));
                          setCartNotice("");
                        }}
                        className={`rounded-md px-2 py-1.5 text-xs font-bold ${unit === option ? "bg-[#245A1F] text-white" : "text-slate-600"}`}
                      >{option === "kg" ? "kg" : "ton"}</button>
                    ))}
                  </div>
                </div>
                {unit === "kg" && <p className="mt-2 text-xs text-slate-500">Smaller orders are available by kilogram, with a 100 kg minimum.</p>}
                <div className="mt-5 flex justify-between">
                  <span className="text-slate-500">Subtotal</span>
                  <strong>Rp {Math.round(unitPrice(product, unit) * qty).toLocaleString("id-ID")}</strong>
                </div>
                <button onClick={handleAddToCart} disabled={!ready || belowMinimumStock} className="btn-outline mt-5 w-full disabled:cursor-not-allowed disabled:opacity-50">
                  <ShoppingCart size={17} className="mr-2" />Add to Cart
                </button>
                <button
                  onClick={() => router.push(`/checkout?product=${product.id}&qty=${qty}&unit=${unit}`)}
                  disabled={belowMinimumStock}
                  className="btn-primary mt-3 w-full disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Buy Now
                </button>
                {cartNotice && (
                  <p role="status" className="mt-3 text-sm text-[#245A1F]">
                    {cartNotice} <Link href="/cart" className="font-bold underline">View cart</Link>
                  </p>
                )}
              </>
            )}
          </aside>
        </div>

        <section className="mt-10 rounded-[22px] bg-white p-7">
          <h2 className="text-xl font-black text-[#0F2E12]">Rating & Reviews</h2>
          <div className="mt-6 grid gap-8 md:grid-cols-[220px_1fr]">
            <div>
              <p className="text-5xl font-black text-[#0F2E12]">{score.toFixed(1)}<span className="text-lg text-slate-400">/5</span></p>
              <div className="mt-2 flex gap-1" aria-label={`${score.toFixed(1)} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} size={17} fill={star <= Math.round(score) ? "#F6C453" : "none"} color="#F6C453" />
                ))}
              </div>
              <p className="mt-2 text-sm text-slate-500">
                {reviews.length ? `Based on ${reviews.length} reviews` : "Marketplace listing rating"}
              </p>
            </div>
            <div className="space-y-2">
              {ratingCounts.map(({ stars, count }) => (
                <div key={stars} className="grid grid-cols-[32px_1fr_32px] items-center gap-3 text-sm">
                  <span className="flex items-center gap-1 font-semibold">{stars}<Star size={13} fill="#F6C453" color="#F6C453" /></span>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#F6C453]"
                      style={{ width: `${reviews.length ? (count / reviews.length) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="text-right text-slate-500">{count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 border-t border-slate-100 pt-6">
            <h3 className="font-black text-[#0F2E12]">Buyer reviews ({reviews.length})</h3>
            {reviews.length ? (
              <div className="mt-4 divide-y divide-slate-100">
                {reviews.map((review) => {
                  const helpfulBy = review.helpfulBy || [];
                  const liked = helpfulBy.includes(account?.id || "guest");
                  return (
                    <article key={review.id} className="py-5 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-bold text-[#0F2E12]">{review.name}</p>
                          <p className="mt-1 text-xs text-slate-400">{review.date}</p>
                        </div>
                        <div className="flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star key={star} size={14} fill={star <= review.rating ? "#F6C453" : "none"} color="#F6C453" />
                          ))}
                        </div>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-slate-600">{review.comment}</p>
                      <button
                        type="button"
                        aria-pressed={liked}
                        onClick={() => toggleReviewHelpful(product.id, review.id, account?.id || "guest")}
                        className={`mt-3 flex w-fit items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold ${liked ? "border-[#A9C78B] bg-[#F0F6E9] text-[#245A1F]" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}
                      >
                        <ThumbsUp size={15} />Helpful
                        <span className="rounded-full bg-white px-2 py-0.5 text-xs">{helpfulBy.length}</span>
                      </button>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500">Belum ada ulasan tertulis untuk produk ini.</p>
            )}
          </div>
        </section>

        <section className="mt-6 rounded-[22px] bg-white p-7">
          <h2 className="text-xl font-black">Write a Review</h2>
          <form onSubmit={handleReviewSubmit} className="mt-4 grid gap-3 md:grid-cols-[1fr_180px]">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="field"
              placeholder="Buyer or company name"
              required
            />
            <select value={rating} onChange={(event) => setRating(Number(event.target.value))} className="field">
              <option value={5}>5 stars</option>
              <option value={4}>4 stars</option>
              <option value={3}>3 stars</option>
              <option value={2}>2 stars</option>
              <option value={1}>1 star</option>
            </select>
            <textarea
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              className="field md:col-span-2"
              placeholder="Share your delivery and quality experience"
              rows={3}
              required
            />
            <button className="btn-primary md:w-40">Submit Review</button>
          </form>
        </section>
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  return <Suspense fallback={<div className="section py-20">Loading listing...</div>}><ProductDetailContent /></Suspense>;
}
