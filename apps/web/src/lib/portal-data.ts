export type Lang = "bn" | "en";

export type PublicEntry = {
  id: string;
  slug: string | null;
  kind: string;
  category: string;
  bn: string;
  en: string;
  summaryBn: string;
  summaryEn: string;
  bodyBn: string;
  bodyEn: string;
  source: string;
  sourceTitle: string;
  url: string;
  imageUrl?: string;
  sourcePublishedAt: string | null;
  countryApplicability: string;
  division: string;
  district: string;
  upazila: string;
  address: string;
  publicPhone: string;
  publicEmail: string;
  openingHours: string;
  eligibility: string;
  referralRules: string;
  languages: string;
  accessibility: string;
  temporarilyUnavailable: boolean;
  providerName: string;
  deliveryMode: string;
  schedule: string;
  costInfo: string;
  deadline: string | null;
  version: number;
  reviewerRole: string | null;
  reviewedAt: string | null;
  reviewDue: string | null;
  workflowStatus: string;
  updatedAt: string;
  isOpen?: boolean;
};

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const DEFAULT_NEWS_IMAGE = "/images/hiv/news/default-news.jpg";

export const SERVICE_CATEGORIES = [
  { id: "art-centre", bn: "ART কেন্দ্র ও চিকিৎসা", en: "ART Centres & Treatment" },
  { id: "testing", bn: "HIV পরীক্ষা ও কাউন্সেলিং", en: "HIV Testing & Counselling" },
  { id: "hospital", bn: "সরকারি হাসপাতাল", en: "Government Hospitals" },
  { id: "ngo", bn: "NGO ও কমিউনিটি সংস্থা", en: "NGOs & Community Organisations" },
  { id: "mental-health", bn: "মানসিক স্বাস্থ্য সহায়তা", en: "Mental Health Support" },
  { id: "legal-aid", bn: "আইনি সহায়তা ও অধিকার", en: "Legal Aid & Rights" },
  { id: "srhr", bn: "যৌন ও প্রজনন স্বাস্থ্য", en: "Sexual & Reproductive Health" },
  { id: "skills", bn: "দক্ষতা ও কর্মসংস্থান সহায়তা", en: "Skills & Employment Support" },
] as const;

export const BD_DIVISIONS = [
  "Dhaka",
  "Chattogram",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Sylhet",
  "Rangpur",
  "Mymensingh",
] as const;

export type BdDivision = (typeof BD_DIVISIONS)[number];

export const BD_DIVISION_LABELS: Record<BdDivision, { bn: string; en: string }> = {
  Dhaka: { bn: "ঢাকা", en: "Dhaka" },
  Chattogram: { bn: "চট্টগ্রাম", en: "Chattogram" },
  Rajshahi: { bn: "রাজশাহী", en: "Rajshahi" },
  Khulna: { bn: "খুলনা", en: "Khulna" },
  Barishal: { bn: "বরিশাল", en: "Barishal" },
  Sylhet: { bn: "সিলেট", en: "Sylhet" },
  Rangpur: { bn: "রংপুর", en: "Rangpur" },
  Mymensingh: { bn: "ময়মনসিংহ", en: "Mymensingh" },
};

export type BdDistrictItem = { en: string; bn: string; division: BdDivision };

