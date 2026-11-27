"use client";

import React from "react";
import Link from "next/link";
import { Biodata } from "@/types/biodata";
import { useApp } from "@/context/AppContext";
import { getAgeFromBirthYear, t, translations } from "@/lib/i18n";
import {
  BadgeCheck,
  Bookmark,
  Briefcase,
  GraduationCap,
  MapPin,
  Sparkles,
} from "lucide-react";

interface BiodataCardProps {
  biodata: Biodata;
}

export default function BiodataCard({ biodata }: BiodataCardProps) {
  const { lang, isShortlisted, toggleShortlist } = useApp();
  const saved = isShortlisted(biodata.id);
  const age = getAgeFromBirthYear(biodata.birthYear);
  const isGroom = biodata.type === "groom";

  return (
    <div className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-emeraldDeep/12 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-emeraldDeep/30 hover:shadow-md">
      {/* Top Banner */}
      <div>
        <div
          className={`relative px-5 pb-4 pt-5 ${
            isGroom
              ? "bg-gradient-to-br from-emeraldDeep to-emeraldDark text-white"
              : "bg-gradient-to-br from-[#6B2D3E] to-[#4A1C29] text-white"
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold backdrop-blur-sm">
              {isGroom
                ? lang === "bn"
                  ? "পাত্রের বায়োডাটা"
                  : "Groom"
                : lang === "bn"
                  ? "পাত্রীর বায়োডাটা"
                  : "Bride"}
            </span>

            <div className="flex items-center gap-1.5">
              {biodata.verified && (
                <span
                  title={lang === "bn" ? "যাচাইকৃত" : "Verified"}
                  className="inline-flex items-center gap-1 rounded-full bg-goldLight/90 px-2 py-0.5 text-[11px] font-bold text-emeraldDark"
                >
                  <BadgeCheck className="h-3.5 w-3.5" />
                  {lang === "bn" ? "যাচাইকৃত" : "Verified"}
                </span>
              )}
              <button
                type="button"
                onClick={() => toggleShortlist(biodata.id)}
                aria-label="Save biodata"
                className={`rounded-full p-1.5 transition ${
                  saved
                    ? "bg-goldLight text-emeraldDark"
                    : "bg-white/15 text-white hover:bg-white/25"
                }`}
              >
                <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
              </button>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-3.5">
            {/* Modest Avatar */}
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-white/30 bg-white/15 text-2xl shadow-inner">
              {isGroom ? (
                <svg viewBox="0 0 48 48" className="h-9 w-9 fill-white/90" aria-hidden="true">
                  <path d="M24 8c-4.5 0-8 3-8 7.5 0 4 3 7.5 8 7.5s8-3.5 8-7.5C32 11 28.5 8 24 8zm-6 4.5c1.5-1.5 3.5-2 6-2s4.5.5 6 2H18zm6 13.5c-7.5 0-13 4-13 9.5V39h26v-3.5c0-5.5-5.5-9.5-13-9.5z" />
                </svg>
              ) : (
                <svg viewBox="0 0 48 48" className="h-9 w-9 fill-white/90" aria-hidden="true">
                  <path d="M24 7c-6.5 0-11 4.8-11 11.5 0 3.5 1.2 6.8 2.8 9.2C12 29.8 10 33.4 10 38v2h28v-2c0-4.6-2-8.2-5.8-10.3 1.6-2.4 2.8-5.7 2.8-9.2C35 11.8 30.5 7 24 7zm0 5c3.5 0 5.8 2.4 5.8 5.8 0 1.4-.4 2.7-1.1 3.7h-9.4c-.7-1-1.1-2.3-1.1-3.7C18.2 14.4 20.5 12 24 12z" />
                </svg>
              )}
            </div>

            <div className="min-w-0">
              <div className="text-xs font-medium text-white/80">
                {t(translations.biodataLabels.biodataNo, lang)}: {biodata.biodataNumber}
              </div>
              <h3 className="truncate text-lg font-bold text-white">
                {biodata.hideNamePublicly
                  ? lang === "bn"
                    ? "নাম গোপন রাখা হয়েছে"
                    : "Name Protected"
                  : biodata.fullName}
              </h3>
              <p className="text-xs text-white/85">
                {t(translations.options.maritalStatus[biodata.maritalStatus], lang)} •{" "}
                {age} {t(translations.biodataLabels.years, lang)}
              </p>
            </div>
          </div>
        </div>

        {/* Key Details */}
        <div className="space-y-3 p-5 text-sm">
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-ivory p-3 text-xs">
            <div>
              <span className="text-mutedInk">{t(translations.biodataLabels.birthYear, lang)}: </span>
              <span className="font-semibold text-ink">{biodata.birthYear}</span>
            </div>
            <div>
              <span className="text-mutedInk">{t(translations.biodataLabels.height, lang)}: </span>
              <span className="font-semibold text-ink">{biodata.height}</span>
            </div>
            <div>
              <span className="text-mutedInk">{t(translations.biodataLabels.complexion, lang)}: </span>
              <span className="font-semibold text-ink">
                {t(translations.options.complexion[biodata.complexion], lang)}
              </span>
            </div>
            <div>
              <span className="text-mutedInk">{lang === "bn" ? "মাধ্যম" : "Medium"}: </span>
              <span className="font-semibold text-ink">
                {t(translations.options.educationMedium[biodata.educationMedium], lang)}
              </span>
            </div>
          </div>

          <div className="space-y-2 text-xs text-ink/85">
            <div className="flex items-start gap-2">
              <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-emeraldDeep" />
              <span className="line-clamp-1 font-medium">{biodata.highestQualification}</span>
            </div>
            <div className="flex items-start gap-2">
              <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-emeraldDeep" />
              <span className="line-clamp-1">{biodata.occupation}</span>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emeraldDeep" />
              <span className="line-clamp-1">
                {biodata.presentDistrict} ({t(translations.options.division[biodata.presentDivision], lang)})
              </span>
            </div>
            <div className="flex items-start gap-2">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-goldAccent" />
              <span className="line-clamp-1 text-mutedInk">
                {isGroom
                  ? biodata.beardStatus || t(translations.options.prayer[biodata.prayerStatus], lang)
                  : biodata.hijabNiqabStatus || t(translations.options.prayer[biodata.prayerStatus], lang)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="border-t border-emeraldDeep/10 bg-parchment/40 px-5 py-3">
        <Link
          href={`/biodatas/${biodata.id}`}
          className="flex w-full items-center justify-center rounded-xl bg-emeraldDeep px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emeraldDark"
        >
          {t(translations.biodataLabels.viewDetails, lang)}
        </Link>
      </div>
    </div>
  );
}
