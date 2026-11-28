"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { translations, t } from "@/lib/i18n";
import { BD_DIVISIONS, getDistrictsByDivision, getThanasByDistrict } from "@/data/bdLocations";
import { Division } from "@/types/biodata";
import BiodataCard from "@/components/BiodataCard";
import {
  ArrowRight,
  BookOpenCheck,
  FilePlus2,
  FileText,
  HeartHandshake,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";

export default function HomePage() {
  const { lang, approvedBiodatas } = useApp();
  const router = useRouter();

  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [maritalFilter, setMaritalFilter] = useState<string>("all");
  const [divisionFilter, setDivisionFilter] = useState<string>("all");
  const [districtFilter, setDistrictFilter] = useState<string>("all");
  const [thanaFilter, setThanaFilter] = useState<string>("all");

  const availableDistricts = getDistrictsByDivision(
    divisionFilter === "all" ? "all" : (divisionFilter as Division)
  );
  const availableThanas =
    districtFilter === "all" ? [] : getThanasByDistrict(districtFilter);

  const groomCount = approvedBiodatas.filter((b) => b.type === "groom").length;
  const brideCount = approvedBiodatas.filter((b) => b.type === "bride").length;

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (typeFilter !== "all") params.set("type", typeFilter);
    if (maritalFilter !== "all") params.set("marital", maritalFilter);
    if (divisionFilter !== "all") params.set("division", divisionFilter);
    if (districtFilter !== "all") params.set("district", districtFilter);
    if (thanaFilter !== "all") params.set("thana", thanaFilter);
    router.push(`/biodatas?${params.toString()}`);
  };

  const featured = approvedBiodatas.slice(0, 6);

  return (
    <div>
      {/* Hero Section */}
      <section className="islamic-pattern-bg relative overflow-hidden py-14 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-lg font-medium text-goldLight sm:text-xl">
              {t(translations.hero.bismillah, lang)}
            </p>
            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
              {t(translations.hero.title, lang)}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-white/85 sm:text-lg">
              {t(translations.hero.subtitle, lang)}
            </p>

            {/* Primary CTAs */}
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/create"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-goldAccent px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-goldAccent/90 sm:w-auto"
              >
                <FilePlus2 className="h-5 w-5" />
                {t(translations.hero.ctaCreate, lang)}
              </Link>
              <Link
                href="/biodatas"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 sm:w-auto"
              >
                <Search className="h-5 w-5" />
                {t(translations.hero.ctaBrowse, lang)}
              </Link>
            </div>

            {/* Verse Box */}
            <div className="mt-8 rounded-2xl border border-goldLight/25 bg-black/20 px-5 py-4 text-xs leading-relaxed text-goldLight/95 backdrop-blur-sm sm:text-sm">
              {t(translations.hero.verse, lang)}
            </div>
          </div>

          {/* Quick Search Bar */}
          <form
            onSubmit={handleQuickSearch}
            className="mx-auto mt-10 max-w-5xl rounded-2xl border border-emeraldDeep/15 bg-white p-4 text-ink shadow-xl sm:p-6"
          >
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-emeraldDeep">
              {t(translations.quickSearch.heading, lang)}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {t(translations.quickSearch.lookingFor, lang)}
                </label>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2.5 text-sm font-medium focus:border-emeraldDeep focus:outline-none"
                >
                  <option value="all">{t(translations.quickSearch.all, lang)}</option>
                  <option value="groom">{t(translations.quickSearch.groom, lang)}</option>
                  <option value="bride">{t(translations.quickSearch.bride, lang)}</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {t(translations.quickSearch.maritalStatus, lang)}
                </label>
                <select
                  value={maritalFilter}
                  onChange={(e) => setMaritalFilter(e.target.value)}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2.5 text-sm font-medium focus:border-emeraldDeep focus:outline-none"
                >
                  <option value="all">
                    {lang === "bn" ? "সকল অবস্থা" : "Any Status"}
                  </option>
                  <option value="unmarried">
                    {t(translations.options.maritalStatus.unmarried, lang)}
                  </option>
                  <option value="divorced">
                    {t(translations.options.maritalStatus.divorced, lang)}
                  </option>
                  <option value="widowed">
                    {t(translations.options.maritalStatus.widowed, lang)}
                  </option>
                  <option value="married">
                    {t(translations.options.maritalStatus.married, lang)}
                  </option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {t(translations.quickSearch.division, lang)}
                </label>
                <select
                  value={divisionFilter}
                  onChange={(e) => {
                    setDivisionFilter(e.target.value);
                    setDistrictFilter("all");
                    setThanaFilter("all");
                  }}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2.5 text-sm font-medium focus:border-emeraldDeep focus:outline-none"
                >
                  <option value="all">
                    {t(translations.quickSearch.allDivisions, lang)}
                  </option>
                  {Object.entries(translations.options.division).map(([key, label]) => (
                    <option key={key} value={key}>
                      {t(label, lang)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "জেলা" : "District"}
                </label>
                <select
                  value={districtFilter}
                  onChange={(e) => {
                    setDistrictFilter(e.target.value);
                    setThanaFilter("all");
                  }}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2.5 text-sm font-medium focus:border-emeraldDeep focus:outline-none"
                >
                  <option value="all">
                    {lang === "bn" ? "সকল জেলা (৬৪)" : "All Districts (64)"}
                  </option>
                  {availableDistricts.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d[lang]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "থানা / উপজেলা" : "Thana / Upazila"}
                </label>
                <select
                  value={thanaFilter}
                  onChange={(e) => setThanaFilter(e.target.value)}
                  disabled={districtFilter === "all"}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2.5 text-sm font-medium focus:border-emeraldDeep focus:outline-none disabled:opacity-50"
                >
                  <option value="all">
                    {districtFilter === "all"
                      ? lang === "bn"
                        ? "প্রথমে জেলা বেছে নিন"
                        : "Select a district first"
                      : lang === "bn"
                        ? "সকল থানা / উপজেলা"
                        : "All Thanas / Upazilas"}
                  </option>
                  {availableThanas.map((th) => (
                    <option key={th.en} value={th.bn}>
                      {th[lang]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emeraldDeep px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emeraldDark"
                >
                  <Search className="h-4 w-4" />
                  {t(translations.quickSearch.searchBtn, lang)}
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Live Stats Strip */}
      <section className="border-b border-emeraldDeep/10 bg-white py-8">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
          <div className="rounded-2xl bg-ivory p-4 text-center">
            <div className="text-2xl font-bold text-emeraldDeep sm:text-3xl">
              {approvedBiodatas.length}
            </div>
            <div className="mt-1 text-xs font-medium text-mutedInk">
              {t(translations.stats.totalBiodatas, lang)}
            </div>
          </div>
          <div className="rounded-2xl bg-ivory p-4 text-center">
            <div className="text-2xl font-bold text-emeraldDeep sm:text-3xl">
              {groomCount}
            </div>
            <div className="mt-1 text-xs font-medium text-mutedInk">
              {t(translations.stats.groomBiodatas, lang)}
            </div>
          </div>
          <div className="rounded-2xl bg-ivory p-4 text-center">
            <div className="text-2xl font-bold text-[#6B2D3E] sm:text-3xl">
              {brideCount}
            </div>
            <div className="mt-1 text-xs font-medium text-mutedInk">
              {t(translations.stats.brideBiodatas, lang)}
            </div>
          </div>
          <div className="rounded-2xl bg-emeraldSoft p-4 text-center">
            <div className="flex items-center justify-center text-emeraldDeep">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <div className="mt-1 text-xs font-semibold text-emeraldDeep">
              {t(translations.stats.privacyFirst, lang)}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Biodatas */}
      <section className="py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold text-emeraldDeep sm:text-3xl">
                {lang === "bn" ? "সাম্প্রতিক দ্বীনদার বায়োডাটা" : "Recent Featured Biodatas"}
              </h2>
              <p className="mt-1 text-sm text-mutedInk">
                {lang === "bn"
                  ? "পাত্র এবং পাত্রী উভয়ের যাচাইকৃত বায়োডাটা দেখুন"
                  : "Explore verified matrimony profiles for both grooms and brides"}
              </p>
            </div>
            <Link
              href="/biodatas"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emeraldDeep hover:underline"
            >
              {lang === "bn" ? "সকল বায়োডাটা দেখুন" : "View All Biodatas"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {featured.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-emeraldDeep/25 bg-white p-10 text-center">
              <p className="text-lg font-bold text-emeraldDeep">
                {lang === "bn"
                  ? "এখনো কোনো বায়োডাটা যুক্ত করা হয়নি"
                  : "No biodatas published yet"}
              </p>
              <p className="mt-2 text-sm text-mutedInk">
                {lang === "bn"
                  ? "পাত্র বা পাত্রী যেকোনো পক্ষের জন্য প্রথম বায়োডাটা তৈরি করে শুরু করুন।"
                  : "Be the first to create a biodata for either a groom or a bride."}
              </p>
              <Link
                href="/create"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emeraldDeep px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-emeraldDark"
              >
                <FilePlus2 className="h-4 w-4" />
                {t(translations.hero.ctaCreate, lang)}
              </Link>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((b) => (
                <BiodataCard key={b.id} biodata={b} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-t border-emeraldDeep/10 bg-parchment/50 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold text-emeraldDeep sm:text-3xl">
              {t(translations.howItWorks.title, lang)}
            </h2>
            <p className="mt-2 text-sm text-mutedInk sm:text-base">
              {t(translations.howItWorks.subtitle, lang)}
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {translations.howItWorks.steps.map((step, idx) => {
              const Icons = [BookOpenCheck, Users, HeartHandshake];
              const Icon = Icons[idx];
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-emeraldDeep/10 bg-white p-6 shadow-sm"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emeraldSoft text-emeraldDeep">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-ink">
                    {t(step.title, lang)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-mutedInk">
                    {t(step.desc, lang)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Halal Amanat (4 Pillars) */}
      <section className="py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold text-emeraldDeep sm:text-3xl">
              {lang === "bn"
                ? "কেন হালাল আমানত (Halal Amanat)?"
                : "Why Choose Halal Amanat?"}
            </h2>
            <p className="mt-2 text-sm text-mutedInk">
              {lang === "bn"
                ? "শরয়ী পর্দা, গোপনীয়তা ও সহজ অনুসন্ধানের সমন্বয়"
                : "Built around Islamic modesty, guardian privacy, and comprehensive search"}
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-emeraldDeep/12 bg-white p-5 shadow-sm">
              <ShieldCheck className="h-7 w-7 text-emeraldDeep" />
              <h3 className="mt-3 text-base font-bold text-ink">
                {lang === "bn" ? "পর্দাশীল ও ছবিবিহীন" : "Modest & Photo-Free"}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-mutedInk">
                {lang === "bn"
                  ? "পাবলিক প্রোফাইলে ছবি বা গোপন নাম প্রকাশ না করেই সম্মানজনকভাবে পাত্র-পাত্রী খুঁজুন।"
                  : "Browse respectfully without public photo exposure; names can also be kept private."}
              </p>
            </div>

            <div className="rounded-2xl border border-emeraldDeep/12 bg-white p-5 shadow-sm">
              <Lock className="h-7 w-7 text-goldAccent" />
              <h3 className="mt-3 text-base font-bold text-ink">
                {lang === "bn"
                  ? "যোগাযোগে সাইন ইন সুরক্ষা"
                  : "Sign-In Protected Contact"}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-mutedInk">
                {lang === "bn"
                  ? "বায়োডাটা সবাই দেখতে পারবেন, কিন্তু অভিভাবকের নম্বর পেতে অবশ্যই সাইন ইন করতে হবে।"
                  : "Anyone can browse profiles, while guardian contact requires signing in."}
              </p>
            </div>

            <div className="rounded-2xl border border-emeraldDeep/12 bg-white p-5 shadow-sm">
              <MapPin className="h-7 w-7 text-emeraldDeep" />
              <h3 className="mt-3 text-base font-bold text-ink">
                {lang === "bn"
                  ? "৬৪ জেলা ও থানাভিত্তিক সার্চ"
                  : "64 Districts & Thana Filter"}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-mutedInk">
                {lang === "bn"
                  ? "বাংলাদেশের ৮ বিভাগ, ৬৪ জেলা ও প্রতিটি জেলার থানা/উপজেলা অনুযায়ী খুঁজুন।"
                  : "Filter accurately across all 8 divisions, 64 districts, and thanas."}
              </p>
            </div>

            <div className="rounded-2xl border border-emeraldDeep/12 bg-white p-5 shadow-sm">
              <FileText className="h-7 w-7 text-goldAccent" />
              <h3 className="mt-3 text-base font-bold text-ink">
                {lang === "bn" ? "A4 প্রিন্ট ও PDF সুবিধা" : "Instant PDF Export"}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-mutedInk">
                {lang === "bn"
                  ? "যেকোনো বায়োডাটা এক ক্লিকেই পরিষ্কার A4 ফরম্যাটে প্রিন্ট বা PDF সেভ করুন।"
                  : "Download or print any biodata in a clean, formal A4 layout."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Browse by 8 Divisions */}
      <section className="border-t border-emeraldDeep/10 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-xl font-bold text-emeraldDeep sm:text-2xl">
                {lang === "bn"
                  ? "বিভাগ অনুযায়ী পাত্র-পাত্রী খুঁজুন"
                  : "Browse by Division"}
              </h2>
              <p className="text-xs text-mutedInk">
                {lang === "bn"
                  ? "আপনার পছন্দের বিভাগে ক্লিক করে সরাসরি বায়োডাটা দেখুন"
                  : "Jump directly to profiles in your preferred division"}
              </p>
            </div>
            <Link
              href="/guide"
              className="text-xs font-semibold text-emeraldDeep hover:underline"
            >
              {lang === "bn"
                ? "বিবাহ নির্দেশিকা ও FAQ পড়ুন →"
                : "Read Marriage Guide & FAQ →"}
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {BD_DIVISIONS.map((div) => (
              <Link
                key={div.id}
                href={`/biodatas?division=${div.id}`}
                className="flex flex-col items-center justify-center rounded-xl border border-emeraldDeep/15 bg-ivory px-3 py-4 text-center text-sm font-bold text-emeraldDeep transition hover:border-emeraldDeep hover:bg-emeraldSoft"
              >
                <MapPin className="mb-1.5 h-4 w-4 text-goldAccent" />
                <span>{div[lang]}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
