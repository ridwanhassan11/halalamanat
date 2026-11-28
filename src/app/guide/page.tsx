"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  FilePlus2,
  HeartHandshake,
  ShieldCheck,
} from "lucide-react";

const FAQS = [
  {
    q: {
      bn: "লগইন না করেই কি ওয়েবসাইটের বায়োডাটা দেখা যাবে?",
      en: "Can visitors browse biodatas without signing in?",
    },
    a: {
      bn: "হ্যাঁ! যে কেউ সাইন ইন ছাড়াই সব পাত্র-পাত্রীর বায়োডাটা দেখতে, বিভাগ/জেলা/থানা অনুযায়ী ফিল্টার করতে এবং বায়োডাটা প্রিন্ট বা PDF করতে পারবেন। তবে গোপনীয়তা ও নিরাপত্তার স্বার্থে অভিভাবকের ফোন নম্বর দেখতে এবং বিয়ের প্রস্তাব পাঠাতে অবশ্যই সাইন ইন করতে হবে।",
      en: "Yes! Anyone can browse, filter by division/district/thana, read full biodatas, and print/save PDFs without signing in. However, to protect privacy, signing in is strictly required to view guardian contact details or send marriage proposals.",
    },
  },
  {
    q: {
      bn: "পাত্র এবং পাত্রী উভয়ই কি বায়োডাটা তৈরি করতে পারবেন?",
      en: "Can both grooms and brides create biodatas?",
    },
    a: {
      bn: "হ্যাঁ। পাত্র, পাত্রী অথবা তাদের অভিভাবক যে কেউ ধাপে ধাপে পূর্ণাঙ্গ ইসলামিক বায়োডাটা তৈরি করতে পারবেন। পাত্রের জন্য দাড়ি, টাখনুর ওপর কাপড় ও যৌতুক সংক্রান্ত প্রশ্ন এবং পাত্রীর জন্য পর্দা, নিকাব ও বিয়ের পর পড়াশোনা/চাকরি সংক্রান্ত আলাদা ঘর রাখা হয়েছে।",
      en: "Yes. Both grooms and brides (or their guardians) can create complete biodatas. The builder includes dedicated sections for grooms (beard, clothing above ankle, anti-dowry stance) and brides (hijab/niqab, study/career after marriage).",
    },
  },
  {
    q: {
      bn: "এখানে কি ছবি আপলোড করা বাধ্যতামূলক?",
      en: "Is uploading a photo required?",
    },
    a: {
      bn: "না। শরয়ী পর্দা ও সম্মানের কথা বিবেচনা করে পাবলিক প্রোফাইলে ছবি প্রকাশের ব্যবস্থা রাখা হয়নি। পাত্র-পাত্রী বা অভিভাবকরা যোগাযোগের পর পারিবারিকভাবে শরয়ী বিধান মেনে দেখা-সাক্ষাৎ করবেন।",
      en: "No. Respecting Islamic modesty and privacy, public photos are not displayed on profiles. Families connect via guardians first before arranging a proper Shar'i viewing.",
    },
  },
  {
    q: {
      bn: "বায়োডাটা কীভাবে PDF বা প্রিন্ট করব?",
      en: "How do I save a biodata as PDF or print it?",
    },
    a: {
      bn: "যেকোনো বায়োডাটার বিস্তারিত পেজে গিয়ে উপরের ডানদিকে থাকা “প্রিন্ট / PDF ডাউনলোড” বাটনে ক্লিক করলেই সুন্দর A4 ফরম্যাটে প্রিন্ট বা PDF সেভ করা যাবে।",
      en: "Open any biodata detail page and click the “Print / Save PDF” button at the top to print or save a clean A4-formatted PDF.",
    },
  },
  {
    q: {
      bn: "অভিভাবককে না জানিয়ে কি বায়োডাটা প্রকাশ করা যাবে?",
      en: "Can I publish a biodata without my guardian's knowledge?",
    },
    a: {
      bn: "না। প্রতিটি বায়োডাটার শেষে অভিভাবকের নাম ও যোগাযোগ নম্বর দেওয়া এবং “আমার অভিভাবক বিয়ের বিষয়ে অবগত আছেন” মর্মে অঙ্গীকার করা বাধ্যতামূলক।",
      en: "No. Every biodata requires guardian contact details and a solemn pledge confirming the guardian is aware of the marriage profile.",
    },
  },
];

