"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { t, translations } from "@/lib/i18n";
import {
  BD_DISTRICTS,
  findDistrict,
  getDistrictsByDivision,
  getThanasByDistrict,
} from "@/data/bdLocations";
import {
  Biodata,
  Complexion,
  Division,
  EducationMedium,
  FinancialStatus,
  GenderType,
  MaritalStatus,
  PrayerFrequency,
} from "@/types/biodata";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  UserCheck,
  Wand2,
} from "lucide-react";

type FormState = Omit<Biodata, "id" | "biodataNumber" | "createdAt" | "updatedAt">;

const INITIAL_FORM: FormState = {
  verified: false,
  type: "groom",
  fullName: "",
  hideNamePublicly: false,
  maritalStatus: "unmarried",
  birthYear: 1998,
  height: "5' 7\"",
  weightKg: 65,
  complexion: "bright_brown",
  bloodGroup: "O+",
  nationality: "বাংলাদেশী / Bangladeshi",
  permanentDivision: "dhaka",
  permanentDistrict: "",
  permanentArea: "",
  presentDivision: "dhaka",
  presentDistrict: "",
  presentArea: "",
  grewUpIn: "",
  fatherName: "",
  fatherOccupation: "",
  fatherAlive: true,
  motherName: "",
  motherOccupation: "",
  motherAlive: true,
  brothersCount: 0,
  brothersInfo: "",
  sistersCount: 0,
  sistersInfo: "",
  financialStatus: "middle",
  familyReligiousCondition: "",
  educationMedium: "general",
  highestQualification: "",
  institution: "",
  passingYear: "",
  otherQualifications: "",
  occupation: "",
  occupationDetails: "",
  monthlyIncome: "",
  prayerStatus: "five_times",
  quranRecitation: "",
  mahramAdherence: "",
  beardStatus: "সুন্নতি দাড়ি আছে",
  clothesAboveAnkle: true,
  dowryStance: "যৌতুক সম্পূর্ণ বর্জন করি।",
  hijabNiqabStatus: "বোরকা, হিজাব ও নিকাব পরি।",
  studyOrJobAfterMarriage: "স্বামীর পরামর্শ অনুযায়ী।",
  favoriteScholarsOrBooks: "",
  hobbiesAndTraits: "",
  physicalOrMentalHealth: "সুস্থ ও স্বাভাবিক।",
  aboutMyself: "",
  expectedAgeRange: "২০ - ২৬ বছর",
  expectedHeight: "৫' ২\" বা বেশি",
  expectedComplexion: "যেকোনো (দ্বীনদারিকে অগ্রাধিকার)",
  expectedEducation: "",
  expectedDistrict: "যেকোনো জেলা",
  expectedMaritalStatus: "অবিবাহিত",
  expectedFinancialStatus: "মধ্যবিত্ত / সৎ পরিবার",
  expectedQualities: "",
  guardianName: "",
  guardianRelation: "পিতা (Father)",
  guardianPhone: "",
  guardianEmail: "",
  pledgeAccepted: false,
};

const DRAFT_KEY = "nikahpath_biodata_draft";

