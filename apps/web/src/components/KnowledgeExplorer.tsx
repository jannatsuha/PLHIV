"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import CardLogoHeader from "@/components/CardLogoHeader";
import {
  formatBdDate,
  KIND_LABELS,
  type Lang,
  localePath,
  type PublicEntry,
} from "@/lib/portal-data";

export default function KnowledgeExplorer({
  lang,
  initialEntries,
  defaultKind = "ALL",
}: {
  lang: Lang;
  initialEntries: PublicEntry[];
  defaultKind?: string;
}) {
  const bn = lang === "bn";
  const t = (b: string, e: string) => (bn ? b : e);
  const [entries, setEntries] = useState<PublicEntry[]>(initialEntries);
  const [loading, setLoading] = useState(initialEntries.length === 0);
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState("");
  const [kind, setKind] = useState(defaultKind);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (reload === 0 && initialEntries.length > 0) return;
    const c = new AbortController();
    fetch("/gateway/library", { signal: c.signal, cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error();
        const rows = (await r.json()) as PublicEntry[];
        if (!Array.isArray(rows)) throw new Error();
        setEntries(rows);
        setFailed(false);
      })
      .catch(() => {
        if (!c.signal.aborted && initialEntries.length === 0) setFailed(true);
      })
      .finally(() => {
        if (!c.signal.aborted) setLoading(false);
      });
    return () => c.abort();
  }, [reload, initialEntries.length]);

  const knowledgePool = entries.filter(
    (e) =>
      ["RESOURCE", "ARTICLE", "FAQ", "RIGHTS"].includes(e.kind) &&
      e.category !== "global-org" &&
      e.category !== "hiv-global",
  );

  const filtered = knowledgePool.filter((e) => {
    const matchesKind = kind === "ALL" || e.kind === kind;
    const term = q.trim().toLocaleLowerCase();
    const matchesText =
      !term ||
      [e.bn, e.en, e.summaryBn, e.summaryEn, e.bodyBn, e.bodyEn, e.source, e.category]
        .join(" ")
        .toLocaleLowerCase()
        .includes(term);
    return matchesKind && matchesText;
  });

  return (
    <div>
      <search>
        <form
          className="filter-bar"
          onSubmit={(e) => e.preventDefault()}
          aria-label={t("জ্ঞানকেন্দ্রে খুঁজুন", "Filter knowledge library")}
        >
          <div className="field">
            <label htmlFor="knowledge-q">
              {t("বিষয় বা উৎস খুঁজুন", "Search topic or source")}
            </label>
            <input
              id="knowledge-q"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("যেমন: ART, WHO, UNAIDS, অধিকার", "e.g., ART, WHO, UNAIDS, rights")}
            />
          </div>
          <div className="field">
            <label htmlFor="knowledge-kind">{t("ধরন", "Content type")}</label>
            <select
              id="knowledge-kind"
              value={kind}
              onChange={(e) => setKind(e.target.value)}
            >
              <option value="ALL">{t("সব প্রকাশিত তথ্য", "All published records")}</option>
              {["ARTICLE", "RESOURCE", "RIGHTS", "FAQ"].map((k) => (
                <option key={k} value={k}>
                  {KIND_LABELS[k]?.[lang] || k}
                </option>
              ))}
            </select>
          </div>
        </form>
      </search>

      {loading ? (
        <p role="status">{t("তথ্য লোড হচ্ছে…", "Loading published records…")}</p>
      ) : failed ? (
        <div className="notice-box" role="alert">
          <p>{t("সার্ভার থেকে তথ্য লোড করা যায়নি।", "Could not load records from the server.")}</p>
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
          <p style={{ margin: 0 }}>
            {t(
              "আপনার অনুসন্ধানের সঙ্গে মিলে এমন কোনো প্রকাশিত তথ্য পাওয়া যায়নি।",
              "No published records match your search.",
            )}
          </p>
        </div>
      ) : (
        <div className="grid-3">
          {filtered.map((item) => {
            const detailSlug = item.slug || item.id;
            const isReviewed = Boolean(item.reviewedAt);
            return (
              <article key={item.id} className="card card-featured">
                <CardLogoHeader entry={item} variant={item.kind === "RIGHTS" ? "dark" : "crimson"} />
                <div className="badge-row">
                  <span className={isReviewed ? "badge badge-dark" : "badge badge-red"}>
                    {KIND_LABELS[item.kind]?.[lang] || item.kind}
                  </span>
                  <span className="badge">
                    {isReviewed
                      ? t("পর্যালোচিত", "Reviewed")
                      : t("দাপ্তরিক উৎসের লিংক", "Official Source Link")}
                  </span>
                </div>
                <h3 style={{ marginTop: "0.25rem" }}>
                  <Link
                    href={localePath(lang, `/knowledge/${detailSlug}`)}
                    style={{ textDecoration: "none", color: "var(--ink)" }}
                  >
                    {bn ? item.bn : item.en}
                  </Link>
                </h3>
                <p style={{ fontSize: "0.94rem" }}>
                  {bn
                    ? item.summaryBn || item.bodyBn.slice(0, 160)
                    : item.summaryEn || item.bodyEn.slice(0, 160)}
                </p>
                <div className="card-footer">
                  <span style={{ fontSize: "0.84rem", color: "var(--muted)" }}>
                    {item.source}
                    {item.reviewedAt &&
                      ` · ${formatBdDate(item.reviewedAt, lang)}`}
                  </span>
                  <Link
                    href={localePath(lang, `/knowledge/${detailSlug}`)}
                    style={{ fontWeight: 700, fontSize: "0.9rem" }}
                  >
                    {t("বিস্তারিত পড়ুন →", "Read details →")}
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