export default function GuidePage() {
  const { lang } = useApp();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emeraldSoft text-emeraldDeep">
          <BookOpen className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-3xl font-bold text-emeraldDeep">
          {lang === "bn"
            ? "বিবাহ নির্দেশিকা ও প্রশ্নোত্তর"
            : "Marriage Guide & Frequently Asked Questions"}
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-mutedInk">
          {lang === "bn"
            ? "সুন্নাহ মোতাবেক দ্বীনদার জীবনসঙ্গী নির্বাচন, বায়োডাটা তৈরি এবং অভিভাবকের মাধ্যমে প্রস্তাব পাঠানোর নিয়মাবলি"
            : "Guidelines for choosing a righteous spouse according to the Sunnah, writing an honest biodata, and connecting via guardians"}
        </p>
      </div>

      {/* 3 Core Principles */}
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-emeraldDeep/12 bg-white p-6 shadow-sm">
          <ShieldCheck className="h-7 w-7 text-emeraldDeep" />
          <h2 className="mt-3 text-lg font-bold text-ink">
            {lang === "bn" ? "সততা ও আমানতদারিতা" : "Honesty & Trust"}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-mutedInk">
            {lang === "bn"
              ? "বায়োডাটায় বয়স, শিক্ষা, পেশা, পারিবারিক অবস্থা ও পূর্বের বিবাহ সংক্রান্ত তথ্য শতভাগ সত্য লিখুন। মিথ্যা তথ্যে গড়ে ওঠা সম্পর্ক বরকতশূন্য হয়।"
              : "Always state truthful details about age, education, profession, family background, and marital history. Honesty brings Allah's blessing."}
          </p>
        </div>

        <div className="rounded-2xl border border-emeraldDeep/12 bg-white p-6 shadow-sm">
          <HeartHandshake className="h-7 w-7 text-goldAccent" />
          <h2 className="mt-3 text-lg font-bold text-ink">
            {lang === "bn" ? "অভিভাবকের মাধ্যমে যোগাযোগ" : "Guardian-First Approach"}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-mutedInk">
            {lang === "bn"
              ? "সাইন ইন করার পর সরাসরি পাত্র বা পাত্রীর অভিভাবকের সাথে কথা বলুন। মাহরামের উপস্থিতিতে শরয়ী নিয়মে দেখা-সাক্ষাৎ করুন।"
              : "After signing in, communicate directly with the guardian. Keep all meetings respectful and within Islamic boundaries."}
          </p>
        </div>

        <div className="rounded-2xl border border-emeraldDeep/12 bg-white p-6 shadow-sm">
          <CheckCircle2 className="h-7 w-7 text-emeraldDeep" />
          <h2 className="mt-3 text-lg font-bold text-ink">
            {lang === "bn" ? "যৌতুকমুক্ত সুন্নতি বিয়ে" : "Dowry-Free Sunnah Nikah"}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-mutedInk">
            {lang === "bn"
              ? "হালাল আমানত প্ল্যাটফর্ম যৌতুক ও অহেতুক অপচয়ের বিরুদ্ধে। সামর্থ্য অনুযায়ী দেনমোহর নির্ধারণ ও সহজ-সরল ওলীমার মাধ্যমে বিয়ের আয়োজন করুন।"
              : "Halal Amanat stands firmly against dowry and extravagance. Keep Mahr fair and Walima simple following the Sunnah."}
          </p>
        </div>
      </div>

      {/* FAQ Accordion */}
      <div className="mt-12">
        <h2 className="text-xl font-bold text-emeraldDeep sm:text-2xl">
          {lang === "bn" ? "সচরাচর জিজ্ঞাসিত প্রশ্নোত্তর (FAQ)" : "Frequently Asked Questions"}
        </h2>
        <div className="mt-5 space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-emeraldDeep/12 bg-white shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-ink hover:bg-emeraldSoft/40"
                >
                  <span>{item.q[lang]}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-emeraldDeep transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-emeraldDeep/10 bg-ivory/60 px-5 py-4 text-sm leading-relaxed text-mutedInk">
                    {item.a[lang]}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="mt-12 rounded-2xl bg-emeraldDeep p-8 text-center text-white shadow-md">
        <h3 className="text-xl font-bold sm:text-2xl">
          {lang === "bn"
            ? "প্রস্তুত? এখনই আপনার বায়োডাটা তৈরি করুন"
            : "Ready? Create Your Biodata Today"}
        </h3>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/create"
            className="inline-flex items-center gap-2 rounded-xl bg-goldAccent px-6 py-3 text-sm font-bold text-white hover:bg-goldAccent/90"
          >
            <FilePlus2 className="h-4 w-4" />
            {lang === "bn" ? "বায়োডাটা তৈরি করুন" : "Create Biodata"}
          </Link>
          <Link
            href="/biodatas"
            className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20"
          >
            {lang === "bn" ? "পাত্র-পাত্রী দেখুন" : "Browse Biodatas"}
          </Link>
        </div>
      </div>
    </div>
  );
}