function CreateBiodataContent() {
  const { lang, biodatas, createBiodata, updateBiodata } = useApp();
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");

  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (editId) {
      const existing = biodatas.find((b) => b.id === editId);
      if (existing) {
        const { id: _id, biodataNumber: _num, createdAt: _c, updatedAt: _u, ...rest } =
          existing;
        setForm({ ...INITIAL_FORM, ...rest });
        return;
      }
    }
    try {
      const savedDraft = localStorage.getItem(DRAFT_KEY);
      if (savedDraft) {
        setForm({ ...INITIAL_FORM, ...JSON.parse(savedDraft) });
      }
    } catch {
      // ignore
    }
  }, [editId, biodatas]);

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (!editId) {
        try {
          localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
        } catch {}
      }
      return next;
    });
  };

  const fillDemo = (gender: GenderType) => {
    if (gender === "groom") {
      setForm({
        ...INITIAL_FORM,
        type: "groom",
        fullName: "মুহাম্মদ ইমরান হোসাইন",
        hideNamePublicly: false,
        maritalStatus: "unmarried",
        birthYear: 1997,
        height: "5' 8\"",
        weightKg: 69,
        complexion: "bright_brown",
        bloodGroup: "A+",
        permanentDivision: "chattogram",
        permanentDistrict: "ফেনী",
        permanentArea: "সদর",
        presentDivision: "dhaka",
        presentDistrict: "ঢাকা",
        presentArea: "মিরপুর-১২",
        grewUpIn: "ফেনী ও ঢাকা",
        fatherName: "আলহাজ্ব মফিজুল ইসলাম",
        fatherOccupation: "ব্যবসায়ী",
        fatherAlive: true,
        motherName: "মিসেস আমেনা খাতুন",
        motherOccupation: "গৃহিণী",
        motherAlive: true,
        brothersCount: 1,
        brothersInfo: "১ জন ছোট ভাই — বিশ্ববিদ্যালয়ে অধ্যয়নরত।",
        sistersCount: 1,
        sistersInfo: "১ জন বড় বোন — বিবাহিতা।",
        financialStatus: "upper_middle",
        familyReligiousCondition: "আলহামদুলিল্লাহ দ্বীনদার ও পর্দাশীল পরিবার।",
        educationMedium: "general",
        highestQualification: "B.Sc in Electrical & Electronic Engineering",
        institution: "কুয়েট (KUET)",
        passingYear: "2020",
        otherQualifications: "সীরাত ও ফিকহ অধ্যয়ন।",
        occupation: "সিনিয়র প্রজেক্ট ইঞ্জিনিয়ার",
        occupationDetails: "ঢাকার একটি প্রাইভেট প্রতিষ্ঠানে কর্মরত।",
        monthlyIncome: "৮০,০০০ টাকা",
        prayerStatus: "five_times",
        quranRecitation: "তাজবিদসহ সহীহভাবে পড়তে পারি।",
        mahramAdherence: "মাহরাম মেনে চলি।",
        beardStatus: "সুন্নতি দাড়ি আছে",
        clothesAboveAnkle: true,
        dowryStance: "কোনো যৌতুক গ্রহণ করব না।",
        favoriteScholarsOrBooks: "শায়খ আহমাদুল্লাহ, ড. আব্দুল্লাহ জাহাঙ্গীর।",
        hobbiesAndTraits: "বই পড়া ও ভ্রমণ।",
        aboutMyself: "সরল, নামাজী ও পরিবারের প্রতি যত্নশীল জীবনসঙ্গী খুঁজছি।",
        expectedAgeRange: "২০ - ২৬ বছর",
        expectedHeight: "৫' ০\" - ৫' ৫\"",
        expectedEducation: "স্নাতক বা দ্বীনি শিক্ষিত",
        expectedDistrict: "ঢাকা বা চট্টগ্রাম বিভাগ",
        expectedQualities: "৫ ওয়াক্ত নামাজী ও পূর্ণ পর্দানশীন।",
        guardianName: "মোঃ মফিজুল ইসলাম",
        guardianRelation: "পিতা (Father)",
        guardianPhone: "+880 1711-223344",
        guardianEmail: "imran.guardian@example.com",
        pledgeAccepted: true,
      });
    } else {
      setForm({
        ...INITIAL_FORM,
        type: "bride",
        fullName: "মারিয়াম বিনতে সালাহউদ্দিন",
        hideNamePublicly: true,
        maritalStatus: "unmarried",
        birthYear: 2002,
        height: "5' 3\"",
        weightKg: 52,
        complexion: "fair",
        bloodGroup: "O+",
        permanentDivision: "sylhet",
        permanentDistrict: "সিলেট",
        permanentArea: "জিন্দাবাজার",
        presentDivision: "dhaka",
        presentDistrict: "ঢাকা",
        presentArea: "বাড্ডা",
        grewUpIn: "সিলেট ও ঢাকা",
        fatherName: "মোঃ সালাহউদ্দিন",
        fatherOccupation: "ব্যাংক কর্মকর্তা (ইসলামিক ব্যাংক)",
        fatherAlive: true,
        motherName: "মিসেস খাদিজা বেগম",
        motherOccupation: "গৃহিণী",
        motherAlive: true,
        brothersCount: 1,
        brothersInfo: "১ জন বড় ভাই — সফটওয়্যার ডেভেলপার।",
        sistersCount: 1,
        sistersInfo: "১ জন ছোট বোন — কলেজে পড়ে।",
        financialStatus: "upper_middle",
        familyReligiousCondition: "পর্দা ও সুন্নাহ মেনে চলা দ্বীনদার পরিবার।",
        educationMedium: "general",
        highestQualification: "B.A (Hons) in English",
        institution: "ইস্ট ওয়েস্ট ইউনিভার্সিটি",
        passingYear: "2025",
        otherQualifications: "তাজবিদ ও আরবি ভাষা শিক্ষা কোর্স সম্পন্ন।",
        occupation: "শিক্ষার্থী / টিউশন ও গৃহস্থালি",
        occupationDetails: "গৃহস্থালির পাশাপাশি অনলাইনে বাচ্চাদের কুরআন ও ইংরেজি পড়াই।",
        monthlyIncome: "প্রযোজ্য নয়",
        prayerStatus: "five_times",
        quranRecitation: "তাজবিদসহ সুন্দর তিলাওয়াত করি।",
        mahramAdherence: "পূর্ণাঙ্গ শরয়ী পর্দা ও মাহরাম পালন করি।",
        hijabNiqabStatus: "বোরকা, হিজাব ও নিকাব নিয়মিত পরি।",
        studyOrJobAfterMarriage: "পর্দাশীল পরিবেশে বাসা থেকে পড়ানো বা সংসারকে অগ্রাধিকার।",
        favoriteScholarsOrBooks: "মুফতি মেনক, আরিফ আজাদ।",
        hobbiesAndTraits: "ইসলামী ক্যালিগ্রাফি ও রান্না।",
        aboutMyself: "শান্ত স্বভাবের ও দ্বীনদার। সুন্নতি সংসার গড়তে চাই।",
        expectedAgeRange: "২৫ - ৩২ বছর",
        expectedHeight: "৫' ৬\" বা বেশি",
        expectedEducation: "স্নাতক বা আলেম",
        expectedDistrict: "সিলেট বা ঢাকা",
        expectedQualities: "নামাজী, সুন্নতি দাড়িওয়ালা ও হালাল উপার্জনকারী।",
        guardianName: "মোঃ সালাহউদ্দিন",
        guardianRelation: "পিতা (Father)",
        guardianPhone: "+880 1811-445566",
        guardianEmail: "mariyam.guardian@example.com",
        pledgeAccepted: true,
      });
    }
    setErrorMsg("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.presentDistrict.trim() || !form.guardianPhone.trim()) {
      setErrorMsg(
        lang === "bn"
          ? "অনুগ্রহ করে নাম, বর্তমান জেলা, এবং অভিভাবকের ফোন নম্বর পূরণ করুন।"
          : "Please fill in full name, present district, and guardian phone number."
      );
      return;
    }
    if (!form.pledgeAccepted) {
      setErrorMsg(
        lang === "bn"
          ? "প্রদত্ত সকল তথ্য সত্য বলে অঙ্গীকারবদ্ধ চেকবক্সে টিক দিন।"
          : "Please accept the truthfulness pledge before submitting."
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg("");
    try {
      if (editId) {
        const updated = await updateBiodata(editId, form);
        if (updated) {
          router.push(`/biodatas/${updated.id}`);
        }
      } else {
        const created = await createBiodata(form);
        try {
          localStorage.removeItem(DRAFT_KEY);
        } catch {}
        router.push(`/biodatas/${created.id}`);
      }
    } catch {
      setErrorMsg(
        lang === "bn"
          ? "সংরক্ষণ করতে সমস্যা হয়েছে, আবার চেষ্টা করুন।"
          : "Failed to save biodata. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const steps = translations.form.steps;
  const isGroom = form.type === "groom";

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-emeraldDeep sm:text-3xl">
            {editId
              ? lang === "bn"
                ? "বায়োডাটা সম্পাদনা করুন"
                : "Edit Biodata"
              : t(translations.form.pageTitle, lang)}
          </h1>
          <p className="mt-1 text-sm text-mutedInk">
            {t(translations.form.pageSubtitle, lang)}
          </p>
        </div>

        {/* Sample Fill Buttons */}
        {!editId && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fillDemo("groom")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emeraldDeep/20 bg-emeraldSoft px-3 py-2 text-xs font-semibold text-emeraldDeep hover:bg-emeraldDeep hover:text-white"
            >
              <Wand2 className="h-3.5 w-3.5" />
              {t(translations.form.fillDemoGroom, lang)}
            </button>
            <button
              type="button"
              onClick={() => fillDemo("bride")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#6B2D3E]/25 bg-[#F9EFF2] px-3 py-2 text-xs font-semibold text-[#6B2D3E] hover:bg-[#6B2D3E] hover:text-white"
            >
              <Wand2 className="h-3.5 w-3.5" />
              {t(translations.form.fillDemoBride, lang)}
            </button>
          </div>
        )}
      </div>

      {/* Stepper */}
      <div className="mt-8 overflow-x-auto pb-2">
        <div className="flex min-w-[540px] items-center justify-between gap-2">
          {steps.map((st, idx) => {
            const active = idx === step;
            const done = idx < step;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setStep(idx)}
                className={`flex flex-1 items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${
                  active
                    ? "border-emeraldDeep bg-emeraldDeep text-white shadow-sm"
                    : done
                      ? "border-emeraldDeep/30 bg-emeraldSoft text-emeraldDeep"
                      : "border-emeraldDeep/10 bg-white text-mutedInk hover:bg-parchment/50"
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    active
                      ? "bg-goldLight text-emeraldDark"
                      : done
                        ? "bg-emeraldDeep text-white"
                        : "bg-parchment text-ink"
                  }`}
                >
                  {done ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                </span>
                <span className="line-clamp-1">{t(st, lang)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Form Card */}
      <form
        onSubmit={handleSubmit}
        className="mt-6 rounded-2xl border border-emeraldDeep/15 bg-white p-6 shadow-sm sm:p-8"
      >
        {/* Step 0: General & Address */}
        {step === 0 && (
          <div className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-bold text-emeraldDeep">
                {lang === "bn" ? "বায়োডাটার ধরন নির্বাচন করুন *" : "Select Biodata Type *"}
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => updateField("type", "groom")}
                  className={`flex items-center justify-center gap-2 rounded-xl border-2 p-4 text-sm font-bold transition ${
                    isGroom
                      ? "border-emeraldDeep bg-emeraldSoft text-emeraldDeep"
                      : "border-emeraldDeep/15 bg-ivory text-mutedInk"
                  }`}
                >
                  <UserCheck className="h-5 w-5" />
                  {t(translations.options.gender.groom, lang)}
                </button>
                <button
                  type="button"
                  onClick={() => updateField("type", "bride")}
                  className={`flex items-center justify-center gap-2 rounded-xl border-2 p-4 text-sm font-bold transition ${
                    !isGroom
                      ? "border-[#6B2D3E] bg-[#F9EFF2] text-[#6B2D3E]"
                      : "border-emeraldDeep/15 bg-ivory text-mutedInk"
                  }`}
                >
                  <Sparkles className="h-5 w-5" />
                  {t(translations.options.gender.bride, lang)}
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "পূর্ণ নাম *" : "Full Name *"}
                </label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => updateField("fullName", e.target.value)}
                  placeholder={lang === "bn" ? "যেমন: আব্দুল্লাহ আল মামুন" : "e.g. Abdullah Al Mamun"}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm focus:border-emeraldDeep focus:outline-none"
                />
                <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs text-mutedInk">
                  <input
                    type="checkbox"
                    checked={form.hideNamePublicly}
                    onChange={(e) => updateField("hideNamePublicly", e.target.checked)}
                    className="h-4 w-4 accent-emeraldDeep"
                  />
                  {lang === "bn"
                    ? "পর্দা ও গোপনীয়তার জন্য পাবলিক তালিকায় নাম গোপন রাখুন"
                    : "Hide full name publicly for privacy"}
                </label>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {t(translations.quickSearch.maritalStatus, lang)}
                </label>
                <select
                  value={form.maritalStatus}
                  onChange={(e) =>
                    updateField("maritalStatus", e.target.value as MaritalStatus)
                  }
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm focus:border-emeraldDeep focus:outline-none"
                >
                  {Object.entries(translations.options.maritalStatus).map(([k, v]) => (
                    <option key={k} value={k}>
                      {t(v, lang)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {t(translations.biodataLabels.birthYear, lang)}
                </label>
                <input
                  type="number"
                  min={1965}
                  max={2008}
                  value={form.birthYear}
                  onChange={(e) => updateField("birthYear", Number(e.target.value) || 1998)}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm focus:border-emeraldDeep focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {t(translations.biodataLabels.height, lang)}
                </label>
                <input
                  type="text"
                  value={form.height}
                  onChange={(e) => updateField("height", e.target.value)}
                  placeholder={`5' 7"`}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm focus:border-emeraldDeep focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {t(translations.biodataLabels.complexion, lang)}
                </label>
                <select
                  value={form.complexion}
                  onChange={(e) =>
                    updateField("complexion", e.target.value as Complexion)
                  }
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm focus:border-emeraldDeep focus:outline-none"
                >
                  {Object.entries(translations.options.complexion).map(([k, v]) => (
                    <option key={k} value={k}>
                      {t(v, lang)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-mutedInk">
                    {lang === "bn" ? "ওজন (কেজি)" : "Weight (kg)"}
                  </label>
                  <input
                    type="number"
                    value={form.weightKg}
                    onChange={(e) => updateField("weightKg", Number(e.target.value) || 60)}
                    className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-mutedInk">
                    {t(translations.biodataLabels.bloodGroup, lang)}
                  </label>
                  <select
                    value={form.bloodGroup}
                    onChange={(e) => updateField("bloodGroup", e.target.value)}
                    className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2.5 text-sm"
                  >
                    {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="border-t border-emeraldDeep/10 pt-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-emeraldDeep">
                  {t(translations.sections.address, lang)}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setForm((prev) => ({
                      ...prev,
                      permanentDivision: prev.presentDivision,
                      permanentDistrict: prev.presentDistrict,
                      permanentArea: prev.presentArea,
                    }));
                  }}
                  className="rounded-lg border border-emeraldDeep/20 bg-emeraldSoft px-3 py-1.5 text-xs font-semibold text-emeraldDeep hover:bg-emeraldDeep hover:text-white"
                >
                  {lang === "bn"
                    ? "বর্তমান ও স্থায়ী ঠিকানা একই"
                    : "Same as Present Address"}
                </button>
              </div>

              {/* Present Address */}
              <div>
                <p className="mb-2 text-xs font-bold text-ink">
                  {lang === "bn" ? "বর্তমান ঠিকানা" : "Present Address"}
                </p>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-mutedInk">
                      {lang === "bn" ? "বর্তমান বিভাগ" : "Present Division"}
                    </label>
                    <select
                      value={form.presentDivision}
                      onChange={(e) => {
                        const div = e.target.value as Division;
                        setForm((prev) => ({
                          ...prev,
                          presentDivision: div,
                          presentDistrict: "",
                          presentArea: "",
                        }));
                      }}
                      className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2.5 text-sm"
                    >
                      {Object.entries(translations.options.division).map(([k, v]) => (
                        <option key={k} value={k}>
                          {t(v, lang)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-mutedInk">
                      {lang === "bn" ? "বর্তমান জেলা *" : "Present District *"}
                    </label>
                    <select
                      required
                      value={
                        findDistrict(form.presentDistrict)?.bn ||
                        form.presentDistrict
                      }
                      onChange={(e) => {
                        const dist = e.target.value;
                        setForm((prev) => ({
                          ...prev,
                          presentDistrict: dist,
                          presentArea: "",
                        }));
                      }}
                      className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2.5 text-sm"
                    >
                      <option value="">
                        {lang === "bn" ? "জেলা নির্বাচন করুন" : "Select District"}
                      </option>
                      {getDistrictsByDivision(form.presentDivision).map((d) => (
                        <option key={d.id} value={d.bn}>
                          {d[lang]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-mutedInk">
                      {lang === "bn" ? "থানা / উপজেলা" : "Thana / Upazila"}
                    </label>
                    {(() => {
                      const thanas = getThanasByDistrict(form.presentDistrict);
                      const matchesPreset = thanas.some(
                        (th) => th.bn === form.presentArea || th.en === form.presentArea
                      );
                      const selectVal = matchesPreset
                        ? thanas.find(
                            (th) => th.bn === form.presentArea || th.en === form.presentArea
                          )?.bn || ""
                        : form.presentArea
                          ? "__other__"
                          : "";
                      return (
                        <div className="space-y-2">
                          <select
                            value={selectVal}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateField("presentArea", val === "__other__" ? " " : val);
                            }}
                            disabled={!form.presentDistrict}
                            className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2.5 text-sm disabled:opacity-50"
                          >
                            <option value="">
                              {lang === "bn"
                                ? "থানা/উপজেলা নির্বাচন করুন"
                                : "Select Thana / Upazila"}
                            </option>
                            {thanas.map((th) => (
                              <option key={th.en} value={th.bn}>
                                {th[lang]}
                              </option>
                            ))}
                            <option value="__other__">
                              {lang === "bn" ? "অন্যান্য (নিজে লিখুন)" : "Other (Specify)"}
                            </option>
                          </select>
                          {selectVal === "__other__" && (
                            <input
                              type="text"
                              value={form.presentArea.trimStart()}
                              onChange={(e) => updateField("presentArea", e.target.value)}
                              placeholder={
                                lang === "bn"
                                  ? "এলাকা বা থানার নাম লিখুন"
                                  : "Enter area or thana name"
                              }
                              className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2 text-sm"
                            />
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>

              {/* Permanent Address */}
              <div>
                <p className="mb-2 text-xs font-bold text-ink">
                  {lang === "bn" ? "স্থায়ী ঠিকানা" : "Permanent Address"}
                </p>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-mutedInk">
                      {lang === "bn" ? "স্থায়ী বিভাগ" : "Permanent Division"}
                    </label>
                    <select
                      value={form.permanentDivision}
                      onChange={(e) => {
                        const div = e.target.value as Division;
                        setForm((prev) => ({
                          ...prev,
                          permanentDivision: div,
                          permanentDistrict: "",
                          permanentArea: "",
                        }));
                      }}
                      className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2.5 text-sm"
                    >
                      {Object.entries(translations.options.division).map(([k, v]) => (
                        <option key={k} value={k}>
                          {t(v, lang)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-mutedInk">
                      {lang === "bn" ? "স্থায়ী জেলা" : "Permanent District"}
                    </label>
                    <select
                      value={
                        findDistrict(form.permanentDistrict)?.bn ||
                        form.permanentDistrict
                      }
                      onChange={(e) => {
                        const dist = e.target.value;
                        setForm((prev) => ({
                          ...prev,
                          permanentDistrict: dist,
                          permanentArea: "",
                        }));
                      }}
                      className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2.5 text-sm"
                    >
                      <option value="">
                        {lang === "bn" ? "জেলা নির্বাচন করুন" : "Select District"}
                      </option>
                      {getDistrictsByDivision(form.permanentDivision).map((d) => (
                        <option key={d.id} value={d.bn}>
                          {d[lang]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-mutedInk">
                      {lang === "bn" ? "স্থায়ী থানা / উপজেলা" : "Permanent Thana / Upazila"}
                    </label>
                    {(() => {
                      const thanas = getThanasByDistrict(form.permanentDistrict);
                      const matchesPreset = thanas.some(
                        (th) => th.bn === form.permanentArea || th.en === form.permanentArea
                      );
                      const selectVal = matchesPreset
                        ? thanas.find(
                            (th) => th.bn === form.permanentArea || th.en === form.permanentArea
                          )?.bn || ""
                        : form.permanentArea
                          ? "__other__"
                          : "";
                      return (
                        <div className="space-y-2">
                          <select
                            value={selectVal}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateField("permanentArea", val === "__other__" ? " " : val);
                            }}
                            disabled={!form.permanentDistrict}
                            className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2.5 text-sm disabled:opacity-50"
                          >
                            <option value="">
                              {lang === "bn"
                                ? "থানা/উপজেলা নির্বাচন করুন"
                                : "Select Thana / Upazila"}
                            </option>
                            {thanas.map((th) => (
                              <option key={th.en} value={th.bn}>
                                {th[lang]}
                              </option>
                            ))}
                            <option value="__other__">
                              {lang === "bn" ? "অন্যান্য (নিজে লিখুন)" : "Other (Specify)"}
                            </option>
                          </select>
                          {selectVal === "__other__" && (
                            <input
                              type="text"
                              value={form.permanentArea.trimStart()}
                              onChange={(e) => updateField("permanentArea", e.target.value)}
                              placeholder={
                                lang === "bn"
                                  ? "এলাকা বা থানার নাম লিখুন"
                                  : "Enter area or thana name"
                              }
                              className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3 py-2 text-sm"
                            />
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "কোথায় বড় হয়েছেন" : "Where did you grow up?"}
                </label>
                <input
                  type="text"
                  value={form.grewUpIn}
                  onChange={(e) => updateField("grewUpIn", e.target.value)}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 1: Family Info */}
        {step === 1 && (
          <div className="space-y-5">
            <h2 className="text-lg font-bold text-emeraldDeep">
              {t(translations.sections.family, lang)}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "পিতার নাম" : "Father's Name"}
                </label>
                <input
                  type="text"
                  value={form.fatherName}
                  onChange={(e) => updateField("fatherName", e.target.value)}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "পিতার পেশা" : "Father's Occupation"}
                </label>
                <input
                  type="text"
                  value={form.fatherOccupation}
                  onChange={(e) => updateField("fatherOccupation", e.target.value)}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "মাতার নাম" : "Mother's Name"}
                </label>
                <input
                  type="text"
                  value={form.motherName}
                  onChange={(e) => updateField("motherName", e.target.value)}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "মাতার পেশা" : "Mother's Occupation"}
                </label>
                <input
                  type="text"
                  value={form.motherOccupation}
                  onChange={(e) => updateField("motherOccupation", e.target.value)}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "ভাইয়ের সংখ্যা ও বিবরণ" : "Brothers Count & Details"}
                </label>
                <input
                  type="text"
                  value={form.brothersInfo}
                  onChange={(e) => updateField("brothersInfo", e.target.value)}
                  placeholder={lang === "bn" ? "যেমন: ১ জন বড় ভাই (ইঞ্জিনিয়ার)" : "e.g. 1 elder brother"}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "বোনের সংখ্যা ও বিবরণ" : "Sisters Count & Details"}
                </label>
                <input
                  type="text"
                  value={form.sistersInfo}
                  onChange={(e) => updateField("sistersInfo", e.target.value)}
                  placeholder={lang === "bn" ? "যেমন: ১ জন ছোট বোন (শিক্ষার্থী)" : "e.g. 1 younger sister"}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "অর্থনৈতিক অবস্থা" : "Family Financial Status"}
                </label>
                <select
                  value={form.financialStatus}
                  onChange={(e) =>
                    updateField("financialStatus", e.target.value as FinancialStatus)
                  }
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                >
                  {Object.entries(translations.options.financialStatus).map(([k, v]) => (
                    <option key={k} value={k}>
                      {t(v, lang)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-mutedInk">
                {lang === "bn"
                  ? "পারিবারিক দ্বীনি পরিবেশ কেমন?"
                  : "Family Religious Environment"}
              </label>
              <textarea
                rows={3}
                value={form.familyReligiousCondition}
                onChange={(e) => updateField("familyReligiousCondition", e.target.value)}
                className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        )}

        {/* Step 2: Education & Profession */}
        {step === 2 && (
          <div className="space-y-5">
            <h2 className="text-lg font-bold text-emeraldDeep">
              {t(translations.sections.education, lang)} &{" "}
              {t(translations.sections.profession, lang)}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "শিক্ষা মাধ্যম" : "Education Medium"}
                </label>
                <select
                  value={form.educationMedium}
                  onChange={(e) =>
                    updateField("educationMedium", e.target.value as EducationMedium)
                  }
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                >
                  {Object.entries(translations.options.educationMedium).map(([k, v]) => (
                    <option key={k} value={k}>
                      {t(v, lang)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "সর্বোচ্চ শিক্ষাগত যোগ্যতা" : "Highest Qualification"}
                </label>
                <input
                  type="text"
                  value={form.highestQualification}
                  onChange={(e) => updateField("highestQualification", e.target.value)}
                  placeholder={lang === "bn" ? "যেমন: B.Sc / দাওরায়ে হাদিস" : "e.g. B.Sc in CSE"}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "শিক্ষা প্রতিষ্ঠান" : "Institution"}
                </label>
                <input
                  type="text"
                  value={form.institution}
                  onChange={(e) => updateField("institution", e.target.value)}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "পাশের সন" : "Passing Year"}
                </label>
                <input
                  type="text"
                  value={form.passingYear}
                  onChange={(e) => updateField("passingYear", e.target.value)}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "পেশা" : "Occupation"}
                </label>
                <input
                  type="text"
                  value={form.occupation}
                  onChange={(e) => updateField("occupation", e.target.value)}
                  placeholder={lang === "bn" ? "যেমন: সফটওয়্যার ইঞ্জিনিয়ার / শিক্ষিকা" : "e.g. Engineer / Teacher"}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "মাসিক আয় (ঐচ্ছিক)" : "Monthly Income (Optional)"}
                </label>
                <input
                  type="text"
                  value={form.monthlyIncome}
                  onChange={(e) => updateField("monthlyIncome", e.target.value)}
                  placeholder={lang === "bn" ? "যেমন: ৬০,০০০ টাকা" : "e.g. 60,000 BDT"}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-mutedInk">
                {lang === "bn" ? "পেশার বিস্তারিত বিবরণ" : "Occupation Details"}
              </label>
              <textarea
                rows={3}
                value={form.occupationDetails}
                onChange={(e) => updateField("occupationDetails", e.target.value)}
                className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        )}

        {/* Step 3: Religious & Personal */}
        {step === 3 && (
          <div className="space-y-5">
            <h2 className="text-lg font-bold text-emeraldDeep">
              {t(translations.sections.religious, lang)}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "নামাজ পড়ার অবস্থা" : "Prayer Status"}
                </label>
                <select
                  value={form.prayerStatus}
                  onChange={(e) =>
                    updateField("prayerStatus", e.target.value as PrayerFrequency)
                  }
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                >
                  {Object.entries(translations.options.prayer).map(([k, v]) => (
                    <option key={k} value={k}>
                      {t(v, lang)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "কুরআন তিলাওয়াত" : "Quran Recitation"}
                </label>
                <input
                  type="text"
                  value={form.quranRecitation}
                  onChange={(e) => updateField("quranRecitation", e.target.value)}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "মাহরাম / নন-মাহরাম মেনে চলেন?" : "Mahram Adherence"}
                </label>
                <input
                  type="text"
                  value={form.mahramAdherence}
                  onChange={(e) => updateField("mahramAdherence", e.target.value)}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                />
              </div>

              {/* Dynamic Groom vs Bride Religious Fields */}
              {isGroom ? (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-mutedInk">
                      {lang === "bn" ? "সুন্নতি দাড়ি আছে কি না?" : "Beard Status"}
                    </label>
                    <input
                      type="text"
                      value={form.beardStatus || ""}
                      onChange={(e) => updateField("beardStatus", e.target.value)}
                      className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-mutedInk">
                      {lang === "bn" ? "যৌতুক সম্পর্কে মতামত" : "Stance on Dowry"}
                    </label>
                    <input
                      type="text"
                      value={form.dowryStance || ""}
                      onChange={(e) => updateField("dowryStance", e.target.value)}
                      className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div className="flex items-center">
                    <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
                      <input
                        type="checkbox"
                        checked={Boolean(form.clothesAboveAnkle)}
                        onChange={(e) => updateField("clothesAboveAnkle", e.target.checked)}
                        className="h-4 w-4 accent-emeraldDeep"
                      />
                      {lang === "bn"
                        ? "টাখনুর ওপর কাপড় পরিধান করি"
                        : "Wear trousers/clothes above the ankle"}
                    </label>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-mutedInk">
                      {lang === "bn" ? "পর্দা / হিজাব / নিকাবের অবস্থা" : "Hijab / Niqab Status"}
                    </label>
                    <input
                      type="text"
                      value={form.hijabNiqabStatus || ""}
                      onChange={(e) => updateField("hijabNiqabStatus", e.target.value)}
                      className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-mutedInk">
                      {lang === "bn"
                        ? "বিয়ের পর পড়াশোনা বা চাকরি করতে চান?"
                        : "Study / Job After Marriage?"}
                    </label>
                    <input
                      type="text"
                      value={form.studyOrJobAfterMarriage || ""}
                      onChange={(e) => updateField("studyOrJobAfterMarriage", e.target.value)}
                      className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "পছন্দের আলেম ও বই" : "Favorite Scholars & Books"}
                </label>
                <input
                  type="text"
                  value={form.favoriteScholarsOrBooks}
                  onChange={(e) => updateField("favoriteScholarsOrBooks", e.target.value)}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn" ? "শখ ও চারিত্রিক বৈশিষ্ট্য" : "Hobbies & Character Traits"}
                </label>
                <input
                  type="text"
                  value={form.hobbiesAndTraits}
                  onChange={(e) => updateField("hobbiesAndTraits", e.target.value)}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-mutedInk">
                {lang === "bn" ? "নিজের সম্পর্কে কিছু লিখুন" : "About Yourself"}
              </label>
              <textarea
                rows={3}
                value={form.aboutMyself}
                onChange={(e) => updateField("aboutMyself", e.target.value)}
                className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        )}

        {/* Step 4: Expectations & Guardian Contact */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="mb-4 text-lg font-bold text-emeraldDeep">
                {t(translations.sections.expectations, lang)}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-mutedInk">
                    {lang === "bn" ? "প্রত্যাশিত বয়স" : "Expected Age Range"}
                  </label>
                  <input
                    type="text"
                    value={form.expectedAgeRange}
                    onChange={(e) => updateField("expectedAgeRange", e.target.value)}
                    className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-mutedInk">
                    {lang === "bn" ? "প্রত্যাশিত উচ্চতা" : "Expected Height"}
                  </label>
                  <input
                    type="text"
                    value={form.expectedHeight}
                    onChange={(e) => updateField("expectedHeight", e.target.value)}
                    className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-mutedInk">
                    {lang === "bn" ? "প্রত্যাশিত শিক্ষাগত যোগ্যতা" : "Expected Education"}
                  </label>
                  <input
                    type="text"
                    value={form.expectedEducation}
                    onChange={(e) => updateField("expectedEducation", e.target.value)}
                    className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-mutedInk">
                    {lang === "bn" ? "প্রত্যাশিত জেলা" : "Expected District"}
                  </label>
                  <input
                    type="text"
                    list="expected-districts-datalist"
                    value={form.expectedDistrict}
                    onChange={(e) => updateField("expectedDistrict", e.target.value)}
                    placeholder={
                      lang === "bn" ? "যেকোনো জেলা বা নির্দিষ্ট জেলা লিখুন" : "Any or select district"
                    }
                    className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                  />
                  <datalist id="expected-districts-datalist">
                    <option value={lang === "bn" ? "যেকোনো জেলা" : "Any District"} />
                    {BD_DISTRICTS.map((d) => (
                      <option key={d.id} value={d[lang]} />
                    ))}
                  </datalist>
                </div>
              </div>
              <div className="mt-4">
                <label className="mb-1 block text-xs font-semibold text-mutedInk">
                  {lang === "bn"
                    ? "জীবনসঙ্গীর কাছে প্রত্যাশিত গুণাবলি"
                    : "Qualities Expected in Life Partner"}
                </label>
                <textarea
                  rows={3}
                  value={form.expectedQualities}
                  onChange={(e) => updateField("expectedQualities", e.target.value)}
                  className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="border-t border-emeraldDeep/10 pt-5">
              <h2 className="mb-4 text-lg font-bold text-emeraldDeep">
                {t(translations.sections.contact, lang)}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-mutedInk">
                    {lang === "bn" ? "অভিভাবকের নাম" : "Guardian Name"}
                  </label>
                  <input
                    type="text"
                    value={form.guardianName}
                    onChange={(e) => updateField("guardianName", e.target.value)}
                    className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-mutedInk">
                    {lang === "bn" ? "অভিভাবকের সাথে সম্পর্ক" : "Relation with Guardian"}
                  </label>
                  <input
                    type="text"
                    value={form.guardianRelation}
                    onChange={(e) => updateField("guardianRelation", e.target.value)}
                    className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-mutedInk">
                    {lang === "bn" ? "অভিভাবকের মোবাইল নম্বর *" : "Guardian Phone *"}
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.guardianPhone}
                    onChange={(e) => updateField("guardianPhone", e.target.value)}
                    placeholder="+880 17XX-XXXXXX"
                    className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-mutedInk">
                    {lang === "bn" ? "ইমেইল (ঐচ্ছিক)" : "Email (Optional)"}
                  </label>
                  <input
                    type="email"
                    value={form.guardianEmail}
                    onChange={(e) => updateField("guardianEmail", e.target.value)}
                    className="w-full rounded-xl border border-emeraldDeep/20 bg-ivory px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-emeraldDeep/20 bg-emeraldSoft/60 p-4 text-xs leading-relaxed text-emeraldDark">
                <input
                  type="checkbox"
                  checked={form.pledgeAccepted}
                  onChange={(e) => updateField("pledgeAccepted", e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-emeraldDeep"
                />
                <span>
                  {lang === "bn"
                    ? "আমি আল্লাহর নামে সাক্ষ্য দিয়ে বলছি যে, এই বায়োডাটায় প্রদত্ত সকল তথ্য সত্য এবং আমার অভিভাবক এই বিয়ের বিষয়ে সম্পূর্ণ অবগত আছেন।"
                    : "I solemnly affirm by Allah that all information provided in this biodata is truthful and my guardian is fully aware of this marriage profile."}
                </span>
              </label>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {errorMsg}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-8 flex items-center justify-between border-t border-emeraldDeep/10 pt-5">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emeraldDeep/20 px-4 py-2.5 text-sm font-semibold text-emeraldDeep transition hover:bg-emeraldSoft disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            {t(translations.form.prevStep, lang)}
          </button>

          {step < steps.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emeraldDeep px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emeraldDark"
            >
              {t(translations.form.nextStep, lang)}
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-goldAccent px-6 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-goldAccent/90 disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              {submitting
                ? lang === "bn"
                  ? "সংরক্ষণ হচ্ছে..."
                  : "Saving..."
                : editId
                  ? t(translations.form.updateBiodata, lang)
                  : t(translations.form.submitBiodata, lang)}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default function CreateBiodataPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-12 text-center text-sm text-mutedInk">
          Loading...
        </div>
      }
    >
      <CreateBiodataContent />
    </Suspense>
  );
}
