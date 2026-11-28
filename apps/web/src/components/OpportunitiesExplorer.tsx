"use client";

import { useEffect, useState } from "react";
import {
  APPLICATION_STATE_LABELS,
  formatBdDate,
  KIND_LABELS,
  type Lang,
  type PublicEntry,
} from "@/lib/portal-data";

export default function OpportunitiesExplorer({
  lang,
  initialItems,
}: {
  lang: Lang;
  initialItems: PublicEntry[];
}) {
  const bn = lang === "bn";
  const t = (b: string, e: string) => (bn ? b : e);

  const [items, setItems] = useState<PublicEntry[]>(initialItems);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("ALL");
  const [mode, setMode] = useState("ALL");
  const [reload, setReload] = useState(0);

  // Selected opportunity for isolated application form
  const [selected, setSelected] = useState<PublicEntry | null>(null);
  const [applicantName, setApplicantName] = useState("");
  const [contactNote, setContactNote] = useState("");
  const [statement, setStatement] = useState("");
  const [memberKey, setMemberKey] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [issuedKey, setIssuedKey] = useState("");
  const [applyMsg, setApplyMsg] = useState("");

  // Check application status
  const [appKey, setAppKey] = useState("");
  const [appStatus, setAppStatus] = useState<{
    status: string;
    reply: string | null;
    opportunity: { bn: string; en: string };
  } | null>(null);
  const [appMsg, setAppMsg] = useState("");

  useEffect(() => {
    if (reload === 0 && initialItems.length > 0) return;
    const c = new AbortController();
    fetch("/gateway/opportunities", { signal: c.signal, cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error();
        const rows = (await r.json()) as PublicEntry[];
        if (!Array.isArray(rows)) throw new Error();
        setItems(rows);
        setFailed(false);
      })
      .catch(() => {
        if (!c.signal.aborted && initialItems.length === 0) setFailed(true);
      })
      .finally(() => {
        if (!c.signal.aborted) setLoading(false);
      });
    return () => c.abort();
  }, [reload, initialItems.length]);

  const filtered = items.filter((item) => {
    if (kind !== "ALL" && item.kind !== kind) return false;
    if (mode !== "ALL" && item.deliveryMode !== mode) return false;
    const term = q.trim().toLocaleLowerCase();
    if (!term) return true;
    return [item.bn, item.en, item.bodyBn, item.bodyEn, item.providerName, item.source]
      .join(" ")
      .toLocaleLowerCase()
      .includes(term);
  });

  async function submitApplication(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setBusy(true);
    setApplyMsg("");
    setIssuedKey("");
    try {
      const idempotencyKey =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : String(Date.now());
      const r = await fetch("/gateway/applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify({
          opportunityId: selected.id,
          applicantName,
          contactNote: contactNote.trim() || undefined,
          statement: statement.trim() || undefined,
          memberKey: memberKey.trim() || undefined,
          consent,
        }),
      });
      if (!r.ok) throw new Error(String(r.status));
      const d = (await r.json()) as { key: string };
      setIssuedKey(d.key);
      setAppKey(d.key);
      setApplicantName("");
      setContactNote("");
      setStatement("");
      setConsent(false);
      setApplyMsg(
        t(
          "আপনার আবেদন গৃহীত হয়েছে। এটি সাপোর্ট টিকিট থেকে সম্পূর্ণ আলাদাভাবে সংরক্ষিত। নিচের কোডটি সংরক্ষণ করুন।",
          "Application received. It is stored completely separately from support records. Save your code below.",
        ),
      );
    } catch {
      setApplyMsg(
        t(
          "আবেদন জমা দেওয়া যায়নি। সময়সীমা পার হয়ে থাকতে পারে অথবা তথ্য যাচাই করুন।",
          "Could not submit application. The deadline may have passed or required fields are missing.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }

  async function checkApplication(e: React.FormEvent) {
    e.preventDefault();
    setAppMsg("");
    setAppStatus(null);
    try {
      const r = await fetch("/gateway/applications/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: appKey.trim() }),
      });
      if (!r.ok) throw new Error();
      setAppStatus(
        (await r.json()) as {
          status: string;
          reply: string | null;
          opportunity: { bn: string; en: string };
        },
      );
    } catch {
      setAppMsg(t("আবেদন কোড পাওয়া যায়নি।", "Application code not found."));
    }
  }

  async function withdrawApplication() {
    try {
      const r = await fetch("/gateway/applications/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: appKey.trim() }),
      });
      if (!r.ok) throw new Error();
      setAppStatus(null);
      setAppKey("");
      setAppMsg(t("আবেদন প্রত্যাহার ও মুছে দেওয়া হয়েছে।", "Application withdrawn and deleted."));
    } catch {
      setAppMsg(t("আবেদন প্রত্যাহার করা যায়নি।", "Could not withdraw application."));
    }
  }

  return (
    <div style={{ display: "grid", gap: "1.75rem" }}>
      <div className="notice-box">
        <h2 style={{ fontSize: "1.1rem", marginBottom: "0.35rem" }}>
          {t(
            "গোপনীয়তা সুরক্ষা: নিয়োগদাতা কখনোই আপনার সাপোর্ট ইতিহাস বা HIV স্ট্যাটাস দেখেন না",
            "Privacy Guarantee: Employers never see your support history or HIV status",
          )}
        </h2>
        <p style={{ marginBottom: "0.75rem", fontSize: "0.92rem" }}>
          {t(
            "প্রশিক্ষণ ও চাকরির আবেদন সম্পূর্ণ আলাদা ডেটাবেস টেবিল ও আলাদা অনুমতিতে পরিচালিত হয়। সরকারি দক্ষতা উন্নয়ন কোর্সের জন্য জাতীয় দক্ষতা পোর্টালও দেখতে পারেন।",
            "Training and job applications are stored in an isolated table with separate staff permissions. You can also explore government training courses via the National Skills Portal.",
          )}
        </p>
        <a
          href="https://www.skillsportal.gov.bd/"
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline btn-sm"
        >
          {t("জাতীয় দক্ষতা পোর্টাল (NSDA) ↗", "National Skills Portal (NSDA) ↗")}
        </a>
      </div>

      <search>
        <form className="filter-bar" onSubmit={(e) => e.preventDefault()}>
          <div className="field">
            <label htmlFor="opp-q">{t("খুঁজুন", "Search")}</label>
            <input
              id="opp-q"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("কোর্স, চাকরি বা প্রতিষ্ঠান", "Course, job or provider")}
            />
          </div>
          <div className="field">
            <label htmlFor="opp-kind">{t("ধরন", "Type")}</label>
            <select id="opp-kind" value={kind} onChange={(e) => setKind(e.target.value)}>
              <option value="ALL">{t("সব সুযোগ", "All opportunities")}</option>
              {["TRAINING", "JOB", "INTERNSHIP", "SCHOLARSHIP"].map((k) => (
                <option key={k} value={k}>
                  {KIND_LABELS[k]?.[lang] || k}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="opp-mode">{t("মাধ্যম", "Delivery mode")}</label>
            <select id="opp-mode" value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="ALL">{t("সব মাধ্যম", "All modes")}</option>
              <option value="online">{t("অনলাইন", "Online")}</option>
              <option value="in-person">{t("সরাসরি", "In-person")}</option>
              <option value="hybrid">{t("হাইব্রিড", "Hybrid")}</option>
            </select>
          </div>
        </form>
      </search>

      {loading ? (
        <p role="status">{t("সুযোগগুলো লোড হচ্ছে…", "Loading opportunities…")}</p>
      ) : failed ? (
        <div className="notice-box" role="alert">
          <p>{t("সুযোগের তালিকা লোড করা যায়নি।", "Could not load opportunities.")}</p>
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
              "বর্তমানে কোনো যাচাইকৃত প্রশিক্ষণ বা চাকরির বিজ্ঞপ্তি প্রকাশিত নেই। নতুন বিজ্ঞপ্তি অনুমোদিত হলে এখানে দেখা যাবে।",
              "No verified training or job listings are currently published. Verified listings will appear here once approved.",
            )}
          </p>
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map((item) => {
            const isOpen = item.isOpen ?? true;
            return (
              <article key={item.id} className="card card-featured">
                <div className="badge-row">
                  <span className="badge badge-red">
                    {KIND_LABELS[item.kind]?.[lang] || item.kind}
                  </span>
                  {item.deliveryMode && <span className="badge">{item.deliveryMode}</span>}
                  <span className={isOpen ? "badge" : "badge badge-dark"}>
                    {isOpen ? t("আবেদন খোলা", "Open") : t("সময়সীমা শেষ", "Closed")}
                  </span>
                </div>
                <h3>{bn ? item.bn : item.en}</h3>
                <p className="pre-wrap" style={{ fontSize: "0.94rem" }}>
                  {bn ? item.bodyBn : item.bodyEn}
                </p>
                <table className="meta-table">
                  <tbody>
                    {item.providerName && (
                      <tr>
                        <th scope="row">{t("প্রতিষ্ঠান", "Provider")}</th>
                        <td>{item.providerName}</td>
                      </tr>
                    )}
                    {item.schedule && (
                      <tr>
                        <th scope="row">{t("সময়সূচি", "Schedule")}</th>
                        <td>{item.schedule}</td>
                      </tr>
                    )}
                    {item.costInfo && (
                      <tr>
                        <th scope="row">{t("খরচ / বৃত্তি", "Cost / Scholarship")}</th>
                        <td>{item.costInfo}</td>
                      </tr>
                    )}
                    {item.deadline && (
                      <tr>
                        <th scope="row">{t("শেষ তারিখ", "Deadline")}</th>
                        <td>{formatBdDate(item.deadline, lang)}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
                <div className="card-footer">
                  <a href={item.url} target="_blank" rel="noopener noreferrer">
                    {item.source} ↗
                  </a>
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={!isOpen}
                    onClick={() => {
                      setSelected(item);
                      setApplyMsg("");
                      setIssuedKey("");
                    }}
                  >
                    {isOpen ? t("আবেদন করুন", "Apply now") : t("আবেদন বন্ধ", "Closed")}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selected && (
        <form
          className="form-card"
          style={{ borderTop: "4px solid var(--red)" }}
          onSubmit={submitApplication}
        >
          <div className="modal-header" style={{ marginBottom: 0 }}>
            <h2 style={{ margin: 0, fontSize: "1.25rem" }}>
              {t("আবেদন ফর্ম:", "Application for:")} {bn ? selected.bn : selected.en}
            </h2>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setSelected(null)}
            >
              {t("বাতিল", "Cancel")}
            </button>
          </div>
          <div className="field">
            <label htmlFor="app-name">
              {t("আপনার নাম বা প্রদর্শিত নাম", "Your name or display name")}
            </label>
            <input
              id="app-name"
              type="text"
              required
              maxLength={120}
              value={applicantName}
              onChange={(e) => setApplicantName(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="app-contact">
              {t("যোগাযোগের তথ্য (ঐচ্ছিক, যেমন ইমেইল বা ফোন)", "Contact preference (optional, e.g., email or phone)")}
            </label>
            <input
              id="app-contact"
              type="text"
              maxLength={200}
              value={contactNote}
              onChange={(e) => setContactNote(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="app-stmt">
              {t("সংক্ষিপ্ত আগ্রহ বা দক্ষতার বিবরণ (ঐচ্ছিক)", "Short statement or skills summary (optional)")}
            </label>
            <textarea
              id="app-stmt"
              maxLength={1000}
              value={statement}
              onChange={(e) => setStatement(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="app-mkey">
              {t("ঐচ্ছিক অ্যাকাউন্ট কী", "Optional account key")}
            </label>
            <input
              id="app-mkey"
              type="text"
              autoComplete="off"
              value={memberKey}
              onChange={(e) => setMemberKey(e.target.value)}
            />
          </div>
          <label className="check-row">
            <input
              type="checkbox"
              required
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            <span>
              {t(
                "আমি শুধু এই সুযোগের পর্যালোচনার জন্য আমার নাম ও সংক্ষিপ্ত বিবরণ অনুমোদিত সুযোগ ব্যবস্থাপকের কাছে পাঠাতে সম্মত।",
                "I consent to sharing my name and statement with authorised opportunity staff for reviewing this application only.",
              )}
            </span>
          </label>
          <button type="submit" className="btn" disabled={busy}>
            {busy ? t("জমা হচ্ছে…", "Submitting…") : t("আবেদন জমা দিন", "Submit application")}
          </button>
          {issuedKey && (
            <div className="code-box">
              <strong>{t("আবেদন কোড:", "Application code:")}</strong> {issuedKey}
            </div>
          )}
          {applyMsg && (
            <p role="status" aria-live="polite" style={{ fontWeight: 650, margin: 0 }}>
              {applyMsg}
            </p>
          )}
        </form>
      )}

      {/* Check Application Status */}
      <form className="form-card" onSubmit={checkApplication}>
        <h2>{t("আবেদনের অবস্থা যাচাই করুন", "Check Your Application Status")}</h2>
        <div className="field">
          <label htmlFor="check-app-key">{t("আবেদন রেফারেন্স কোড", "Application reference code")}</label>
          <input
            id="check-app-key"
            type="text"
            required
            autoComplete="off"
            value={appKey}
            onChange={(e) => setAppKey(e.target.value)}
          />
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem" }}>
          <button type="submit" className="btn">
            {t("অবস্থা দেখুন", "Check status")}
          </button>
          {appKey.trim() && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => void withdrawApplication()}
            >
              {t("আবেদন প্রত্যাহার করুন", "Withdraw application")}
            </button>
          )}
        </div>
        {appMsg && <p role="status">{appMsg}</p>}
        {appStatus && (
          <div className="notice-box">
            <strong>{bn ? appStatus.opportunity.bn : appStatus.opportunity.en}</strong>
            <p style={{ margin: "0.4rem 0 0" }}>
              {t("অবস্থা:", "Status:")}{" "}
              {APPLICATION_STATE_LABELS[appStatus.status]?.[lang] || appStatus.status}
            </p>
            {appStatus.reply && (
              <p className="pre-wrap" style={{ margin: "0.4rem 0 0" }}>
                <strong>{t("বার্তা:", "Reply:")}</strong> {appStatus.reply}
              </p>
            )}
          </div>
        )}
      </form>
    </div>
  );
}
