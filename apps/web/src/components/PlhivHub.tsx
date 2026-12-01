"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import CardLogoHeader from "@/components/CardLogoHeader";
import {
  BD_DISTRICTS_BY_DIVISION,
  BD_DIVISION_LABELS,
  BD_DIVISIONS,
  type BdDivision,
  formatDistrictDivision,
  type Lang,
  localePath,
  type PlhivPayload,
  type PublicEntry,
} from "@/lib/portal-data";

export default function PlhivHub({
  lang,
  initialData,
}: {
  lang: Lang;
  initialData: PlhivPayload;
}) {
  const bn = lang === "bn";
  const t = (b: string, e: string) => (bn ? b : e);

  const [data, setData] = useState<PlhivPayload>(initialData);
  const [centreType, setCentreType] = useState<"ALL" | "GOV" | "COMMUNITY">("ALL");
  const [division, setDivision] = useState("");
  const [district, setDistrict] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    if (initialData.centres.length > 0 || initialData.globalOrgs.length > 0) return;
    const c = new AbortController();
    fetch("/gateway/plhiv", { signal: c.signal, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: PlhivPayload | null) => {
        if (d && Array.isArray(d.centres)) setData(d);
      })
      .catch(() => {});
    return () => c.abort();
  }, [initialData.centres.length, initialData.globalOrgs.length]);

  const selectedDivision =
    division && division in BD_DISTRICTS_BY_DIVISION
      ? (division as BdDivision)
      : null;

  const visibleDivisions: readonly BdDivision[] = selectedDivision
    ? [selectedDivision]
    : BD_DIVISIONS;

  function handleDivisionChange(nextDiv: string) {
    setDivision(nextDiv);
    if (
      nextDiv &&
      district &&
      nextDiv in BD_DISTRICTS_BY_DIVISION &&
      !BD_DISTRICTS_BY_DIVISION[nextDiv as BdDivision].some(
        (d) => d.en.toLowerCase() === district.toLowerCase(),
      )
    ) {
      setDistrict("");
    }
  }

  const isCommunity = (item: PublicEntry) => item.category === "ngo";

  const filteredCentres = data.centres.filter((c) => {
    if (centreType === "GOV" && isCommunity(c)) return false;
    if (centreType === "COMMUNITY" && !isCommunity(c)) return false;
    if (division && c.division.toLowerCase() !== division.toLowerCase()) return false;
    if (district && c.district.toLowerCase() !== district.toLowerCase()) return false;
    const term = q.trim().toLocaleLowerCase();
    if (!term) return true;
    return [c.bn, c.en, c.summaryBn, c.summaryEn, c.division, c.district, c.upazila, c.address, c.source]
      .join(" ")
      .toLocaleLowerCase()
      .includes(term);
  });

  const govCount = data.centres.filter((c) => !isCommunity(c)).length;
  const communityCount = data.centres.filter((c) => isCommunity(c)).length;

  return (
    <div style={{ display: "grid", gap: "2.75rem" }}>
      {/* SECTION 1: All PLHIV Centres in Bangladesh (Short Brief) */}
      <section aria-labelledby="bd-plhiv-centres">
        <div className="section-header" style={{ marginBottom: "1.15rem" }}>
          <div>
            <span className="eyebrow">
              {t("বাংলাদেশের সকল PLHIV ও ART কেন্দ্র", "All PLHIV & ART Centres in Bangladesh")}
            </span>
            <h2 id="bd-plhiv-centres" style={{ marginBottom: "0.25rem" }}>
              {t(
                `বাংলাদেশের সরকারি ART কেন্দ্র ও PLHIV সহায়তা সংস্থা (${data.centres.length})`,
                `Bangladesh Government ART Centres & PLHIV Community Hubs (${data.centres.length})`,
              )}
            </h2>
            <p style={{ margin: 0, fontSize: "0.94rem" }}>
              {t(
                "প্রতিটি কেন্দ্রের সংক্ষিপ্ত বিবরণ, অবস্থান ও দাপ্তরিক সূত্র দেওয়া আছে। যাওয়ার আগে সময়সূচি সরাসরি নিশ্চিত করুন।",
                "Short brief, location, and official reference for every centre across Bangladesh’s 8 divisions. Confirm hours directly before visiting.",
              )}
            </p>
          </div>
          <a
            href="https://dghs.gov.bd/"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline btn-sm"
          >
            {t("স্বাস্থ্য অধিদপ্তর (DGHS) ↗", "Official DGHS Portal ↗")}
          </a>
        </div>

        {/* Type Filter Chips */}
        <div className="tab-pills" role="group" aria-label={t("কেন্দ্রের ধরন", "Centre type")}>
          <button
            type="button"
            className={centreType === "ALL" ? "tab-pill tab-pill-active" : "tab-pill"}
            onClick={() => setCentreType("ALL")}
          >
            {t(`সব কেন্দ্র (${data.centres.length})`, `All Centres (${data.centres.length})`)}
          </button>
          <button
            type="button"
            className={centreType === "GOV" ? "tab-pill tab-pill-active" : "tab-pill"}
            onClick={() => setCentreType("GOV")}
          >
            {t(`সরকারি ART হাসপাতাল (${govCount})`, `Gov ART Hospitals (${govCount})`)}
          </button>
          <button
            type="button"
            className={centreType === "COMMUNITY" ? "tab-pill tab-pill-active" : "tab-pill"}
            onClick={() => setCentreType("COMMUNITY")}
          >
            {t(`PLHIV কমিউনিটি ও NGO (${communityCount})`, `PLHIV Community & NGOs (${communityCount})`)}
          </button>
        </div>

        {/* Search + Division / 64-District Filter */}
        <search>
          <form
            className="filter-bar"
            onSubmit={(e) => e.preventDefault()}
            aria-label={t("PLHIV কেন্দ্র খুঁজুন", "Filter PLHIV centres")}
          >
            <div className="field">
              <label htmlFor="plhiv-q">{t("কেন্দ্র বা এলাকা খুঁজুন", "Search centre or area")}</label>
              <input
                id="plhiv-q"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t("যেমন: BSMMU, IDH, চট্টগ্রাম, আশার আলো", "e.g., BSMMU, IDH, Chattogram, Ashar Alo")}
              />
            </div>

            <div className="field">
              <label htmlFor="plhiv-div">{t("বিভাগ", "Division")}</label>
              <select
                id="plhiv-div"
                value={division}
                onChange={(e) => handleDivisionChange(e.target.value)}
              >
                <option value="">{t("সব বিভাগ (৮টি)", "All divisions (8)")}</option>
                {BD_DIVISIONS.map((d) => (
                  <option key={d} value={d}>
                    {bn ? BD_DIVISION_LABELS[d].bn : BD_DIVISION_LABELS[d].en}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="plhiv-dist">{t("জেলা", "District")}</label>
              <select
                id="plhiv-dist"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
              >
                <option value="">
                  {selectedDivision
                    ? t(
                        `${BD_DIVISION_LABELS[selectedDivision].bn} বিভাগের সব জেলা`,
                        `All districts in ${selectedDivision}`,
                      )
                    : t("সব জেলা (৬৪টি)", "All districts (64)")}
                </option>
                {visibleDivisions.map((div) => (
                  <optgroup
                    key={div}
                    label={
                      bn
                        ? `${BD_DIVISION_LABELS[div].bn} বিভাগ`
                        : `${BD_DIVISION_LABELS[div].en} Division`
                    }
                  >
                    {BD_DISTRICTS_BY_DIVISION[div].map((dist) => (
                      <option key={dist.en} value={dist.en}>
                        {bn ? `${dist.bn} (${dist.en})` : dist.en}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
          </form>
        </search>

        {filteredCentres.length === 0 ? (
          <div className="card" role="status">
            <p style={{ margin: 0 }}>
              {t(
                "এই বিভাগ বা জেলায় তালিকাভুক্ত PLHIV কেন্দ্র পাওয়া যায়নি। কাছাকাছি বিভাগীয় সরকারি ART কেন্দ্র দেখতে বিভাগ পরিবর্তন করুন।",
                "No listed PLHIV centre matches this filter yet. Try viewing all divisions to locate the nearest regional ART hub.",
              )}
            </p>
          </div>
        ) : (
          <div className="grid-3">
            {filteredCentres.map((c) => (
              <article key={c.id} className="card card-featured">
                <CardLogoHeader
                  entry={c}
                  variant={isCommunity(c) ? "dark" : "default"}
                />
                <div className="badge-row">
                  <span className={isCommunity(c) ? "badge badge-dark" : "badge badge-red"}>
                    {isCommunity(c)
                      ? t("PLHIV কমিউনিটি / NGO", "PLHIV Community")
                      : t("সরকারি ART কেন্দ্র", "Gov ART Centre")}
                  </span>
                  {c.district && (
                    <span className="badge">
                      {formatDistrictDivision(c.district, c.division, lang)}
                    </span>
                  )}
                </div>
                <h3 style={{ marginTop: "0.2rem" }}>{bn ? c.bn : c.en}</h3>
                <p style={{ fontSize: "0.91rem", marginBottom: "0.35rem" }}>
                  {bn ? c.summaryBn || c.bodyBn : c.summaryEn || c.bodyEn}
                </p>
                {c.address && (
                  <p style={{ fontSize: "0.82rem", color: "var(--muted)", margin: 0 }}>
                    <strong>{t("অবস্থান:", "Location:")}</strong> {c.address}
                  </p>
                )}
                {c.publicPhone && (
                  <p style={{ fontSize: "0.82rem", color: "var(--ink)", margin: 0 }}>
                    <strong>{t("ফোন:", "Phone:")}</strong> {c.publicPhone}
                  </p>
                )}
                <div className="card-footer">
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: "0.85rem", fontWeight: 700 }}
                  >
                    {t("অফিশিয়াল ওয়েবসাইট ↗", "Official Website ↗")}
                  </a>
                  <Link
                    href={localePath(lang, `/knowledge/${c.slug || c.id}`)}
                    style={{ fontSize: "0.85rem", fontWeight: 700 }}
                  >
                    {t("বিস্তারিত →", "Details →")}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* SECTION 2: Global Organizations (UNAIDS, UNICEF, WHO, Global Fund — Short Descriptions) */}
      <section
        aria-labelledby="global-orgs-heading"
        className="section-tinted"
        style={{ padding: "clamp(1.4rem, 3vw, 2.25rem)", borderRadius: "var(--radius-lg)" }}
      >
        <div className="section-header" style={{ marginBottom: "1.25rem" }}>
          <div>
            <span className="eyebrow">
              {t("আন্তর্জাতিক সংস্থাসমূহ", "International Organizations")}
            </span>
            <h2 id="global-orgs-heading" style={{ marginBottom: "0.25rem" }}>
              {t(
                "UNAIDS, UNICEF, WHO ও বৈশ্বিক অংশীদার (সংক্ষিপ্ত বিবরণ)",
                "UNAIDS, UNICEF, WHO & Global Partners (Short Descriptions)",
              )}
            </h2>
          </div>
        </div>

        <div className="grid-2">
          {data.globalOrgs.map((org) => {
            const tag = org.en.split("—")[0]?.trim() || org.source;
            return (
              <article key={org.id} className="card card-featured">
                <CardLogoHeader entry={org} variant="crimson" />
                <div className="badge-row">
                  <span className="badge badge-dark">{tag}</span>
                  <span className="badge badge-red">{t("বৈশ্বিক সংস্থা", "Global Agency")}</span>
                </div>
                <h3 style={{ marginTop: "0.2rem" }}>{bn ? org.bn : org.en}</h3>
                <p style={{ fontSize: "0.93rem" }}>
                  {bn ? org.summaryBn || org.bodyBn : org.summaryEn || org.bodyEn}
                </p>
                <div className="card-footer">
                  <Link
                    href={localePath(lang, `/knowledge/${org.slug || org.id}`)}
                    style={{ fontWeight: 700, fontSize: "0.88rem" }}
                  >
                    {t("বিস্তারিত পড়ুন →", "Read full brief →")}
                  </Link>
                  <a
                    href={org.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: "0.86rem" }}
                  >
                    {t("অফিশিয়াল ওয়েবসাইট ↗", "Official Website ↗")}
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* SECTION 3: UNAIDS Bangladesh Official Profile Snapshot */}
      <section aria-labelledby="unaids-bd-heading">
        <div className="card card-featured">
          <div className="section-header" style={{ marginBottom: "1rem" }}>
            <div>
              <span className="eyebrow">
                {t("UNAIDS · বাংলাদেশ দাপ্তরিক প্রোফাইল", "UNAIDS · Bangladesh Country Profile")}
              </span>
              <h2 id="unaids-bd-heading" style={{ marginBottom: "0.2rem" }}>
                {t("বাংলাদেশে HIV পরিসংখ্যান (UNAIDS যাচাইকৃত উৎস)", "Bangladesh HIV Epidemiological Snapshot (UNAIDS)")}
              </h2>
              <p style={{ margin: 0, fontSize: "0.9rem" }}>
                {t(
                  "উৎস: unaids.org/en/regionscountries/countries/bangladesh (মডেলকৃত জাতীয় পরিসংখ্যান; সর্বশেষ বছর ও পদ্ধতি মূল লিংকে দেখুন)।",
                  "Source: unaids.org/en/regionscountries/countries/bangladesh (modeled national estimates; confirm latest reference year on UNAIDS).",
                )}
              </p>
            </div>
            <a
              href="https://www.unaids.org/en/regionscountries/countries/bangladesh"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-sm"
            >
              {t("UNAIDS বাংলাদেশ পাতা ↗", "UNAIDS Bangladesh Page ↗")}
            </a>
          </div>

          <div className="admin-kpi-grid">
            <div className="card" style={{ padding: "0.95rem 1.05rem" }}>
              <span className="badge badge-red">{t("মোট PLHIV (আনুমানিক)", "Estimated PLHIV")}</span>
              <strong style={{ fontSize: "1.5rem" }}>~19,000</strong>
              <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                {t("পরিসর: ১৭,০০০–২১,০০০ (প্রাপ্তবয়স্ক ~১৮,০০০, শিশু <৫০০)", "Range: 17,000–21,000 (Adults ~18k, Children <500)")}
              </span>
            </div>
            <div className="card" style={{ padding: "0.95rem 1.05rem" }}>
              <span className="badge badge-dark">{t("প্রাদুর্ভাব (১৫–৪৯)", "Adult Prevalence")}</span>
              <strong style={{ fontSize: "1.5rem" }}>&lt;0.1%</strong>
              <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                {t("সাধারণ জনগোষ্ঠীতে নিম্ন হার; ঝুঁকিপূর্ণ গোষ্ঠীতে কেন্দ্রীভূত", "Low general prevalence; concentrated in key groups")}
              </span>
            </div>
            <div className="card" style={{ padding: "0.95rem 1.05rem" }}>
              <span className="badge">{t("স্ট্যাটাস জানেন", "Know Their Status")}</span>
              <strong style={{ fontSize: "1.5rem" }}>~63%</strong>
              <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                {t("বার্ষিক নতুন সংক্রমণ ~১,৫০০ · মৃত্যু ~৫৭০", "Annual new infections ~1,500 · deaths ~570")}
              </span>
            </div>
            <div className="card" style={{ padding: "0.95rem 1.05rem" }}>
              <span className="badge badge-red">{t("ART কভারেজ", "ART Coverage")}</span>
              <strong style={{ fontSize: "1.5rem" }}>~44%</strong>
              <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                {t("পরিসর ৪০%–৪৮% · শিশুদের ART কভারেজ ~৪৫%", "Range 40%–48% · Children 0–14 ART ~45%")}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: HIV and AIDS — Global Overview */}
      <section aria-labelledby="hiv-global-heading">
        <div className="global-hiv-panel">
          <div>
            <span
              className="eyebrow"
              style={{
                background: "rgba(255,255,255,0.14)",
                color: "#ffffff",
                borderColor: "rgba(255,255,255,0.3)",
              }}
            >
              {t("HIV ও AIDS — বৈশ্বিক চিত্র", "HIV and AIDS — Global")}
            </span>
            <h2 id="hiv-global-heading" style={{ color: "#ffffff" }}>
              {t(
                "বৈশ্বিক HIV ও AIDS অবস্থা, ৯৫-৯৫-৯৫ লক্ষ্যমাত্রা এবং U=U",
                "Global HIV & AIDS Snapshot, 95-95-95 Targets & U=U",
              )}
            </h2>
            <p style={{ color: "#e6dfe1", fontSize: "0.95rem", maxWidth: "66ch" }}>
              {data.globalBriefs[0]
                ? bn
                  ? data.globalBriefs[0].summaryBn
                  : data.globalBriefs[0].summaryEn
                : t(
                    "আধুনিক ART চিকিৎসায় HIV একটি নিয়ন্ত্রণযোগ্য স্বাস্থ্য অবস্থা। UNAIDS ও WHO-এর বৈশ্বিক নির্দেশিকা অনুযায়ী নিয়মিত চিকিৎসায় সুস্থ ও দীর্ঘ জীবনযাপন সম্ভব।",
                    "With modern antiretroviral therapy (ART), HIV is a manageable long-term condition. Effective daily treatment keeps viral load undetectable and protects both health and partners.",
                  )}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.7rem", marginTop: "1rem" }}>
              {data.globalBriefs[0] && (
                <Link
                  href={localePath(
                    lang,
                    `/knowledge/${data.globalBriefs[0].slug || data.globalBriefs[0].id}`,
                  )}
                  className="btn btn-sm"
                >
                  {t("সম্পূর্ণ বৈশ্বিক বিবরণ পড়ুন →", "Read Full Global Overview →")}
                </Link>
              )}
              <a
                href="https://www.who.int/news-room/fact-sheets/detail/hiv-aids"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-white btn-sm"
              >
                {t("WHO HIV ফ্যাক্ট শিট ↗", "WHO Fact Sheet ↗")}
              </a>
              <a
                href="https://www.unicef.org/hiv"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-white btn-sm"
              >
                {t("UNICEF HIV ↗", "UNICEF HIV ↗")}
              </a>
              <a
                href="https://www.unaids.org/en/resources/fact-sheet"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-white btn-sm"
              >
                {t("UNAIDS ফ্যাক্ট শিট ↗", "UNAIDS Fact Sheet ↗")}
              </a>
            </div>
          </div>

          <div className="global-stat-grid">
            <div className="global-stat-box">
              <strong>~41.0M</strong>
              <span>{t("বিশ্বে HIV নিয়ে বসবাসরত মানুষ (WHO/UNAIDS)", "People Living with HIV Globally")}</span>
            </div>
            <div className="global-stat-box">
              <strong>32M+</strong>
              <span>{t("নিয়মিত ART চিকিৎসায় যুক্ত", "Accessing Lifesaving ART")}</span>
            </div>
            <div className="global-stat-box">
              <strong>88–89–95</strong>
              <span>{t("৯৫-৯৫-৯৫ লক্ষ্যে বৈশ্বিক অগ্রগতি", "Global Progress to 95-95-95")}</span>
            </div>
            <div className="global-stat-box">
              <strong>U = U</strong>
              <span>{t("ভাইরাল লোড অদৃশ্য = সংক্রমণ শূন্য", "Undetectable = Untransmittable")}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
