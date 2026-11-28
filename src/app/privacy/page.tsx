"use client";

import React from "react";
import { useApp } from "@/context/AppContext";
import { Lock, ShieldCheck } from "lucide-react";

export default function PrivacyPage() {
  const { lang } = useApp();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-emeraldDeep/15 bg-white p-6 shadow-sm sm:p-10">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emeraldSoft text-emeraldDeep">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-emeraldDeep sm:text-3xl">
              {lang === "bn"
                ? "গোপনীয়তা ও শরয়ী নীতিমালা"
                : "Privacy Policy & Shar'i Terms"}
            </h1>
            <p className="text-xs text-mutedInk">
              {lang === "bn"
                ? "হালাল আমানত (Halal Amanat) — পর্দা ও তথ্য সুরক্ষা নীতি"
                : "Halal Amanat — Modesty & Data Protection Policy"}
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink/90">
          <section>
            <h2 className="flex items-center gap-2 text-base font-bold text-emeraldDeep">
              <Lock className="h-4 w-4 text-goldAccent" />
              {lang === "bn"
                ? "১. যোগাযোগের নম্বর সুরক্ষা (সাইন ইন বাধ্যতামূলক)"
                : "1. Guardian Contact Protection (Sign-In Required)"}
            </h2>
            <p className="mt-2 text-mutedInk">
              {lang === "bn"
                ? "সাধারণ দর্শনার্থীরা সাইন ইন ছাড়াই পাত্র-পাত্রীর শিক্ষাগত যোগ্যতা, জেলা-থানা, পারিবারিক ও দ্বীনি তথ্য দেখতে পারবেন। কিন্তু কোনো অভিভাবকের নাম, ফোন নম্বর বা ইমেইল সাইন ইন ছাড়া প্রদর্শন করা হয় না এবং প্রস্তাব পাঠানো যায় না।"
                : "General visitors can view biodata profiles without signing in, but guardian names, phone numbers, and emails are strictly protected and hidden until the user signs in."}
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-emeraldDeep">
              {lang === "bn"
                ? "২. নাম ও ছবির গোপনীয়তা"
                : "2. Name & Photo Modesty"}
            </h2>
            <p className="mt-2 text-mutedInk">
              {lang === "bn"
                ? "পাত্র বা পাত্রী চাইলে পাবলিক তালিকায় নিজেদের পূর্ণ নাম গোপন রাখতে পারেন। এই প্ল্যাটফর্মে পর্দার স্বার্থে কোনো ছবি প্রদর্শিত হয় না।"
                : "Users may choose to hide their full name in public listings. No personal photographs are published publicly on profiles."}
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-emeraldDeep">
              {lang === "bn"
                ? "৩. ব্যবহারকারীর দায়িত্ব ও অঙ্গীকার"
                : "3. User Responsibility"}
            </h2>
            <p className="mt-2 text-mutedInk">
              {lang === "bn"
                ? "এই প্ল্যাটফর্মটি শুধুমাত্র হালাল বিবাহের উদ্দেশ্যে ব্যবহারযোগ্য। যেকোনো ভুয়া তথ্য, হয়রানি বা বাণিজ্যিক প্রচারণা কঠোরভাবে নিষিদ্ধ।"
                : "This platform is strictly for lawful Islamic marriage inquiries. False claims, harassment, or commercial solicitation are strictly prohibited."}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
