export type GenderType = "groom" | "bride";
export type Language = "bn" | "en";

export type MaritalStatus =
  | "unmarried"
  | "married"
  | "divorced"
  | "widowed";

export type EducationMedium = "general" | "qawmi" | "alia" | "english_medium";

export type PrayerFrequency =
  | "five_times"
  | "mostly_regular"
  | "trying"
  | "occasional";

export type FinancialStatus =
  | "upper"
  | "upper_middle"
  | "middle"
  | "lower_middle";

export type Complexion =
  | "fair"
  | "bright_brown"
  | "brown"
  | "dark_brown";

export type Division =
  | "dhaka"
  | "chattogram"
  | "sylhet"
  | "rajshahi"
  | "khulna"
  | "barishal"
  | "rangpur"
  | "mymensingh";

export interface Biodata {
  id: string;
  biodataNumber: string;
  createdAt: string;
  updatedAt: string;
  verified?: boolean;

  // Step 1: General & Address
  type: GenderType;
  fullName: string;
  hideNamePublicly: boolean;
  maritalStatus: MaritalStatus;
  birthYear: number;
  height: string; // e.g., "5' 7\""
  weightKg: number;
  complexion: Complexion;
  bloodGroup: string;
  nationality: string;
  permanentDivision: Division;
  permanentDistrict: string;
  permanentArea: string;
  presentDivision: Division;
  presentDistrict: string;
  presentArea: string;
  grewUpIn: string;

  // Step 2: Family Info
  fatherName: string;
  fatherOccupation: string;
  fatherAlive: boolean;
  motherName: string;
  motherOccupation: string;
  motherAlive: boolean;
  brothersCount: number;
  brothersInfo: string;
  sistersCount: number;
  sistersInfo: string;
  financialStatus: FinancialStatus;
  familyReligiousCondition: string;

  // Step 3: Education & Profession
  educationMedium: EducationMedium;
  highestQualification: string;
  institution: string;
  passingYear: string;
  otherQualifications: string;
  occupation: string;
  occupationDetails: string;
  monthlyIncome: string;

  // Step 4: Religious & Personal
  prayerStatus: PrayerFrequency;
  quranRecitation: string;
  mahramAdherence: string;
  // Groom specific
  beardStatus?: string;
  clothesAboveAnkle?: boolean;
  dowryStance?: string;
  // Bride specific
  hijabNiqabStatus?: string;
  studyOrJobAfterMarriage?: string;
  // Common personal
  favoriteScholarsOrBooks: string;
  hobbiesAndTraits: string;
  physicalOrMentalHealth: string;
  aboutMyself: string;

  // Step 5: Partner Expectations & Guardian Contact
  expectedAgeRange: string;
  expectedHeight: string;
  expectedComplexion: string;
  expectedEducation: string;
  expectedDistrict: string;
  expectedMaritalStatus: string;
  expectedFinancialStatus: string;
  expectedQualities: string;

  guardianName: string;
  guardianRelation: string;
  guardianPhone: string;
  guardianEmail: string;
  pledgeAccepted: boolean;
}

export interface InterestRequest {
  id: string;
  biodataId: string;
  biodataNumber: string;
  senderName: string;
  senderPhone: string;
  senderBiodataNumber?: string;
  message: string;
  createdAt: string;
}
