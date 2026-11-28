"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { ApprovalStatus, Biodata, PaymentOrder } from "@/types/biodata";
import { getAgeFromBirthYear, t, translations } from "@/lib/i18n";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Coins,
  Eye,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Trash2,
  XCircle,
} from "lucide-react";

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

function AdminContent() {
  const { lang, user, logout, moderateBiodata, deleteBiodata, refreshBiodatas } =
    useApp();
  const searchParams = useSearchParams();
  const oauthError = searchParams.get("error");

  const [adminList, setAdminList] = useState<Biodata[]>([]);
  const [orderList, setOrderList] = useState<PaymentOrder[]>([]);
  const [adminSection, setAdminSection] = useState<"biodatas" | "orders">("biodatas");
  const [loadingList, setLoadingList] = useState(false);
  const [googleEnabled, setGoogleEnabled] = useState<boolean | null>(null);
  const [filterTab, setFilterTab] = useState<"pending" | "approved" | "rejected" | "all">("pending");
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/providers", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setGoogleEnabled(Boolean(d.googleEnabled)))
      .catch(() => setGoogleEnabled(false));
  }, []);

  const fetchAdminBiodatas = useCallback(async () => {
    if (!user?.isAdmin) return;
    setLoadingList(true);
    try {
      const [bioRes, ordRes] = await Promise.all([
        fetch("/api/biodatas?scope=admin", { cache: "no-store" }),
        fetch("/api/packages/orders", { cache: "no-store" }),
      ]);
      if (bioRes.ok) {
        const json = await bioRes.json();
        if (Array.isArray(json.biodatas)) {
          setAdminList(json.biodatas);
        }
      }
      if (ordRes.ok) {
        const ordJson = await ordRes.json();
        if (Array.isArray(ordJson.orders)) {
          setOrderList(ordJson.orders);
        }
      }
    } finally {
      setLoadingList(false);
    }
  }, [user?.isAdmin]);

  const handleOrderModerate = async (
    orderId: string,
    status: "approved" | "rejected"
  ) => {
    setActionId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const json = await res.json();
        setOrderList((prev) =>
          prev.map((o) => (o.id === orderId ? json.order : o))
        );
      }
    } finally {
      setActionId(null);
    }
  };

  useEffect(() => {
    fetchAdminBiodatas();
  }, [fetchAdminBiodatas]);

  const handleModerate = async (id: string, status: ApprovalStatus) => {
    setActionId(id);
    try {
      const updated = await moderateBiodata(
        id,
        status,
        rejectReasons[id] || ""
      );
      if (updated) {
        setAdminList((prev) => prev.map((b) => (b.id === id ? updated : b)));
        await refreshBiodatas();
      }
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setActionId(id);
    try {
      await deleteBiodata(id);
      setAdminList((prev) => prev.filter((b) => b.id !== id));
    } finally {
      setActionId(null);
    }
  };

  if (!user?.isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-emeraldDeep/15 bg-white p-6 shadow-md sm:p-8">
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emeraldSoft text-emeraldDeep">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-2xl font-bold text-emeraldDeep">
              {lang === "bn"
                ? "অ্যাডমিন প্যানেল (Google সাইন ইন)"
                : "Admin Panel (Google Sign-In)"}
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-mutedInk">
              {lang === "bn"
                ? "কোনো পাসওয়ার্ড লাগবে না—সরাসরি আপনার অনুমোদিত Google অ্যাকাউন্ট (ridwanhassan612@gmail.com) দিয়ে সাইন ইন করে বায়োডাটা রিভিউ ও অ্যাপ্রুভ করুন।"
                : "No password required—sign in directly with your authorized Google account (ridwanhassan612@gmail.com) to review and approve biodatas."}
            </p>
          </div>

          {user && !user.isAdmin && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
              <p className="font-bold">
                {lang === "bn"
                  ? `আপনি বর্তমানে "${user.email}" দিয়ে সাইন ইন আছেন, যেটির অ্যাডমিন অনুমতি নেই।`
                  : `You are signed in as "${user.email}", which is not authorized as Admin.`}
              </p>
              <button
                type="button"
                onClick={logout}
                className="mt-2 inline-flex items-center gap-1 font-bold text-red-700 underline"
              >
                <LogOut className="h-3.5 w-3.5" />
                {lang === "bn" ? "লগআউট করে অন্য Google অ্যাকাউন্ট দিন" : "Logout and switch Google account"}
              </button>
            </div>
          )}

          {oauthError === "google_not_configured" || googleEnabled === false ? (
            <div className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <p className="font-bold">
                    {lang === "bn"
                      ? "Google OAuth সেটআপ বাকি আছে"
                      : "Google OAuth Setup Needed"}
                  </p>
                  <p className="mt-1">
                    {lang === "bn"
                      ? "Google দিয়ে সরাসরি সাইন-ইন চালু করতে Vercel Environment Variables-এ `GOOGLE_CLIENT_ID` এবং `GOOGLE_CLIENT_SECRET` যোগ করতে হবে।"
                      : "Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to Vercel Environment Variables to enable Google Sign-In."}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-amber-900">
                    Redirect URI: https://www.halalamanat.com/api/auth/google/callback
                  </p>
                </div>
              </div>
            </div>
          ) : (
            oauthError && (
              <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
                {lang === "bn"
                  ? "Google সাইন-ইন সম্পন্ন হয়নি। আবার চেষ্টা করুন।"
                  : "Google sign-in could not be completed. Please try again."}
              </div>
            )
          )}

          <div className="mt-6">
            <a
              href="/api/auth/google?redirect=/admin"
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-emeraldDeep/25 bg-white px-5 py-3.5 text-sm font-bold text-ink shadow-sm transition hover:bg-emeraldSoft"
            >
              <GoogleIcon />
              <span>
                {lang === "bn"
                  ? "Google দিয়ে সাইন ইন করুন"
                  : "Continue with Google"}
              </span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  const pendingCount = adminList.filter(
    (b) => (b.approvalStatus || "pending") === "pending"
  ).length;
  const approvedCount = adminList.filter(
    (b) => b.approvalStatus === "approved"
  ).length;
  const rejectedCount = adminList.filter(
    (b) => b.approvalStatus === "rejected"
  ).length;

  const displayed = adminList.filter((b) => {
    const st = b.approvalStatus || "pending";
    if (filterTab === "all") return true;
    return st === filterTab;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-emeraldDeep/10 pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-emeraldDeep sm:text-3xl">
            <ShieldCheck className="h-7 w-7 text-goldAccent" />
            {lang === "bn"
              ? "অ্যাডমিন যাচাই-বাছাই ও অনুমোদন প্যানেল"
              : "Admin Biodata Approval Panel"}
          </h1>
          <p className="mt-1 text-sm text-mutedInk">
            {lang === "bn"
              ? "আপনার অনুমতি (Approve) ছাড়া কোনো বায়োডাটা ওয়েবসাইটে প্রদর্শিত হবে না"
              : "No submitted biodata appears publicly until you review and approve it here"}
          </p>
        </div>

        <button
          type="button"
          onClick={fetchAdminBiodatas}
          disabled={loadingList}
          className="inline-flex items-center gap-2 rounded-xl border border-emeraldDeep/20 bg-white px-4 py-2 text-xs font-semibold text-emeraldDeep hover:bg-emeraldSoft"
        >
          <RefreshCw className={`h-4 w-4 ${loadingList ? "animate-spin" : ""}`} />
          {lang === "bn" ? "রিফ্রেশ করুন" : "Refresh"}
        </button>
      </div>

      {/* Top Admin Section Switcher */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-emeraldDeep/10 pb-4">
        <button
          type="button"
          onClick={() => setAdminSection("biodatas")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
            adminSection === "biodatas"
              ? "bg-emeraldDeep text-white shadow-sm"
              : "bg-white text-ink hover:bg-emeraldSoft"
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          {lang === "bn"
            ? `বায়োডাটা রিভিউ (${pendingCount})`
            : `Biodata Review (${pendingCount})`}
        </button>

        <button
          type="button"
          onClick={() => setAdminSection("orders")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
            adminSection === "orders"
              ? "bg-goldAccent text-white shadow-sm"
              : "bg-white text-ink hover:bg-goldLight/60"
          }`}
        >
          <Coins className="h-4 w-4" />
          {lang === "bn"
            ? `প্যাকেজ পেমেন্ট অনুমোদন (${orderList.filter((o) => o.status === "pending").length})`
            : `Package Orders (${orderList.filter((o) => o.status === "pending").length})`}
        </button>
      </div>

      {adminSection === "orders" ? (
        <div className="mt-6 space-y-3">
          {orderList.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-emeraldDeep/25 bg-white p-12 text-center text-sm text-mutedInk">
              {lang === "bn"
                ? "কোনো প্যাকেজ পেমেন্ট অনুরোধ নেই।"
                : "No package payment orders yet."}
            </div>
          ) : (
            orderList.map((ord) => (
              <div
                key={ord.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-emeraldDeep/15 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-emeraldSoft px-2.5 py-0.5 font-bold text-emeraldDeep">
                      {ord.packageName} ({ord.credits}{" "}
                      {lang === "bn" ? "ক্রেডিট" : "credits"})
                    </span>
                    <span className="font-bold text-ink">৳{ord.amountBdt}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-bold ${
                        ord.status === "approved"
                          ? "bg-emerald-100 text-emerald-800"
                          : ord.status === "rejected"
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {ord.status}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-ink">
                    {ord.userName} ({ord.userEmail})
                  </p>
                  <p className="text-mutedInk">
                    {ord.paymentMethod.toUpperCase()} • {ord.senderNumber} • TrxID:{" "}
                    <span className="font-mono font-bold text-ink">
                      {ord.transactionId}
                    </span>
                  </p>
                </div>

                {ord.status === "pending" && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={actionId === ord.id}
                      onClick={() => handleOrderModerate(ord.id, "approved")}
                      className="inline-flex items-center gap-1 rounded-xl bg-emeraldDeep px-4 py-2 text-xs font-bold text-white hover:bg-emeraldDark"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {lang === "bn" ? "অ্যাপ্রুভ ও ক্রেডিট দিন" : "Approve & Credit"}
                    </button>
                    <button
                      type="button"
                      disabled={actionId === ord.id}
                      onClick={() => handleOrderModerate(ord.id, "rejected")}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <XCircle className="h-4 w-4" />
                      {lang === "bn" ? "বাতিল" : "Reject"}
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      ) : (
        <>
      {/* Filter Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          {
            id: "pending" as const,
            bn: `অপেক্ষমান (${pendingCount})`,
            en: `Pending (${pendingCount})`,
          },
          {
            id: "approved" as const,
            bn: `অনুমোদিত (${approvedCount})`,
            en: `Approved (${approvedCount})`,
          },
          {
            id: "rejected" as const,
            bn: `বাতিল (${rejectedCount})`,
            en: `Rejected (${rejectedCount})`,
          },
          {
            id: "all" as const,
            bn: `সকল (${adminList.length})`,
            en: `All (${adminList.length})`,
          },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilterTab(item.id)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              filterTab === item.id
                ? "bg-emeraldDeep text-white"
                : "bg-white text-ink hover:bg-emeraldSoft"
            }`}
          >
            {item[lang]}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="mt-6 space-y-4">
        {displayed.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-emeraldDeep/25 bg-white p-12 text-center text-sm text-mutedInk">
            {lang === "bn"
              ? "এই তালিকায় কোনো বায়োডাটা নেই।"
              : "No biodatas in this category."}
          </div>
        ) : (
          displayed.map((b) => {
            const status = b.approvalStatus || "pending";
            const age = getAgeFromBirthYear(b.birthYear);
            const busy = actionId === b.id;
            return (
              <div
                key={b.id}
                className="rounded-2xl border border-emeraldDeep/15 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-emeraldSoft px-2.5 py-0.5 text-xs font-bold text-emeraldDeep">
                        {b.biodataNumber}
                      </span>
                      <span className="rounded-full bg-parchment px-2.5 py-0.5 text-xs font-semibold text-ink">
                        {b.type === "groom"
                          ? t(translations.options.gender.groom, lang)
                          : t(translations.options.gender.bride, lang)}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          status === "approved"
                            ? "bg-emerald-100 text-emerald-800"
                            : status === "rejected"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {status === "approved"
                          ? lang === "bn"
                            ? "অনুমোদিত"
                            : "Approved"
                          : status === "rejected"
                            ? lang === "bn"
                              ? "বাতিল"
                              : "Rejected"
                            : lang === "bn"
                              ? "অপেক্ষমান"
                              : "Pending"}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-ink">
                      {b.fullName} ({age} {t(translations.biodataLabels.years, lang)})
                    </h2>
                    <div className="grid gap-x-6 gap-y-1 text-xs text-mutedInk sm:grid-cols-2">
                      <p>
                        <strong>{lang === "bn" ? "ঠিকানা" : "Location"}:</strong>{" "}
                        {b.presentArea ? `${b.presentArea}, ` : ""}
                        {b.presentDistrict}
                      </p>
                      <p>
                        <strong>{lang === "bn" ? "শিক্ষা" : "Education"}:</strong>{" "}
                        {b.highestQualification || "—"}
                      </p>
                      <p>
                        <strong>{lang === "bn" ? "পেশা" : "Occupation"}:</strong>{" "}
                        {b.occupation || "—"}
                      </p>
                      <p>
                        <strong>{lang === "bn" ? "অভিভাবকের ফোন" : "Guardian Phone"}:</strong>{" "}
                        {b.guardianName} ({b.guardianPhone})
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId((prev) => (prev === b.id ? null : b.id))
                      }
                      className="mt-1 text-xs font-semibold text-emeraldDeep underline"
                    >
                      {expandedId === b.id
                        ? lang === "bn"
                          ? "বিস্তারিত লুকান ▲"
                          : "Hide Full Details ▲"
                        : lang === "bn"
                          ? "রিভিউয়ের জন্য সব তথ্য দেখুন ▼"
                          : "Review Full Details ▼"}
                    </button>

                    {expandedId === b.id && (
                      <div className="mt-3 grid gap-2 rounded-xl border border-emeraldDeep/10 bg-ivory p-4 text-xs text-ink sm:grid-cols-2">
                        <p>
                          <strong>{lang === "bn" ? "বৈবাহিক অবস্থা" : "Marital Status"}:</strong>{" "}
                          {t(translations.options.maritalStatus[b.maritalStatus], lang)}
                        </p>
                        <p>
                          <strong>{lang === "bn" ? "উচ্চতা ও গাত্রবর্ণ" : "Height & Complexion"}:</strong>{" "}
                          {b.height || "—"} • {t(translations.options.complexion[b.complexion], lang)}
                        </p>
                        <p>
                          <strong>{lang === "bn" ? "স্থায়ী ঠিকানা" : "Permanent Address"}:</strong>{" "}
                          {b.permanentArea ? `${b.permanentArea}, ` : ""}
                          {b.permanentDistrict}
                        </p>
                        <p>
                          <strong>{lang === "bn" ? "পিতা ও মাতা" : "Parents"}:</strong>{" "}
                          {b.fatherName} ({b.fatherOccupation}) / {b.motherName} ({b.motherOccupation})
                        </p>
                        <p>
                          <strong>{lang === "bn" ? "নামাজ" : "Prayer"}:</strong>{" "}
                          {t(translations.options.prayer[b.prayerStatus], lang)}
                        </p>
                        <p>
                          <strong>{b.type === "groom" ? (lang === "bn" ? "দাড়ি ও যৌতুক" : "Beard & Dowry") : (lang === "bn" ? "পর্দা" : "Hijab/Niqab")}:</strong>{" "}
                          {b.type === "groom"
                            ? `${b.beardStatus || "—"} | ${b.dowryStance || "—"}`
                            : b.hijabNiqabStatus || "—"}
                        </p>
                        <p className="sm:col-span-2">
                          <strong>{lang === "bn" ? "নিজের সম্পর্কে" : "About"}:</strong>{" "}
                          {b.aboutMyself || "—"}
                        </p>
                        <p className="sm:col-span-2">
                          <strong>{lang === "bn" ? "প্রত্যাশা" : "Expectations"}:</strong>{" "}
                          {b.expectedQualities || "—"}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Moderation Controls */}
                  <div className="flex flex-col gap-2 lg:w-72">
                    <div className="flex flex-wrap gap-2">
                      {status !== "approved" && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleModerate(b.id, "approved")}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emeraldDeep px-3.5 py-2 text-xs font-bold text-white hover:bg-emeraldDark disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          {lang === "bn" ? "অ্যাপ্রুভ করুন" : "Approve"}
                        </button>
                      )}

                      {status !== "pending" && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleModerate(b.id, "pending")}
                          className="inline-flex items-center justify-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800"
                        >
                          <Clock className="h-3.5 w-3.5" />
                          {lang === "bn" ? "অপেক্ষমান" : "Set Pending"}
                        </button>
                      )}

                      <Link
                        href={`/biodatas/${b.id}`}
                        className="inline-flex items-center justify-center gap-1 rounded-xl border border-emeraldDeep/20 px-3 py-2 text-xs font-semibold text-emeraldDeep hover:bg-emeraldSoft"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        {lang === "bn" ? "দেখুন" : "View"}
                      </Link>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDelete(b.id)}
                        className="inline-flex items-center justify-center rounded-xl border border-red-200 p-2 text-red-600 hover:bg-red-50"
                        title={lang === "bn" ? "ডিলিট" : "Delete"}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {status !== "rejected" && (
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={rejectReasons[b.id] || ""}
                          onChange={(e) =>
                            setRejectReasons((prev) => ({
                              ...prev,
                              [b.id]: e.target.value,
                            }))
                          }
                          placeholder={
                            lang === "bn"
                              ? "বাতিলের কারণ (ঐচ্ছিক)"
                              : "Rejection reason (optional)"
                          }
                          className="w-full rounded-lg border border-emeraldDeep/15 bg-ivory px-2.5 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleModerate(b.id, "rejected")}
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          {lang === "bn" ? "বাতিল" : "Reject"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
        </>
      )}
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-mutedInk">
          Loading...
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
