"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import NewsCoverImage from "@/components/NewsCoverImage";
import {
  formatBdDate,
  type Lang,
  localePath,
  NEWS_CATEGORIES,
  type PublicEntry,
} from "@/lib/portal-data";

export default function NewsPortal({
  lang,
  initialNews,
}: {
  lang: Lang;
  initialNews: PublicEntry[];
}) {
  const bn = lang === "bn";
  const t = (b: string, e: string) => (bn ? b : e);

  const [posts, setPosts] = useState<PublicEntry[]>(initialNews);
  const [category, setCategory] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    if (initialNews.length > 0) return;
    const c = new AbortController();
    fetch("/gateway/news", { signal: c.signal, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : []))
      .then((rows: PublicEntry[]) => {
        if (Array.isArray(rows)) setPosts(rows);
      })
      .catch(() => {});
    return () => c.abort();
  }, [initialNews.length]);

  const filtered = posts.filter((p) => {
    if (category && p.category !== category) return false;
    const term = q.trim().toLocaleLowerCase();
    if (!term) return true;
    return [p.bn, p.en, p.summaryBn, p.summaryEn, p.bodyBn, p.bodyEn, p.source]
      .join(" ")
      .toLocaleLowerCase()
      .includes(term);
  });

  return (
    <div>
      {/* Category Pills */}
      <div className="tab-pills" role="group" aria-label={t("সংবাদের বিষয়", "News categories")}>
        <button
          type="button"
          className={category === "" ? "tab-pill tab-pill-active" : "tab-pill"}
          onClick={() => setCategory("")}
        >
          {t(`সব সংবাদ (${posts.length})`, `All Articles (${posts.length})`)}
        </button>
        {NEWS_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={category === cat.id ? "tab-pill tab-pill-active" : "tab-pill"}
            onClick={() => setCategory(cat.id)}
          >
            {bn ? cat.bn : cat.en}
          </button>
        ))}
      </div>

      {/* Search Bar */}
      <search>
        <form
          className="filter-bar"
          onSubmit={(e) => e.preventDefault()}
          aria-label={t("নিউজ পোর্টালে খুঁজুন", "Search news portal")}
        >
          <div className="field">
            <label htmlFor="news-q">{t("সংবাদ বা ব্লগ খুঁজুন", "Search news & blog")}</label>
            <input
              id="news-q"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("যেমন: UNAIDS, UNICEF, U=U, ART, বাংলাদেশ", "e.g., UNAIDS, UNICEF, U=U, ART, Bangladesh")}
            />
          </div>
        </form>
      </search>

      {/* Event-Photo Top News Card Grid (Zero Logos — Compact Event Photo + Details) */}
      {filtered.length === 0 ? (
        <div className="card" role="status">
          <p style={{ margin: 0 }}>
            {t("কোনো সংবাদ বা ব্লগ পাওয়া যায়নি।", "No matching news or blog articles found.")}
          </p>
        </div>
      ) : (
        <div className="grid-3">
          {filtered.map((post) => {
            const slug = post.slug || post.id;
            const catObj = NEWS_CATEGORIES.find((c) => c.id === post.category);
            return (
              <article key={post.id} className="card card-featured news-card">
                <Link
                  href={localePath(lang, `/news/${slug}`)}
                  style={{ display: "block", textDecoration: "none" }}
                  aria-label={bn ? post.bn : post.en}
                >
                  <NewsCoverImage
                    src={post.imageUrl}
                    alt={bn ? post.bn : post.en}
                    variant="card"
                  />
                </Link>
                <div className="badge-row">
                  <span className="badge badge-red">
                    {catObj ? (bn ? catObj.bn : catObj.en) : t("সংবাদ ও ব্লগ", "News & Blog")}
                  </span>
                  {(post.sourcePublishedAt || post.updatedAt) && (
                    <span className="badge">
                      {formatBdDate(post.sourcePublishedAt || post.updatedAt, lang)}
                    </span>
                  )}
                </div>

                <h3 style={{ marginTop: "0.15rem" }}>
                  <Link
                    href={localePath(lang, `/news/${slug}`)}
                    style={{ textDecoration: "none", color: "var(--ink)" }}
                  >
                    {bn ? post.bn : post.en}
                  </Link>
                </h3>

                <p style={{ fontSize: "0.91rem" }}>
                  {bn
                    ? post.summaryBn || post.bodyBn.slice(0, 145)
                    : post.summaryEn || post.bodyEn.slice(0, 145)}
                </p>

                <div className="card-footer">
                  <span style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
                    {post.source}
                  </span>
                  <Link
                    href={localePath(lang, `/news/${slug}`)}
                    style={{ fontWeight: 700, fontSize: "0.88rem" }}
                  >
                    {t("বিস্তারিত পড়ুন →", "Read article →")}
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