export const BD_DISTRICTS_BY_DIVISION: Record<BdDivision, ReadonlyArray<{ en: string; bn: string }>> = {
  Dhaka: [
    { en: "Dhaka", bn: "ঢাকা" },
    { en: "Faridpur", bn: "ফরিদপুর" },
    { en: "Gazipur", bn: "গাজীপুর" },
    { en: "Gopalganj", bn: "গোপালগঞ্জ" },
    { en: "Kishoreganj", bn: "কিশোরগঞ্জ" },
    { en: "Madaripur", bn: "মাদারীপুর" },
    { en: "Manikganj", bn: "মানিকগঞ্জ" },
    { en: "Munshiganj", bn: "মুন্সীগঞ্জ" },
    { en: "Narayanganj", bn: "নারায়ণগঞ্জ" },
    { en: "Narsingdi", bn: "নরসিংদী" },
    { en: "Rajbari", bn: "রাজবাড়ী" },
    { en: "Shariatpur", bn: "শরীয়তপুর" },
    { en: "Tangail", bn: "টাঙ্গাইল" },
  ],
  Chattogram: [
    { en: "Bandarban", bn: "বান্দরবান" },
    { en: "Brahmanbaria", bn: "ব্রাহ্মণবাড়িয়া" },
    { en: "Chandpur", bn: "চাঁদপুর" },
    { en: "Chattogram", bn: "চট্টগ্রাম" },
    { en: "Cox's Bazar", bn: "কক্সবাজার" },
    { en: "Cumilla", bn: "কুমিল্লা" },
    { en: "Feni", bn: "ফেনী" },
    { en: "Khagrachhari", bn: "খাগড়াছড়ি" },
    { en: "Lakshmipur", bn: "লক্ষ্মীপুর" },
    { en: "Noakhali", bn: "নোয়াখালী" },
    { en: "Rangamati", bn: "রাঙ্গামাটি" },
  ],
  Rajshahi: [
    { en: "Bogura", bn: "বগুড়া" },
    { en: "Chapainawabganj", bn: "চাঁপাইনবাবগঞ্জ" },
    { en: "Joypurhat", bn: "জয়পুরহাট" },
    { en: "Naogaon", bn: "নওগাঁ" },
    { en: "Natore", bn: "নাটোর" },
    { en: "Pabna", bn: "পাবনা" },
    { en: "Rajshahi", bn: "রাজশাহী" },
    { en: "Sirajganj", bn: "সিরাজগঞ্জ" },
  ],
  Khulna: [
    { en: "Bagerhat", bn: "বাগেরহাট" },
    { en: "Chuadanga", bn: "চুয়াডাঙ্গা" },
    { en: "Jashore", bn: "যশোর" },
    { en: "Jhenaidah", bn: "ঝিনাইদহ" },
    { en: "Khulna", bn: "খুলনা" },
    { en: "Kushtia", bn: "কুষ্টিয়া" },
    { en: "Magura", bn: "মাগুরা" },
    { en: "Meherpur", bn: "মেহেরপুর" },
    { en: "Narail", bn: "নড়াইল" },
    { en: "Satkhira", bn: "সাতক্ষীরা" },
  ],
  Barishal: [
    { en: "Barguna", bn: "বরগুনা" },
    { en: "Barishal", bn: "বরিশাল" },
    { en: "Bhola", bn: "ভোলা" },
    { en: "Jhalokati", bn: "ঝালকাঠি" },
    { en: "Patuakhali", bn: "পটুয়াখালী" },
    { en: "Pirojpur", bn: "পিরোজপুর" },
  ],
  Sylhet: [
    { en: "Habiganj", bn: "হবিগঞ্জ" },
    { en: "Moulvibazar", bn: "মৌলভীবাজার" },
    { en: "Sunamganj", bn: "সুনামগঞ্জ" },
    { en: "Sylhet", bn: "সিলেট" },
  ],
  Rangpur: [
    { en: "Dinajpur", bn: "দিনাজপুর" },
    { en: "Gaibandha", bn: "গাইবান্ধা" },
    { en: "Kurigram", bn: "কুড়িগ্রাম" },
    { en: "Lalmonirhat", bn: "লালমনিরহাট" },
    { en: "Nilphamari", bn: "নীলফামারী" },
    { en: "Panchagarh", bn: "পঞ্চগড়" },
    { en: "Rangpur", bn: "রংপুর" },
    { en: "Thakurgaon", bn: "ঠাকুরগাঁও" },
  ],
  Mymensingh: [
    { en: "Jamalpur", bn: "জামালপুর" },
    { en: "Mymensingh", bn: "ময়মনসিংহ" },
    { en: "Netrokona", bn: "নেত্রকোণা" },
    { en: "Sherpur", bn: "শেরপুর" },
  ],
};

export const BD_ALL_DISTRICTS: BdDistrictItem[] = BD_DIVISIONS.flatMap((division) =>
  BD_DISTRICTS_BY_DIVISION[division].map((d) => ({ ...d, division })),
).sort((a, b) => a.en.localeCompare(b.en));

export function formatDistrictDivision(
  district: string,
  division: string,
  lang: Lang,
): string {
  const distObj = BD_ALL_DISTRICTS.find(
    (d) => d.en.toLowerCase() === district.trim().toLowerCase(),
  );
  const divKey = BD_DIVISIONS.find(
    (v) => v.toLowerCase() === division.trim().toLowerCase(),
  );
  const distLabel = lang === "bn" ? distObj?.bn || district : distObj?.en || district;
  const divLabel = lang === "bn" ? (divKey ? BD_DIVISION_LABELS[divKey].bn : division) : (divKey ? BD_DIVISION_LABELS[divKey].en : division);
  if (distLabel && divLabel) {
    return lang === "bn"
      ? `${distLabel} জেলা · ${divLabel} বিভাগ`
      : `${distLabel} District · ${divLabel} Division`;
  }
  return distLabel || divLabel || "";
}

