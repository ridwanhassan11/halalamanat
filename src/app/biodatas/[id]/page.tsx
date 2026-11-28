"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { getAgeFromBirthYear, t, translations } from "@/lib/i18n";
import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  Check,
  Coins,
  Copy,
  Edit3,
  HeartHandshake,
  Lock,
  LogIn,
  Mail,
  Phone,
  Printer,
  Send,
  UserPlus,
} from "lucide-react";

function InfoRow({ label, value }: { label: string; value?: string | number | boolean }) {
  if (value === undefined || value === "") return null;
  return (
    <div className="grid grid-cols-1 gap-1 border-b border-emeraldDeep/10 py-2.5 text-sm sm:grid-cols-3">
      <div className="font-semibold text-mutedInk">{label}</div>
      <div className="sm:col-span-2 text-ink">{String(value)}</div>
    </div>
  );
}

export default function BiodataDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const {
    lang,
    user,
    biodatas,
    isShortlisted,
    toggleShortlist,
    revealedContactIds,
    revealedContacts,
    revealGuardianContact,
    sendInterestRequest,
  } = useApp();

  const biodata = biodatas.find((b) => b.id === id || b.biodataNumber === id);

  const [copied, setCopied] = useState(false);
  const [showProposalModal, setShowProposalModal] = useState(false);
  const [senderName, setSenderName] = useState(user?.name || "");
  const [senderPhone, setSenderPhone] = useState(user?.phone || "");
  const [senderBiodataNo, setSenderBiodataNo] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [contactError, setContactError] = useState("");
  const [sentSuccess, setSentSuccess] = useState(false);

  if (!biodata) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-emeraldDeep">
          {lang === "bn" ? "বায়োডাটা খুঁজে পাওয়া যায়নি" : "Biodata Not Found"}
        </h1>
        <Link
          href="/biodatas"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emeraldDeep px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          {t(translations.nav.browse, lang)}
        </Link>
      </div>
    );
  }

  const isGroom = biodata.type === "groom";
  const age = getAgeFromBirthYear(biodata.birthYear);
  const saved = isShortlisted(biodata.id);
  const contactFromServer = revealedContacts[biodata.id];
  const contactRevealed =
    Boolean(user) &&
    (Boolean(contactFromServer) ||
      (revealedContactIds.includes(biodata.id) && Boolean(biodata.guardianPhone)));

  const displayContact = contactFromServer || {
    guardianName: biodata.guardianName,
    guardianRelation: biodata.guardianRelation,
    guardianPhone: biodata.guardianPhone,
    guardianEmail: biodata.guardianEmail,
  };

  const isUnlockedOrFree =
    Boolean(user?.isAdmin) ||
    Boolean(user && biodata.ownerUserId === user.id) ||
    Boolean(user?.unlockedBiodataIds?.includes(biodata.id));
  const hasCredits = isUnlockedOrFree || (user?.credits ?? 0) >= 1;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleDirectReveal = async () => {
    setContactError("");
    setRevealing(true);
    try {
      await revealGuardianContact(biodata.id);
    } catch (err) {
      setContactError(
        err instanceof Error ? err.message : "Could not reveal contact"
      );
    } finally {
      setRevealing(false);
    }
  };

  const handleOpenProposalModal = () => {
    setSenderName((prev) => prev || user?.name || "");
    setSenderPhone((prev) => prev || user?.phone || "");
    setShowProposalModal(true);
  };

  const handleProposalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !senderPhone.trim()) return;
    setSending(true);
    setContactError("");
    try {
      await sendInterestRequest({
        biodataId: biodata.id,
        biodataNumber: biodata.biodataNumber,
        senderName,
        senderPhone,
        senderBiodataNumber: senderBiodataNo,
        message,
      });
      await revealGuardianContact(biodata.id).catch(() => null);
      setSentSuccess(true);
      setShowProposalModal(false);
    } catch (err) {
      setContactError(
        err instanceof Error ? err.message : "Failed to send proposal"
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Action Bar (Hidden in Print) */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/biodatas"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-emeraldDeep hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          {lang === "bn" ? "তালিকায় ফিরে যান" : "Back to List"}
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggleShortlist(biodata.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              saved
                ? "border-goldAccent bg-goldLight text-emeraldDark"
                : "border-emeraldDeep/20 bg-white text-emeraldDeep hover:bg-emeraldSoft"
            }`}
          >
            <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
            {saved
              ? t(translations.biodataLabels.shortlisted, lang)
              : t(translations.biodataLabels.shortlist, lang)}
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emeraldDeep/20 bg-white px-3.5 py-2 text-xs font-semibold text-emeraldDeep hover:bg-emeraldSoft"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied
              ? t(translations.biodataLabels.copied, lang)
              : t(translations.biodataLabels.copyLink, lang)}
          </button>

          {user && (
            <Link
              href={`/create?edit=${biodata.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emeraldDeep/20 bg-white px-3.5 py-2 text-xs font-semibold text-emeraldDeep hover:bg-emeraldSoft"
            >
              <Edit3 className="h-4 w-4" />
              {t(translations.biodataLabels.editBiodata, lang)}
            </Link>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emeraldDeep px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emeraldDark"
          >
            <Printer className="h-4 w-4" />
            {t(translations.biodataLabels.printPdf, lang)}
          </button>
        </div>
      </div>

      {/* Print Header */}
      <div className="mb-4 hidden text-center print-only">
        <p className="text-xs text-gray-500">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
        <h2 className="text-xl font-bold text-emeraldDeep">
          {t(translations.brand.name, lang)} — {t(translations.brand.tagline, lang)}
        </h2>
      </div>

      {/* Main Biodata Sheet */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Summary Column */}
        <div className="space-y-6 lg:col-span-1">
          <div
            className={`print-card rounded-2xl p-6 text-white shadow-md ${
              isGroom
                ? "bg-gradient-to-br from-emeraldDeep to-emeraldDark"
                : "bg-gradient-to-br from-[#6B2D3E] to-[#4A1C29]"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                {isGroom
                  ? t(translations.options.gender.groom, lang)
                  : t(translations.options.gender.bride, lang)}
              </span>
              {biodata.verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-goldLight px-2.5 py-0.5 text-[11px] font-bold text-emeraldDark">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  {lang === "bn" ? "যাচাইকৃত" : "Verified"}
                </span>
              )}
            </div>

            <div className="mt-5 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-white/30 bg-white/15">
                <HeartHandshake className="h-10 w-10 text-goldLight" />
              </div>
              <p className="mt-3 text-xs font-semibold text-goldLight">
                {t(translations.biodataLabels.biodataNo, lang)}: {biodata.biodataNumber}
              </p>
              <h1 className="mt-1 text-xl font-bold">
                {biodata.hideNamePublicly
                  ? lang === "bn"
                    ? "নাম গোপন রাখা হয়েছে"
                    : "Name Protected"
                  : biodata.fullName}
              </h1>
              {biodata.hideNamePublicly && (
                <p className="mt-1 text-[11px] text-white/75">
                  {t(translations.biodataLabels.nameHiddenNote, lang)}
                </p>
              )}
            </div>

            <div className="mt-6 space-y-2 rounded-xl bg-black/20 p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-white/75">{t(translations.quickSearch.maritalStatus, lang)}</span>
                <span className="font-semibold">
                  {t(translations.options.maritalStatus[biodata.maritalStatus], lang)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/75">{t(translations.biodataLabels.birthYear, lang)}</span>
                <span className="font-semibold">
                  {biodata.birthYear} ({age} {t(translations.biodataLabels.years, lang)})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/75">{t(translations.biodataLabels.height, lang)}</span>
                <span className="font-semibold">{biodata.height || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/75">{t(translations.biodataLabels.weight, lang)}</span>
                <span className="font-semibold">
                  {biodata.weightKg ? `${biodata.weightKg} kg` : "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/75">{t(translations.biodataLabels.complexion, lang)}</span>
                <span className="font-semibold">
                  {t(translations.options.complexion[biodata.complexion], lang)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/75">{t(translations.biodataLabels.bloodGroup, lang)}</span>
                <span className="font-semibold">{biodata.bloodGroup}</span>
              </div>
            </div>
          </div>

          {/* Guardian Contact Box (Strictly Sign-In Protected) */}
          <div className="print-card rounded-2xl border border-emeraldDeep/15 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-base font-bold text-emeraldDeep">
              <Phone className="h-4 w-4 text-goldAccent" />
              {t(translations.biodataLabels.guardianContact, lang)}
            </h2>

            {!user ? (
              <div className="no-print mt-3 space-y-3">
                <div className="flex items-start gap-2.5 rounded-xl border border-goldAccent/30 bg-goldLight/40 p-3.5 text-xs leading-relaxed text-ink">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-goldAccent" />
                  <div>
                    <p className="font-bold text-emeraldDark">
                      {lang === "bn"
                        ? "যোগাযোগ করতে সাইন ইন করুন"
                        : "Sign In Required to Contact"}
                    </p>
                    <p className="mt-1 text-mutedInk">
                      {lang === "bn"
                        ? "আপনি লগইন ছাড়াই বায়োডাটার সব তথ্য দেখতে পারবেন। কিন্তু অভিভাবকের মোবাইল নম্বর দেখতে ও বিয়ের প্রস্তাব পাঠাতে অবশ্যই সাইন ইন করতে হবে।"
                        : "You can view all biodata details without signing in, but you must sign in to view guardian contact details or send a proposal."}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/login?redirect=${encodeURIComponent(`/biodatas/${biodata.id}`)}`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emeraldDeep px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emeraldDark"
                >
                  <LogIn className="h-4 w-4" />
                  {lang === "bn" ? "সাইন ইন করুন" : "Sign In to Contact"}
                </Link>
                <Link
                  href={`/register?redirect=${encodeURIComponent(`/biodatas/${biodata.id}`)}`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-emeraldDeep/25 bg-white px-4 py-2 text-xs font-semibold text-emeraldDeep hover:bg-emeraldSoft"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  {lang === "bn" ? "নতুন অ্যাকাউন্ট খুলুন" : "Create Free Account"}
                </Link>
              </div>
            ) : contactRevealed ? (
              <div className="mt-4 space-y-2.5 rounded-xl bg-emeraldSoft/70 p-4 text-sm">
                {sentSuccess && (
                  <p className="mb-2 text-xs font-bold text-emeraldDeep">
                    {lang === "bn"
                      ? "আপনার প্রস্তাব অভিভাবকের কাছে পাঠানো হয়েছে!"
                      : "Your proposal has been recorded!"}
                  </p>
                )}
                <div>
                  <span className="text-xs text-mutedInk">
                    {lang === "bn" ? "অভিভাবকের নাম" : "Guardian"}:
                  </span>
                  <p className="font-bold text-ink">{displayContact.guardianName}</p>
                </div>
                <div>
                  <span className="text-xs text-mutedInk">
                    {lang === "bn" ? "সম্পর্ক" : "Relation"}:
                  </span>
                  <p className="font-medium text-ink">{displayContact.guardianRelation}</p>
                </div>
                <div className="flex items-center gap-2 pt-1 font-bold text-emeraldDeep">
                  <Phone className="h-4 w-4" />
                  <span>{displayContact.guardianPhone}</span>
                </div>
                {displayContact.guardianEmail && (
                  <div className="flex items-center gap-2 text-xs text-ink">
                    <Mail className="h-3.5 w-3.5 text-emeraldDeep" />
                    <span>{displayContact.guardianEmail}</span>
                  </div>
                )}
              </div>
            ) : !hasCredits ? (
              <div className="no-print mt-3 space-y-3">
                <div className="flex items-start gap-2.5 rounded-xl border border-goldAccent/30 bg-goldLight/40 p-3.5 text-xs leading-relaxed text-ink">
                  <Coins className="mt-0.5 h-4 w-4 shrink-0 text-goldAccent" />
                  <div>
                    <p className="font-bold text-emeraldDark">
                      {lang === "bn"
                        ? "যোগাযোগ করতে প্যাকেজ কিনুন"
                        : "Purchase a Package to Contact"}
                    </p>
                    <p className="mt-1 text-mutedInk">
                      {lang === "bn"
                        ? "সুরক্ষার জন্য অভিভাবকের নম্বর দেখতে ১টি ক্রেডিট প্রয়োজন (১টি মাত্র ১০০ টাকা, ৫টি ৩৫০ টাকা)।"
                        : "Viewing a guardian's contact requires 1 credit (starts at ৳100 for 1 or ৳350 for 5)."}
                    </p>
                  </div>
                </div>
                <Link
                  href="/packages"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-goldAccent px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-goldAccent/90"
                >
                  <Coins className="h-4 w-4" />
                  {lang === "bn"
                    ? "প্যাকেজ দেখুন ও কিনুন"
                    : "View & Buy Packages"}
                </Link>
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                <div className="flex items-start gap-2.5 rounded-xl bg-parchment/70 p-3 text-xs text-mutedInk">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-goldAccent" />
                  <span>
                    {isUnlockedOrFree
                      ? lang === "bn"
                        ? "আপনি এটি দেখতে পারবেন (কোনো অতিরিক্ত ক্রেডিট লাগবে না)।"
                        : "You can view this contact with no extra credit."
                      : lang === "bn"
                        ? `যোগাযোগ দেখতে ১টি ক্রেডিট খরচ হবে (আপনার ক্রেডিট: ${user.credits ?? 0})।`
                        : `Uses 1 credit to reveal contact (Your credits: ${user.credits ?? 0}).`}
                  </span>
                </div>
                {contactError && (
                  <p className="text-xs font-semibold text-red-600">
                    {contactError === "NO_CREDITS"
                      ? lang === "bn"
                        ? "আপনার ক্রেডিট শেষ হয়ে গেছে। অনুগ্রহ করে প্যাকেজ কিনুন।"
                        : "You have no credits left. Please buy a package."
                      : contactError}
                  </p>
                )}
                <button
                  type="button"
                  onClick={handleOpenProposalModal}
                  className="no-print flex w-full items-center justify-center gap-2 rounded-xl bg-goldAccent px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-goldAccent/90"
                >
                  <Send className="h-3.5 w-3.5" />
                  {t(translations.biodataLabels.revealContact, lang)}
                </button>
                <button
                  type="button"
                  disabled={revealing}
                  onClick={handleDirectReveal}
                  className="no-print w-full text-center text-xs font-semibold text-emeraldDeep hover:underline disabled:opacity-60"
                >
                  {revealing
                    ? lang === "bn"
                      ? "লোড হচ্ছে..."
                      : "Loading..."
                    : lang === "bn"
                      ? "সরাসরি নম্বর দেখুন"
                      : "Reveal Contact Directly"}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Detailed Sections */}
        <div className="space-y-6 lg:col-span-2">
          {/* Address */}
          <section className="print-card rounded-2xl border border-emeraldDeep/12 bg-white p-6 shadow-sm">
            <h2 className="mb-2 border-b border-emeraldDeep/15 pb-2 text-lg font-bold text-emeraldDeep">
              {t(translations.sections.address, lang)}
            </h2>
            <InfoRow
              label={lang === "bn" ? "স্থায়ী ঠিকানা" : "Permanent Address"}
              value={`${biodata.permanentArea ? biodata.permanentArea + ", " : ""}${biodata.permanentDistrict} (${t(translations.options.division[biodata.permanentDivision], lang)})`}
            />
            <InfoRow
              label={lang === "bn" ? "বর্তমান ঠিকানা" : "Present Address"}
              value={`${biodata.presentArea ? biodata.presentArea + ", " : ""}${biodata.presentDistrict} (${t(translations.options.division[biodata.presentDivision], lang)})`}
            />
            <InfoRow
              label={lang === "bn" ? "কোথায় বেড়ে উঠেছেন" : "Grew Up In"}
              value={biodata.grewUpIn}
            />
          </section>

          {/* Family Info */}
          <section className="print-card rounded-2xl border border-emeraldDeep/12 bg-white p-6 shadow-sm">
            <h2 className="mb-2 border-b border-emeraldDeep/15 pb-2 text-lg font-bold text-emeraldDeep">
              {t(translations.sections.family, lang)}
            </h2>
            <InfoRow label={lang === "bn" ? "পিতার নাম" : "Father's Name"} value={biodata.fatherName} />
            <InfoRow label={lang === "bn" ? "পিতার পেশা" : "Father's Occupation"} value={biodata.fatherOccupation} />
            <InfoRow label={lang === "bn" ? "মাতার নাম" : "Mother's Name"} value={biodata.motherName} />
            <InfoRow label={lang === "bn" ? "মাতার পেশা" : "Mother's Occupation"} value={biodata.motherOccupation} />
            <InfoRow label={lang === "bn" ? "ভাইয়ের বিবরণ" : "Brothers"} value={biodata.brothersInfo} />
            <InfoRow label={lang === "bn" ? "বোনের বিবরণ" : "Sisters"} value={biodata.sistersInfo} />
            <InfoRow
              label={lang === "bn" ? "অর্থনৈতিক অবস্থা" : "Financial Status"}
              value={t(translations.options.financialStatus[biodata.financialStatus], lang)}
            />
            <InfoRow
              label={lang === "bn" ? "পারিবারিক দ্বীনি পরিবেশ" : "Religious Environment"}
              value={biodata.familyReligiousCondition}
            />
          </section>

          {/* Education & Profession */}
          <section className="print-card rounded-2xl border border-emeraldDeep/12 bg-white p-6 shadow-sm">
            <h2 className="mb-2 border-b border-emeraldDeep/15 pb-2 text-lg font-bold text-emeraldDeep">
              {t(translations.sections.education, lang)} &{" "}
              {t(translations.sections.profession, lang)}
            </h2>
            <InfoRow
              label={lang === "bn" ? "শিক্ষা মাধ্যম" : "Education Medium"}
              value={t(translations.options.educationMedium[biodata.educationMedium], lang)}
            />
            <InfoRow label={lang === "bn" ? "সর্বোচ্চ ডিগ্রি" : "Highest Qualification"} value={biodata.highestQualification} />
            <InfoRow label={lang === "bn" ? "প্রতিষ্ঠান" : "Institution"} value={biodata.institution} />
            <InfoRow label={lang === "bn" ? "পাশের সন" : "Passing Year"} value={biodata.passingYear} />
            <InfoRow label={lang === "bn" ? "অন্যান্য যোগ্যতা" : "Other Qualifications"} value={biodata.otherQualifications} />
            <InfoRow label={lang === "bn" ? "পেশা" : "Occupation"} value={biodata.occupation} />
            <InfoRow label={lang === "bn" ? "পেশার বিবরণ" : "Occupation Details"} value={biodata.occupationDetails} />
            <InfoRow label={lang === "bn" ? "মাসিক আয়" : "Monthly Income"} value={biodata.monthlyIncome} />
          </section>

          {/* Religious & Personal */}
          <section className="print-card rounded-2xl border border-emeraldDeep/12 bg-white p-6 shadow-sm">
            <h2 className="mb-2 border-b border-emeraldDeep/15 pb-2 text-lg font-bold text-emeraldDeep">
              {t(translations.sections.religious, lang)}
            </h2>
            <InfoRow
              label={lang === "bn" ? "নামাজ" : "Prayer Status"}
              value={t(translations.options.prayer[biodata.prayerStatus], lang)}
            />
            <InfoRow label={lang === "bn" ? "কুরআন তিলাওয়াত" : "Quran Recitation"} value={biodata.quranRecitation} />
            <InfoRow label={lang === "bn" ? "মাহরাম পালন" : "Mahram Adherence"} value={biodata.mahramAdherence} />
            {isGroom ? (
              <>
                <InfoRow label={lang === "bn" ? "সুন্নতি দাড়ি" : "Beard"} value={biodata.beardStatus} />
                <InfoRow
                  label={lang === "bn" ? "টাখনুর ওপর কাপড়" : "Clothes Above Ankle"}
                  value={biodata.clothesAboveAnkle ? (lang === "bn" ? "হ্যাঁ" : "Yes") : (lang === "bn" ? "না" : "No")}
                />
                <InfoRow label={lang === "bn" ? "যৌতুক সম্পর্কে মতামত" : "Stance on Dowry"} value={biodata.dowryStance} />
              </>
            ) : (
              <>
                <InfoRow label={lang === "bn" ? "পর্দা / হিজাব / নিকাব" : "Hijab / Niqab"} value={biodata.hijabNiqabStatus} />
                <InfoRow
                  label={lang === "bn" ? "বিয়ের পর পড়াশোনা/চাকরি" : "Study/Job After Marriage"}
                  value={biodata.studyOrJobAfterMarriage}
                />
              </>
            )}
            <InfoRow label={lang === "bn" ? "পছন্দের আলেম ও বই" : "Favorite Scholars & Books"} value={biodata.favoriteScholarsOrBooks} />
            <InfoRow label={lang === "bn" ? "শখ ও বৈশিষ্ট্য" : "Hobbies & Traits"} value={biodata.hobbiesAndTraits} />
            <InfoRow label={lang === "bn" ? "নিজের সম্পর্কে" : "About Myself"} value={biodata.aboutMyself} />
          </section>

          {/* Expectations */}
          <section className="print-card rounded-2xl border border-emeraldDeep/12 bg-white p-6 shadow-sm">
            <h2 className="mb-2 border-b border-emeraldDeep/15 pb-2 text-lg font-bold text-emeraldDeep">
              {t(translations.sections.expectations, lang)}
            </h2>
            <InfoRow label={lang === "bn" ? "প্রত্যাশিত বয়স" : "Expected Age"} value={biodata.expectedAgeRange} />
            <InfoRow label={lang === "bn" ? "প্রত্যাশিত উচ্চতা" : "Expected Height"} value={biodata.expectedHeight} />
            <InfoRow label={lang === "bn" ? "প্রত্যাশিত গাত্রবর্ণ" : "Expected Complexion"} value={biodata.expectedComplexion} />
            <InfoRow label={lang === "bn" ? "প্রত্যাশিত শিক্ষা" : "Expected Education"} value={biodata.expectedEducation} />
            <InfoRow label={lang === "bn" ? "প্রত্যাশিত জেলা" : "Expected District"} value={biodata.expectedDistrict} />
            <InfoRow label={lang === "bn" ? "বৈবাহিক অবস্থা" : "Expected Marital Status"} value={biodata.expectedMaritalStatus} />
            <InfoRow label={lang === "bn" ? "প্রত্যাশিত গুণাবলি" : "Expected Qualities"} value={biodata.expectedQualities} />
          </section>
        </div>
      </div>

      {/* Proposal Modal */}
      {showProposalModal && user && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-emeraldDeep">
              {lang === "bn"
                ? "অভিভাবকের কাছে বিয়ের প্রস্তাব পাঠান"
                : "Send Marriage Interest to Guardian"}
            </h3>
            <p className="mt-1 text-xs text-mutedInk">
              {lang === "bn"
                ? `বায়োডাটা ${biodata.biodataNumber}-এর অভিভাবকের সাথে যোগাযোগের জন্য আপনার তথ্য দিন।`
                : `Share your guardian/contact info to connect with ${biodata.biodataNumber}'s family.`}
            </p>

            <form onSubmit={handleProposalSubmit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "আপনার / অভিভাবকের নাম *" : "Your / Guardian Name *"}
                </label>
                <input
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "যোগাযোগ নম্বর *" : "Contact Phone *"}
                </label>
                <input
                  type="tel"
                  required
                  value={senderPhone}
                  onChange={(e) => setSenderPhone(e.target.value)}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn"
                    ? "আপনার বায়োডাটা নম্বর (যদি থাকে)"
                    : "Your Biodata No (Optional)"}
                </label>
                <input
                  type="text"
                  value={senderBiodataNo}
                  onChange={(e) => setSenderBiodataNo(e.target.value)}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "বার্তা" : "Message"}
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    lang === "bn"
                      ? "আসসালামু আলাইকুম, আমরা পারিবারিকভাবে কথা বলতে আগ্রহী..."
                      : "Assalamu Alaikum, our family would like to discuss..."
                  }
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowProposalModal(false)}
                  className="rounded-xl border border-emeraldDeep/20 px-4 py-2 text-xs font-semibold text-mutedInk"
                >
                  {lang === "bn" ? "বাতিল" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={sending}
                  className="rounded-xl bg-emeraldDeep px-5 py-2 text-xs font-bold text-white"
                >
                  {sending
                    ? lang === "bn"
                      ? "পাঠানো হচ্ছে..."
                      : "Sending..."
                    : lang === "bn"
                      ? "প্রস্তাব পাঠান ও নম্বর দেখুন"
                      : "Send & Reveal Contact"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
