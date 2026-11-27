import { Biodata, Language } from "@/types/biodata";

export const translations = {
  brand: {
    name: { bn: "হালাল আমানত", en: "Halal Amanat" },
    tagline: {
      bn: "NikahPath • দ্বীনদার পাত্র-পাত্রীর বিশ্বস্ত ম্যাট্রিমনি",
      en: "NikahPath • Trusted Islamic Matrimony & Biodata Platform",
    },
  },
  nav: {
    home: { bn: "হোম", en: "Home" },
    browse: { bn: "বায়োডাটা খুঁজুন", en: "Browse Biodatas" },
    create: { bn: "বায়োডাটা তৈরি করুন", en: "Create Biodata" },
    dashboard: { bn: "আমার ড্যাশবোর্ড", en: "My Dashboard" },
    guide: { bn: "নির্দেশিকা", en: "Guide" },
  },
  hero: {
    bismillah: {
      bn: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      en: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
    },
    verse: {
      bn: "“আর তাঁর নিদর্শনাবলীর মধ্যে রয়েছে যে, তিনি তোমাদের জন্য তোমাদের মধ্য থেকেই সঙ্গিনী সৃষ্টি করেছেন, যাতে তোমরা তাদের কাছে প্রশান্তি পাও এবং তিনি তোমাদের মধ্যে ভালোবাসা ও দয়া সৃষ্টি করেছেন।” — সূরা আর-রূম (৩০:২১)",
      en: "“And of His signs is that He created for you from yourselves mates that you may find tranquility in them; and He placed between you affection and mercy.” — Surah Ar-Rum (30:21)",
    },
    title: {
      bn: "দ্বীনদার জীবনসঙ্গী খুঁজুন সহজ ও পর্দাশীল উপায়ে",
      en: "Find Your Righteous Life Partner with Dignity & Privacy",
    },
    subtitle: {
      bn: "পাত্র এবং পাত্রী উভয়ের জন্য সম্পূর্ণ বাংলা ও ইংরেজিতে ইসলামিক বায়োডাটা তৈরি, যাচাইকৃত প্রোফাইল অনুসন্ধান এবং সরাসরি অভিভাবকের সাথে যোগাযোগের নিরাপদ মাধ্যম।",
      en: "Create detailed Islamic matrimony biodatas for both grooms and brides, search verified profiles, and connect respectfully through guardians.",
    },
    ctaCreate: {
      bn: "নতুন বায়োডাটা তৈরি করুন",
      en: "Create Your Biodata",
    },
    ctaBrowse: {
      bn: "পাত্র-পাত্রী দেখুন",
      en: "Browse Biodatas",
    },
  },
  quickSearch: {
    heading: { bn: "দ্রুত পাত্র/পাত্রী খুঁজুন", en: "Quick Biodata Search" },
    lookingFor: { bn: "আমি খুঁজছি", en: "Looking For" },
    all: { bn: "সকল বায়োডাটা", en: "All Biodatas" },
    groom: { bn: "পাত্রের বায়োডাটা", en: "Groom (পাত্র)" },
    bride: { bn: "পাত্রীর বায়োডাটা", en: "Bride (পাত্রী)" },
    maritalStatus: { bn: "বৈবাহিক অবস্থা", en: "Marital Status" },
    division: { bn: "বিভাগ", en: "Division" },
    allDivisions: { bn: "সকল বিভাগ", en: "All Divisions" },
    searchBtn: { bn: "খুঁজুন", en: "Search Now" },
  },
  stats: {
    totalBiodatas: { bn: "মোট বায়োডাটা", en: "Total Biodatas" },
    groomBiodatas: { bn: "পাত্রের বায়োডাটা", en: "Groom Biodatas" },
    brideBiodatas: { bn: "পাত্রীর বায়োডাটা", en: "Bride Biodatas" },
    privacyFirst: { bn: "১০০% অভিভাবক-কেন্দ্রিক নিরাপত্তা", en: "100% Guardian-Verified Privacy" },
  },
  howItWorks: {
    title: { bn: "হালাল আমানত যেভাবে কাজ করে", en: "How Halal Amanat Works" },
    subtitle: {
      bn: "শরীয়তের বিধান ও পারিবারিক সম্মানের সাথে মাত্র ৩টি সহজ ধাপে জীবনসঙ্গী খুঁজুন",
      en: "Find a compatible spouse in 3 respectful steps grounded in Islamic values",
    },
    steps: [
      {
        title: { bn: "১. পূর্ণাঙ্গ বায়োডাটা তৈরি করুন", en: "1. Create Complete Biodata" },
        desc: {
          bn: "পাত্র বা পাত্রী যেকোনো পক্ষের জন্য ব্যক্তিগত, পারিবারিক, শিক্ষাগত ও দ্বীনি তথ্য দিয়ে সহজেই সুন্দর বায়োডাটা তৈরি ও PDF সংরক্ষণ করুন।",
          en: "Build a structured biodata for either groom or bride covering family, education, religious practice, and expectations—with instant PDF export.",
        },
      },
      {
        title: { bn: "২. পছন্দ অনুযায়ী অনুসন্ধান করুন", en: "2. Search & Filter Respectfully" },
        desc: {
          bn: "নামাজ, পর্দা/দাড়ি, শিক্ষা মাধ্যম (জেনারেল/কওমি/আলিয়া), জেলা ও বয়স অনুযায়ী ফিল্টার করে উপযুক্ত বায়োডাটা শর্টলিস্ট করুন।",
          en: "Filter profiles by prayer regularity, hijab/beard, education medium, division, and age, and shortlist matching profiles.",
        },
      },
      {
        title: { bn: "৩. অভিভাবকের সাথে যোগাযোগ করুন", en: "3. Connect via Guardian" },
        desc: {
          bn: "পছন্দ হলে সরাসরি পাত্র বা পাত্রীর অভিভাবকের যোগাযোগ নম্বর নিয়ে পারিবারিকভাবে বিয়ের প্রস্তাব পাঠান।",
          en: "Once satisfied, request or reveal the guardian's contact details to proceed with a respectful family proposal.",
        },
      },
    ],
  },
  options: {
    gender: {
      groom: { bn: "পাত্রের বায়োডাটা", en: "Groom's Biodata" },
      bride: { bn: "পাত্রীর বায়োডাটা", en: "Bride's Biodata" },
    },
    maritalStatus: {
      unmarried: { bn: "অবিবাহিত", en: "Unmarried" },
      married: { bn: "বিবাহিত", en: "Married" },
      divorced: { bn: "ডিভোর্সড", en: "Divorced" },
      widowed: { bn: "বিধবা / বিপত্নীক", en: "Widowed" },
    },
    educationMedium: {
      general: { bn: "জেনারেল", en: "General" },
      qawmi: { bn: "কওমি মাদ্রাসা", en: "Qawmi Madrasa" },
      alia: { bn: "আলিয়া মাদ্রাসা", en: "Alia Madrasa" },
      english_medium: { bn: "ইংলিশ মিডিয়াম", en: "English Medium" },
    },
    prayer: {
      five_times: { bn: "নিয়মিত ৫ ওয়াক্ত নামাজ পড়ি", en: "Regularly pray 5 times daily" },
      mostly_regular: { bn: "অধিকাংশ সময় ৫ ওয়াক্ত পড়ার চেষ্টা করি", en: "Mostly regular (trying for all 5)" },
      trying: { bn: "নিয়মিত হওয়ার চেষ্টা করছি", en: "Trying to become regular" },
      occasional: { bn: "মাঝে মাঝে পড়া হয়", en: "Occasional" },
    },
    financialStatus: {
      upper: { bn: "উচ্চবিত্ত", en: "Upper Class" },
      upper_middle: { bn: "উচ্চ-মধ্যবিত্ত", en: "Upper Middle Class" },
      middle: { bn: "মধ্যবিত্ত", en: "Middle Class" },
      lower_middle: { bn: "নিম্ন-মধ্যবিত্ত", en: "Lower Middle Class" },
    },
    complexion: {
      fair: { bn: "ফর্সা", en: "Fair" },
      bright_brown: { bn: "উজ্জ্বল শ্যামলা", en: "Bright Brown" },
      brown: { bn: "শ্যামলা", en: "Brown" },
      dark_brown: { bn: "কালো / গাঢ় শ্যামলা", en: "Dark Brown" },
    },
    division: {
      dhaka: { bn: "ঢাকা", en: "Dhaka" },
      chattogram: { bn: "চট্টগ্রাম", en: "Chattogram" },
      sylhet: { bn: "সিলেট", en: "Sylhet" },
      rajshahi: { bn: "রাজশাহী", en: "Rajshahi" },
      khulna: { bn: "খুলনা", en: "Khulna" },
      barishal: { bn: "বরিশাল", en: "Barishal" },
      rangpur: { bn: "রংপুর", en: "Rangpur" },
      mymensingh: { bn: "ময়মনসিংহ", en: "Mymensingh" },
    },
  },
  biodataLabels: {
    biodataNo: { bn: "বায়োডাটা নং", en: "Biodata No" },
    age: { bn: "বয়স", en: "Age" },
    years: { bn: "বছর", en: "yrs" },
    birthYear: { bn: "জন্মসাল", en: "Birth Year" },
    height: { bn: "উচ্চতা", en: "Height" },
    weight: { bn: "ওজন", en: "Weight" },
    complexion: { bn: "গাত্রবর্ণ", en: "Complexion" },
    bloodGroup: { bn: "রক্তের গ্রুপ", en: "Blood Group" },
    nationality: { bn: "জাতীয়তা", en: "Nationality" },
    viewDetails: { bn: "বিস্তারিত দেখুন", en: "View Biodata" },
    shortlist: { bn: "সংরক্ষণ করুন", en: "Save" },
    shortlisted: { bn: "সংরক্ষিত", en: "Saved" },
    printPdf: { bn: "প্রিন্ট / PDF ডাউনলোড", en: "Print / Save PDF" },
    copyLink: { bn: "লিংক কপি করুন", en: "Copy Link" },
    copied: { bn: "কপি হয়েছে!", en: "Copied!" },
    editBiodata: { bn: "সম্পাদনা করুন", en: "Edit Biodata" },
    guardianContact: { bn: "অভিভাবকের যোগাযোগ", en: "Guardian Contact" },
    revealContact: { bn: "যোগাযোগ নম্বর দেখুন ও বার্তা পাঠান", en: "Reveal Contact & Send Proposal" },
    nameHiddenNote: {
      bn: "পর্দা ও গোপনীয়তার স্বার্থে পূর্ণ নাম আড়াল রাখা হয়েছে",
      en: "Full name hidden for privacy & modesty",
    },
  },
  sections: {
    general: { bn: "সাধারণ ও ব্যক্তিগত তথ্য", en: "General & Personal Information" },
    address: { bn: "ঠিকানা", en: "Address Details" },
    family: { bn: "পারিবারিক তথ্য", en: "Family Information" },
    education: { bn: "শিক্ষাগত যোগ্যতা", en: "Educational Qualification" },
    profession: { bn: "পেশাগত তথ্য", en: "Occupational Information" },
    religious: { bn: "দ্বীনি ও ব্যক্তিগত জীবন", en: "Religious Practice & Lifestyle" },
    expectations: { bn: "প্রত্যাশিত জীবনসঙ্গী", en: "Expected Life Partner" },
    contact: { bn: "অভিভাবকের যোগাযোগ ও অঙ্গীকার", en: "Guardian Contact & Pledge" },
  },
  form: {
    pageTitle: { bn: "ইসলামিক বিয়ের বায়োডাটা ফর্ম", en: "Islamic Marriage Biodata Builder" },
    pageSubtitle: {
      bn: "পাত্র এবং পাত্রী উভয়ের জন্য ধাপে ধাপে সম্পূর্ণ বায়োডাটা তৈরি করুন",
      en: "Create a complete matrimony biodata step-by-step for either Groom or Bride",
    },
    fillDemoGroom: { bn: "নমুনা পাত্রের তথ্য বসান", en: "Fill Sample Groom" },
    fillDemoBride: { bn: "নমুনা পাত্রীর তথ্য বসান", en: "Fill Sample Bride" },
    prevStep: { bn: "পূর্ববর্তী ধাপ", en: "Previous" },
    nextStep: { bn: "পরবর্তী ধাপ", en: "Next Step" },
    submitBiodata: { bn: "বায়োডাটা প্রকাশ করুন", en: "Publish Biodata" },
    updateBiodata: { bn: "বায়োডাটা আপডেট করুন", en: "Update Biodata" },
    steps: [
      { bn: "ব্যক্তিগত ও ঠিকানা", en: "Personal & Address" },
      { bn: "পারিবারিক তথ্য", en: "Family Info" },
      { bn: "শিক্ষা ও পেশা", en: "Education & Job" },
      { bn: "দ্বীনি ও ব্যক্তিগত", en: "Religious & Bio" },
      { bn: "প্রত্যাশা ও যোগাযোগ", en: "Expectations & Contact" },
    ],
  },
};

export function t(
  obj: { bn: string; en: string } | undefined,
  lang: Language
): string {
  if (!obj) return "";
  return obj[lang];
}

export function getAgeFromBirthYear(birthYear: number): number {
  const currentYear = new Date().getFullYear();
  return Math.max(18, currentYear - birthYear);
}
