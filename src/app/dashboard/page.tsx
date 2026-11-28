"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { t, translations } from "@/lib/i18n";
import BiodataCard from "@/components/BiodataCard";
import {
  Bookmark,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  FilePlus2,
  Inbox,
  LogIn,
  LogOut,
  Send,
  Trash2,
  UserCheck,
  UserCircle2,
  XCircle,
} from "lucide-react";

function DashboardContent() {
  const {
    lang,
    user,
    logout,
    biodatas,
    myBiodataIds,
    shortlistIds,
    sentRequests,
    deleteBiodata,
    updateRequestStatus,
  } = useApp();

  const searchParams = useSearchParams();
  const justSubmitted = searchParams.get("submitted") === "pending";
  const submittedNo = searchParams.get("no");

  const [tab, setTab] = useState<"mine" | "saved" | "requests" | "received">(
    "mine"
  );

  const myBiodatas = biodatas.filter(
    (b) =>
      myBiodataIds.includes(b.id) || (user && b.ownerUserId === user.id)
  );
  const savedBiodatas = biodatas.filter((b) => shortlistIds.includes(b.id));
  const myBioIdSet = new Set(myBiodatas.map((b) => b.id));
  const mySentRequests = user
    ? sentRequests.filter((r) => !r.senderUserId || r.senderUserId === user.id)
    : [];
  const receivedRequests = user
    ? sentRequests.filter((r) => myBioIdSet.has(r.biodataId))
    : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Account Banner */}
      <div className="flex flex-col justify-between gap-4 border-b border-emeraldDeep/10 pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-emeraldDeep sm:text-3xl">
            {t(translations.nav.dashboard, lang)}
          </h1>
          <p className="mt-1 text-sm text-mutedInk">
            {lang === "bn"
              ? "আপনার তৈরি বায়োডাটা, সংরক্ষিত প্রোফাইল ও প্রস্তাবসমূহ পরিচালনা করুন"
              : "Manage your created biodatas, shortlisted profiles, and proposals"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {user && (
            <div className="flex items-center gap-2 rounded-xl border border-emeraldDeep/15 bg-white px-3.5 py-2 text-xs">
              <UserCircle2 className="h-4 w-4 text-emeraldDeep" />
              <span className="font-bold text-ink">{user.name}</span>
              <button
                type="button"
                onClick={logout}
                className="ml-1 inline-flex items-center gap-1 text-red-600 hover:underline"
              >
                <LogOut className="h-3.5 w-3.5" />
                {lang === "bn" ? "লগআউট" : "Logout"}
              </button>
            </div>
          )}

          <Link
            href="/create"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emeraldDeep px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emeraldDark"
          >
            <FilePlus2 className="h-4 w-4" />
            {t(translations.hero.ctaCreate, lang)}
          </Link>
        </div>
      </div>

      {/* Just Submitted Notice */}
      {justSubmitted && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-bold">
              {lang === "bn"
                ? `জাযাকাল্লাহু খাইরান! আপনার বায়োডাটা (${submittedNo || ""}) সফলভাবে জমা হয়েছে।`
                : `JazakAllahu Khayran! Your biodata (${submittedNo || ""}) has been submitted.`}
            </p>
            <p className="mt-1">
              {lang === "bn"
                ? "অ্যাডমিন যাচাই-বাছাই করে অনুমোদন (Approve) দেওয়ার পরই এটি ওয়েবসাইটে সবার জন্য প্রকাশিত হবে।"
                : "It is currently pending Admin review and will go live on the website once approved."}
            </p>
          </div>
        </div>
      )}

      {/* Sign In Reminder if logged out */}
      {!user && (
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-goldAccent/30 bg-goldLight/40 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-bold text-emeraldDark">
              {lang === "bn"
                ? "অভিভাবকদের সাথে যোগাযোগ ও প্রস্তাব দেখতে সাইন ইন করুন"
                : "Sign in to view proposals and contact guardians"}
            </p>
            <p className="mt-0.5 text-xs text-mutedInk">
              {lang === "bn"
                ? "আপনার সংরক্ষিত বায়োডাটা এখনই দেখতে পারবেন, আর প্রস্তাব পাঠাতে/দেখতে সাইন ইন করুন।"
                : "You can view locally shortlisted biodatas below, and sign in to send or manage proposals."}
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/login?redirect=/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emeraldDeep px-4 py-2 text-xs font-bold text-white"
            >
              <LogIn className="h-3.5 w-3.5" />
              {lang === "bn" ? "সাইন ইন" : "Sign In"}
            </Link>
            <Link
              href="/register?redirect=/dashboard"
              className="rounded-xl border border-emeraldDeep/25 bg-white px-4 py-2 text-xs font-semibold text-emeraldDeep"
            >
              {lang === "bn" ? "রেজিস্টার" : "Register"}
            </Link>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab("mine")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            tab === "mine"
              ? "bg-emeraldDeep text-white"
              : "bg-white text-ink hover:bg-emeraldSoft"
          }`}
        >
          <UserCheck className="h-4 w-4" />
          {lang === "bn" ? "আমার বায়োডাটা" : "My Biodatas"} ({myBiodatas.length})
        </button>

        <button
          type="button"
          onClick={() => setTab("saved")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            tab === "saved"
              ? "bg-emeraldDeep text-white"
              : "bg-white text-ink hover:bg-emeraldSoft"
          }`}
        >
          <Bookmark className="h-4 w-4" />
          {lang === "bn" ? "সংরক্ষিত বায়োডাটা" : "Shortlisted"} ({savedBiodatas.length})
        </button>

        <button
          type="button"
          onClick={() => setTab("requests")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            tab === "requests"
              ? "bg-emeraldDeep text-white"
              : "bg-white text-ink hover:bg-emeraldSoft"
          }`}
        >
          <Send className="h-4 w-4" />
          {lang === "bn" ? "পাঠানো প্রস্তাব" : "Sent Proposals"} ({mySentRequests.length})
        </button>

        <button
          type="button"
          onClick={() => setTab("received")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            tab === "received"
              ? "bg-emeraldDeep text-white"
              : "bg-white text-ink hover:bg-emeraldSoft"
          }`}
        >
          <Inbox className="h-4 w-4" />
          {lang === "bn" ? "প্রাপ্ত প্রস্তাব" : "Received"} ({receivedRequests.length})
        </button>
      </div>

      {/* Tab Content */}
      <div className="mt-8">
        {tab === "mine" && (
          <>
            {myBiodatas.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-emeraldDeep/25 bg-white p-12 text-center">
                <p className="text-lg font-bold text-emeraldDeep">
                  {lang === "bn"
                    ? "আপনি এখনো কোনো বায়োডাটা তৈরি করেননি"
                    : "You haven't created any biodata yet"}
                </p>
                <p className="mt-2 text-sm text-mutedInk">
                  {lang === "bn"
                    ? "পাত্র অথবা পাত্রী যেকোনো পক্ষের জন্য এখনই একটি পূর্ণাঙ্গ বায়োডাটা তৈরি করুন।"
                    : "Create a complete Islamic marriage biodata for either groom or bride."}
                </p>
                <Link
                  href="/create"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-goldAccent px-5 py-2.5 text-sm font-bold text-white"
                >
                  <FilePlus2 className="h-4 w-4" />
                  {t(translations.hero.ctaCreate, lang)}
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {myBiodatas.map((b) => {
                  const status = b.approvalStatus || "pending";
                  return (
                    <div
                      key={b.id}
                      className="rounded-2xl border border-emeraldDeep/15 bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-emeraldSoft px-2.5 py-0.5 text-xs font-bold text-emeraldDeep">
                          {b.biodataNumber}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            status === "approved"
                              ? "bg-emerald-100 text-emerald-800"
                              : status === "rejected"
                                ? "bg-red-100 text-red-700"
                                : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {status === "approved"
                            ? lang === "bn"
                              ? "অনুমোদিত ও লাইভ"
                              : "Approved & Live"
                            : status === "rejected"
                              ? lang === "bn"
                                ? "বাতিলকৃত"
                                : "Rejected"
                              : lang === "bn"
                                ? "অনুমোদনের অপেক্ষায়"
                                : "Pending Approval"}
                        </span>
                      </div>
                      <h3 className="mt-3 text-lg font-bold text-ink">{b.fullName}</h3>
                      <p className="text-xs text-mutedInk">
                        {b.occupation} • {b.presentDistrict}
                      </p>
                      {status === "rejected" && b.rejectionReason && (
                        <p className="mt-2 rounded-lg bg-red-50 px-2.5 py-1.5 text-[11px] text-red-700">
                          {lang === "bn" ? "কারণ" : "Reason"}: {b.rejectionReason}
                        </p>
                      )}
                      <div className="mt-5 flex items-center gap-2">
                      <Link
                        href={`/biodatas/${b.id}`}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-emeraldDeep px-3 py-2 text-xs font-semibold text-white"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        {lang === "bn" ? "দেখুন" : "View"}
                      </Link>
                      <Link
                        href={`/create?edit=${b.id}`}
                        className="inline-flex items-center justify-center gap-1 rounded-xl border border-emeraldDeep/20 px-3 py-2 text-xs font-semibold text-emeraldDeep"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        {lang === "bn" ? "সম্পাদনা" : "Edit"}
                      </Link>
                      <button
                        type="button"
                        onClick={() => deleteBiodata(b.id)}
                        className="inline-flex items-center justify-center rounded-xl border border-red-200 p-2 text-red-600 hover:bg-red-50"
                        title={lang === "bn" ? "মুছে ফেলুন" : "Delete"}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {tab === "saved" && (
          <>
            {savedBiodatas.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-emeraldDeep/25 bg-white p-12 text-center">
                <p className="text-lg font-bold text-emeraldDeep">
                  {lang === "bn"
                    ? "কোনো বায়োডাটা সংরক্ষিত নেই"
                    : "No saved biodatas yet"}
                </p>
                <Link
                  href="/biodatas"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emeraldDeep px-5 py-2.5 text-sm font-semibold text-white"
                >
                  {t(translations.nav.browse, lang)}
                </Link>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {savedBiodatas.map((b) => (
                  <BiodataCard key={b.id} biodata={b} />
                ))}
              </div>
            )}
          </>
        )}

        {tab === "requests" && (
          <>
            {!user ? (
              <div className="rounded-2xl border border-dashed border-emeraldDeep/25 bg-white p-12 text-center">
                <p className="text-sm font-semibold text-emeraldDeep">
                  {lang === "bn"
                    ? "পাঠানো প্রস্তাব দেখতে সাইন ইন করুন"
                    : "Sign in to view your sent proposals"}
                </p>
              </div>
            ) : mySentRequests.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-emeraldDeep/25 bg-white p-12 text-center">
                <p className="text-lg font-bold text-emeraldDeep">
                  {lang === "bn"
                    ? "এখনো কোনো প্রস্তাব পাঠানো হয়নি"
                    : "No proposals sent yet"}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {mySentRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-emeraldDeep/15 bg-white p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-emeraldSoft px-2.5 py-0.5 text-xs font-bold text-emeraldDeep">
                          {req.biodataNumber}
                        </span>
                        <span className="rounded-full bg-parchment px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                          {req.status === "accepted"
                            ? lang === "bn"
                              ? "গৃহীত"
                              : "Accepted"
                            : req.status === "declined"
                              ? lang === "bn"
                                ? "প্রত্যাখ্যাত"
                                : "Declined"
                              : lang === "bn"
                                ? "অপেক্ষমান"
                                : "Pending"}
                        </span>
                        <span className="text-xs text-mutedInk">
                          {new Date(req.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-semibold text-ink">
                        {lang === "bn" ? "প্রেরক" : "From"}: {req.senderName} ({req.senderPhone})
                      </p>
                      {req.message && (
                        <p className="mt-1 text-xs text-mutedInk">{req.message}</p>
                      )}
                    </div>
                    <Link
                      href={`/biodatas/${req.biodataId}`}
                      className="rounded-xl bg-emeraldDeep px-4 py-2 text-center text-xs font-semibold text-white"
                    >
                      {lang === "bn" ? "বায়োডাটা দেখুন" : "View Biodata"}
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {tab === "received" && (
          <>
            {!user ? (
              <div className="rounded-2xl border border-dashed border-emeraldDeep/25 bg-white p-12 text-center">
                <p className="text-sm font-semibold text-emeraldDeep">
                  {lang === "bn"
                    ? "প্রাপ্ত প্রস্তাব দেখতে সাইন ইন করুন"
                    : "Sign in to view received proposals"}
                </p>
              </div>
            ) : receivedRequests.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-emeraldDeep/25 bg-white p-12 text-center">
                <p className="text-lg font-bold text-emeraldDeep">
                  {lang === "bn"
                    ? "এখনো কোনো প্রস্তাব আসেনি"
                    : "No received proposals yet"}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {receivedRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-emeraldDeep/15 bg-white p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-emeraldSoft px-2.5 py-0.5 text-xs font-bold text-emeraldDeep">
                          {req.biodataNumber}
                        </span>
                        <span className="text-xs text-mutedInk">
                          {new Date(req.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-bold text-ink">
                        {req.senderName} — {req.senderPhone}
                      </p>
                      {req.senderBiodataNumber && (
                        <p className="text-xs font-semibold text-emeraldDeep">
                          {lang === "bn" ? "প্রেরকের বায়োডাটা" : "Sender Biodata"}:{" "}
                          {req.senderBiodataNumber}
                        </p>
                      )}
                      {req.message && (
                        <p className="mt-1 text-xs text-mutedInk">{req.message}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateRequestStatus(req.id, "accepted")}
                        className="inline-flex items-center gap-1 rounded-xl bg-emeraldDeep px-3.5 py-2 text-xs font-semibold text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {lang === "bn" ? "গ্রহণ" : "Accept"}
                      </button>
                      <button
                        type="button"
                        onClick={() => updateRequestStatus(req.id, "declined")}
                        className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-600"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        {lang === "bn" ? "অস্বীকার" : "Decline"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-mutedInk">
          Loading...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
