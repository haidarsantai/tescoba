import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Factory, Flame, Handshake, Leaf, Recycle, Sprout, Truck } from "lucide-react";
import { ImpactMetrics } from "@/components/ImpactMetrics";

export default function Home() {
  const articles = [
    {
      title: "AGRILINK bekerja sama dengan kelompok tani",
      body: "Cerita simulasi tentang kolaborasi kelompok tani di Jawa Barat untuk mempertemukan residu pertanian dengan pembeli industri.",
      image: "/images/hero-farmer.png",
      imageAlt: "Petani memegang hasil panen",
    },
    {
      title: "Pengusaha mengapresiasi pasokan AGRILINK",
      body: "Dalam cerita demo ini, pelaku usaha mengapresiasi informasi stok dan kualitas yang lebih transparan.",
      image: "/images/rice-straw.jpg",
      imageAlt: "Residu jerami padi yang telah dikumpulkan",
    },
    {
      title: "Simulasi: pemerintah dan KDM apresiasi pemberdayaan",
      body: "Artikel fiktif untuk demo—bukan berita nyata—tentang apresiasi terhadap upaya pemberdayaan petani dan pemanfaatan residu.",
      image: "/images/hero-farmer.png",
      imageAlt: "Petani membawa hasil pertanian",
    },
  ];
  const categories = [
    ["Rice Straw", "For biofuel & composite"],
    ["Rice Husk", "For biomass & briquettes"],
    ["Corn Cobs", "For boards & biochar"],
    ["Coconut Husk", "For coir & growing media"],
  ];
  const steps = [
    ["1", "Farmer Lists Waste", Sprout],
    ["2", "Quality Verification", BadgeCheck],
    ["3", "Buyer Search / RFQ", Factory],
    ["4", "Escrow Checkout", Recycle],
    ["5", "Logistics & Review", Truck],
  ] as const;
  return (
    <>
      <section className="section grid min-h-[560px] items-center gap-10 py-14 lg:grid-cols-2">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-[#F0F5EC] px-4 py-2 text-sm font-bold text-[#245A1F]"><Leaf size={16}/> Everything in one link, Agrilink</span>
          <p className="mt-4 text-sm font-semibold text-[#6E9A47]">West Java circular supply pilot</p>
          <h1 className="mt-7 max-w-xl text-5xl font-black leading-[1.05] text-[#0F2E12] md:text-6xl">Linking Agricultural Waste to Value.</h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">Indonesia&apos;s B2B marketplace for raw agricultural residues. Verified supply, transparent pricing, and reliable logistics.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/marketplace" className="btn-primary">Explore Marketplace <ArrowRight className="ml-2" size={17}/></Link>
            <Link href="/farmer" className="btn-outline">List Your Waste</Link>
          </div>
        </div>
        <div className="relative h-[500px]"><Image src="/images/hero-farmer.png" alt="Indonesian farmer holding agricultural produce" fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-contain"/></div>
      </section>
      <ImpactMetrics />
      <section className="section py-20">
        <div className="grid items-stretch gap-5 lg:grid-cols-2">
          <div className="relative min-h-[320px] overflow-hidden rounded-[24px] lg:min-h-[420px]">
            <Image
              src="/images/hero-farmer.png"
              alt="Indonesian farmer holding agricultural produce"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="grid gap-5">
            <div className="rounded-[24px] border border-orange-100 bg-orange-50/60 p-6 md:p-8">
              <div className="flex items-center justify-between"><p className="text-sm font-bold text-orange-700">Without AgriLink</p><Flame size={25} className="text-orange-600"/></div>
              <h2 className="mt-3 text-3xl font-black text-[#0F2E12]">Informal open burning</h2>
              <p className="mt-4 leading-7 text-slate-600">Residue has low visibility, volatile pricing, uncertain quality, and often becomes a waste problem.</p>
            </div>
            <div className="rounded-[24px] border border-[#DCE9D3] bg-[#F6F8F4] p-6 md:p-8">
              <div className="flex items-center justify-between"><p className="text-sm font-bold text-[#245A1F]">With AgriLink</p><Handshake size={25} className="text-[#245A1F]"/></div>
              <h2 className="mt-3 text-3xl font-black text-[#0F2E12]">Structured circular supply</h2>
              <p className="mt-4 leading-7 text-slate-600">Verified listings, transparent transactions, protected payments, and coordinated logistics create value for all sides.</p>
            </div>
          </div>
        </div>
      </section>
      <section id="how-it-works" className="bg-[#F6F8F4] py-20">
        <div className="section"><p className="text-sm font-bold uppercase tracking-[.18em] text-[#6E9A47]">How it works</p><h2 className="mt-3 text-4xl font-black text-[#0F2E12]">From residue to reliable supply</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-5">{steps.map(([number,title,Icon]) => <div key={title} className="rounded-2xl border border-slate-100 bg-white p-5"><div className="flex items-center justify-between"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#A9C78B] text-sm font-black">{number}</span><Icon size={20} className="text-[#6E9A47]"/></div><p className="mt-5 font-bold text-[#0F2E12]">{title}</p></div>)}</div>
        </div>
      </section>
      <section className="section py-20">
        <p className="text-sm font-bold uppercase tracking-[.18em] text-[#6E9A47]">Featured commodities</p><h2 className="mt-3 text-4xl font-black text-[#0F2E12]">Raw residue categories</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map(([name,desc],index) => <Link key={name} href={`/marketplace?category=${encodeURIComponent(name)}`} className="group rounded-[20px] border border-slate-100 p-6 hover:border-[#A9C78B] hover:shadow-lg"><div className="grid h-12 w-12 place-items-center rounded-full bg-[#F0F5EC] text-[#245A1F]">{index === 0 ? <Sprout/> : index === 1 ? <Recycle/> : index === 2 ? <Leaf/> : <Factory/>}</div><h3 className="mt-5 text-xl font-black text-[#0F2E12]">{name}</h3><p className="mt-2 text-sm text-slate-500">{desc}</p><span className="mt-5 inline-flex items-center text-sm font-bold text-[#245A1F]">Explore <ArrowRight className="ml-1" size={15}/></span></Link>)}
        </div>
      </section>
      <section id="impact" className="section pb-20">
        <div className="rounded-[28px] bg-[#0F2E12] px-7 py-12 text-white md:px-12"><p className="text-sm font-bold text-[#A9C78B]">Sustainability impact</p><h2 className="mt-3 text-4xl font-black">Designed for measurable circular value</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[["SDG 8","Decent work"],["SDG 9","Industry innovation"],["SDG 12","Responsible consumption"],["SDG 13","Climate action"]].map(([sdg,label]) => <div key={sdg} className="rounded-2xl border border-white/10 bg-white/5 p-5"><p className="text-xl font-black text-[#A9C78B]">{sdg}</p><p className="mt-2 text-sm">{label}</p></div>)}</div>
          <Link href="/marketplace" className="mt-8 inline-flex min-h-11 items-center rounded-lg bg-white px-5 text-sm font-black text-[#0F2E12]">Find verified supply <ArrowRight className="ml-2" size={16}/></Link>
        </div>
      </section>
      <section className="section pb-20">
        <p className="text-sm font-bold uppercase tracking-[.18em] text-[#6E9A47]">Demo stories</p>
        <h2 className="mt-3 text-4xl font-black text-[#0F2E12]">Cerita dari ekosistem AGRILINK</h2>
        <p className="mt-3 text-sm text-slate-500">Artikel berikut adalah konten simulasi untuk demo.</p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {articles.map((article) => (
            <article key={article.title} className="overflow-hidden rounded-[20px] border border-slate-100 bg-white shadow-sm">
              <div className="relative h-48 bg-[#F6F8F4]">
                <Image src={article.image} alt={article.imageAlt} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover"/>
              </div>
              <div className="p-5">
                <span className="rounded-full bg-[#F0F5EC] px-3 py-1 text-xs font-bold text-[#245A1F]">Cerita simulasi</span>
                <h3 className="mt-4 text-lg font-black text-[#0F2E12]">{article.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{article.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section id="about-us" className="section pb-20">
        <div className="rounded-[24px] border border-[#DCE9D3] bg-[#F6F8F4] p-8">
          <p className="text-sm font-bold uppercase tracking-[.18em] text-[#6E9A47]">About us</p>
          <h2 className="mt-3 text-3xl font-black text-[#0F2E12]">Connecting agricultural residue to new value</h2>
          <p className="mt-4 max-w-3xl leading-7 text-slate-600">AGRILINK is a demo marketplace that helps farmers and businesses discover agricultural residue, make supply more visible, and explore circular partnerships.</p>
        </div>
      </section>
    </>
  );
}
