"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { translations, t } from "@/lib/i18n";
import { HeartHandshake, ShieldCheck } from "lucide-react";

export default function Footer() {
  const { lang } = useApp();

  return (
    <footer className="no-print border-t border-emeraldDeep/10 bg-emeraldDark text-white/90">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2">
              <HeartHandshake className="h-6 w-6 text-goldLight" />
              <span className="text-lg font-bold text-white">
                {t(translations.brand.name, lang)}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-white/75">
              {lang === "bn"
                ? "সুন্নাহ মোতাবেক দ্বীনদার ও পর্দাশীল পাত্র-পাত্রী খোঁজার একটি নিরাপদ ও বিশ্বস্ত ম্যাট্রিমনি প্ল্যাটফর্ম।"
                : "A trusted Islamic matrimony platform helping practicing brothers and sisters find righteous spouses with dignity and family involvement."}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-goldLight">
              {lang === "bn" ? "দ্রুত লিংক" : "Quick Links"}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              <li>
                <Link href="/biodatas" className="hover:text-goldLight">
                  {t(translations.nav.browse, lang)}
                </Link>
              </li>
              <li>
                <Link href="/create" className="hover:text-goldLight">
                  {t(translations.nav.create, lang)}
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-goldLight">
                  {t(translations.nav.dashboard, lang)}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wider text-goldLight">
              <ShieldCheck className="h-4 w-4" />
              {lang === "bn" ? "শরয়ী ও নিরাপত্তা নীতি" : "Modesty & Privacy"}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-white/75">
              {lang === "bn"
                ? "সকল যোগাযোগ পাত্র-পাত্রীর অভিভাবকের মাধ্যমে সম্পন্ন হয়। কোনো প্রকার ছবি বা অযাচিত তথ্য প্রকাশ না করেই পূর্ণাঙ্গ বায়োডাটা তৈরি করা যায়।"
                : "All communication flows through guardians. Profiles prioritize privacy and Islamic modesty without requiring public photos."}
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-6 text-center text-xs text-white/60">
          © {new Date().getFullYear()} {t(translations.brand.name, lang)} —{" "}
          {lang === "bn"
            ? "বিয়ে হলো দ্বীনের অর্ধেক। আল্লাহ সকল উত্তম জুটিকে বরকত দান করুন।"
            : "Marriage is half of Deen. May Allah bless every righteous union."}
        </div>
      </div>
    </footer>
  );
}
