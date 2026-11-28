"use client";

import React, { Suspense, useMemo, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { getAgeFromBirthYear, t, translations } from "@/lib/i18n";
import {
  getDistrictsByDivision,
  getThanasByDistrict,
  matchesDistrict,
  matchesThana,
} from "@/data/bdLocations";
import { Division } from "@/types/biodata";
import BiodataCard from "@/components/BiodataCard";
import { Filter, RotateCcw, Search, SlidersHorizontal } from "lucide-react";

function BrowseContent() {
  const { lang, approvedBiodatas, loading } = useApp();
  const searchParams = useSearchParams();

  const [keyword, setKeyword] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>(
    searchParams.get("type") || "all"
  );
  const [maritalFilter, setMaritalFilter] = useState<string>(
    searchParams.get("marital") || "all"
  );
  const [divisionFilter, setDivisionFilter] = useState<string>(
    searchParams.get("division") || "all"
  );
  const [districtFilter, setDistrictFilter] = useState<string>(
    searchParams.get("district") || "all"
  );
  const [thanaFilter, setThanaFilter] = useState<string>(
    searchParams.get("thana") || "all"
  );
  const [educationFilter, setEducationFilter] = useState<string>("all");
  const [prayerOnlyFive, setPrayerOnlyFive] = useState<boolean>(false);
  const [minAge, setMinAge] = useState<number>(18);
  const [maxAge, setMaxAge] = useState<number>(45);
  const [sortBy, setSortBy] = useState<"newest" | "age_asc" | "age_desc">("newest");
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  useEffect(() => {
    const tParam = searchParams.get("type");
    const mParam = searchParams.get("marital");
    const dParam = searchParams.get("division");
    const distParam = searchParams.get("district");
    const thParam = searchParams.get("thana");
    if (tParam) setTypeFilter(tParam);
    if (mParam) setMaritalFilter(mParam);
    if (dParam) setDivisionFilter(dParam);
    if (distParam) setDistrictFilter(distParam);
    if (thParam) setThanaFilter(thParam);
  }, [searchParams]);

  const availableDistricts = useMemo(
    () =>
      getDistrictsByDivision(
        divisionFilter === "all" ? "all" : (divisionFilter as Division)
      ),
    [divisionFilter]
  );

  const availableThanas = useMemo(
    () => (districtFilter === "all" ? [] : getThanasByDistrict(districtFilter)),
    [districtFilter]
  );

  const resetAll = () => {
    setKeyword("");
    setTypeFilter("all");
    setMaritalFilter("all");
    setDivisionFilter("all");
    setDistrictFilter("all");
    setThanaFilter("all");
    setEducationFilter("all");
    setPrayerOnlyFive(false);
    setMinAge(18);
    setMaxAge(45);
    setSortBy("newest");
  };

  const filtered = useMemo(() => {
    const list = approvedBiodatas.filter((b) => {
      if (typeFilter !== "all" && b.type !== typeFilter) return false;
      if (maritalFilter !== "all" && b.maritalStatus !== maritalFilter)
        return false;
      if (
        divisionFilter !== "all" &&
        b.presentDivision !== divisionFilter &&
        b.permanentDivision !== divisionFilter
      )
        return false;
      if (
        districtFilter !== "all" &&
        !matchesDistrict(b.presentDistrict, districtFilter) &&
        !matchesDistrict(b.permanentDistrict, districtFilter)
      )
        return false;
      if (
        thanaFilter !== "all" &&
        !matchesThana(b.presentArea, thanaFilter) &&
        !matchesThana(b.permanentArea, thanaFilter)
      )
        return false;
      if (educationFilter !== "all" && b.educationMedium !== educationFilter)
        return false;
      if (prayerOnlyFive && b.prayerStatus !== "five_times") return false;

      const age = getAgeFromBirthYear(b.birthYear);
      if (age < minAge || age > maxAge) return false;

      if (keyword.trim()) {
        const q = keyword.toLowerCase().trim();
        const haystack = [
          b.biodataNumber,
          b.hideNamePublicly ? "" : b.fullName,
          b.presentDistrict,
          b.permanentDistrict,
          b.presentArea,
          b.permanentArea,
          b.highestQualification,
          b.institution,
          b.occupation,
          b.aboutMyself,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    if (sortBy === "age_asc") {
      return [...list].sort((a, b) => b.birthYear - a.birthYear);
    }
    if (sortBy === "age_desc") {
      return [...list].sort((a, b) => a.birthYear - b.birthYear);
    }
    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [
    approvedBiodatas,
    typeFilter,
    maritalFilter,
    divisionFilter,
    districtFilter,
    thanaFilter,
    educationFilter,
    prayerOnlyFive,
    minAge,
    maxAge,
    keyword,
    sortBy,
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-emeraldDeep/10 pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-emeraldDeep sm:text-3xl">
            {t(translations.nav.browse, lang)}
          </h1>
          <p className="mt-1 text-sm text-mutedInk">
            {lang === "bn"
              ? `মোট ${filtered.length}টি বায়োডাটা পাওয়া গেছে`
              : `Showing ${filtered.length} matching biodata(s)`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "newest" | "age_asc" | "age_desc")
            }
            aria-label="Sort biodatas"
            className="rounded-xl border border-emeraldDeep/20 bg-white px-3.5 py-2 text-xs font-semibold text-emeraldDeep focus:border-emeraldDeep focus:outline-none"
          >
            <option value="newest">
              {lang === "bn" ? "সাজান: সর্বশেষ আগে" : "Sort: Newest First"}
            </option>
            <option value="age_asc">
              {lang === "bn" ? "বয়স: কম থেকে বেশি" : "Age: Youngest First"}
            </option>
            <option value="age_desc">
              {lang === "bn" ? "বয়স: বেশি থেকে কম" : "Age: Oldest First"}
            </option>
          </select>

          <button
            type="button"
            onClick={() => setShowFiltersMobile(!showFiltersMobile)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-emeraldDeep/20 bg-white px-4 py-2 text-xs font-semibold text-emeraldDeep lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {lang === "bn" ? "ফিল্টার দেখুন" : "Toggle Filters"}
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-4">
        {/* Sidebar Filters */}
        <aside
          className={`space-y-5 rounded-2xl border border-emeraldDeep/12 bg-white p-5 shadow-sm lg:block lg:self-start ${
            showFiltersMobile ? "block" : "hidden"
          }`}
        >
          <div className="flex items-center justify-between border-b border-emeraldDeep/10 pb-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-emeraldDeep">
              <Filter className="h-4 w-4" />
              {lang === "bn" ? "ফিল্টার সমূহ" : "Filter Biodatas"}
            </h2>
            <button
              type="button"
              onClick={resetAll}
              className="flex items-center gap-1 text-xs font-semibold text-goldAccent hover:underline"
            >
              <RotateCcw className="h-3 w-3" />
              {lang === "bn" ? "রিসেট" : "Reset"}
            </button>
          </div>

          {/* Keyword */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-mutedInk">
              {lang === "bn" ? "সার্চ (নম্বর, জেলা, পেশা)" : "Search (No, District, Job)"}
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-mutedInk" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder={lang === "bn" ? "যেমন: ঢাকা, ইঞ্জিনিয়ার, NP-1001" : "e.g. Dhaka, Engineer, NP-1001"}
                className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory py-2 pl-9 pr-3 text-sm focus:border-emeraldDeep focus:outline-none"
              />
            </div>
          </div>

          {/* Gender Type */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-mutedInk">
              {t(translations.quickSearch.lookingFor, lang)}
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { val: "all", bn: "সকল", en: "All" },
                { val: "groom", bn: "পাত্র", en: "Groom" },
                { val: "bride", bn: "পাত্রী", en: "Bride" },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setTypeFilter(opt.val)}
                  className={`rounded-lg px-2 py-2 text-xs font-semibold transition ${
                    typeFilter === opt.val
                      ? "bg-emeraldDeep text-white"
                      : "bg-ivory text-ink hover:bg-emeraldSoft"
                  }`}
                >
                  {opt[lang]}
                </button>
              ))}
            </div>
          </div>

          {/* Marital Status */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-mutedInk">
              {t(translations.quickSearch.maritalStatus, lang)}
            </label>
            <select
              value={maritalFilter}
              onChange={(e) => setMaritalFilter(e.target.value)}
              className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2 text-sm focus:border-emeraldDeep focus:outline-none"
            >
              <option value="all">{lang === "bn" ? "সকল" : "All"}</option>
              {Object.entries(translations.options.maritalStatus).map(([k, v]) => (
                <option key={k} value={k}>
                  {t(v, lang)}
                </option>
              ))}
            </select>
          </div>

          {/* Division */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-mutedInk">
              {t(translations.quickSearch.division, lang)}
            </label>
            <select
              value={divisionFilter}
              onChange={(e) => {
                setDivisionFilter(e.target.value);
                setDistrictFilter("all");
                setThanaFilter("all");
              }}
              className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2 text-sm focus:border-emeraldDeep focus:outline-none"
            >
              <option value="all">{t(translations.quickSearch.allDivisions, lang)}</option>
              {Object.entries(translations.options.division).map(([k, v]) => (
                <option key={k} value={k}>
                  {t(v, lang)}
                </option>
              ))}
            </select>
          </div>

          {/* District (All 64 Districts) */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-mutedInk">
              {lang === "bn" ? "জেলা" : "District"}
            </label>
            <select
              value={districtFilter}
              onChange={(e) => {
                setDistrictFilter(e.target.value);
                setThanaFilter("all");
              }}
              className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2 text-sm focus:border-emeraldDeep focus:outline-none"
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

          {/* Thana / Upazila */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-mutedInk">
              {lang === "bn" ? "থানা / উপজেলা" : "Thana / Upazila"}
            </label>
            <select
              value={thanaFilter}
              onChange={(e) => setThanaFilter(e.target.value)}
              disabled={districtFilter === "all"}
              className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2 text-sm focus:border-emeraldDeep focus:outline-none disabled:opacity-50"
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

          {/* Education Medium */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-mutedInk">
              {lang === "bn" ? "শিক্ষা মাধ্যম" : "Education Medium"}
            </label>
            <select
              value={educationFilter}
              onChange={(e) => setEducationFilter(e.target.value)}
              className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2 text-sm focus:border-emeraldDeep focus:outline-none"
            >
              <option value="all">{lang === "bn" ? "সকল মাধ্যম" : "All Mediums"}</option>
              {Object.entries(translations.options.educationMedium).map(([k, v]) => (
                <option key={k} value={k}>
                  {t(v, lang)}
                </option>
              ))}
            </select>
          </div>

          {/* Age Range */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-mutedInk">
              {lang === "bn"
                ? `বয়স সীমা: ${minAge} - ${maxAge} বছর`
                : `Age Range: ${minAge} - ${maxAge} yrs`}
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={18}
                max={60}
                value={minAge}
                onChange={(e) => setMinAge(Number(e.target.value) || 18)}
                className="w-full rounded-lg border border-emeraldDeep/20 bg-ivory px-2.5 py-1.5 text-xs"
              />
              <span className="text-xs text-mutedInk">—</span>
              <input
                type="number"
                min={18}
                max={70}
                value={maxAge}
                onChange={(e) => setMaxAge(Number(e.target.value) || 45)}
                className="w-full rounded-lg border border-emeraldDeep/20 bg-ivory px-2.5 py-1.5 text-xs"
              />
            </div>
          </div>

          {/* 5 times prayer checkbox */}
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-emeraldSoft/60 p-3 text-xs font-medium text-emeraldDark">
            <input
              type="checkbox"
              checked={prayerOnlyFive}
              onChange={(e) => setPrayerOnlyFive(e.target.checked)}
              className="h-4 w-4 accent-emeraldDeep"
            />
            <span>
              {lang === "bn"
                ? "শুধু নিয়মিত ৫ ওয়াক্ত নামাজী"
                : "Only regular 5-times prayer"}
            </span>
          </label>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-2xl border border-emeraldDeep/10 bg-white/60"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-emeraldDeep/25 bg-white p-12 text-center">
              <p className="text-lg font-bold text-emeraldDeep">
                {lang === "bn"
                  ? "কোনো বায়োডাটা পাওয়া যায়নি"
                  : "No matching biodatas found"}
              </p>
              <p className="mt-2 text-sm text-mutedInk">
                {lang === "bn"
                  ? "ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন অথবা নতুন বায়োডাটা তৈরি করুন।"
                  : "Try adjusting your filters or create a new biodata."}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={resetAll}
                  className="rounded-xl border border-emeraldDeep/20 bg-white px-5 py-2.5 text-sm font-semibold text-emeraldDeep hover:bg-emeraldSoft"
                >
                  {lang === "bn" ? "ফিল্টার রিসেট করুন" : "Reset Filters"}
                </button>
                <Link
                  href="/create"
                  className="rounded-xl bg-emeraldDeep px-5 py-2.5 text-sm font-semibold text-white hover:bg-emeraldDark"
                >
                  {t(translations.hero.ctaCreate, lang)}
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((b) => (
                <BiodataCard key={b.id} biodata={b} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BiodatasPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-mutedInk">
          Loading...
        </div>
      }
    >
      <BrowseContent />
    </Suspense>
  );
}
