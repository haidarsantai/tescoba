import Link from "next/link";
import { AtSign, Camera, Leaf, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-100 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 text-lg font-black text-[#0F2E12]"><Leaf size={20} /> AGRILINK</div>
          <p className="mt-2 text-sm leading-6 text-slate-500">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Connecting communities through a circular future.</p>
        </div>
        <div className="text-sm">
          <h2 className="font-black text-[#0F2E12]">About</h2>
          <p className="mt-3 leading-6 text-slate-500">Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor.</p>
          <Link href="/#about-us" className="mt-2 block font-bold text-[#245A1F]">About AGRILINK</Link>
          <Link href="/marketplace" className="mt-2 block font-bold text-[#245A1F]">Explore marketplace →</Link>
        </div>
        <div className="text-sm">
          <h2 className="font-black text-[#0F2E12]">Contact</h2>
          <div className="mt-3 flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#E1306C] text-white"><Camera size={17}/></span>
            <span className="font-semibold text-slate-600">Instagram</span>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#245A1F] text-white"><AtSign size={17}/></span>
            <span className="font-semibold text-slate-600">Email</span>
          </div>
          <p className="mt-3 text-xs leading-5 text-slate-500">Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
        </div>
        <div className="text-sm">
          <h2 className="font-black text-[#0F2E12]">Office</h2>
          <p className="mt-3 flex items-start gap-2 text-slate-500"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#F6C453] text-[#0F2E12]"><MapPin size={17}/></span><span>Tangerang, Banten, Indonesia</span></p>
          <p className="mt-3 text-xs leading-5 text-slate-500">Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
        </div>
      </div>
    </footer>
  );
}
