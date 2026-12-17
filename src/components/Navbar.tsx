"use client";

import Link from "next/link";
import { Heart, Leaf, Menu, ShoppingCart, X } from "lucide-react";
import { useState } from "react";
import { useAgriLink } from "@/context/AgriLinkContext";
import { useAuth } from "@/context/AuthContext";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { wishlist, cart } = useAgriLink();
  const { account } = useAuth();
  const cartCount = cart.length;
  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur">
      <div className="relative mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-2 text-xl font-black text-[#0F2E12]">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#A9C78B]"><Leaf size={20} /></span>
          AGRILINK
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-600 lg:flex">
          <Link href="/">Home</Link><Link href="/marketplace">Marketplace</Link>
          <Link href="/#how-it-works">How It Works</Link><Link href="/#impact">Impact</Link>
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          {account && <Link href="/cart" aria-label={`Cart (${cartCount} items)`} className="relative grid h-10 w-10 place-items-center rounded-full border">
            <ShoppingCart size={18} /><span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#245A1F] px-1 text-[10px] text-white">{cartCount}</span>
          </Link>}
          {account && <Link href="/marketplace?tab=wishlist" aria-label="Wishlist" className="relative grid h-10 w-10 place-items-center rounded-full border">
            <Heart size={18} /><span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#245A1F] px-1 text-[10px] text-white">{wishlist.length}</span>
          </Link>}
          {account?.role === "admin" && <Link href="/admin/farmers" className="btn-outline">Farmer Access</Link>}
          {account?.role === "farmer" && <Link href="/farmer" className="btn-outline">List Waste</Link>}
          <Link href="/marketplace" className="btn-primary">Explore Marketplace</Link>
          {account ? (
            <Link href="/profile" className="max-w-36 truncate text-sm font-bold text-[#245A1F]" aria-label={`Profile: ${account.name}`}>{account.name}</Link>
          ) : (
            <>
              <Link href="/login" className="px-2 text-sm font-bold text-[#245A1F]">Log in</Link>
              <Link href="/register" className="rounded-lg bg-[#A9C78B] px-4 py-2 text-sm font-extrabold text-[#0F2E12]">Register</Link>
            </>
          )}
        </div>
        <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
      </div>
      {open && <nav className="border-t bg-white px-5 py-4 lg:hidden">
        <div className="flex flex-col gap-4 font-semibold">
          <Link href="/">Home</Link><Link href="/marketplace">Marketplace</Link>
          {account && <Link href="/cart">Cart ({cartCount})</Link>}
          {account && <Link href="/marketplace?tab=wishlist">Wishlist ({wishlist.length})</Link>}
          {account?.role === "farmer" && <Link href="/farmer">List Waste</Link>}
          {account?.role === "admin" && <Link href="/admin/farmers">Farmer Access</Link>}
          {account ? (
            <Link href="/profile" className="text-[#245A1F]">Profile · {account.name}</Link>
          ) : (
            <><Link href="/login">Log in</Link><Link href="/register">Register</Link></>
          )}
        </div>
      </nav>}
    </header>
  );
}
