"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { t, translations } from "@/lib/i18n";
import BiodataCard from "@/components/BiodataCard";
import {
  Bookmark,
  Edit3,
  Eye,
  FilePlus2,
  Send,
  Trash2,
  UserCheck,
} from "lucide-react";

export default function DashboardPage() {
  const {
    lang,
    biodatas,
    myBiodataIds,
    shortlistIds,
    sentRequests,
    deleteBiodata,
  } = useApp();

  const [tab, setTab] = useState<"mine" | "saved" | "requests">("mine");

  const myBiodatas = biodatas.filter((b) => myBiodataIds.includes(b.id));
  const savedBiodatas = biodatas.filter((b) => shortlistIds.includes(b.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-emeraldDeep/10 pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-emeraldDeep sm:text-3xl">
            {t(translations.nav.dashboard, lang)}
          </h1>
          <p className="mt-1 text-sm text-mutedInk">
            {lang === "bn"
              ? "আপনার তৈরি বায়োডাটা, সংরক্ষিত প্রোফাইল ও পাঠানো প্রস্তাব পরিচালনা করুন"
              : "Manage your created biodatas, shortlisted profiles, and sent requests"}
          </p>
        </div>

        <Link
          href="/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emeraldDeep px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emeraldDark"
        >
          <FilePlus2 className="h-4 w-4" />
          {t(translations.hero.ctaCreate, lang)}
        </Link>
      </div>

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
          {lang === "bn" ? "পাঠানো প্রস্তাব" : "Sent Proposals"} ({sentRequests.length})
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
                {myBiodatas.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-2xl border border-emeraldDeep/15 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-emeraldSoft px-2.5 py-0.5 text-xs font-bold text-emeraldDeep">
                        {b.biodataNumber}
                      </span>
                      <span className="text-xs font-semibold text-mutedInk">
                        {b.type === "groom"
                          ? lang === "bn"
                            ? "পাত্র"
                            : "Groom"
                          : lang === "bn"
                            ? "পাত্রী"
                            : "Bride"}
                      </span>
                    </div>
                    <h3 className="mt-3 text-lg font-bold text-ink">{b.fullName}</h3>
                    <p className="text-xs text-mutedInk">
                      {b.occupation} • {b.presentDistrict}
                    </p>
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
                ))}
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
            {sentRequests.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-emeraldDeep/25 bg-white p-12 text-center">
                <p className="text-lg font-bold text-emeraldDeep">
                  {lang === "bn"
                    ? "এখনো কোনো প্রস্তাব পাঠানো হয়নি"
                    : "No proposals sent yet"}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {sentRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-emeraldDeep/15 bg-white p-5 sm:flex-row sm:items-center"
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
      </div>
    </div>
  );
}
