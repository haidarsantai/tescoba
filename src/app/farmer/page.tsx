"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Camera, CheckCircle2, Pencil, Sparkles, Trash2, Upload, X } from "lucide-react";
import Image from "next/image";
import { useAgrilinc } from "@/context/AgrilincContext";
import { useAuth } from "@/context/AuthContext";
import { moistureCondition, type Category, type Product } from "@/data/mockData";
import { normalizeWestJavaArea, westJavaAreas } from "@/data/westJavaLocations";

type PhotoAnalysis = {
  productName: string;
  category: "Rice Straw" | "Rice Husk" | "Corn Cobs" | "Coconut Husk";
  moisturePercent: number;
  minPrice: number;
  maxPrice: number;
  demandTrend: string;
  description: string;
};

const PHOTO_ANALYSIS_STAGES = [
  "Getting your photo ready",
  "Looking for visible residue details",
  "Preparing your recommendation",
];

function compressListingPhoto(file: File) {
  return new Promise<string>((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new window.Image();
    image.onload = () => {
      const scale = Math.min(1, 960 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Could not prepare the selected photo."));
        return;
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.75);
      URL.revokeObjectURL(objectUrl);
      resolve(dataUrl);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not prepare the selected photo."));
    };
    image.src = objectUrl;
  });
}

