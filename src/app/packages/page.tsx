"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { CONNECTION_PACKAGES, ConnectionPackage } from "@/data/packages";
import { PaymentOrder } from "@/types/biodata";
import {
  CheckCircle2,
  Coins,
  CreditCard,
  Lock,
  LogIn,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

export default function PackagesPage() {
  const { lang, user } = useApp();
  const [selectedPkg, setSelectedPkg] = useState<ConnectionPackage | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"bkash" | "nagad" | "rocket">(
    "bkash"
  );
  const [senderNumber, setSenderNumber] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitErr, setSubmitErr] = useState("");
  const [orders, setOrders] = useState<PaymentOrder[]>([]);
  const [orderSuccess, setOrderSuccess] = useState(false);

  const loadOrders = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch("/api/packages/orders", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.orders)) setOrders(json.orders);
      }
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPkg) return;
    setSubmitting(true);
    setSubmitErr("");
    try {
      const res = await fetch("/api/packages/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: selectedPkg.id,
          paymentMethod,
          senderNumber,
          transactionId,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Order failed");
      }
      setOrders((prev) => [json.order, ...prev]);
      setSelectedPkg(null);
      setSenderNumber("");
      setTransactionId("");
      setOrderSuccess(true);
    } catch (err) {
      setSubmitErr(err instanceof Error ? err.message : "Failed to submit");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mx-auto max-w-3xl text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emeraldSoft text-emeraldDeep">
          <Coins className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-3xl font-bold text-emeraldDeep sm:text-4xl">
          {lang === "bn"
            ? "যোগাযোগ প্যাকেজসমূহ (ক্রেডিট)"
            : "Guardian Contact Packages"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-mutedInk">
          {lang === "bn"
            ? "পাত্র-পাত্রী ও অভিভাবকদের ব্যক্তিগত নম্বরের সর্বোচ্চ নিরাপত্তা এবং শুধুমাত্র প্রকৃত আগ্রহীদের যাচাইকৃত যোগাযোগ নিশ্চিত করতে সাশ্রয়ী প্যাকেজ ব্যবস্থা রাখা হয়েছে।"
            : "To protect family privacy and prevent spam, viewing guardian contacts requires connection credits."}
        </p>

        {user && (
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-emeraldDeep/20 bg-emeraldSoft px-5 py-2 text-sm font-bold text-emeraldDeep">
            <Coins className="h-4 w-4 text-goldAccent" />
            <span>
              {lang === "bn"
                ? `আপনার বর্তমান ক্রেডিট: ${user.credits ?? 0}টি`
                : `Your Current Credits: ${user.credits ?? 0}`}
            </span>
          </div>
        )}
      </div>

      {orderSuccess && (
        <div className="mx-auto mt-6 max-w-2xl rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-center text-xs font-semibold text-emerald-900">
          {lang === "bn"
            ? "জাযাকাল্লাহু খাইরান! আপনার পেমেন্ট তথ্য জমা হয়েছে। অ্যাডমিন যাচাই করে অনুমোদন দেওয়ামাত্র আপনার অ্যাকাউন্টে ক্রেডিট যুক্ত হয়ে যাবে।"
            : "Payment submitted! Credits will be added to your account once approved by Admin."}
        </div>
      )}

      {/* 5 Package Cards */}
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {CONNECTION_PACKAGES.map((pkg) => (
          <div
            key={pkg.id}
            className={`relative flex flex-col justify-between rounded-2xl border p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
              pkg.popular
                ? "border-goldAccent bg-gradient-to-b from-goldLight/30 to-white ring-2 ring-goldAccent/40"
                : "border-emeraldDeep/15 bg-white"
            }`}
          >
            <div>
              {pkg.badgeBn && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    pkg.popular
                      ? "bg-goldAccent text-white"
                      : "bg-emeraldSoft text-emeraldDeep"
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  {lang === "bn" ? pkg.badgeBn : pkg.badgeEn}
                </span>
              )}

              <h2 className="mt-3 text-lg font-bold text-ink">
                {lang === "bn" ? pkg.nameBn : pkg.nameEn}
              </h2>

              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-emeraldDeep">
                  ৳{pkg.priceBdt}
                </span>
                <span className="text-xs text-mutedInk">
                  / {pkg.credits}{" "}
                  {lang === "bn" ? "টি যোগাযোগ" : "contact(s)"}
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-mutedInk">
                {lang === "bn" ? pkg.descBn : pkg.descEn}
              </p>

              <ul className="mt-4 space-y-2 text-xs text-ink/85">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emeraldDeep" />
                  <span>
                    {lang === "bn"
                      ? `${pkg.credits}টি বায়োডাটার অভিভাবক নম্বর`
                      : `${pkg.credits} guardian contact(s)`}
                  </span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emeraldDeep" />
                  <span>
                    {lang === "bn"
                      ? "আনলক করা নম্বর আজীবন ফ্রি"
                      : "Unlocked contacts stay accessible"}
                  </span>
                </li>
              </ul>
            </div>

            <div className="mt-6">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPkg(pkg);
                    setOrderSuccess(false);
                    setSubmitErr("");
                  }}
                  className={`flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                    pkg.popular
                      ? "bg-goldAccent text-white hover:bg-goldAccent/90"
                      : "bg-emeraldDeep text-white hover:bg-emeraldDark"
                  }`}
                >
                  <CreditCard className="h-3.5 w-3.5" />
                  {lang === "bn" ? "প্যাকেজ কিনুন" : "Buy Package"}
                </button>
              ) : (
                <Link
                  href="/login?redirect=/packages"
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-emeraldDeep/25 bg-ivory px-4 py-2.5 text-xs font-bold text-emeraldDeep hover:bg-emeraldSoft"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  {lang === "bn" ? "সাইন ইন করে কিনুন" : "Sign In to Buy"}
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Security Note */}
      <div className="mt-10 rounded-2xl border border-emeraldDeep/15 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-emeraldDeep" />
          <div className="text-xs leading-relaxed text-mutedInk">
            <p className="text-sm font-bold text-emeraldDeep">
              {lang === "bn"
                ? "কেন ফ্রি যোগাযোগ বন্ধ রাখা হয়েছে?"
                : "Why are guardian contacts credit-protected?"}
            </p>
            <p className="mt-1">
              {lang === "bn"
                ? "সবাই ফ্রি-তে নম্বর নিতে পারলে পাত্র-পাত্রী ও অভিভাবকদের ফোন নম্বর অপব্যবহার বা অহেতুক বিরক্তির ঝুঁকি থাকে। ক্রেডিট প্যাকেজের কারণে শুধুমাত্র প্রকৃত বিয়ের উদ্দেশ্যে আগ্রহীরাই যোগাযোগ করেন।"
                : "Allowing unrestricted free access exposes family phone numbers to spam and misuse. Connection credits ensure only serious marriage seekers contact guardians."}
            </p>
          </div>
        </div>
      </div>

      {/* User Payment Orders */}
      {user && orders.length > 0 && (
        <div className="mt-10">
          <h2 className="text-lg font-bold text-emeraldDeep">
            {lang === "bn" ? "আপনার প্যাকেজ অর্ডারসমূহ" : "Your Package Orders"}
          </h2>
          <div className="mt-4 space-y-3">
            {orders.map((ord) => (
              <div
                key={ord.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emeraldDeep/12 bg-white p-4 text-xs"
              >
                <div>
                  <span className="font-bold text-ink">
                    {ord.packageName} ({ord.credits}{" "}
                    {lang === "bn" ? "ক্রেডিট" : "credits"}) — ৳{ord.amountBdt}
                  </span>
                  <p className="mt-0.5 text-mutedInk">
                    {ord.paymentMethod.toUpperCase()} • {ord.senderNumber} • TrxID:{" "}
                    {ord.transactionId}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 font-bold ${
                    ord.status === "approved"
                      ? "bg-emerald-100 text-emerald-800"
                      : ord.status === "rejected"
                        ? "bg-red-100 text-red-700"
                        : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {ord.status === "approved"
                    ? lang === "bn"
                      ? "অনুমোদিত"
                      : "Approved"
                    : ord.status === "rejected"
                      ? lang === "bn"
                        ? "বাতিল"
                        : "Rejected"
                      : lang === "bn"
                        ? "যাচাইয়ের অপেক্ষায়"
                        : "Pending Review"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {selectedPkg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-emeraldDeep">
                {lang === "bn" ? selectedPkg.nameBn : selectedPkg.nameEn} — ৳
                {selectedPkg.priceBdt}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedPkg(null)}
                className="rounded-lg p-1 text-mutedInk hover:bg-parchment"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-3 rounded-xl border border-goldAccent/30 bg-goldLight/40 p-3.5 text-xs leading-relaxed text-ink">
              <p className="font-bold text-emeraldDark">
                {lang === "bn"
                  ? "পেমেন্ট নির্দেশনা (Send Money):"
                  : "Payment Instructions (Send Money):"}
              </p>
              <p className="mt-1">
                {lang === "bn"
                  ? `বিকাশ / নগদ / রকেটের মাধ্যমে ৳${selectedPkg.priceBdt} টাকা পাঠিয়ে নিচে আপনার নম্বর ও Transaction ID (TrxID) লিখুন।`
                  : `Send ৳${selectedPkg.priceBdt} via bKash / Nagad / Rocket and enter your sender number & TrxID below.`}
              </p>
            </div>

            <form onSubmit={handleOrderSubmit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "পেমেন্ট মাধ্যম" : "Payment Method"}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["bkash", "nagad", "rocket"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPaymentMethod(m)}
                      className={`rounded-xl border py-2 text-xs font-bold uppercase ${
                        paymentMethod === m
                          ? "border-emeraldDeep bg-emeraldDeep text-white"
                          : "border-emeraldDeep/20 bg-ivory text-ink"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "যে নম্বর থেকে টাকা পাঠিয়েছেন *" : "Sender Phone *"}
                </label>
                <input
                  type="tel"
                  required
                  value={senderNumber}
                  onChange={(e) => setSenderNumber(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "Transaction ID (TrxID) *" : "Transaction ID (TrxID) *"}
                </label>
                <input
                  type="text"
                  required
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="e.g. BJH82K91LM"
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2 text-sm"
                />
              </div>

              {submitErr && (
                <p className="text-xs font-semibold text-red-600">{submitErr}</p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedPkg(null)}
                  className="rounded-xl border border-emeraldDeep/20 px-4 py-2 text-xs font-semibold text-mutedInk"
                >
                  {lang === "bn" ? "বাতিল" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emeraldDeep px-5 py-2 text-xs font-bold text-white"
                >
                  <Lock className="h-3.5 w-3.5" />
                  {submitting
                    ? lang === "bn"
                      ? "জমা হচ্ছে..."
                      : "Submitting..."
                    : lang === "bn"
                      ? "পেমেন্ট তথ্য জমা দিন"
                      : "Submit Payment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
