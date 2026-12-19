"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Users } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function FarmerApprovalsPage() {
  const router = useRouter();
  const { account, accounts, ready, setFarmerApproval } = useAuth();
  const [error, setError] = useState("");

  useEffect(() => {
    if (ready && (!account || account.role !== "admin")) {
      router.replace("/login?next=%2Fadmin%2Ffarmers");
    }
  }, [account, ready, router]);

  if (!ready || !account || account.role !== "admin") {
    return <div className="section py-20 text-slate-500">Checking admin access...</div>;
  }

  const farmers = accounts.filter((item) => item.role === "farmer");

  const review = (id: string, approval: "approved" | "rejected") => {
    const result = setFarmerApproval(id, approval);
    setError(result.ok ? "" : result.error);
  };

  return (
    <div className="min-h-[65vh] bg-[#F6F8F4] py-12">
      <div className="section">
        <Link href="/marketplace" className="btn-back">
          <ArrowLeft size={17} /> Marketplace
        </Link>
        <p className="mt-5 text-sm font-bold uppercase tracking-wider text-[#6E9A47]">
          Administration
        </p>
        <h1 className="mt-2 text-4xl font-black text-[#0F2E12]">Farmer access</h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          Farmer accounts can publish listings immediately. You can optionally revoke or restore access here.
        </p>

        {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <section className="mt-8 rounded-[20px] bg-white p-6">
          <div className="flex items-center gap-2">
            <Users size={19} className="text-[#6E9A47]" />
            <h2 className="text-xl font-black text-[#0F2E12]">Farmer accounts ({farmers.length})</h2>
          </div>
          {farmers.length ? (
            <div className="mt-4 divide-y divide-slate-100">
              {farmers.map((farmer) => {
                const hasAccess = farmer.approval !== "rejected";
                return (
                  <article key={farmer.id} className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="font-bold">{farmer.name}</p>
                      <p className="mt-1 text-sm text-slate-500">{farmer.email}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${hasAccess ? "bg-[#EAF3E4] text-[#245A1F]" : "bg-red-50 text-red-700"}`}>
                        {hasAccess ? "Active" : "Access revoked"}
                      </span>
                      <button onClick={() => review(farmer.id, hasAccess ? "rejected" : "approved")} className="text-sm font-bold text-[#245A1F]">
                        {hasAccess ? "Revoke access" : "Restore access"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">No farmer accounts yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}
