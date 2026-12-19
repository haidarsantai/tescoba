"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, MapPin, Star } from "lucide-react";
import { getAverageRating, type Product } from "@/data/mockData";
import { useAgrilinc } from "@/context/AgrilincContext";
import { useAuth } from "@/context/AuthContext";
import { normalizeWestJavaArea } from "@/data/westJavaLocations";

export function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const { wishlist, toggleWishlist } = useAgrilinc();
  const { account } = useAuth();
  const saved = wishlist.includes(product.id);
  const rating = getAverageRating(product.reviews, product.rating);
  const handleWishlist = () => {
    if (!account) {
      const returnTo = `${window.location.pathname}${window.location.search}`;
      router.push(`/login?next=${encodeURIComponent(returnTo)}`);
      return;
    }
    toggleWishlist(product.id);
  };

  return (
    <article className="overflow-hidden rounded-[20px] border border-slate-100 bg-white shadow-[0_8px_30px_rgba(15,46,18,.05)]">
      <div className="relative h-48">
        <Image src={product.image} alt={product.name} fill unoptimized={product.image.startsWith("data:")} sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw" className="object-cover" />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[#245A1F]">{product.status}</span>
        <button onClick={handleWishlist} className={`absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white ${saved ? "text-red-500" : "text-slate-500"}`} aria-label="Toggle wishlist">
          <Heart size={18} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-[#6E9A47]">{product.category}</p>
        <h3 className="mt-1 min-h-12 text-lg font-bold text-[#0F2E12]">{product.name}</h3>
        <p className="mt-2 text-sm text-slate-500">{product.supplier}</p>
        <div className="mt-3 flex items-center justify-between text-sm">
          <span className="flex items-center gap-1 text-slate-500"><MapPin size={14} />{normalizeWestJavaArea(product.location)}</span>
          <span className="flex items-center gap-1 font-bold" aria-label={`${rating.toFixed(1)} out of 5 stars from ${product.reviews.length} reviews`}>
            <Star size={14} fill="#F6C453" color="#F6C453" />{rating.toFixed(1)}
            <span className="font-normal text-slate-400">({product.reviews.length})</span>
          </span>
        </div>
        <div className="mt-5 flex items-end justify-between">
          <div><p className="text-xs text-slate-400">Price per kg</p><p className="font-black text-[#245A1F]">Rp {Math.round(product.price/1000).toLocaleString("id-ID")}</p></div>
          <p className="text-xs text-slate-500">{product.stock} tonnes</p>
        </div>
        {product.status==="Sold"
          ? <span className="mt-5 block w-full rounded-lg bg-slate-100 py-3 text-center text-sm font-bold text-slate-500">Sold Out</span>
          : <Link href={`/marketplace/${product.id}`} className="btn-primary mt-5 w-full">View / Buy</Link>}
      </div>
    </article>
  );
}
