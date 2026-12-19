import Link from "next/link";
import Image from "next/image";
import { AtSign, Camera, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-100 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center">
            <Image src="/images/agrilinc-logo.png" alt="AGRILINC" width={448} height={124} className="h-7 w-auto" />
          </div>
          <p className="mt-2 text-sm leading-6 text-slate-500">A marketplace connecting farmers with businesses to turn agricultural residue into new opportunities.</p>
        </div>
        <div className="text-sm">
          <h2 className="font-black text-[#0F2E12]">About</h2>
          <p className="mt-3 leading-6 text-slate-500">Explore local listings, compare supply, and support a more circular agricultural economy.</p>
          <Link href="/#about-us" className="mt-2 block font-bold text-[#245A1F]">About AGRILINC</Link>
          <Link href="/marketplace" className="mt-2 block font-bold text-[#245A1F]">Explore marketplace →</Link>
        </div>
        <div className="text-sm">
          <h2 className="font-black text-[#0F2E12]">Contact</h2>
          <div className="mt-3 flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-lg border border-[#DCE9D3] bg-[#F6F8F4] text-[#245A1F]"><Camera size={17} strokeWidth={1.75}/></span>
            <span className="font-semibold text-slate-600">agrilinc.id</span>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-lg border border-[#DCE9D3] bg-[#F6F8F4] text-[#245A1F]"><AtSign size={17} strokeWidth={1.75}/></span>
            <span className="font-semibold text-slate-600">agrilinc@gmail.com</span>
          </div>
          <p className="mt-3 text-xs leading-5 text-slate-500">Contact us to discuss supply partnerships and marketplace support.</p>
        </div>
        <div className="text-sm">
          <h2 className="font-black text-[#0F2E12]">Office</h2>
          <p className="mt-3 flex items-center gap-2 text-slate-500"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-[#DCE9D3] bg-[#F6F8F4] text-[#245A1F]"><MapPin size={17} strokeWidth={1.75}/></span><span>Tangerang, Banten, Indonesia</span></p>
          <p className="mt-3 text-xs leading-5 text-slate-500">Supporting a West Java circular supply pilot from Tangerang, Indonesia.</p>
        </div>
      </div>
    </footer>
  );
}
