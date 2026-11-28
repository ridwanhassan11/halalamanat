export interface ConnectionPackage {
  id: string;
  nameBn: string;
  nameEn: string;
  credits: number;
  priceBdt: number;
  popular?: boolean;
  badgeBn?: string;
  badgeEn?: string;
  descBn: string;
  descEn: string;
}

export const CONNECTION_PACKAGES: ConnectionPackage[] = [
  {
    id: "pkg-1",
    nameBn: "সিঙ্গেল প্যাক",
    nameEn: "Single Pack",
    credits: 1,
    priceBdt: 100,
    descBn: "১ জন পাত্র বা পাত্রীর অভিভাবকের যোগাযোগ নম্বর ও প্রস্তাব পাঠানো",
    descEn: "Unlock 1 guardian contact & send marriage proposal",
  },
  {
    id: "pkg-5",
    nameBn: "ফ্যামিলি প্যাক",
    nameEn: "Family Pack",
    credits: 5,
    priceBdt: 350,
    popular: true,
    badgeBn: "সর্বাধিক জনপ্রিয়",
    badgeEn: "Most Popular",
    descBn: "৫টি বায়োডাটার অভিভাবকের নম্বর (প্রতিটি মাত্র ৭০ টাকা)",
    descEn: "Unlock 5 guardian contacts (only 70 BDT each)",
  },
  {
    id: "pkg-10",
    nameBn: "স্ট্যান্ডার্ড প্যাক",
    nameEn: "Standard Pack",
    credits: 10,
    priceBdt: 600,
    badgeBn: "৪০% সাশ্রয়",
    badgeEn: "Save 40%",
    descBn: "১০টি বায়োডাটার অভিভাবকের নম্বর (প্রতিটি মাত্র ৬০ টাকা)",
    descEn: "Unlock 10 guardian contacts (only 60 BDT each)",
  },
  {
    id: "pkg-20",
    nameBn: "প্রিমিয়াম প্যাক",
    nameEn: "Premium Pack",
    credits: 20,
    priceBdt: 1000,
    badgeBn: "৫০% সাশ্রয়",
    badgeEn: "Save 50%",
    descBn: "২০টি বায়োডাটার অভিভাবকের নম্বর (প্রতিটি মাত্র ৫০ টাকা)",
    descEn: "Unlock 20 guardian contacts (only 50 BDT each)",
  },
  {
    id: "pkg-50",
    nameBn: "গোল্ড প্যাক",
    nameEn: "Gold Pack",
    credits: 50,
    priceBdt: 2000,
    badgeBn: "সর্বোচ্চ সাশ্রয় (৬০%)",
    badgeEn: "Best Value (60% Off)",
    descBn: "৫০টি বায়োডাটার অভিভাবকের নম্বর (প্রতিটি মাত্র ৪০ টাকা)",
    descEn: "Unlock 50 guardian contacts (only 40 BDT each)",
  },
];
