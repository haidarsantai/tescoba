"use client";

import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { useAgrilinc } from "@/context/AgrilincContext";
import { useAuth } from "@/context/AuthContext";
import { getAverageRating } from "@/data/mockData";
import { normalizeWestJavaArea, westJavaAreas } from "@/data/westJavaLocations";

const categories = ["All", "Rice Straw", "Rice Husk", "Corn Cobs", "Coconut Husk"];

function MarketplaceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const routeKey = searchParams.toString();
  const initialCategory = searchParams.get("category") || "All";
  const queryCategory = categories.includes(initialCategory) ? initialCategory : "All";
  const queryTab = searchParams.get("tab") === "wishlist" ? "Wishlist" : "All";
  const { products, wishlist } = useAgrilinc();
  const { account } = useAuth();
  const [selection, setSelection] = useState({ routeKey, category: queryCategory, tab: queryTab });
  if (selection.routeKey !== routeKey) {
    setSelection({ routeKey, category: queryCategory, tab: queryTab });
  }
  const category = selection.category;
  const tab = selection.tab;
  const setCategory = (value: string) => setSelection({ routeKey, category: value, tab: "All" });
  const setTab = (value: string) => setSelection({ routeKey, category, tab: value });
  const activeTab = tab === "Wishlist" && !account ? "All" : tab;
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("Newest");
  const [location, setLocation] = useState("All");

  const filtered = useMemo(() => {
    let result = products.filter((product) =>
      (category === "All" || product.category === category) &&
      (location === "All" || normalizeWestJavaArea(product.location) === location) &&
      (activeTab !== "Wishlist" || wishlist.includes(product.id)) &&
      `${product.name} ${product.supplier} ${product.location} ${normalizeWestJavaArea(product.location)}`.toLowerCase().includes(search.toLowerCase())
    );
    if (sort === "Price: Low to High") result = [...result].sort((a,b) => a.price-b.price);
    if (sort === "Highest Rated") result = [...result].sort((a,b) =>
      getAverageRating(b.reviews, b.rating) - getAverageRating(a.reviews, a.rating)
    );
    return result;
  }, [products, category, location, activeTab, wishlist, search, sort]);

  return (
    <div className="bg-[#F6F8F4] pb-20">
      <div className="section pt-8">
        <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
          <div className="relative overflow-hidden rounded-[22px] bg-[#DDEAD2] p-7 md:p-9"><div className="relative z-10 max-w-lg"><p className="text-sm font-bold text-[#245A1F]">Farmer supply network</p><h1 className="mt-2 text-3xl font-black text-[#0F2E12]">Modern Circular Agriculture in One Platform</h1><a href="/farmer" className="btn-primary mt-5">List your waste</a></div></div>
          <div className="rounded-[22px] bg-[#245A1F] p-7 text-white"><p className="text-sm font-bold text-[#A9C78B]">Pilot focus</p><h2 className="mt-2 text-2xl font-black">West Java Rice Straw</h2><p className="mt-3 text-sm text-white/70">Verified farmers and buyers across 5 key regencies.</p></div>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-3 rounded-[18px] bg-white p-4 shadow-sm md:grid-cols-[minmax(0,1fr)_13rem]">
          <label className="relative flex-1"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18}/><input value={search} onChange={(e)=>setSearch(e.target.value)} className="field search-field" placeholder="Search residue, supplier, or location"/></label>
          <select value={sort} onChange={(e)=>setSort(e.target.value)} className="field md:w-52"><option>Newest</option><option>Price: Low to High</option><option>Highest Rated</option></select>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {[...categories, `Wishlist (${wishlist.length})`].map((item) => <button key={item} onClick={() => {
            if (item.startsWith("Wishlist")) {
              if (!account) {
                router.push(`/login?next=${encodeURIComponent("/marketplace?tab=wishlist")}`);
                return;
              }
              setTab("Wishlist");
            } else {
              setTab("All");
              setCategory(item);
            }
          }} className={`rounded-full px-4 py-2 text-sm font-bold ${(item.startsWith("Wishlist") ? activeTab==="Wishlist" : activeTab==="All" && category===item) ? "bg-[#245A1F] text-white" : "border border-slate-200 bg-white text-slate-600"}`}>{item}</button>)}
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[210px_1fr]">
          <aside className="h-fit rounded-[18px] bg-white p-5">
            <div className="flex items-center gap-2 font-black text-[#0F2E12]"><SlidersHorizontal size={18}/> Filters</div>
            <div className="mt-6"><p className="text-sm font-bold">Category</p>{categories.slice(1).map((item)=><label key={item} className="mt-3 flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={category===item} onChange={()=>setCategory(category===item?"All":item)} />{item}</label>)}</div>
            <div className="mt-6"><p className="text-sm font-bold">Location</p><select value={location} onChange={(e)=>setLocation(e.target.value)} className="field mt-3"><option value="All">All West Java</option>{westJavaAreas.map((area)=><option key={area.value} value={area.value}>{area.label}</option>)}</select></div>
            <button onClick={()=>{setCategory("All");setTab("All");setLocation("All");setSearch("");}} className="mt-6 w-full rounded-lg border border-slate-200 py-2 text-sm font-bold text-slate-600">Reset Filters</button>
          </aside>
          <section>
            <div className="mb-5 flex items-center justify-between"><p className="text-sm text-slate-500">{filtered.length} listings found</p></div>
            {filtered.length ? <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{filtered.map((product)=><ProductCard key={product.id} product={product}/>)}</div> : <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">No listings match your filters.</div>}
          </section>
        </div>
      </div>
    </div>
  );
}

export default function MarketplacePage() {
  return <Suspense fallback={<div className="section py-20">Loading marketplace...</div>}><MarketplaceContent /></Suspense>;
}
