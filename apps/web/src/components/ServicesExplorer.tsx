"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import CardLogoHeader from "@/components/CardLogoHeader";
import {
  BD_DISTRICTS_BY_DIVISION,
  BD_DIVISION_LABELS,
  BD_DIVISIONS,
  type BdDivision,
  formatBdDate,
  formatDistrictDivision,
  type Lang,
  localePath,
  type PublicEntry,
  SERVICE_CATEGORIES,
} from "@/lib/portal-data";

export default function ServicesExplorer({
  lang,
  initialServices,
}: {
  lang: Lang;
  initialServices: PublicEntry[];
}) {
  const bn = lang === "bn";
  const t = (b: string, e: string) => (bn ? b : e);
  const [services, setServices] = useState<PublicEntry[]>(initialServices);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [division, setDivision] = useState("");
  const [district, setDistrict] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (reload === 0 && initialServices.length > 0) return;
    const c = new AbortController();
    fetch("/gateway/services", { signal: c.signal, cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error();
        const rows = (await r.json()) as PublicEntry[];
        if (!Array.isArray(rows)) throw new Error();
        setServices(rows);
        setFailed(false);
      })
      .catch(() => {
        if (!c.signal.aborted && initialServices.length === 0) setFailed(true);
      })
      .finally(() => {
        if (!c.signal.aborted) setLoading(false);
      });
    return () => c.abort();
  }, [reload, initialServices.length]);

  const selectedDivision =
    division && division in BD_DISTRICTS_BY_DIVISION
      ? (division as BdDivision)
      : null;

  const visibleDivisions: readonly BdDivision[] = selectedDivision
    ? [selectedDivision]
    : BD_DIVISIONS;

  const availableDistrictCount = selectedDivision
    ? BD_DISTRICTS_BY_DIVISION[selectedDivision].length
    : 64;

  function handleDivisionChange(nextDivision: string) {
    setDivision(nextDivision);
    if (
      nextDivision &&
      district &&
      nextDivision in BD_DISTRICTS_BY_DIVISION &&
      !BD_DISTRICTS_BY_DIVISION[nextDivision as BdDivision].some(
        (d) => d.en.toLowerCase() === district.toLowerCase(),
      )
    ) {
      setDistrict("");
    }
  }

  const filtered = services.filter((s) => {
    if (category && s.category !== category) return false;
    if (division && s.division.toLowerCase() !== division.toLowerCase()) return false;
    if (district && s.district.toLowerCase() !== district.toLowerCase()) return false;
    const term = q.trim().toLocaleLowerCase();
    if (!term) return true;
    return [
      s.bn,
      s.en,
      s.bodyBn,
      s.bodyEn,
      s.division,
      s.district,
      s.upazila,
      s.address,
      s.source,
    ]
      .join(" ")
      .toLocaleLowerCase()
      .includes(term);
  });

  return (
    <div>
      {/* Official National ART Centre List Notice */}
      <div className="notice-box" style={{ marginBottom: "1.5rem" }}>
        <h2 style={{ fontSize: "1.15rem", marginBottom: "0.35rem" }}>
          {t(
            "সরকারি এআরটি (ART) কেন্দ্রের দাপ্তরিক তালিকা — AIDS/STD Programme (NASP)",
            "Official National ART Centre List — AIDS/STD Programme (NASP)",
          )}
        </h2>
        <p style={{ marginBottom: "0.75rem", fontSize: "0.94rem" }}>
          {t(
            "স্থানীয় সেবাদাতাদের প্রত্যক্ষ যাচাইকরণ চলমান। সরকারি এআরটি কেন্দ্রের সর্বশেষ তালিকার জন্য স্বাস্থ্য অধিদপ্তরের দাপ্তরিক পাতা দেখুন এবং যাওয়ার আগে সময়সূচি নিশ্চিত করুন। কোনো প্রতিষ্ঠানের নাম তালিকাভুক্ত থাকার অর্থ আমাদের আনুষ্ঠানিক অংশীদারিত্ব নয়।",
            "Direct local verification of individual providers is ongoing. For the latest national ART centre list, consult the official NASP/DGHS page and confirm opening hours before visiting. Listing a public facility does not imply a formal partnership.",
          )}
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
          <a
            href="https://asp.portal.gov.bd/pages/static-pages/6922df0b933eb65569e1f75e"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm"
          >
            {t("সরকারি ART তালিকা দেখুন ↗", "Open Official ART List ↗")}
          </a>
          <Link
            href={localePath(lang, "/support?category=correction")}
            className="btn btn-outline btn-sm"
          >
            {t("ভুল তথ্য জানান / সংশোধন", "Report incorrect information")}
          </Link>
        </div>
      </div>

      {/* Filters */}
      <search>
        <form
          className="filter-bar"
          onSubmit={(e) => e.preventDefault()}
          aria-label={t("সেবা ডিরেক্টরি ফিল্টার", "Filter service directory")}
        >
          <div className="field">
            <label htmlFor="svc-q">{t("খুঁজুন", "Search")}</label>
            <input
              id="svc-q"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("প্রতিষ্ঠান, এলাকা বা সেবা", "Facility, area or service")}
            />
          </div>

          <div className="field">
            <label htmlFor="svc-cat">{t("সেবার ধরন", "Service category")}</label>
            <select
              id="svc-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">{t("সব ধরন", "All categories")}</option>
              {SERVICE_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {bn ? c.bn : c.en}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="svc-div">{t("বিভাগ", "Division")}</label>
            <select
              id="svc-div"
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
            <label htmlFor="svc-dist">{t("জেলা", "District")}</label>
            <select
              id="svc-dist"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
            >
              <option value="">
                {selectedDivision
                  ? t(
                      `${BD_DIVISION_LABELS[selectedDivision].bn} বিভাগের সব জেলা (${availableDistrictCount}টি)`,
                      `All districts in ${selectedDivision} (${availableDistrictCount})`,
                    )
                  : t("সব জেলা (৬৪টি)", "All districts (64)")}
              </option>
              {visibleDivisions.map((div) => {
                const list = BD_DISTRICTS_BY_DIVISION[div];
                const groupLabel = bn
                  ? `${BD_DIVISION_LABELS[div].bn} বিভাগ (${list.length}টি)`
                  : `${BD_DIVISION_LABELS[div].en} Division (${list.length})`;
                return (
                  <optgroup key={div} label={groupLabel}>
                    {list.map((d) => (
                      <option key={d.en} value={d.en}>
                        {bn ? `${d.bn} (${d.en})` : d.en}
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </select>
          </div>
        </form>
      </search>

      {loading ? (
        <p role="status">{t("যাচাইকৃত সেবাদাতা লোড হচ্ছে…", "Loading verified services…")}</p>
      ) : failed ? (
        <div className="notice-box" role="alert">
          <p>{t("সেবার তালিকা লোড করা যায়নি।", "Could not load service listings.")}</p>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              setLoading(true);
              setReload((n) => n + 1);
            }}
          >
            {t("আবার চেষ্টা করুন", "Retry")}
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card" role="status">
          <h3 style={{ marginBottom: "0.35rem" }}>
            {t("কোনো স্থানীয়ভাবে যাচাইকৃত রেকর্ড পাওয়া যায়নি", "No locally verified provider records match")}
          </h3>
          <p style={{ marginBottom: 0 }}>
            {t(
              "এই নির্বাচনে কোনো যাচাইকৃত সেবাদাতা প্রকাশিত হয়নি। উপরের সরকারি ART কেন্দ্রের তালিকা দেখুন অথবা আমাদের ডিরেক্টরি যাচাইকরণ সম্পূর্ণ হওয়া পর্যন্ত অপেক্ষা করুন।",
              "No locally verified providers are published for this filter yet. Please use the official national ART centre list above or check back once local verification is completed.",
            )}
          </p>
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map((s) => {
            const catObj = SERVICE_CATEGORIES.find((c) => c.id === s.category);
            return (
              <article key={s.id} className="card card-featured">
                <CardLogoHeader
                  entry={s}
                  variant={s.category === "ngo" || s.category === "mental-health" ? "dark" : "default"}
                />
                <div className="badge-row">
                  <span className="badge badge-red">
                    {catObj ? (bn ? catObj.bn : catObj.en) : t("যাচাইকৃত সেবা", "Verified Service")}
                  </span>
                  {s.district && (
                    <span className="badge">
                      {formatDistrictDivision(s.district, s.division, lang)}
                    </span>
                  )}
                  {s.temporarilyUnavailable && (
                    <span className="badge badge-dark">
                      {t("সাময়িকভাবে বন্ধ", "Temporarily Unavailable")}
                    </span>
                  )}
                </div>

                <h3>{bn ? s.bn : s.en}</h3>
                <p className="pre-wrap" style={{ fontSize: "0.94rem" }}>
                  {bn ? s.bodyBn : s.bodyEn}
                </p>

                <table className="meta-table">
                  <tbody>
                    {s.address && (
                      <tr>
                        <th scope="row">{t("ঠিকানা", "Address")}</th>
                        <td>{s.address}</td>
                      </tr>
                    )}
                    {s.openingHours && (
                      <tr>
                        <th scope="row">{t("সময়সূচি", "Hours")}</th>
                        <td>{s.openingHours}</td>
                      </tr>
                    )}
                    {s.publicPhone && (
                      <tr>
                        <th scope="row">{t("পাবলিক ফোন", "Public Phone")}</th>
                        <td>{s.publicPhone}</td>
                      </tr>
                    )}
                    {s.eligibility && (
                      <tr>
                        <th scope="row">{t("যোগ্যতা ও রেফারেল", "Eligibility / Referral")}</th>
                        <td>{[s.eligibility, s.referralRules].filter(Boolean).join(" · ")}</td>
                      </tr>
                    )}
                    <tr>
                      <th scope="row">{t("যাচাইকরণ", "Verification")}</th>
                      <td>
                        {s.reviewedAt
                          ? `${t("যাচাইকৃত", "Verified")} · ${formatBdDate(s.reviewedAt, lang)}`
                          : s.source}
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div className="card-footer">
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.source} ↗
                  </a>
                  <Link
                    href={localePath(lang, `/support?category=correction`)}
                    style={{ fontSize: "0.86rem" }}
                  >
                    {t("ভুল তথ্য জানান", "Report issue")}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
