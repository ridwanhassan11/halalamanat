"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { Lock, LogIn, ShieldCheck } from "lucide-react";

function LoginFormContent() {
  const { lang, login } = useApp();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/dashboard";

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(identifier, password);
      router.push(redirectTo);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : lang === "bn"
            ? "লগইন করতে সমস্যা হয়েছে"
            : "Login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-emeraldDeep/15 bg-white p-6 shadow-md sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emeraldSoft text-emeraldDeep">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-emeraldDeep">
            {lang === "bn" ? "অ্যাকাউন্টে সাইন ইন করুন" : "Sign In to Halal Amanat"}
          </h1>
          <p className="mt-1.5 text-xs text-mutedInk">
            {lang === "bn"
              ? "অভিভাবকের যোগাযোগ নম্বর দেখতে ও বিয়ের প্রস্তাব পাঠাতে সাইন ইন প্রয়োজন"
              : "Sign in to view guardian contact details and send marriage proposals"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-mutedInk">
              {lang === "bn" ? "ইমেইল অথবা মোবাইল নম্বর *" : "Email or Phone Number *"}
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={lang === "bn" ? "example@gmail.com বা 017..." : "example@gmail.com or 017..."}
              className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm focus:border-emeraldDeep focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-mutedInk">
              {lang === "bn" ? "পাসওয়ার্ড *" : "Password *"}
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm focus:border-emeraldDeep focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emeraldDeep px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emeraldDark disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {loading
              ? lang === "bn"
                ? "যাচাই হচ্ছে..."
                : "Signing in..."
              : lang === "bn"
                ? "সাইন ইন করুন"
                : "Sign In"}
          </button>
        </form>

        <div className="mt-6 rounded-xl bg-emeraldSoft/60 p-3 text-center text-xs text-emeraldDark">
          <span className="flex items-center justify-center gap-1.5 font-semibold">
            <ShieldCheck className="h-4 w-4" />
            {lang === "bn" ? "নতুন ব্যবহারকারী?" : "Don't have an account?"}
          </span>
          <Link
            href={`/register?redirect=${encodeURIComponent(redirectTo)}`}
            className="mt-1 inline-block font-bold text-emeraldDeep underline"
          >
            {lang === "bn"
              ? "বিনামূল্যে নতুন অ্যাকাউন্ট তৈরি করুন"
              : "Create a free account"}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-12 text-center text-sm text-mutedInk">
          Loading...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
