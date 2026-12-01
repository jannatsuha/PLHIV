import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import CardLogoHeader from "./CardLogoHeader";
import EmergencyBanner from "./EmergencyBanner";
import KnowledgeExplorer from "./KnowledgeExplorer";
import NewsCoverImage from "./NewsCoverImage";
import NewsPortal from "./NewsPortal";
import OpportunitiesExplorer from "./OpportunitiesExplorer";
import PlhivHub from "./PlhivHub";
import ServicesExplorer from "./ServicesExplorer";
import SiteShell from "./SiteShell";
import SupportWorkspace from "./SupportWorkspace";
import {
  fetchApiServer,
  formatBdDate,
  formatDistrictDivision,
  KIND_LABELS,
  type Lang,
  localePath,
  NEWS_CATEGORIES,
  type PlhivPayload,
  type PublicEntry,
} from "@/lib/portal-data";

export async function HomePageView({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  const t = (b: string, e: string) => (bn ? b : e);
  const [plhivData, newsPosts] = await Promise.all([
    fetchApiServer<PlhivPayload>("/plhiv"),
    fetchApiServer<PublicEntry[]>("/news"),
  ]);
  const communityHubs = (plhivData?.centres ?? [])
    .filter((c) => c.category === "ngo")
    .slice(0, 4);
  const newsCount = newsPosts?.length ?? 10;
  const teaserHeadlines = (newsPosts ?? []).slice(0, 3);

  return (
    <SiteShell lang={lang}>
      {/* Animated Red / White / Black Hero Banner — Single Unique Primary CTA */}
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
              <Link href={localePath(lang, "/services")} className="btn">
                {t("বাংলাদেশে সেবা খুঁজুন →", "Find Services in BD →")}
              </Link>
            </div>
          </div>

          <figure className="hero-figure">
            <Image
              src="/images/hiv/hiv-care-hero.jpg"
              alt={t(
                "লাল ফিতা, সহায়তার হাত ও কমিউনিটি সচেতনতার প্রতীকী চিত্র",
                "Red ribbon, supportive hands, and community awareness illustration",
              )}
              width={438}
              height={292}
              priority
            />
            <figcaption>
              {t(
                "সচেতনতা, মর্যাদা ও গোপনীয় সহায়তার প্রতীক · HIV Care BD",
                "Awareness, dignity, and compassionate care · HIV Care BD",
              )}
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Section 1: 4 PLHIV Community Hubs Cards */}
      <section className="section-block" aria-labelledby="plhiv-community-hubs-heading">
        <div className="wrap">
          <div className="section-header" style={{ marginBottom: "1.25rem" }}>
            <div>
              <span className="eyebrow">{t("PLHIV কমিউনিটি হাব", "PLHIV Community Hubs")}</span>
              <h2 id="plhiv-community-hubs-heading" style={{ marginBottom: 0 }}>
                {t("বাংলাদেশের প্রধান PLHIV কমিউনিটি ও সহায়তা সংস্থা", "Bangladesh PLHIV Community & Support Hubs")}
              </h2>
            </div>
            <Link href={localePath(lang, "/plhiv")} className="btn btn-outline btn-sm">
              {t("সকল PLHIV কেন্দ্র দেখুন →", "View All PLHIV Centres →")}
            </Link>
          </div>

          <div className="grid-2">
            {communityHubs.map((hub) => (
              <article key={hub.id} className="card card-featured">
                <CardLogoHeader entry={hub} variant="dark" />
                <div className="badge-row">
                  <span className="badge badge-dark">
                    {t("PLHIV কমিউনিটি / NGO", "PLHIV Community Hub")}
                  </span>
                  {hub.district && (
                    <span className="badge">
                      {formatDistrictDivision(hub.district, hub.division, lang)}
                    </span>
                  )}
                </div>
                <h3 style={{ marginTop: "0.2rem" }}>{bn ? hub.bn : hub.en}</h3>
                <p style={{ fontSize: "0.92rem", marginBottom: "0.35rem" }}>
                  {bn ? hub.summaryBn || hub.bodyBn : hub.summaryEn || hub.bodyEn}
                </p>
                {hub.address && (
                  <p style={{ fontSize: "0.82rem", color: "var(--muted)", margin: 0 }}>
                    <strong>{t("অবস্থান:", "Location:")}</strong> {hub.address}
                  </p>
                )}
                {hub.publicPhone && (
                  <p style={{ fontSize: "0.82rem", color: "var(--ink)", margin: 0 }}>
                    <strong>{t("ফোন:", "Phone:")}</strong> {hub.publicPhone}
                  </p>
                )}
                <div className="card-footer">
                  <a
                    href={hub.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: "0.86rem", fontWeight: 700 }}
                  >
                    {t("অফিশিয়াল ওয়েবসাইট ↗", "Official Website ↗")}
                  </a>
                  <Link
                    href={localePath(lang, `/knowledge/${hub.slug || hub.id}`)}
                    style={{ fontSize: "0.86rem", fontWeight: 700 }}
                  >
                    {t("বিস্তারিত →", "Details →")}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: Compact News Headlines Teaser (Full visual cards live on /news) */}
      <section className="section-block section-tinted" aria-labelledby="home-news-teaser">
        <div className="wrap">
          <div className="section-header" style={{ marginBottom: "1rem" }}>
            <div>
              <span className="eyebrow">{t("সংবাদ শিরোনাম", "Headlines Preview")}</span>
              <h2 id="home-news-teaser" style={{ marginBottom: 0 }}>
                {t("সর্বশেষ আপডেট (সংক্ষিপ্ত ঝলক)", "Latest Headlines")}
              </h2>
            </div>
            <Link href={localePath(lang, "/news")} className="btn btn-outline btn-sm">
              {t(`সম্পূর্ণ নিউজ পোর্টাল (${newsCount}) →`, `Open News Portal (${newsCount}) →`)}
            </Link>
          </div>

          <div className="teaser-list">
            {teaserHeadlines.map((post) => {
              const slug = post.slug || post.id;
              const catObj = NEWS_CATEGORIES.find((c) => c.id === post.category);
              return (
                <Link
                  key={post.id}
                  href={localePath(lang, `/news/${slug}`)}
                  className="teaser-row"
                >
                  <div className="teaser-meta">
                    <span className="badge badge-red">
                      {catObj ? (bn ? catObj.bn : catObj.en) : t("আপডেট", "Update")}
                    </span>
                    <span className="teaser-date">
                      {formatBdDate(post.sourcePublishedAt || post.updatedAt, lang)} · {post.source}
                    </span>
                  </div>
                  <strong className="teaser-title">{bn ? post.bn : post.en}</strong>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

export async function PlhivPageView({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  const t = (b: string, e: string) => (bn ? b : e);
  let plhivData = await fetchApiServer<PlhivPayload>("/plhiv");
  if (!plhivData) {
    const all = (await fetchApiServer<PublicEntry[]>("/library")) ?? [];
    plhivData = {
      centres: all.filter((e) => e.kind === "SERVICE"),
      globalOrgs: all.filter((e) => e.category === "global-org"),
      globalBriefs: all.filter((e) => e.category === "hiv-global"),
    };
  }

  return (
    <SiteShell lang={lang}>
      <section className="section-block">
        <div className="wrap">
          <span className="eyebrow">
            {t("PLHIV হাব · বাংলাদেশ ও বৈশ্বিক", "PLHIV Hub · Bangladesh & Global")}
          </span>
          <h1>
            {t(
              "বাংলাদেশের PLHIV কেন্দ্রসমূহ, UNAIDS, UNICEF ও বৈশ্বিক HIV তথ্য",
              "Bangladesh PLHIV Centres, UNAIDS, UNICEF & Global HIV/AIDS",
            )}
          </h1>
          <p className="hero-lead">
            {t(
              "বাংলাদেশের সরকারি ART ও কমিউনিটি PLHIV কেন্দ্রগুলোর সংক্ষিপ্ত পরিচিতি এবং UNAIDS, UNICEF, WHO ও বৈশ্বিক HIV/AIDS পরিস্থিতি এক পাতায়।",
              "Short briefs for Bangladesh’s government ART and community PLHIV centres alongside UNAIDS, UNICEF, WHO profiles and the global HIV & AIDS overview.",
            )}
          </p>
          <PlhivHub lang={lang} initialData={plhivData} />
        </div>
      </section>
    </SiteShell>
  );
}

export async function NewsPageView({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  const t = (b: string, e: string) => (bn ? b : e);
  const posts = (await fetchApiServer<PublicEntry[]>("/news")) ?? [];

  return (
    <SiteShell lang={lang}>
      <section className="section-block">
        <div className="wrap">
          <span className="eyebrow">{t("নিউজ পোর্টাল (ব্লগ)", "News Portal (Blog)")}</span>
          <h1>
            {t(
              "HIV ও স্বাস্থ্য বিষয়ক সংবাদ, বৈশ্বিক আপডেট ও ব্লগ",
              "HIV News, Global Research Updates & Awareness Blog",
            )}
          </h1>
          <p className="hero-lead">
            {t(
              "UNAIDS, UNICEF, WHO এবং বাংলাদেশের জাতীয় স্বাস্থ্য কর্মসূচি (NASP) ভিত্তিক যাচাইকৃত সংবাদ ও সচেতনতামূলক ব্লগ।",
              "Source-labelled news updates and awareness blogs grounded in UNAIDS, UNICEF, WHO, and Bangladesh NASP publications.",
            )}
          </p>
          <NewsPortal lang={lang} initialNews={posts} />
        </div>
      </section>
    </SiteShell>
  );
}

export async function NewsDetailView({
  lang,
  slug,
}: {
  lang: Lang;
  slug: string;
}) {
  const bn = lang === "bn";
  const t = (b: string, e: string) => (bn ? b : e);
  const post = await fetchApiServer<PublicEntry>(
    `/entries/${encodeURIComponent(slug)}`,
  );
  if (!post) notFound();
  const catObj = NEWS_CATEGORIES.find((c) => c.id === post.category);

  return (
    <SiteShell lang={lang}>
      <section className="section-block">
        <div className="wrap" style={{ maxWidth: "860px" }}>
          <nav className="breadcrumbs" aria-label={t("অবস্থান", "Breadcrumb")}>
            <Link href={localePath(lang, "/")}>{t("হোম", "Home")}</Link>
            <span aria-hidden="true">/</span>
            <Link href={localePath(lang, "/news")}>{t("নিউজ ও ব্লগ", "News Portal")}</Link>
            <span aria-hidden="true">/</span>
            <span>{bn ? post.bn : post.en}</span>
          </nav>

          <div className="badge-row" style={{ marginBottom: "0.75rem" }}>
            <span className="badge badge-red">
              {catObj ? (bn ? catObj.bn : catObj.en) : t("সংবাদ ও ব্লগ", "News & Blog")}
            </span>
            <span className="badge">{post.source}</span>
            {(post.sourcePublishedAt || post.updatedAt) && (
              <span className="badge">
                {formatBdDate(post.sourcePublishedAt || post.updatedAt, lang)}
              </span>
            )}
          </div>

          <h1>{bn ? post.bn : post.en}</h1>

          {(bn ? post.summaryBn : post.summaryEn) && (
            <p className="hero-lead">{bn ? post.summaryBn : post.summaryEn}</p>
          )}

          <NewsCoverImage
            src={post.imageUrl}
            alt={bn ? post.bn : post.en}
            variant="detail"
          />

          <article className="card" style={{ marginBlock: "1.5rem" }}>
            <p className="pre-wrap" style={{ fontSize: "1.03rem", margin: 0, lineHeight: 1.72 }}>
              {bn ? post.bodyBn : post.bodyEn}
            </p>
          </article>

          <div className="card">
            <h2 style={{ fontSize: "1.1rem" }}>{t("মূল তথ্যসূত্র", "Original Source")}</h2>
            <p style={{ margin: 0, fontSize: "0.92rem" }}>
              <strong>{post.source}</strong>
              {post.sourceTitle ? ` — ${post.sourceTitle}` : ""}{" "}
              ·{" "}
              <a href={post.url} target="_blank" rel="noopener noreferrer">
                {post.url} ↗
              </a>
            </p>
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

  const isService = entry.kind === "SERVICE";
  const locationText = formatDistrictDivision(entry.district, entry.division, lang);

  return (
    <SiteShell lang={lang}>
      <section className="section-block">
        <div className="wrap" style={{ maxWidth: "860px" }}>
          <nav className="breadcrumbs" aria-label={t("অবস্থান", "Breadcrumb")}>
            <Link href={localePath(lang, "/")}>{t("হোম", "Home")}</Link>
            <span aria-hidden="true">/</span>
            <Link href={localePath(lang, isService ? "/plhiv" : "/knowledge")}>
              {isService
                ? t("PLHIV কেন্দ্র", "PLHIV Centres")
                : t("জ্ঞানকেন্দ্র", "Knowledge Centre")}
            </Link>
            <span aria-hidden="true">/</span>
            <span>{bn ? entry.bn : entry.en}</span>
          </nav>

          <div className="badge-row" style={{ marginBottom: "0.75rem" }}>
            <span className="badge badge-red">
              {KIND_LABELS[entry.kind]?.[lang] || entry.kind}
            </span>
            {isService && locationText && (
              <span className="badge badge-dark">{locationText}</span>
            )}
          </div>

          <h1>{bn ? entry.bn : entry.en}</h1>

          {(bn ? entry.summaryBn : entry.summaryEn) && (
            <p className="hero-lead">{bn ? entry.summaryBn : entry.summaryEn}</p>
          )}

          {isService ? (
            <>
              {/* Hospital / Organisation Contact & Access Details */}
              <div className="card card-featured" style={{ marginBlock: "1.4rem" }}>
                <h2 style={{ fontSize: "1.2rem", marginBottom: "0.35rem" }}>
                  {t("প্রতিষ্ঠান ও যোগাযোগের তথ্য", "Hospital & Organisation Details")}
                </h2>
                <table className="meta-table">
                  <tbody>
                    {locationText && (
                      <tr>
                        <th scope="row">{t("অঞ্চল", "District / Division")}</th>
                        <td>{locationText}</td>
                      </tr>
                    )}
                    {entry.address && (
                      <tr>
                        <th scope="row">{t("ঠিকানা", "Address")}</th>
                        <td>{entry.address}</td>
                      </tr>
                    )}
                    {entry.publicPhone && (
                      <tr>
                        <th scope="row">{t("ফোন নম্বর", "Phone Number")}</th>
                        <td>
                          <a
                            href={`tel:${entry.publicPhone.split(",")[0].replace(/[^\d+]/g, "")}`}
                            style={{ fontWeight: 700 }}
                          >
                            {entry.publicPhone}
                          </a>
                        </td>
                      </tr>
                    )}
                    {entry.publicEmail && (
                      <tr>
                        <th scope="row">{t("ইমেইল", "Email")}</th>
                        <td>
                          <a href={`mailto:${entry.publicEmail}`}>
                            {entry.publicEmail}
                          </a>
                        </td>
                      </tr>
                    )}
                    {entry.url && (
                      <tr>
                        <th scope="row">{t("অফিশিয়াল ওয়েবসাইট", "Official Website")}</th>
                        <td>
                          <a
                            href={entry.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ fontWeight: 700, overflowWrap: "anywhere" }}
                          >
                            {entry.url} ↗
                          </a>
                        </td>
                      </tr>
                    )}
                    {entry.openingHours && (
                      <tr>
                        <th scope="row">{t("সেবার সময়সূচি", "Service Hours")}</th>
                        <td>{entry.openingHours}</td>
                      </tr>
                    )}
                    {(entry.eligibility || entry.referralRules) && (
                      <tr>
                        <th scope="row">{t("প্রধান সেবাসমূহ", "Key Services")}</th>
                        <td>
                          {[entry.eligibility, entry.referralRules]
                            .filter(Boolean)
                            .join(" · ")}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* What Help & Services Are Provided */}
              <div className="card" style={{ marginBottom: "1.4rem" }}>
                <h2 style={{ fontSize: "1.18rem", marginBottom: "0.35rem" }}>
                  {t("এখানে কী কী সহায়তা পাওয়া যাবে", "What Help & Services Are Available")}
                </h2>
                <p className="pre-wrap" style={{ fontSize: "1.02rem", margin: 0, lineHeight: 1.7 }}>
                  {bn ? entry.bodyBn : entry.bodyEn}
                </p>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
                <a
                  href={entry.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm"
                >
                  {t("অফিশিয়াল ওয়েবসাইট দেখুন ↗", "Visit Official Website ↗")}
                </a>
                <Link
                  href={localePath(lang, "/support")}
                  className="btn btn-outline btn-sm"
                >
                  {t("গোপনীয় মানব সহায়তা নিন →", "Request Confidential Support →")}
                </Link>
              </div>
            </>
          ) : (
            <>
              <div className="card" style={{ marginBlock: "1.4rem" }}>
                <p className="pre-wrap" style={{ fontSize: "1.04rem", margin: 0, lineHeight: 1.72 }}>
                  {bn ? entry.bodyBn : entry.bodyEn}
                </p>
              </div>

              {/* Compact Official Source Card (No provenance bloat, no clinical note) */}
              <div className="card">
                <h2 style={{ fontSize: "1.12rem", marginBottom: "0.25rem" }}>
                  {t("অফিশিয়াল তথ্যসূত্র", "Official Source")}
                </h2>
                <table className="meta-table">
                  <tbody>
                    <tr>
                      <th scope="row">{t("সংস্থা", "Organisation")}</th>
                      <td>{entry.source}</td>
                    </tr>
                    {entry.sourceTitle && (
                      <tr>
                        <th scope="row">{t("প্রকাশনা", "Reference Title")}</th>
                        <td>{entry.sourceTitle}</td>
                      </tr>
                    )}
                    <tr>
                      <th scope="row">{t("ওয়েবসাইট", "Website")}</th>
                      <td>
                        <a
                          href={entry.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontWeight: 700, overflowWrap: "anywhere" }}
                        >
                          {entry.url} ↗
                        </a>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </>
          )}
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
