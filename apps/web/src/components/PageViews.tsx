import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import EmergencyBanner from "./EmergencyBanner";
import KnowledgeExplorer from "./KnowledgeExplorer";
import OpportunitiesExplorer from "./OpportunitiesExplorer";
import ServicesExplorer from "./ServicesExplorer";
import SiteShell from "./SiteShell";
import SupportWorkspace from "./SupportWorkspace";
import {
  fetchApiServer,
  formatBdDate,
  KIND_LABELS,
  type Lang,
  localePath,
  type PublicEntry,
} from "@/lib/portal-data";

export async function HomePageView({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  const t = (b: string, e: string) => (bn ? b : e);
  const entries = (await fetchApiServer<PublicEntry[]>("/library")) ?? [];
  const featured = entries
    .filter((e) => ["RESOURCE", "ARTICLE", "RIGHTS", "FAQ"].includes(e.kind))
    .slice(0, 6);

  return (
    <SiteShell lang={lang}>
      {/* Animated Red / White / Black Hero Banner */}
      <section className="hero-section">
        <div className="hero-bg-layer" aria-hidden="true">
          <div className="hero-orb hero-orb-red" />
          <div className="hero-orb hero-orb-ink" />
          <svg
            className="hero-ribbon-wave-back"
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
          >
            <path
              fill="#ffffff"
              d="M0,64 C180,115 360,15 540,64 C720,115 900,15 1080,64 C1260,115 1350,40 1440,64 L1440,120 L0,120 Z"
            />
          </svg>
          <svg
            className="hero-ribbon-wave"
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
          >
            <path
              fill="#ffffff"
              d="M0,74 C240,24 480,118 720,74 C960,24 1200,118 1440,74 L1440,120 L0,120 Z"
            />
          </svg>
        </div>
        <div className="wrap hero-grid">
          <div>
            <span className="eyebrow">
              {t("বাংলাদেশের জন্য গোপনীয়তা-প্রথম প্ল্যাটফর্ম", "Privacy-First Platform for Bangladesh")}
            </span>
            <h1>
              {t(
                "নির্ভরযোগ্য এইচআইভি তথ্য, যাচাইকৃত সেবা ও গোপনীয় মানব সহায়তা",
                "Reliable HIV Information, Verified Services & Confidential Human Support",
              )}
            </h1>
            <p className="hero-lead">
              {t(
                "কোনো নিবন্ধন বা পরিচয় প্রকাশ ছাড়াই বাংলা ও ইংরেজিতে বিশ্বস্ত উৎস থেকে জানুন, বাংলাদেশে প্রাসঙ্গিক সেবা খুঁজুন এবং প্রয়োজনে গোপনে মানব সহায়তার অনুরোধ করুন।",
                "Read trusted HIV resources in Bangla or English without registering, find relevant services in Bangladesh, and privately request human support whenever you need it.",
              )}
            </p>
            <div className="hero-cta-row">
              <Link href={localePath(lang, "/knowledge")} className="btn">
                {t("তথ্য পড়ুন (লগইন ছাড়াই)", "Read Knowledge Centre")}
              </Link>
              <Link href={localePath(lang, "/services")} className="btn btn-outline">
                {t("বাংলাদেশে সেবা খুঁজুন", "Find Services in BD")}
              </Link>
              <Link href={localePath(lang, "/support")} className="btn btn-dark">
                {t("গোপনে সহায়তা চান", "Request Private Support")}
              </Link>
            </div>
          </div>

          <figure className="hero-figure">
            <Image
              src="/images/hiv/hiv-awareness-community.jpeg"
              alt={t(
                "লাল ফিতা, সহায়তার হাত ও কমিউনিটি সচেতনতার প্রতীকী চিত্র",
                "Red ribbon, supportive hands, and community awareness illustration",
              )}
              width={438}
              height={280}
              priority
            />
            <figcaption>
              {t(
                "সচেতনতা ও মর্যাদার প্রতীক (ছবির ক্রেডিট অপরিবর্তিত রাখা হয়েছে — পাবলিক লঞ্চের আগে লাইসেন্স নিশ্চিত করা প্রয়োজন)",
                "Awareness & dignity illustration (original credit preserved; confirm publication license before public launch)",
              )}
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Visitor's First Three Tasks (MACH Health & myHIVteam inspired clarity) */}
      <section className="section-block" aria-labelledby="first-three-tasks">
        <div className="wrap">
          <div className="section-header">
            <div>
              <span className="eyebrow">{t("সহজ তিনটি পথ", "Three Clear Starting Paths")}</span>
              <h2 id="first-three-tasks">
                {t("আজ আপনাকে কীভাবে সাহায্য করতে পারি?", "How can we help you today?")}
              </h2>
            </div>
          </div>
          <div className="grid-3">
            <article className="card card-featured">
              <span className="badge badge-red">01 · {t("বেনামি পাঠ", "Anonymous Reading")}</span>
              <h3>{t("নির্ভরযোগ্য তথ্য পড়ুন", "Read Reliable Information")}</h3>
              <p>
                {t(
                  "HIV, ART, পরীক্ষা, U=U ও অধিকার বিষয়ে WHO, UNAIDS, NIH ও জাতীয় উৎস থেকে যাচাইকৃত তথ্য পড়ুন—কোনো অ্যাকাউন্ট ছাড়াই।",
                  "Explore source-labelled HIV, ART, testing, U=U, and rights information in Bangla or English—with zero registration.",
                )}
              </p>
              <div className="card-footer">
                <Link href={localePath(lang, "/knowledge")} style={{ fontWeight: 700 }}>
                  {t("জ্ঞানকেন্দ্রে যান →", "Open Knowledge Centre →")}
                </Link>
              </div>
            </article>

            <article className="card card-featured">
              <span className="badge badge-red">02 · {t("বাংলাদেশ ডিরেক্টরি", "Bangladesh Directory")}</span>
              <h3>{t("কাছাকাছি সেবা খুঁজুন", "Find Local Services")}</h3>
              <p>
                {t(
                  "বিভাগ, জেলা ও সেবার ধরন অনুযায়ী ART কেন্দ্র, টেস্টিং সেন্টার, হাসপাতাল, NGO ও আইনি সহায়তা খুঁজুন এবং সর্বশেষ যাচাইয়ের তারিখ দেখুন।",
                  "Filter ART centres, testing facilities, hospitals, NGOs, and legal aid by division, district, and verification date.",
                )}
              </p>
              <div className="card-footer">
                <Link href={localePath(lang, "/services")} style={{ fontWeight: 700 }}>
                  {t("সেবা ডিরেক্টরি দেখুন →", "Explore Services →")}
                </Link>
              </div>
            </article>

            <article className="card card-featured">
              <span className="badge badge-red">03 · {t("গোপনীয় সহায়তা", "Confidential Help")}</span>
              <h3>{t("ব্যক্তিগত মানব সহায়তা নিন", "Request Private Human Help")}</h3>
              <p>
                {t(
                  "নাম বা HIV স্ট্যাটাস ছাড়াই সহযাত্রী সহায়তা, কাউন্সেলিং, রেফারেল বা আইনি নির্দেশনার অনুরোধ করুন এবং গোপন কোড দিয়ে উত্তর দেখুন।",
                  "Submit a minimal-data encrypted request for peer support, counselling, referral, or legal help and check replies with a private code.",
                )}
              </p>
              <div className="card-footer">
                <Link href={localePath(lang, "/support")} style={{ fontWeight: 700 }}>
                  {t("সহায়তার অনুরোধ করুন →", "Request Support →")}
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Featured Published Sources from PostgreSQL */}
      <section className="section-block section-tinted" aria-labelledby="featured-sources">
        <div className="wrap">
          <div className="section-header">
            <div>
              <span className="eyebrow">{t("প্রকাশিত তথ্যসূত্র", "Published Library")}</span>
              <h2 id="featured-sources">
                {t("সরকারি ও আন্তর্জাতিক নির্ভরযোগ্য উৎস", "Official & Trusted Sources")}
              </h2>
            </div>
            <Link href={localePath(lang, "/knowledge")} className="btn btn-outline btn-sm">
              {t("সব তথ্য দেখুন", "View all records")}
            </Link>
          </div>

          <div className="grid-3">
            {featured.map((item) => {
              const slug = item.slug || item.id;
              return (
                <article key={item.id} className="card">
                  <div className="badge-row">
                    <span className="badge badge-red">
                      {KIND_LABELS[item.kind]?.[lang] || item.kind}
                    </span>
                    <span className="badge">{item.source}</span>
                  </div>
                  <h3>
                    <Link
                      href={localePath(lang, `/knowledge/${slug}`)}
                      style={{ textDecoration: "none", color: "var(--ink)" }}
                    >
                      {bn ? item.bn : item.en}
                    </Link>
                  </h3>
                  <p style={{ fontSize: "0.92rem" }}>
                    {bn
                      ? item.summaryBn || item.bodyBn.slice(0, 140)
                      : item.summaryEn || item.bodyEn.slice(0, 140)}
                  </p>
                  <div className="card-footer">
                    <Link href={localePath(lang, `/knowledge/${slug}`)} style={{ fontWeight: 700 }}>
                      {t("বিস্তারিত দেখুন →", "View details →")}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

export async function KnowledgePageView({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  const t = (b: string, e: string) => (bn ? b : e);
  const entries = (await fetchApiServer<PublicEntry[]>("/library")) ?? [];

  return (
    <SiteShell lang={lang}>
      <section className="section-block">
        <div className="wrap">
          <span className="eyebrow">{t("জ্ঞানকেন্দ্র", "Knowledge Centre")}</span>
          <h1>{t("এইচআইভি বিষয়ক যাচাইকৃত তথ্য ও উৎস", "Verified HIV Information & Official Sources")}</h1>
          <p className="hero-lead">
            {t(
              "প্রতিটি রেকর্ডে মূল উৎস প্রতিষ্ঠান, দেশের প্রযোজ্যতা ও পর্যালোচনার অবস্থা স্পষ্টভাবে দেখানো হয়েছে।",
              "Every record clearly states its source organisation, Bangladesh applicability, and review status.",
            )}
          </p>
          <div className="notice-box" style={{ marginBottom: "1.5rem" }}>
            <strong>{t("চিকিৎসা সতর্কতা:", "Medical Disclaimer:")}</strong>{" "}
            {t(
              "অনলাইন তথ্য কেবল সাধারণ সচেতনতার জন্য—এটি কখনোই যোগ্য চিকিৎসকের পরীক্ষা বা প্রেসক্রিপশনের বিকল্প নয়। কোনো দাপ্তরিক উৎসের লিংক মানেই আলাদা স্থানীয় ক্লিনিক্যাল রিভিউ নয়।",
              "Online content is for general information only and never replaces professional clinical diagnosis or treatment. An official source link is distinct from an independently clinically reviewed local article.",
            )}
          </div>
          <KnowledgeExplorer lang={lang} initialEntries={entries} />
        </div>
      </section>
    </SiteShell>
  );
}

export async function KnowledgeDetailView({
  lang,
  slug,
}: {
  lang: Lang;
  slug: string;
}) {
  const bn = lang === "bn";
  const t = (b: string, e: string) => (bn ? b : e);
  const entry = await fetchApiServer<PublicEntry>(
    `/entries/${encodeURIComponent(slug)}`,
  );
  if (!entry) notFound();

  const isReviewed = Boolean(entry.reviewedAt);

  return (
    <SiteShell lang={lang}>
      <section className="section-block">
        <div className="wrap" style={{ maxWidth: "860px" }}>
          <nav className="breadcrumbs" aria-label={t("অবস্থান", "Breadcrumb")}>
            <Link href={localePath(lang, "/")}>{t("হোম", "Home")}</Link>
            <span aria-hidden="true">/</span>
            <Link href={localePath(lang, "/knowledge")}>
              {t("জ্ঞানকেন্দ্র", "Knowledge Centre")}
            </Link>
            <span aria-hidden="true">/</span>
            <span>{bn ? entry.bn : entry.en}</span>
          </nav>

          <div className="badge-row" style={{ marginBottom: "0.75rem" }}>
            <span className="badge badge-red">
              {KIND_LABELS[entry.kind]?.[lang] || entry.kind}
            </span>
            <span className={isReviewed ? "badge badge-dark" : "badge"}>
              {isReviewed
                ? t("অনুমোদিত পর্যালোচক দ্বারা যাচাইকৃত", "Verified by Authorised Reviewer")
                : t("দাপ্তরিক উৎসের লিংক", "Official Source Index Link")}
            </span>
            <span className="badge">
              {t("সংস্করণ", "Version")} v{entry.version}
            </span>
          </div>

          <h1>{bn ? entry.bn : entry.en}</h1>

          {(bn ? entry.summaryBn : entry.summaryEn) && (
            <p className="hero-lead">{bn ? entry.summaryBn : entry.summaryEn}</p>
          )}

          <div className="card" style={{ marginBlock: "1.5rem" }}>
            <p className="pre-wrap" style={{ fontSize: "1.04rem", margin: 0 }}>
              {bn ? entry.bodyBn : entry.bodyEn}
            </p>
          </div>

          {/* Provenance & Governance Metadata Table (SRS §9.3) */}
          <div className="card" style={{ marginBottom: "1.5rem" }}>
            <h2 style={{ fontSize: "1.2rem" }}>
              {t("তথ্যসূত্র ও পর্যালোচনার প্রমাণ", "Source & Review Provenance")}
            </h2>
            <table className="meta-table">
              <tbody>
                <tr>
                  <th scope="row">{t("উৎস প্রতিষ্ঠান", "Source Organisation")}</th>
                  <td>{entry.source}</td>
                </tr>
                {entry.sourceTitle && (
                  <tr>
                    <th scope="row">{t("মূল প্রকাশনা", "Source Title")}</th>
                    <td>{entry.sourceTitle}</td>
                  </tr>
                )}
                <tr>
                  <th scope="row">{t("মূল লিংক", "Original Reference")}</th>
                  <td>
                    <a href={entry.url} target="_blank" rel="noopener noreferrer">
                      {entry.url} ↗
                    </a>
                  </td>
                </tr>
                <tr>
                  <th scope="row">{t("প্রযোজ্যতা", "Country Applicability")}</th>
                  <td>{entry.countryApplicability}</td>
                </tr>
                <tr>
                  <th scope="row">{t("পর্যালোচকের ভূমিকা", "Reviewer Role")}</th>
                  <td>{entry.reviewerRole || t("দাপ্তরিক উৎস সূচক", "Official Source Index")}</td>
                </tr>
                <tr>
                  <th scope="row">{t("সর্বশেষ পর্যালোচনা", "Last Reviewed")}</th>
                  <td>
                    {entry.reviewedAt
                      ? formatBdDate(entry.reviewedAt, lang)
                      : t("মূল উৎসের লিংক (স্থানীয় ক্লিনিক্যাল রিভিউ নির্ধারিত হয়নি)", "Official source link (not locally clinically reviewed)")}
                  </td>
                </tr>
                {entry.reviewDue && (
                  <tr>
                    <th scope="row">{t("পরবর্তী পর্যালোচনা", "Next Review Due")}</th>
                    <td>{formatBdDate(entry.reviewDue, lang)}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="notice-box" style={{ marginBottom: 0 }}>
            <strong>{t("চিকিৎসা নির্দেশনা:", "Clinical Note:")}</strong>{" "}
            {t(
              "এই তথ্য ব্যক্তিগত রোগ নির্ণয় বা ওষুধের ডোজ নির্ধারণের জন্য নয়। সর্বদা যোগ্য চিকিৎসকের পরামর্শ নিন।",
              "This information is not for personal diagnosis or changing medication dosages. Always consult a qualified clinician.",
            )}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

export async function ServicesPageView({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  const t = (b: string, e: string) => (bn ? b : e);
  const services = (await fetchApiServer<PublicEntry[]>("/services")) ?? [];

  return (
    <SiteShell lang={lang}>
      <section className="section-block">
        <div className="wrap">
          <span className="eyebrow">{t("বাংলাদেশ সেবা ডিরেক্টরি", "Bangladesh Service Directory")}</span>
          <h1>{t("যাচাইকৃত চিকিৎসা, পরীক্ষা ও সহায়তা সেবা খুঁজুন", "Find Verified Treatment, Testing & Support Services")}</h1>
          <p className="hero-lead">
            {t(
              "শুধুমাত্র অনুমোদিত ও যাচাইকৃত সেবাদাতার তথ্য এখানে প্রকাশিত হয়। প্রতিটি কার্ডে সর্বশেষ যাচাইয়ের তারিখ ও ভুল তথ্য জানানোর ব্যবস্থা রয়েছে।",
              "Only approved and verified service provider records appear here. Every listing shows its verification status and a way to report outdated details.",
            )}
          </p>
          <ServicesExplorer lang={lang} initialServices={services} />
        </div>
      </section>
    </SiteShell>
  );
}

export function SupportPageView({
  lang,
  defaultCategory = "peer",
}: {
  lang: Lang;
  defaultCategory?: string;
}) {
  const bn = lang === "bn";
  const t = (b: string, e: string) => (bn ? b : e);

  return (
    <SiteShell lang={lang}>
      <section className="section-block">
        <div className="wrap" style={{ display: "grid", gap: "1.75rem" }}>
          <div>
            <span className="eyebrow">{t("গোপনীয় মানব সহায়তা", "Confidential Human Support")}</span>
            <h1>{t("নিরাপদে ও গোপনে মানব সহায়তার অনুরোধ করুন", "Privately Request Human Support")}</h1>
            <p className="hero-lead">
              {t(
                "সহযাত্রী সহায়তা, কাউন্সেলিং, রেফারেল, আইনি সহায়তা বা ক্যারিয়ার নির্দেশনার জন্য ন্যূনতম তথ্যে অনুরোধ পাঠান। আপনার সম্মতি ছাড়া কোনো তথ্য অন্য প্রতিষ্ঠানে পাঠানো হয় না।",
                "Request peer support, counselling, referral guidance, legal aid, or career advice with minimal data. Nothing is shared with an external partner without your separate, explicit consent.",
              )}
            </p>
          </div>
          <SupportWorkspace lang={lang} defaultCategory={defaultCategory} mode="support" />
          <EmergencyBanner lang={lang} />
        </div>
      </section>
    </SiteShell>
  );
}

export async function RightsPageView({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  const t = (b: string, e: string) => (bn ? b : e);
  const entries = (await fetchApiServer<PublicEntry[]>("/library?kind=RIGHTS")) ?? [];

  return (
    <SiteShell lang={lang}>
      <section className="section-block">
        <div className="wrap">
          <span className="eyebrow">{t("অধিকার ও আইনি সুরক্ষা", "Rights & Legal Protection")}</span>
          <h1>{t("গোপনীয়তা, বৈষম্য প্রতিরোধ ও আইনি সহায়তা", "Privacy, Non-Discrimination & Legal Aid")}</h1>
          <p className="hero-lead">
            {t(
              "কর্মক্ষেত্রে অধিকার, চিকিৎসা গোপনীয়তা এবং বাংলাদেশে আইনি সহায়তা পাওয়ার নির্ভরযোগ্য উৎস।",
              "Trusted legal-aid contacts and rights information for privacy, workplace dignity, and anti-discrimination in Bangladesh.",
            )}
          </p>
          <div className="notice-box" style={{ marginBottom: "1.5rem" }}>
            {t(
              "বিশেষ আইনি পরামর্শের জন্য সর্বদা বাংলাদেশের যোগ্য আইনজীবী বা অনুমোদিত আইনি সহায়তা সংস্থার (যেমন BLAST) সঙ্গে যোগাযোগ করুন।",
              "For specific legal advice, always consult a qualified lawyer or an authorised legal-aid organisation in Bangladesh such as BLAST.",
            )}
          </div>
          <KnowledgeExplorer lang={lang} initialEntries={entries} defaultKind="RIGHTS" />
          <div style={{ marginTop: "2rem" }}>
            <Link href={localePath(lang, "/support?category=legal")} className="btn">
              {t("গোপনীয় আইনি সহায়তার অনুরোধ করুন", "Request confidential legal support")}
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

export async function OpportunitiesPageView({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  const t = (b: string, e: string) => (bn ? b : e);
  const items = (await fetchApiServer<PublicEntry[]>("/opportunities")) ?? [];

  return (
    <SiteShell lang={lang}>
      <section className="section-block">
        <div className="wrap">
          <span className="eyebrow">{t("দক্ষতা ও কর্মসংস্থান", "Skills, Training & Employment")}</span>
          <h1>{t("প্রশিক্ষণ, বৃত্তি, ইন্টার্নশিপ ও চাকরির সুযোগ", "Verified Training, Scholarships, Internships & Jobs")}</h1>
          <p className="hero-lead">
            {t(
              "যাচাইকৃত দক্ষতা উন্নয়ন ও কর্মসংস্থানের সুযোগ খুঁজুন। আবেদন প্রক্রিয়া সাপোর্ট কেস থেকে সম্পূর্ণ আলাদা এবং কখনোই HIV স্ট্যাটাস চাওয়া হয় না।",
              "Explore verified training, scholarship, internship, and job opportunities. Applications are completely isolated from support records and never ask for HIV status.",
            )}
          </p>
          <OpportunitiesExplorer lang={lang} initialItems={items} />
        </div>
      </section>
    </SiteShell>
  );
}

export async function FaqPageView({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  const t = (b: string, e: string) => (bn ? b : e);
  const dbFaqs = (await fetchApiServer<PublicEntry[]>("/library?kind=FAQ")) ?? [];

  const coreFaqs = [
    {
      q: t("তথ্য পড়তে বা সেবা খুঁজতে কি অ্যাকাউন্ট খুলতে হবে?", "Do I need an account to read information or search services?"),
      a: t(
        "না। জ্ঞানকেন্দ্র, সেবা ডিরেক্টরি, অধিকার এবং প্রশিক্ষণ/চাকরির তালিকা সবার জন্য সম্পূর্ণ উন্মুক্ত ও বেনামি।",
        "No. The Knowledge Centre, Service Directory, Rights, and Opportunities pages are completely open without registration.",
      ),
    },
    {
      q: t("আমাকে কি কখনো HIV স্ট্যাটাস বা মেডিকেল রিপোর্ট দিতে হবে?", "Will I ever be asked for my HIV status or medical reports?"),
      a: t(
        "না। সাধারণ তথ্য পড়া, ঐচ্ছিক অ্যাকাউন্ট খোলা, সাপোর্ট অনুরোধ করা বা চাকরির আবেদনে কখনোই HIV স্ট্যাটাস বা টেস্ট রিপোর্ট চাওয়া হয় না।",
        "No. Reading content, creating an optional account, requesting support, or applying for opportunities never requires disclosing HIV status or uploading medical reports.",
      ),
    },
    {
      q: t("আমার ব্যক্তিগত বার্তা কে দেখতে পারবে এবং কতদিন থাকবে?", "Who can see my private support message and how long is it kept?"),
      a: t(
        "আপনার বার্তা AES-256-GCM এনক্রিপশনে সংরক্ষিত থাকে এবং শুধু দায়িত্বপ্রাপ্ত অনুমোদিত কর্মী দেখতে পারেন। ৩০ দিন পর এটি স্বয়ংক্রিয়ভাবে মুছে যায়, অথবা আপনি গোপন কোড দিয়ে যেকোনো সময় নিজেই মুছে ফেলতে পারেন।",
        "Your message is encrypted with AES-256-GCM and restricted to authorised assigned staff. It is automatically deleted after 30 days, or you can withdraw consent and delete it immediately at any time using your private code.",
      ),
    },
    {
      q: t("চাকরি বা প্রশিক্ষণের নিয়োগদাতা কি আমার সাপোর্ট ইতিহাস জানতে পারবেন?", "Can an employer or training provider see my support history?"),
      a: t(
        "কখনোই না। সুযোগের আবেদন এবং সাপোর্ট কেস সম্পূর্ণ আলাদা ডেটাবেস টেবিল ও আলাদা কর্মী ভূমিকায় পরিচালিত হয়।",
        "Never. Opportunity applications and support cases are stored in separate database tables with strictly isolated staff roles.",
      ),
    },
    {
      q: t("জরুরি অবস্থায় কি এই ওয়েবসাইটে যোগাযোগ করব?", "Should I use this website in a medical or safety emergency?"),
      a: t(
        "না। HIV Care BD কোনো জরুরি উদ্ধারসেবা নয়। তাৎক্ষণিক বিপদে ৯৯৯ বা স্বাস্থ্য বাতায়ন ১৬২৬৩-এ কল করুন।",
        "No. HIV Care BD is not an emergency service. Call 999 or Shastho Batayon 16263 immediately in an emergency.",
      ),
    },
  ];

  return (
    <SiteShell lang={lang}>
      <section className="section-block">
        <div className="wrap" style={{ maxWidth: "860px" }}>
          <span className="eyebrow">{t("সাধারণ প্রশ্নোত্তর", "Frequently Asked Questions")}</span>
          <h1>{t("প্ল্যাটফর্ম, গোপনীয়তা ও সেবা সংক্রান্ত প্রশ্নোত্তর", "Questions About Privacy, Services & Governance")}</h1>
          <p className="hero-lead">
            {t(
              "HIV Care BD কীভাবে আপনার গোপনীয়তা রক্ষা করে এবং তথ্য যাচাই করে তা সহজ ভাষায় জানুন।",
              "Clear answers on how HIV Care BD protects your privacy, verifies sources, and handles confidential requests.",
            )}
          </p>

          {coreFaqs.map((item, idx) => (
            <details key={idx} className="faq-item" open={idx === 0}>
              <summary>{item.q}</summary>
              <div className="faq-body">
                <p style={{ margin: 0 }}>{item.a}</p>
              </div>
            </details>
          ))}

          {dbFaqs.length > 0 && (
            <div style={{ marginTop: "2rem" }}>
              <h2>{t("পর্যালোচিত বিষয়ভিত্তিক প্রশ্নোত্তর", "Reviewed Topic FAQs")}</h2>
              {dbFaqs.map((f) => (
                <details key={f.id} className="faq-item">
                  <summary>{bn ? f.bn : f.en}</summary>
                  <div className="faq-body">
                    <p className="pre-wrap">{bn ? f.bodyBn : f.bodyEn}</p>
                    <small style={{ color: "var(--muted)" }}>
                      {t("উৎস:", "Source:")} {f.source}
                    </small>
                  </div>
                </details>
              ))}
            </div>
          )}
        </div>
      </section>
    </SiteShell>
  );
}

export function AboutPageView({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  const t = (b: string, e: string) => (bn ? b : e);

  return (
    <SiteShell lang={lang}>
      <section className="section-block">
        <div className="wrap" style={{ maxWidth: "900px", display: "grid", gap: "1.5rem" }}>
          <div>
            <span className="eyebrow">{t("পরিচিতি ও নীতিমালা", "About & Governance")}</span>
            <h1>{t("HIV Care BD সম্পর্কে", "About HIV Care BD")}</h1>
            <p className="hero-lead">
              {t(
                "HIV Care BD হলো বাংলাদেশের মানুষের জন্য তৈরি একটি গোপনীয়তা-সুরক্ষিত, দ্বিভাষিক ডিজিটাল তথ্য, যাচাইকৃত সেবা ডিরেক্টরি ও মানব সহায়তার প্ল্যাটফর্ম।",
                "HIV Care BD is a privacy-first, bilingual digital information, verified service directory, and confidential support platform built for Bangladesh.",
              )}
            </p>
          </div>

          <div className="grid-2">
            <div className="card">
              <h2>{t("আমাদের মূল নীতি", "Our Guiding Principles")}</h2>
              <ul>
                <li>{t("বৈষম্যহীন, মানবিক ও মর্যাদাপূর্ণ ভাষা।", "People-first, non-stigmatising language.")}</li>
                <li>{t("লগইন ছাড়াই উন্মুক্ত ও বেনামি পাঠের সুযোগ।", "Anonymous public browsing without registration walls.")}</li>
                <li>{t("সর্বনিম্ন ডেটা সংগ্রহ ও আলাদা সম্মতি।", "Strict data minimisation and separate explicit consent.")}</li>
                <li>{t("বিজ্ঞাপন বা প্রোফাইলিংয়ের জন্য কখনোই ডেটা ব্যবহার না করা।", "Zero advertising trackers or profiling.")}</li>
              </ul>
            </div>

            <div className="card">
              <h2>{t("তথ্য যাচাই ও অংশীদারিত্ব নীতি", "Verification & Partnership Policy")}</h2>
              <ul>
                <li>{t("প্রতিটি প্রকাশিত তথ্যে মূল উৎস ও পর্যালোচনার তারিখ থাকে।", "Every published record shows its source and review status.")}</li>
                <li>{t("চিকিৎসাবিষয়ক প্রবন্ধ যোগ্য রিভিউয়ারের অনুমোদন ছাড়া প্রকাশিত হয় না।", "Clinical articles require qualified reviewer approval before publication.")}</li>
                <li>{t("সরকারি তালিকায় নাম থাকার অর্থ আনুষ্ঠানিক অংশীদারিত্ব নয়।", "Public directory listings do not imply a formal partnership.")}</li>
                <li>{t("কোনো ব্যক্তির ব্যক্তিগত ফোন নম্বর অনুমতি ছাড়া প্রকাশ করা হয় না।", "Private personal phone numbers are never published without permission.")}</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

export function ContactPageView({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  const t = (b: string, e: string) => (bn ? b : e);

  return (
    <SiteShell lang={lang}>
      <section className="section-block">
        <div className="wrap" style={{ display: "grid", gap: "1.75rem" }}>
          <div>
            <span className="eyebrow">{t("যোগাযোগ ও সংশোধন", "Contact & Corrections")}</span>
            <h1>{t("আমাদের সঙ্গে যোগাযোগ করুন", "Contact HIV Care BD")}</h1>
            <p className="hero-lead">
              {t(
                "প্ল্যাটফর্মের কোনো তথ্যে ভুল দেখলে, কোনো সেবাদাতার সময়সূচি বদলে গেলে অথবা সাধারণ কোনো জিজ্ঞাসা থাকলে নিচের ফর্মে জানান।",
                "Report outdated service details, request a correction, or send a general enquiry using the minimal-data form below.",
              )}
            </p>
          </div>
          <SupportWorkspace lang={lang} defaultCategory="contact" mode="contact" />
          <EmergencyBanner lang={lang} />
        </div>
      </section>
    </SiteShell>
  );
}
