"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { CheckCircle2, KeyRound } from "lucide-react";

export default function ForgotPasswordPage() {
  const { lang } = useApp();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, phone }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Verification failed");
      }
      setResetToken(json.resetToken);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not verify account"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (newPassword.length < 6) {
      setError(
        lang === "bn"
          ? "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।"
          : "Password must be at least 6 characters."
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(
        lang === "bn"
          ? "দুটি পাসওয়ার্ড একরকম হয়নি।"
          : "Passwords do not match."
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resetToken, newPassword }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Reset failed");
      }
      setDone(true);
      setTimeout(() => router.push("/login"), 2000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not reset password"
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
            <KeyRound className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-emeraldDeep">
            {lang === "bn" ? "পাসওয়ার্ড পুনরুদ্ধার" : "Reset Password"}
          </h1>
          <p className="mt-1.5 text-xs text-mutedInk">
            {lang === "bn"
              ? "আপনার নিবন্ধিত ইমেইল ও মোবাইল নম্বর যাচাই করে নতুন পাসওয়ার্ড সেট করুন"
              : "Verify your registered email and phone number to set a new password"}
          </p>
        </div>

        {done ? (
          <div className="mt-6 rounded-xl bg-emeraldSoft p-5 text-center text-emeraldDeep">
            <CheckCircle2 className="mx-auto h-8 w-8" />
            <p className="mt-2 text-sm font-bold">
              {lang === "bn"
                ? "পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে!"
                : "Password reset successfully!"}
            </p>
            <p className="mt-1 text-xs">
              {lang === "bn"
                ? "লগইন পেজে নিয়ে যাওয়া হচ্ছে..."
                : "Redirecting to sign in..."}
            </p>
          </div>
        ) : !resetToken ? (
          <form onSubmit={handleVerify} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-mutedInk">
                {lang === "bn" ? "নিবন্ধিত ইমেইল *" : "Registered Email *"}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm focus:border-emeraldDeep focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-mutedInk">
                {lang === "bn" ? "নিবন্ধিত মোবাইল নম্বর *" : "Registered Phone *"}
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 17XX-XXXXXX"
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
              className="w-full rounded-xl bg-emeraldDeep px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-emeraldDark disabled:opacity-60"
            >
              {loading
                ? lang === "bn"
                  ? "যাচাই হচ্ছে..."
                  : "Verifying..."
                : lang === "bn"
                  ? "অ্যাকাউন্ট যাচাই করুন"
                  : "Verify Account"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-mutedInk">
                {lang === "bn" ? "নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) *" : "New Password *"}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm focus:border-emeraldDeep focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-mutedInk">
                {lang === "bn" ? "নতুন পাসওয়ার্ড নিশ্চিত করুন *" : "Confirm New Password *"}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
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
              className="w-full rounded-xl bg-goldAccent px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-goldAccent/90 disabled:opacity-60"
            >
              {loading
                ? lang === "bn"
                  ? "সংরক্ষণ হচ্ছে..."
                  : "Saving..."
                : lang === "bn"
                  ? "নতুন পাসওয়ার্ড সেভ করুন"
                  : "Save New Password"}
            </button>
          </form>
        )}

        <p className="mt-5 text-center text-xs text-mutedInk">
          <Link href="/login" className="font-bold text-emeraldDeep underline">
            {lang === "bn" ? "← সাইন ইন পেজে ফিরে যান" : "← Back to Sign In"}
          </Link>
        </p>
      </div>
    </div>
  );
}
