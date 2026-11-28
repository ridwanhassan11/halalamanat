"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { ApprovalStatus, Biodata } from "@/types/biodata";
import { getAgeFromBirthYear, t, translations } from "@/lib/i18n";
import {
  CheckCircle2,
  Clock,
  Eye,
  Lock,
  LogIn,
  RefreshCw,
  ShieldCheck,
  Trash2,
  XCircle,
} from "lucide-react";

export default function AdminPage() {
  const { lang, user, login, moderateBiodata, deleteBiodata, refreshBiodatas } =
    useApp();

  const [adminList, setAdminList] = useState<Biodata[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [filterTab, setFilterTab] = useState<"pending" | "approved" | "rejected" | "all">("pending");
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);

  // Admin Login state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const fetchAdminBiodatas = useCallback(async () => {
    if (!user?.isAdmin) return;
    setLoadingList(true);
    try {
      const res = await fetch("/api/biodatas?scope=admin", {
        cache: "no-store",
      });
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.biodatas)) {
          setAdminList(json.biodatas);
        }
      }
    } finally {
      setLoadingList(false);
    }
  }, [user?.isAdmin]);

  useEffect(() => {
    fetchAdminBiodatas();
  }, [fetchAdminBiodatas]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginErr("");
    setLoggingIn(true);
    try {
      const logged = await login(email, password);
      if (!logged.isAdmin) {
        setLoginErr(
          lang === "bn"
            ? "এই অ্যাকাউন্টটির অ্যাডমিন অনুমতি নেই।"
            : "This account does not have Admin privileges."
        );
      }
    } catch (err) {
      setLoginErr(
        err instanceof Error ? err.message : "Invalid admin credentials"
      );
    } finally {
      setLoggingIn(false);
    }
  };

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
      <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-emeraldDeep/15 bg-white p-6 shadow-md sm:p-8">
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emeraldSoft text-emeraldDeep">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-2xl font-bold text-emeraldDeep">
              {lang === "bn" ? "অ্যাডমিন প্যানেল লগইন" : "Admin Moderation Login"}
            </h1>
            <p className="mt-1.5 text-xs text-mutedInk">
              {lang === "bn"
                ? "জমা দেওয়া বায়োডাটা যাচাই-বাছাই ও অ্যাপ্রুভ করতে অ্যাডমিন ইমেইল ও পাসওয়ার্ড দিয়ে প্রবেশ করুন"
                : "Sign in with Admin credentials to review and approve submitted biodatas"}
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-mutedInk">
                {lang === "bn" ? "অ্যাডমিন ইমেইল *" : "Admin Email *"}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ridwanhassan612@gmail.com"
                className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm focus:border-emeraldDeep focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-mutedInk">
                {lang === "bn" ? "অ্যাডমিন পাসওয়ার্ড *" : "Admin Password *"}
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

            {loginErr && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                {loginErr}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emeraldDeep px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-emeraldDark disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {loggingIn
                ? lang === "bn"
                  ? "লগইন হচ্ছে..."
                  : "Signing in..."
                : lang === "bn"
                  ? "অ্যাডমিন লগইন"
                  : "Sign In as Admin"}
            </button>
          </form>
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
    </div>
  );
}