export const KIND_LABELS: Record<string, { bn: string; en: string }> = {
  RESOURCE: { bn: "দাপ্তরিক তথ্যসূত্র", en: "Official Source" },
  ARTICLE: { bn: "পর্যালোচিত প্রবন্ধ", en: "Reviewed Article" },
  FAQ: { bn: "প্রশ্নোত্তর", en: "FAQ" },
  RIGHTS: { bn: "অধিকার ও সুরক্ষা", en: "Rights & Protection" },
  SERVICE: { bn: "PLHIV / সেবাকেন্দ্র", en: "PLHIV / Service Centre" },
  TRAINING: { bn: "প্রশিক্ষণ", en: "Training" },
  JOB: { bn: "চাকরি", en: "Job" },
  INTERNSHIP: { bn: "ইন্টার্নশিপ", en: "Internship" },
  SCHOLARSHIP: { bn: "বৃত্তি", en: "Scholarship" },
  NEWS: { bn: "সংবাদ ও ব্লগ", en: "News & Blog" },
};

export const NEWS_CATEGORIES = [
  { id: "bangladesh-update", bn: "বাংলাদেশ আপডেট", en: "Bangladesh Updates" },
  { id: "unaids-global", bn: "UNAIDS ও বৈশ্বিক", en: "UNAIDS & Global" },
  { id: "unicef-children", bn: "UNICEF ও মা-শিশু", en: "UNICEF & Children" },
  { id: "treatment-art", bn: "চিকিৎসা ও U=U", en: "Treatment & U=U" },
  { id: "rights-stigma", bn: "অধিকার ও মর্যাদা", en: "Rights & Dignity" },
  { id: "prevention", bn: "প্রতিরোধ ও পরীক্ষা", en: "Prevention & Testing" },
] as const;

export type PlhivPayload = {
  centres: PublicEntry[];
  globalOrgs: PublicEntry[];
  globalBriefs: PublicEntry[];
};

export const CASE_STATE_LABELS: Record<string, { bn: string; en: string }> = {
  NEW: { bn: "নতুন (গৃহীত)", en: "New (Received)" },
  REVIEWED: { bn: "পর্যালোচিত", en: "Reviewed" },
  ASSIGNED: { bn: "দায়িত্ব দেওয়া হয়েছে", en: "Assigned" },
  CONTACT_ATTEMPTED: { bn: "যোগাযোগের চেষ্টা হয়েছে", en: "Contact Attempted" },
  REFERRED: { bn: "রেফার করা হয়েছে", en: "Referred" },
  FOLLOW_UP: { bn: "ফলো-আপ চলছে", en: "Follow-up" },
  CLOSED: { bn: "সম্পন্ন", en: "Closed" },
  REOPENED: { bn: "পুনরায় খোলা হয়েছে", en: "Reopened" },
};

export const APPLICATION_STATE_LABELS: Record<string, { bn: string; en: string }> = {
  SUBMITTED: { bn: "আবেদন গৃহীত", en: "Submitted" },
  UNDER_REVIEW: { bn: "যাচাই চলছে", en: "Under Review" },
  SHORTLISTED: { bn: "সংক্ষিপ্ত তালিকাভুক্ত", en: "Shortlisted" },
  ACCEPTED: { bn: "গৃহীত", en: "Accepted" },
  REJECTED: { bn: "অগৃহীত", en: "Not Selected" },
  WITHDRAWN: { bn: "প্রত্যাহৃত", en: "Withdrawn" },
};

export function localePath(lang: Lang, path: string): string {
  const clean = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  if (lang === "bn") return clean ? `/bn${clean}` : "/bn";
  return clean || "/";
}

export function formatBdDate(iso: string | null, lang: Lang): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-GB", {
      dateStyle: "medium",
      timeZone: "Asia/Dhaka",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export async function fetchApiServer<T>(path: string): Promise<T | null> {
  const base = process.env.API_INTERNAL_URL || "http://127.0.0.1:3001";
  try {
    const res = await fetch(`${base}/v1${path}`, { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
