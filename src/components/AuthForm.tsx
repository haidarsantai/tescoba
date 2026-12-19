"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { demoAccountCredentials, useAuth } from "@/context/AuthContext";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, register, storageError } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"farmer" | "buyer">("buyer");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const isRegister = mode === "register";
  const switchPath = `${isRegister ? "/login" : "/register"}${
    searchParams.get("next")
      ? `?next=${encodeURIComponent(searchParams.get("next") || "")}`
      : ""
  }`;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const result = isRegister
        ? await register({ name, email, password, role })
        : await login(email, password);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      const requestedPath = searchParams.get("next");
      const nextPath =
        requestedPath?.startsWith("/") &&
        !requestedPath.startsWith("//") &&
        !requestedPath.startsWith("/login") &&
        !requestedPath.startsWith("/register")
          ? requestedPath
          : null;
      const homePath =
        result.account.role === "admin"
          ? "/admin/farmers"
          : result.account.role === "farmer"
            ? "/farmer"
            : "/marketplace";
      router.replace(nextPath || homePath);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Could not save your account. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <div className="rounded-[24px] border border-slate-100 bg-white p-7 shadow-[0_12px_42px_rgba(15,46,18,.07)] md:p-9">
        <p className="text-sm font-bold uppercase tracking-wider text-[#6E9A47]">
          AGRILINC account
        </p>
        <h1 className="mt-2 text-3xl font-black text-[#0F2E12]">
          {isRegister ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          {isRegister
            ? "Choose how you want to use the agricultural residue marketplace."
            : "Log in to list waste as a farmer or check out as a buyer."}
        </p>

        {storageError && (
          <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {storageError}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {isRegister && (
            <>
              <label className="block text-sm font-bold">
                Full name
                <input
                  required
                  minLength={2}
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="field mt-2"
                  placeholder="Your name or company"
                />
              </label>
              <label className="block text-sm font-bold">
                Account type
                <select
                  value={role}
                  onChange={(event) => setRole(event.target.value as "farmer" | "buyer")}
                  className="field mt-2"
                >
                  <option value="buyer">Buyer — source agricultural residues</option>
                  <option value="farmer">Farmer — list agricultural waste</option>
                </select>
              </label>
            </>
          )}
          <label className="block text-sm font-bold">
            Email
            <input
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="field mt-2"
              placeholder="name@company.com"
            />
          </label>
          <label className="block text-sm font-bold">
            Password
            <input
              required
              type="password"
              minLength={isRegister ? 8 : undefined}
              autoComplete={isRegister ? "new-password" : "current-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="field mt-2"
              placeholder={isRegister ? "At least 8 characters" : "Your password"}
            />
          </label>
          <button disabled={submitting} className="btn-primary w-full disabled:opacity-60">
            {submitting ? "Please wait..." : isRegister ? "Create account" : "Log in"}
          </button>
        </form>

        {mode === "login" && (
          <>
            <div className="mt-6 rounded-xl border border-[#DCE9D3] bg-[#F6F8F4] p-4 text-sm">
              <p className="font-bold text-[#0F2E12]">Demo accounts</p>
              <p className="mt-1 text-slate-600">
                Presentation use only. Account data stays in this browser.
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {(["buyer", "farmer"] as const).map((demoRole) => {
                  const credentials = demoAccountCredentials[demoRole];
                  const label = demoRole === "buyer" ? "Buyer" : "Farmer";
                  return (
                    <div key={demoRole} className="rounded-lg bg-white p-3">
                      <p className="font-bold text-[#0F2E12]">{label}</p>
                      <p className="mt-2 break-all text-xs text-slate-600">Email: {credentials.email}</p>
                      <p className="mt-1 text-xs text-slate-600">Password: {credentials.password}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setEmail(credentials.email);
                          setPassword(credentials.password);
                          setError("");
                        }}
                        className="mt-3 w-full rounded-lg border border-[#DCE9D3] px-3 py-2 text-xs font-bold text-[#245A1F] hover:bg-[#F6F8F4]"
                      >
                        Fill {label} login
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="mt-3 rounded-xl bg-[#F6F8F4] p-4 text-sm">
              <p className="font-bold text-[#0F2E12]">Administrator access</p>
              <p className="mt-2 text-slate-600">Sign in with an authorized administrator account.</p>
            </div>
          </>
        )}

        <p className="mt-6 text-center text-sm text-slate-500">
          {isRegister ? "Already have an account?" : "New to AGRILINC?"}{" "}
          <Link
            href={switchPath}
            className="font-bold text-[#245A1F]"
          >
            {isRegister ? "Log in" : "Register"}
          </Link>
        </p>
        <p className="mt-5 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-400">
          {isRegister
            ? "Account data is stored in this browser. For your security, use a unique password."
            : "Shared demo credentials are for presentation use only; do not use them for personal information."}
        </p>
      </div>
    </div>
  );
}
