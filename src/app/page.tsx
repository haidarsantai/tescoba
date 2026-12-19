import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Factory, Flame, Handshake, Leaf, Recycle, Sprout, Truck } from "lucide-react";
import { ImpactMetrics } from "@/components/ImpactMetrics";

export default function Home() {
  const articles = [
    {
      category: "Partnership",
      title: "Agrilinc Partners with Local Farmer Groups to Turn Harvest Waste into Income",
      body: "Through direct collaboration with smallholder cooperatives in West Java, Agrilinc helps farmers list raw agricultural residues like rice straw and rice husks transparently—turning post-harvest waste into a reliable new revenue stream instead of open burning.",
      image: "/images/article-partnership.jpeg",
      imageAlt: "Agrilinc team meeting with a local farmer in a harvested rice field",
      imageClassName: "object-cover object-top",
    },
    {
      category: "Industry Voices",
      title: "Local Businesses Applaud Agrilinc for Building a Reliable Residue Supply Chain",
      body: "Industrial buyers and agribusiness partners praise Agrilinc’s structured verification, clear pricing, and integrated logistics—making it significantly easier to source consistent raw biomass and organic materials directly from farmers.",
      image: "/images/article-industry-voices.jpeg",
      imageAlt: "Agrilinc team inspecting rice straw bales at a warehouse",
      imageClassName: "object-cover",
    },
    {
      category: "Public Impact",
      title: "West Java Government Commends Agrilinc for Empowering Rural Farmers",
      body: "Recognizing its role in reducing open burning and supporting farmer welfare, local government leadership highlighted Agrilinc as a practical circular-economy model that empowers rural communities across West Java.",
      image: "/images/article-public-impact.jpeg",
      imageAlt: "Agrilinc meeting with West Java government representatives and local farmers",
      imageClassName: "object-cover object-top",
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
      <div className="bg-[#0F2E12] text-[#F6F8F4]">
        <div className="section flex min-h-12 items-center justify-center py-3 text-sm font-bold">
          <span>Everything in one link, Agrilinc</span>
        </div>
      </div>
      <section className="section grid min-h-[560px] items-center gap-10 py-14 lg:grid-cols-2">
        <div>
          <p className="mt-4 text-sm font-semibold text-[#6E9A47]">West Java circular supply pilot</p>
          <h1 className="mt-7 max-w-xl text-5xl font-black leading-[1.05] text-[#0F2E12] md:text-6xl">Linking Agricultural Waste to Value.</h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">Indonesia&apos;s B2B marketplace for raw agricultural residues. Verified supply, transparent pricing, and reliable logistics.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/marketplace" className="btn-primary">Explore Marketplace <ArrowRight className="ml-2" size={17}/></Link>
            <Link href="/farmer" className="btn-outline">List Your Waste</Link>
          </div>
        </div>
        <div className="relative h-[500px]"><Image src="/images/hero-farmer.png?v=2" alt="Indonesian farmer holding agricultural produce" fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-contain"/></div>
      </section>
      <ImpactMetrics />
      <section className="section py-20">
        <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,384px)_minmax(0,1fr)]">
          <div className="relative aspect-[3/4] w-full max-w-[384px] overflow-hidden rounded-[24px] bg-white">
            <Image
              src="/images/farmer-comparison.png?v=2"
              alt="Indonesian farmer presenting a chair made from agricultural residue"
              fill
              sizes="(max-width: 640px) 100vw, 384px"
              className="object-contain object-bottom"
            />
          </div>
          <div className="flex h-full flex-col justify-between gap-4">
            <div className="flex flex-1 flex-col justify-center rounded-[24px] border border-orange-100 bg-orange-50/60 p-6 md:p-8">
              <div className="flex items-center justify-between"><p className="text-sm font-bold text-orange-700">Without Agrilinc</p><Flame size={25} className="text-orange-600"/></div>
              <h2 className="mt-3 text-3xl font-black text-[#0F2E12]">Informal open burning</h2>
              <p className="mt-4 leading-7 text-slate-600">Residue has low visibility, volatile pricing, uncertain quality, and often becomes a waste problem.</p>
            </div>
            <div className="flex flex-1 flex-col justify-center rounded-[24px] border border-[#DCE9D3] bg-[#F6F8F4] p-6 md:p-8">
              <div className="flex items-center justify-between"><p className="text-sm font-bold text-[#245A1F]">With Agrilinc</p><Handshake size={25} className="text-[#245A1F]"/></div>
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
        <p className="text-sm font-bold uppercase tracking-[.18em] text-[#6E9A47]">ARTICLES</p>
        <h2 className="mt-3 text-4xl font-black text-[#0F2E12]">Stories from the Agrilinc Ecosystem</h2>
        <p className="mt-3 text-sm text-slate-500">Updates, collaborations, and impact stories from farmers, industrial buyers, and local communities.</p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {articles.map((article) => (
            <article key={article.title} className="overflow-hidden rounded-[20px] border border-slate-100 bg-white shadow-sm">
              <div className="relative aspect-[4/3] bg-[#F6F8F4]">
                <Image src={article.image} alt={article.imageAlt} fill sizes="(max-width: 768px) 100vw, 33vw" className={article.imageClassName}/>
              </div>
              <div className="p-5">
                <span className="inline-flex rounded-full bg-[#F0F5EC] px-3 py-1 text-xs font-bold text-[#245A1F]">{article.category}</span>
                <h3 className="mt-4 text-lg font-black text-[#0F2E12]">{article.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{article.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section id="about-us" className="section pb-20">
        <div className="rounded-[24px] border border-[#DCE9D3] bg-[#F6F8F4] p-6 md:p-8">
          <p className="text-sm font-bold uppercase tracking-[.18em] text-[#6E9A47]">ABOUT US</p>
          <h2 className="mt-3 text-3xl font-black text-[#0F2E12]">Connecting agricultural residue to new value</h2>
          <div className="mt-4 space-y-4 leading-7 text-slate-600">
            <p>AGRILINC is an asset-light B2B digital marketplace headquartered in Tangerang, Indonesia, dedicated to transforming raw agricultural residues into reliable industrial supply. By connecting smallholder farmers and cooperatives directly with commercial buyers, we replace informal open burning with a transparent, circular-economy supply chain.</p>
            <p>Piloting with rice straw across West Java, our platform covers raw biomass commodities—including rice straw, rice husks, corn cobs, and coconut husks. Powered by AI-assisted photo verification and pricing insights, escrow-protected transactions, and integrated logistics estimation, AGRILINC helps rural communities earn new income while giving businesses dependable, traceable raw materials.</p>
          </div>
          <div className="mt-6 grid w-full grid-cols-1 gap-4 border-t border-[#DCE9D3] pt-5 sm:grid-cols-3">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[.08em] text-[#3F7A2E]">Focus</p>
              <p className="mt-1 text-sm font-semibold text-[#245A1F]">Raw agricultural residues (B2B)</p>
            </div>
            <div className="min-w-0 sm:text-center">
              <p className="text-xs font-bold uppercase tracking-[.08em] text-[#3F7A2E]">Pilot Region</p>
              <p className="mt-1 text-sm font-semibold text-[#245A1F]">West Java, Indonesia</p>
            </div>
            <div className="min-w-0 sm:text-right">
              <p className="text-xs font-bold uppercase tracking-[.08em] text-[#3F7A2E]">Impact Alignment</p>
              <p className="mt-1 text-sm font-semibold text-[#245A1F]">SDG 8, 9, 12 &amp; 13</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