export default function FarmerPage() {
  const router=useRouter();
  const {products,addProduct,updateProduct,removeProduct}=useAgrilinc();
  const {account,ready}=useAuth();
  const [preview,setPreview]=useState("");
  const [photo,setPhoto]=useState<File | null>(null);
  const [analyzing,setAnalyzing]=useState(false);
  const [analysisStage,setAnalysisStage]=useState(0);
  const [recommendation,setRecommendation]=useState<PhotoAnalysis | null>(null);
  const [analysisError,setAnalysisError]=useState("");
  const [editingProductId,setEditingProductId]=useState<string | null>(null);
  const [formError,setFormError]=useState("");
  const [formNotice,setFormNotice]=useState("");
  const [saving,setSaving]=useState(false);
  const [form,setForm]=useState<{name:string;category:Category;location:string;stock:string;price:string;moisture:string;status:Product["status"];description:string}>({name:"",category:"Rice Straw",location:"Kabupaten Karawang",stock:"",price:"",moisture:"Dry",status:"Available",description:""});
  const myListings=products.filter((product)=>
    product.ownerId===account?.id ||
    (!product.ownerId&&product.id.startsWith("listing-")&&product.supplier===account?.name)
  );
  useEffect(()=>{
    if(ready&&!account)router.replace(`/login?next=${encodeURIComponent("/farmer")}`);
  },[account,ready,router]);
  useEffect(()=>{
    if(!preview.startsWith("blob:"))return;
    return ()=>URL.revokeObjectURL(preview);
  },[preview]);
  useEffect(()=>{
    if(!analyzing)return;
    const timer=window.setInterval(()=>{
      setAnalysisStage((current)=>Math.min(current+1,PHOTO_ANALYSIS_STAGES.length-1));
    },1600);
    return ()=>window.clearInterval(timer);
  },[analyzing]);
  const analyze=async()=> {
    if(!photo)return;
    setAnalysisStage(0);
    setAnalyzing(true);
    setAnalysisError("");
    setRecommendation(null);
    try {
      const imageData=await new Promise<string>((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>typeof reader.result==="string"?resolve(reader.result.split(",")[1]||""):reject(new Error("Could not read the selected image."));
        reader.onerror=()=>reject(new Error("Could not read the selected image."));
        reader.readAsDataURL(photo);
      });
      const response=await fetch("/api/gemini/photo",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({mimeType:photo.type,image:imageData}),
      });
      const result=await response.json() as {analysis?:PhotoAnalysis;error?:string};
      if(!response.ok||!result.analysis)throw new Error(result.error||"Photo analysis could not be completed.");
      setRecommendation(result.analysis);
    } catch(error) {
      setAnalysisError(error instanceof Error?error.message:"Photo analysis could not be completed.");
    } finally {
      setAnalyzing(false);
    }
  };
  const apply=()=> {
    if(!recommendation)return;
    setForm((current)=>({
      ...current,
      name:recommendation.productName,
      category:recommendation.category,
      price:recommendation.minPrice>0&&recommendation.maxPrice>=recommendation.minPrice
        ?String(Math.round((recommendation.minPrice+recommendation.maxPrice)/2))
        :"",
      moisture:recommendation.moisturePercent>0
        ?recommendation.moisturePercent<=15?"Dry":"Wet"
        :current.moisture,
      status:"Available",
      description:recommendation.description,
    }));
  };
  const resetForm=()=> {
    setEditingProductId(null);
    setForm({name:"",category:"Rice Straw",location:"Kabupaten Karawang",stock:"",price:"",moisture:"Dry",status:"Available",description:""});
    setFormError("");
    setRecommendation(null);
    setPhoto(null);
    setPreview("");
  };
  const startEditing=(product:Product)=> {
    setEditingProductId(product.id);
    setPhoto(null);
    setPreview(product.image);
    setForm({
      name:product.name,
      category:product.category,
      location:normalizeWestJavaArea(product.location),
      stock:String(product.stock),
      price:String(product.price),
      moisture:moistureCondition(product.moisture),
      status:product.status,
      description:product.description,
    });
    setFormError("");
    setFormNotice("");
    window.scrollTo({top:0,behavior:"smooth"});
  };
  const submit=async(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    if(account?.role!=="farmer"||account.approval==="rejected")return;
    const name=form.name.trim();
    const stock=Number(form.stock);
    const price=Number(form.price);
    if(!name||!Number.isFinite(stock)||stock<=0||!Number.isFinite(price)||price<=0){
      setFormError("Enter a product name, a volume greater than 0, and a price greater than 0.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      const image=photo
        ?await compressListingPhoto(photo)
        :editingProductId
          ?myListings.find((product)=>product.id===editingProductId)?.image||"/images/rice-straw.jpg"
          :"/images/rice-straw.jpg";
      const updates={
        name,
        category:form.category,
        location:form.location,
        stock,
        price,
        status:form.status,
        description:form.description.trim(),
        moisture:form.moisture,
        image,
      };
      if(editingProductId){
        if(!myListings.some((product)=>product.id===editingProductId)){
          setFormError("This listing is not available to edit.");
          resetForm();
          return;
        }
        updateProduct(editingProductId,updates);
        setFormNotice("Listing updated.");
      }else{
        addProduct({
          id:`listing-${crypto.randomUUID()}`,
          ownerId:account.id,
          ...updates,
          supplier:account.name,
          rating:4.5,
          sold:0,
          contamination:"< 3%",
          harvestWindow:"Current season",
          minOrder:"5 tonnes",
          packaging:"Baled / bulk",
          reviews:[],
        });
        setFormNotice("Listing published.");
      }
      resetForm();
    } catch (error) {
      setFormError(error instanceof Error?error.message:"Could not save this listing. Please try again.");
    } finally {
      setSaving(false);
    }
  };
  const deleteListing=(product:Product)=>{
    if(!window.confirm(`Delete "${product.name}"? This cannot be undone.`))return;
    removeProduct(product.id);
    if(editingProductId===product.id)resetForm();
    setFormNotice("Listing deleted.");
  };
  const changeStatus=(productId:string,status:Product["status"])=>{
    updateProduct(productId,{status});
  };
  if(!ready||!account)return <div className="section py-20 text-slate-500">Checking farmer access...</div>;
  if(account.role!=="farmer")return <div className="section min-h-[50vh] py-20"><h1 className="text-3xl font-black text-[#0F2E12]">Farmer account required</h1><p className="mt-3 text-slate-600">Log in or register with a Farmer account to publish residue listings.</p><Link href="/register" className="btn-primary mt-6">Register as a Farmer</Link></div>;
  if(account.approval==="rejected")return <div className="section min-h-[50vh] py-20"><p className="text-sm font-bold text-red-600">Farmer access</p><h1 className="mt-2 text-3xl font-black text-[#0F2E12]">Farmer access has been revoked</h1><p className="mt-3 text-slate-600">Contact the AGRILINC team if you think this was a mistake.</p></div>;
  return (
    <div className="bg-[#F6F8F4] pb-20">
      <div className="section pt-10"><p className="text-sm font-bold text-[#245A1F]">Farmer Portal</p><h1 className="mt-2 text-4xl font-black text-[#0F2E12]">List Waste Free</h1><p className="mt-3 text-slate-600">Turn agricultural residue into a verified market opportunity.</p>
        <div className="mt-8 grid gap-6 lg:grid-cols-[380px_1fr]">
          <section className="h-fit rounded-[22px] bg-white p-6"><div className="flex items-center gap-2 font-black"><Sparkles size={18} className="text-[#245A1F]"/> AI Photo Price Detector</div>
            <label className="mt-5 grid min-h-56 cursor-pointer place-items-center overflow-hidden rounded-[18px] border-2 border-dashed border-[#A9C78B] bg-[#F6F8F4] p-4 text-center">
              {preview ? <div className="relative"><Image src={preview} alt="Uploaded residue preview" width={600} height={300} unoptimized className="h-52 w-full rounded-xl object-cover"/>{analyzing&&<div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-xl bg-[#0F2E12]/15"><div className="photo-analysis-scan absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-transparent via-[#DCE9D3]/70 to-transparent"/><span className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[#245A1F] shadow"><Sparkles size={14} className="animate-pulse"/>Taking a closer look</span></div>}</div> : <div><Camera size={34} className="mx-auto text-[#6E9A47]"/><p className="mt-3 font-bold">Upload residue photo</p><p className="mt-1 text-xs text-slate-500">Drag and drop or click to browse</p><div className="btn-outline mt-4"><Upload size={16} className="mr-2"/>Choose Image</div></div>}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event)=>{
                const file=event.target.files?.[0];
                setAnalysisError("");
                setRecommendation(null);
                if(!file){setPhoto(null);setPreview("");return;}
                if(!["image/jpeg","image/png","image/webp"].includes(file.type)){
                  setPhoto(null);setPreview("");setAnalysisError("Choose a JPEG, PNG, or WebP image.");
                  return;
                }
                if(file.size>5*1024*1024){
                  setPhoto(null);setPreview("");setAnalysisError("Image must be 5 MB or smaller.");
                  return;
                }
                setPhoto(file);
                setPreview(URL.createObjectURL(file));
              }}/>
            </label>
            <button onClick={()=>void analyze()} disabled={!photo||analyzing} className="btn-primary mt-4 w-full">{analyzing?<><span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"/>Analyzing photo...</>:<><Sparkles size={16} className="mr-2"/>Analyze Photo with AI</>}</button>
            {analyzing&&<div role="status" aria-live="polite" className="mt-4 rounded-xl border border-[#DCE9D3] bg-[#F6F8F4] p-4"><div className="flex items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-[#245A1F] shadow-sm"><Sparkles size={18} className="animate-pulse"/></span><div><p className="text-sm font-bold text-[#0F2E12]">{PHOTO_ANALYSIS_STAGES[analysisStage]}<span className="inline-flex w-5 justify-start"><span className="animate-pulse">...</span></span></p><p className="mt-1 text-xs text-slate-500">This usually takes just a moment.</p></div></div><div aria-hidden="true" className="mt-4 flex gap-1.5">{PHOTO_ANALYSIS_STAGES.map((stage,index)=><span key={stage} className={`h-1.5 flex-1 rounded-full ${index<=analysisStage?"bg-[#6E9A47]":"bg-[#DCE9D3]"}`}/>)}</div></div>}
            {analysisError&&<p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{analysisError}</p>}
            {recommendation && <div className="mt-5 rounded-[16px] border border-[#DCE9D3] bg-[#F6F8F4] p-4"><div className="flex items-center gap-2 text-sm font-bold text-[#245A1F]"><CheckCircle2 size={17}/> AI Recommendation Ready</div><dl className="mt-4 space-y-3 text-sm"><div><dt className="text-slate-500">Product Name</dt><dd className="font-bold">{recommendation.productName}</dd></div><div className="flex justify-between"><span className="text-slate-500">Category</span><strong>{recommendation.category}</strong></div><div className="flex justify-between"><span className="text-slate-500">Moisture Condition</span><strong>{recommendation.moisturePercent?recommendation.moisturePercent<=15?"Dry":"Wet":"Unable to estimate"}</strong></div><div><dt className="text-slate-500">Indicative Price Range</dt><dd className="font-black text-[#245A1F]">{recommendation.minPrice&&recommendation.maxPrice?`Rp ${recommendation.minPrice.toLocaleString("id-ID")} – Rp ${recommendation.maxPrice.toLocaleString("id-ID")} / tonne`:"Unable to estimate"}</dd></div><div><dt className="text-slate-500">Suggested Sales Description</dt><dd className="mt-1 text-slate-600">{recommendation.description}</dd></div><span className="inline-block rounded-full bg-[#A9C78B] px-3 py-1 text-xs font-bold text-[#245A1F]">{recommendation.demandTrend}</span><p className="text-xs text-slate-500">AI estimate only—not a quality verification or live market quote.</p></dl><button onClick={apply} className="btn-outline mt-4 w-full">Apply Recommendation</button></div>}
          </section>
          <section className="rounded-[22px] bg-white p-6 md:p-8">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-black text-[#0F2E12]">{editingProductId?"Edit Listing":"Listing Details"}</h2>
              {editingProductId&&<button type="button" onClick={resetForm} className="flex items-center gap-1 text-sm font-bold text-slate-500"><X size={16}/>Cancel</button>}
            </div>
            {formNotice&&<p role="status" className="mt-4 rounded-lg bg-green-50 p-3 text-sm font-semibold text-green-800">{formNotice}</p>}
            {formError&&<p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{formError}</p>}
            <form onSubmit={submit} className="mt-5 grid gap-4 md:grid-cols-2">
              <label className="md:col-span-2"><span className="mb-2 block text-sm font-bold">Product Name</span><input required value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})} className="field" placeholder="Grade A Dried Rice Straw"/></label>
              <label><span className="mb-2 block text-sm font-bold">Category</span><select value={form.category} onChange={(e)=>setForm({...form,category:e.target.value as Category})} className="field"><option>Rice Straw</option><option>Rice Husk</option><option>Corn Cobs</option><option>Coconut Husk</option></select></label>
              <label><span className="mb-2 block text-sm font-bold">Location in West Java</span><select value={form.location} onChange={(e)=>setForm({...form,location:e.target.value})} className="field">{westJavaAreas.map((area)=><option key={area.value} value={area.value}>{area.label}</option>)}</select></label>
              <label><span className="mb-2 block text-sm font-bold">Available Volume (tonnes)</span><input required type="number" min="1" step="1" value={form.stock} onChange={(e)=>setForm({...form,stock:e.target.value})} className="field"/></label>
              <label><span className="mb-2 block text-sm font-bold">Price per tonne (Rp)</span><input required type="number" min="1" step="1" value={form.price} onChange={(e)=>setForm({...form,price:e.target.value})} className="field"/></label>
              <label><span className="mb-2 block text-sm font-bold">Moisture Condition</span><select value={form.moisture} onChange={(e)=>setForm({...form,moisture:e.target.value})} className="field"><option>Dry</option><option>Wet</option></select></label>
              <label><span className="mb-2 block text-sm font-bold">Supply Status</span><select value={form.status} onChange={(e)=>setForm({...form,status:e.target.value as Product["status"]})} className="field"><option>Verified Available</option><option>Available</option><option>Planned</option><option>Sold</option></select></label>
              <label className="md:col-span-2"><span className="mb-2 block text-sm font-bold">Description</span><textarea value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})} className="field" rows={4}/></label>
              <button disabled={saving} className="btn-primary md:col-span-2 disabled:cursor-not-allowed disabled:opacity-60">{saving?"Saving listing...":editingProductId?"Save Changes":"Publish Listing"}</button>
            </form>
          </section>
        </div>
        <section className="mt-8 rounded-[22px] bg-white p-6 md:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><h2 className="text-xl font-black text-[#0F2E12]">My Listings</h2><p className="mt-1 text-sm text-slate-500">{myListings.length} listing{myListings.length===1?"":"s"}</p></div>
          </div>
          {myListings.length===0 ? (
            <p className="mt-5 rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">You have no listings yet. Publish one using the form above.</p>
          ) : (
            <div className="mt-5 space-y-3">
              {myListings.map((product) => (
                <article key={product.id} className="flex flex-col gap-4 rounded-xl border border-slate-100 p-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row">
                    <Link href={`/marketplace/${product.id}`} aria-label={`View ${product.name} in Marketplace`} className="relative block aspect-[4/3] w-full shrink-0 overflow-hidden rounded-lg bg-[#F6F8F4] sm:w-32">
                      <Image src={product.image} alt={product.name} fill unoptimized={product.image.startsWith("data:")} sizes="(max-width: 640px) 100vw, 128px" className="object-cover" />
                    </Link>
                    <div className="min-w-0">
                      <p className="font-bold text-[#0F2E12]">{product.name}</p>
                      <p className="mt-1 text-sm text-slate-500">{product.category} · {normalizeWestJavaArea(product.location)} · {product.stock} tonnes · Rp {Math.round(product.price / 1000).toLocaleString("id-ID")}/kg</p>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{product.description || "No description provided."}</p>
                      <Link href={`/marketplace/${product.id}`} className="mt-2 inline-block text-sm font-bold text-[#245A1F] hover:text-[#0F2E12]">
                        View in Marketplace →
                      </Link>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select aria-label={`Status for ${product.name}`} value={product.status} onChange={(event)=>changeStatus(product.id,event.target.value as Product["status"])} className="field min-w-44 py-2">
                      <option>Verified Available</option><option>Available</option><option>Planned</option><option>Sold</option>
                    </select>
                    <button type="button" onClick={()=>startEditing(product)} className="btn-outline px-3 py-2"><Pencil size={15} className="mr-1"/>Edit</button>
                    <button type="button" onClick={()=>deleteListing(product)} className="flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-50"><Trash2 size={15}/>Delete</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
