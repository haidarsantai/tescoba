"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, LogOut, PackageCheck, UserRound } from "lucide-react";
import { useAgrilinc } from "@/context/AgrilincContext";
import { useAuth, type Account } from "@/context/AuthContext";
import { quantityLabel } from "@/lib/product-units";

function ProfileContent({
  account,
  onLoggingOutChange,
}: {
  account: Account;
  onLoggingOutChange: (loggingOut: boolean) => void;
}) {
  const router = useRouter();
  const { updateProfile, logout } = useAuth();
  const { orders } = useAgrilinc();
  const [name, setName] = useState(account.name);
  const [email, setEmail] = useState(account.email);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const myOrders = orders.filter((order) => order.buyerId === account.id);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (newPassword && newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setSaving(true);
    try {
      const result = await updateProfile({
        name,
        email,
        currentPassword,
        newPassword,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setNotice("Profile updated.");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not update your profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    setError("");
    onLoggingOutChange(true);
    const logoutError = logout();
    if (logoutError) {
      onLoggingOutChange(false);
      setError(logoutError);
      return;
    }
    router.replace("/");
  };

  return (
    <div className="min-h-[65vh] bg-[#F6F8F4] pb-20">
      <div className="section pt-10">
        <Link href="/marketplace" className="btn-back"><ArrowLeft size={17} />Marketplace</Link>
        <div className="mt-6 flex items-center gap-3">
          <UserRound className="text-[#245A1F]" size={28} />
          <div>
            <h1 className="text-3xl font-black text-[#0F2E12]">My Profile</h1>
            <p className="mt-1 text-sm capitalize text-slate-500">{account.role} account</p>
          </div>
        </div>

        <div className="mt-7 grid items-start gap-6 lg:grid-cols-[380px_1fr]">
          <section className="rounded-[22px] bg-white p-6">
            <h2 className="text-lg font-black text-[#0F2E12]">Account details</h2>
            {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            {notice && <p role="status" className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
            <form onSubmit={submit} className="mt-5 space-y-4">
              <label className="block text-sm font-bold">
                Name
                <input required minLength={2} value={name} onChange={(event) => setName(event.target.value)} className="field mt-2" />
              </label>
              <label className="block text-sm font-bold">
                Email
                <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="field mt-2" />
              </label>
              <div className="border-t border-slate-100 pt-4">
                <p className="font-bold">Change password</p>
                <label className="mt-3 block text-sm font-semibold text-slate-600">
                  Current password
                  <input type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} className="field mt-2" />
                </label>
                <label className="mt-3 block text-sm font-semibold text-slate-600">
                  New password
                  <input type="password" minLength={8} autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className="field mt-2" />
                </label>
                <label className="mt-3 block text-sm font-semibold text-slate-600">
                  Confirm new password
                  <input type="password" minLength={8} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="field mt-2" />
                </label>
              </div>
              <button disabled={saving} className="btn-primary w-full disabled:opacity-60">{saving ? "Saving..." : "Save profile"}</button>
            </form>
            <button type="button" onClick={handleLogout} className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-bold text-red-700 hover:bg-red-50">
              <LogOut size={16} />Log out
            </button>
            <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-900">
              Logging out permanently deletes this account, its listings, reviews, cart, wishlist, and transaction history. This email cannot be registered again.
            </p>
          </section>

          <section className="rounded-[22px] bg-white p-6">
            <div className="flex items-center gap-2">
              <PackageCheck className="text-[#245A1F]" size={20} />
              <h2 className="text-lg font-black text-[#0F2E12]">Transaction history</h2>
            </div>
            {myOrders.length ? (
              <div className="mt-5 space-y-4">
                {myOrders.map((order) => (
                  <article key={order.id} className="rounded-xl border border-slate-100 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-black text-[#0F2E12]">{order.id}</p>
                        <p className="mt-1 text-xs text-slate-500">{new Date(order.createdAt).toLocaleString("id-ID")}</p>
                      </div>
                      <span className="rounded-full bg-[#F0F5EC] px-3 py-1 text-xs font-bold text-[#245A1F]">Order confirmed</span>
                    </div>
                    <div className="mt-4 divide-y divide-slate-100">
                      {order.items.map((item) => (
                        <div key={`${order.id}-${item.productId}`} className="flex flex-wrap justify-between gap-2 py-2 text-sm">
                          <span>{item.productName} · {item.supplier}</span>
                          <span className="font-semibold">{quantityLabel(item.quantityKg < 1000 ? item.quantityKg : item.quantityKg / 1000, item.quantityKg < 1000 ? "kg" : "tonne")}</span>
                        </div>
                      ))}
                    </div>
                    <p className="mt-3 text-xs text-slate-500">Delivery: {order.deliveryArea} · {order.deliveryAddress} · {order.transportMethod === "motor" ? "Motorcycle" : "Partner truck"}</p>
                    <p className="mt-3 text-right font-black text-[#245A1F]">Total Rp {order.total.toLocaleString("id-ID")}</p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-dashed border-slate-300 p-8 text-center">
                <p className="font-semibold text-slate-600">No transactions yet.</p>
                <Link href="/marketplace" className="btn-primary mt-4">Explore Marketplace</Link>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { account, ready } = useAuth();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (ready && !account && !loggingOut) {
      router.replace(`/login?next=${encodeURIComponent("/profile")}`);
    }
  }, [account, loggingOut, ready, router]);

  if (!ready || !account) return <div className="section py-20 text-slate-500">Checking account...</div>;
  return <ProfileContent key={account.id} account={account} onLoggingOutChange={setLoggingOut} />;
}
