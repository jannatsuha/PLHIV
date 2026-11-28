"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  APPLICATION_STATE_LABELS,
  BD_DISTRICTS_BY_DIVISION,
  BD_DIVISION_LABELS,
  BD_DIVISIONS,
  type BdDivision,
  CASE_STATE_LABELS,
  SERVICE_CATEGORIES,
} from "@/lib/portal-data";

type RecordRow = {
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
  url: string;
  division: string;
  district: string;
  upazila: string;
  address: string;
  openingHours: string;
  providerName: string;
  deliveryMode: string;
  deadline: string | null;
  version: number;
  workflowStatus: string;
  published: boolean;
  temporarilyUnavailable: boolean;
};

type TicketRow = {
  id: string;
  category: string;
  preferredLanguage: string;
  status: string;
  assignedTo: string | null;
  followUpDueAt: string | null;
  createdAt: string;
};

type ApplicationRow = {
  id: string;
  status: string;
  opportunity: { id: string; bn: string; en: string; kind: string };
  applicantName: string | null;
  contactNote: string | null;
  statement: string | null;
  staffReply: string | null;
  createdAt: string;
};

type StaffUserRow = {
  id: string;
  name: string;
  email: string | null;
  role: string;
  enabled: boolean;
  lastLoginAt: string | null;
  createdAt: string;
};

type RegisteredUserRow = {
  id: string;
  displayName: string;
  email: string;
  consentVersion: string;
  ticketCount: number;
  applicationCount: number;
  lastLoginAt: string | null;
  createdAt: string;
};

type AuditRow = {
  id: string;
  actor: string;
  action: string;
  target: string;
  metadata: string | null;
  time: string;
};

type Desk = {
  role: string;
  name: string;
  email?: string | null;
  entries?: RecordRow[];
  tickets?: TicketRow[];
  workers?: Array<{ id: string; name: string; role: string }>;
  applications?: ApplicationRow[];
  staffUsers?: StaffUserRow[];
  registeredUsers?: RegisteredUserRow[];
  audits?: AuditRow[];
  publishedEntries?: number;
};

type ReportResponse = {
  period: string;
  suppressionThreshold: number;
  publishedEntries: number;
  activeApplications: number | null;
  ticketsByStatus: Array<{ label: string; count: number | null; suppressed: boolean }>;
  ticketsByCategory: Array<{ label: string; count: number | null; suppressed: boolean }>;
};

export default function StaffPortalPage() {
  const [loginMode, setLoginMode] = useState<"password" | "key">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [key, setKey] = useState("");
  const [desk, setDesk] = useState<Desk | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState<RecordRow | null>(null);
  const [entryDivision, setEntryDivision] = useState<string | null>(null);
  const [report, setReport] = useState<ReportResponse | null>(null);
  const [reportPeriod, setReportPeriod] = useState("monthly");
  const [detail, setDetail] = useState<{
    id: string;
    status: string;
    message: string | null;
    note: string | null;
    reply: string | null;
    referralOutcome: string | null;
    followUpDueAt: string | null;
    partner: { bn: string; en: string } | null;
    partnerConsentAt: string | null;
  } | null>(null);

  async function request<T>(
    path: string,
    body?: object,
    overrideToken?: string,
  ): Promise<T> {
    const authToken = (overrideToken ?? key).trim();
    const response = await fetch("/gateway/staff" + path, {
      method: body ? "POST" : "GET",
      cache: "no-store",
      headers: {
        Authorization: "Bearer " + authToken,
        "Content-Type": "application/json",
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    if (!response.ok) {
      throw new Error(
        response.status === 403
          ? "এই কাজের জন্য আপনার ভূমিকার অনুমতি নেই।"
          : "অনুরোধ সফল হয়নি। ইমেইল, পাসওয়ার্ড বা ইনপুট যাচাই করুন।",
      );
    }
    return (await response.json()) as T;
  }

  async function loginWithEmail(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/gateway/staff/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (!res.ok) throw new Error("ইমেইল বা পাসওয়ার্ড সঠিক নয়।");
      const data = (await res.json()) as { token: string };
      setKey(data.token);
      setPassword("");
      setDesk(await request<Desk>("", undefined, data.token));
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "লগইন সফল হয়নি।");
    } finally {
      setBusy(false);
    }
  }

  async function refresh(path?: string, body?: object) {
    setBusy(true);
    setMsg("");
    try {
      if (path) await request(path, body);
      setDesk(await request<Desk>(""));
      if (path) setMsg("সংরক্ষণ সম্পন্ন হয়েছে।");
      return true;
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "আবার চেষ্টা করুন।");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function loadReport(period: string) {
    setBusy(true);
    setMsg("");
    try {
      const data = await request<ReportResponse>(`/reports?period=${period}`);
      setReport(data);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "প্রতিবেদন লোড করা যায়নি।");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <header className="site-header">
        <div className="wrap header-inner">
          <Link href="/" className="brand">
            <Image
              src="/images/hiv/world-aids-day-red-ribbon.jpeg"
              alt=""
              width={40}
              height={40}
            />
            <span>
              HIV Care <span className="brand-accent">BD</span> · কর্মী প্যানেল
            </span>
          </Link>
          <div className="header-actions">
            <Link href="/" className="btn btn-outline btn-sm">
              ← পাবলিক ওয়েবসাইট
            </Link>
            {desk && (
              <button
                type="button"
                className="btn btn-dark btn-sm"
                onClick={() => {
                  setDesk(null);
                  setKey("");
                  setDetail(null);
                  setReport(null);
                  setRevision(null);
                  setMsg("");
                }}
              >
                লগ আউট
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="wrap section-block" style={{ maxWidth: "980px" }}>
        {!desk ? (
          <div
            className="form-card"
            style={{ maxWidth: "520px", marginInline: "auto" }}
          >
            <span className="eyebrow">Admin & Staff Control Panel</span>
            <h1>Admin / Staff Login</h1>
            <p style={{ fontSize: "0.92rem" }}>
              Sign in with your Admin or Staff email and password to manage registered users, content, service directory, support cases, and reports.
            </p>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                type="button"
                className={loginMode === "password" ? "btn btn-sm" : "btn btn-ghost btn-sm"}
                onClick={() => setLoginMode("password")}
              >
                Email & Password
              </button>
              <button
                type="button"
                className={loginMode === "key" ? "btn btn-sm" : "btn btn-ghost btn-sm"}
                onClick={() => setLoginMode("key")}
              >
                Staff Key (CLI)
              </button>
            </div>

            {loginMode === "password" ? (
              <form onSubmit={loginWithEmail} style={{ display: "grid", gap: "0.95rem" }}>
                <div className="field">
                  <label htmlFor="staff-email">Email address</label>
                  <input
                    id="staff-email"
                    required
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@hivcarebd.org"
                  />
                </div>
                <div className="field">
                  <label htmlFor="staff-pass">Password</label>
                  <input
                    id="staff-pass"
                    required
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn" disabled={busy}>
                  {busy ? "Signing in…" : "Sign In to Dashboard"}
                </button>
              </form>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void refresh();
                }}
                style={{ display: "grid", gap: "0.95rem" }}
              >
                <div className="field">
                  <label htmlFor="staff-key">Personal Staff Key</label>
                  <input
                    id="staff-key"
                    required
                    type="password"
                    autoComplete="off"
                    value={key}
                    onChange={(e) => setKey(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn" disabled={busy}>
                  {busy ? "Verifying…" : "Sign In with Key"}
                </button>
              </form>
            )}

            {msg && (
              <p role="alert" style={{ color: "var(--red-dark)", fontWeight: 700, margin: 0 }}>
                {msg}
              </p>
            )}
          </div>
        ) : (
          <div style={{ display: "grid", gap: "1.75rem" }}>
            <div className="card card-featured">
              <div className="badge-row">
                <span className="badge badge-dark">{desk.role}</span>
                <span className="badge">{desk.name}</span>
              </div>
              <h1 style={{ fontSize: "1.8rem", margin: "0.25rem 0 0" }}>
                কর্মী ড্যাশবোর্ড
              </h1>
              {msg && (
                <p role="status" aria-live="polite" style={{ fontWeight: 700, color: "var(--red-dark)", margin: 0 }}>
                  {msg}
                </p>
              )}
            </div>

            {/* EDITOR or OPPORTUNITY_STAFF Draft Form */}
            {(desk.role === "EDITOR" || desk.role === "OPPORTUNITY_STAFF") && (
              <form
                id="editor-form"
                key={revision?.id || "new"}
                className="form-card"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const f = e.currentTarget;
                  const payload = Object.fromEntries(new FormData(f));
                  if (await refresh("/entries", payload)) {
                    setRevision(null);
                    f.reset();
                  }
                }}
              >
                <h2>{revision ? `সংশোধিত খসড়া (v${revision.version + 1})` : "নতুন খসড়া তৈরি করুন"}</h2>
                <input type="hidden" name="previousId" value={revision?.id || ""} />
                {revision && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRevision(null)}>
                    সংশোধন বাতিল করুন
                  </button>
                )}

                <div className="grid-2">
                  <div className="field">
                    <label htmlFor="e-kind">ধরন</label>
                    <select id="e-kind" name="kind" defaultValue={revision?.kind || (desk.role === "OPPORTUNITY_STAFF" ? "TRAINING" : "ARTICLE")}>
                      {(desk.role === "OPPORTUNITY_STAFF"
                        ? ["TRAINING", "JOB", "INTERNSHIP", "SCHOLARSHIP"]
                        : ["ARTICLE", "FAQ", "RESOURCE", "SERVICE", "RIGHTS", "TRAINING", "JOB", "INTERNSHIP", "SCHOLARSHIP"]
                      ).map((k) => (
                        <option key={k} value={k}>{k}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="e-cat">ক্যাটাগরি (সেবা বা বিষয়)</label>
                    <select id="e-cat" name="category" defaultValue={revision?.category || ""}>
                      <option value="">সাধারণ</option>
                      {SERVICE_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>{c.bn} ({c.en})</option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="e-bn">বাংলা শিরোনাম</label>
                    <input id="e-bn" name="bn" required defaultValue={revision?.bn || ""} />
                  </div>
                  <div className="field">
                    <label htmlFor="e-en">English title</label>
                    <input id="e-en" name="en" required defaultValue={revision?.en || ""} />
                  </div>
                  <div className="field">
                    <label htmlFor="e-source">উৎস প্রতিষ্ঠান</label>
                    <input id="e-source" name="source" required defaultValue={revision?.source || ""} />
                  </div>
                  <div className="field">
                    <label htmlFor="e-url">তথ্যসূত্রের HTTPS লিংক</label>
                    <input id="e-url" name="url" type="url" required defaultValue={revision?.url || ""} />
                  </div>
                  <div className="field">
                    <label htmlFor="e-div">বিভাগ (সেবার জন্য)</label>
                    <select
                      id="e-div"
                      name="division"
                      value={entryDivision ?? revision?.division ?? ""}
                      onChange={(e) => setEntryDivision(e.target.value)}
                    >
                      <option value="">সব বিভাগ (প্রযোজ্য নয়)</option>
                      {BD_DIVISIONS.map((d) => (
                        <option key={d} value={d}>
                          {BD_DIVISION_LABELS[d].bn} ({d})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="e-dist">জেলা (সেবার জন্য আবশ্যক)</label>
                    <select id="e-dist" name="district" defaultValue={revision?.district || ""}>
                      <option value="">জেলা নির্বাচন করুন</option>
                      {(() => {
                        const activeDiv = entryDivision ?? revision?.division ?? "";
                        const divs =
                          activeDiv && activeDiv in BD_DISTRICTS_BY_DIVISION
                            ? [activeDiv as BdDivision]
                            : BD_DIVISIONS;
                        return divs.map((div) => (
                          <optgroup key={div} label={`${BD_DIVISION_LABELS[div].bn} (${div})`}>
                            {BD_DISTRICTS_BY_DIVISION[div].map((dist) => (
                              <option key={dist.en} value={dist.en}>
                                {dist.bn} ({dist.en})
                              </option>
                            ))}
                          </optgroup>
                        ));
                      })()}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="e-provider">প্রতিষ্ঠানের নাম (প্রশিক্ষণ/চাকরি)</label>
                    <input id="e-provider" name="providerName" defaultValue={revision?.providerName || ""} />
                  </div>
                  <div className="field">
                    <label htmlFor="e-deadline">আবেদনের শেষ তারিখ (প্রশিক্ষণ/চাকরি)</label>
                    <input id="e-deadline" name="deadline" type="date" />
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="e-bodyBn">বাংলা বিবরণ</label>
                  <textarea id="e-bodyBn" name="bodyBn" required maxLength={8000} defaultValue={revision?.bodyBn || ""} />
                </div>
                <div className="field">
                  <label htmlFor="e-bodyEn">English description</label>
                  <textarea id="e-bodyEn" name="bodyEn" required maxLength={8000} defaultValue={revision?.bodyEn || ""} />
                </div>
                <button type="submit" className="btn" disabled={busy}>
                  পর্যালোচনায় পাঠান
                </button>
              </form>
            )}

            {/* Entries List for EDITOR, REVIEWER, VERIFIER, OPPORTUNITY_STAFF */}
            {desk.entries && (
              <div style={{ display: "grid", gap: "0.85rem" }}>
                <h2>কনটেন্ট ও ডিরেক্টরি রেকর্ড ({desk.entries.length})</h2>
                {desk.entries.map((x) => (
                  <details key={x.id} className="faq-item">
                    <summary>
                      <span>
                        {x.bn} · <small>{x.kind} · v{x.version} · {x.workflowStatus}</small>
                      </span>
                    </summary>
                    <div className="faq-body" style={{ display: "grid", gap: "0.75rem" }}>
                      <p><strong>EN:</strong> {x.en} {x.district ? `(${x.district})` : ""}</p>
                      <p className="pre-wrap">{x.bodyBn}</p>
                      <a href={x.url} target="_blank" rel="noopener noreferrer">{x.source} ↗</a>

                      {desk.role === "EDITOR" && x.published && (
                        <div>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => {
                              setRevision(x);
                              document.getElementById("editor-form")?.scrollIntoView();
                            }}
                          >
                            সংশোধিত নতুন সংস্করণ খুলুন
                          </button>
                        </div>
                      )}

                      {((desk.role === "VERIFIER" && x.kind === "SERVICE") ||
                        (desk.role === "REVIEWER" && x.kind !== "SERVICE")) && (
                        <form
                          style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}
                          onSubmit={(e) => {
                            e.preventDefault();
                            void refresh(`/entries/${x.id}/review`, { publish: !x.published });
                          }}
                        >
                          <label className="check-row">
                            <input required type="checkbox" />
                            <span>উৎস ও বাংলা–ইংরেজি তথ্য যাচাই করেছি</span>
                          </label>
                          <button type="submit" className="btn btn-sm" disabled={busy}>
                            {x.published ? "প্রকাশ প্রত্যাহার" : "অনুমোদন ও প্রকাশ"}
                          </button>
                          {x.published && (
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              disabled={busy}
                              onClick={() =>
                                void refresh(`/entries/${x.id}/review`, {
                                  publish: false,
                                  archive: true,
                                })
                              }
                            >
                              আর্কাইভ করুন
                            </button>
                          )}
                        </form>
                      )}
                    </div>
                  </details>
                ))}
              </div>
            )}

            {/* Aggregate Privacy-Preserving Reports (COORDINATOR & ADMIN) */}
            {(desk.role === "COORDINATOR" || desk.role === "ADMIN") && (
              <div className="form-card">
                <h2>গোপনীয়তা-সুরক্ষিত সামগ্রিক প্রতিবেদন (Small-Cohort Suppression &lt; 5)</h2>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem", alignItems: "center" }}>
                  <select
                    aria-label="প্রতিবেদনের সময়কাল"
                    style={{ maxWidth: "220px" }}
                    value={reportPeriod}
                    onChange={(e) => setReportPeriod(e.target.value)}
                  >
                    <option value="monthly">মাসিক (গত ৩০ দিন)</option>
                    <option value="quarterly">ত্রৈমাসিক (গত ৯০ দিন)</option>
                    <option value="annual">বার্ষিক (গত ৩৬৫ দিন)</option>
                    <option value="all">সর্বমোট</option>
                  </select>
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={busy}
                    onClick={() => void loadReport(reportPeriod)}
                  >
                    প্রতিবেদন দেখুন
                  </button>
                </div>
                {report && (
                  <div className="notice-box">
                    <p>
                      <strong>প্রকাশিত পাবলিক রেকর্ড:</strong> {report.publishedEntries} ·{" "}
                      <strong>সক্রিয় আবেদন:</strong>{" "}
                      {report.activeApplications === null ? "গোপন (<5)" : report.activeApplications}
                    </p>
                    <p>
                      <strong>অবস্থা অনুযায়ী টিকিট:</strong>{" "}
                      {report.ticketsByStatus.length === 0
                        ? "কোনো রেকর্ড নেই"
                        : report.ticketsByStatus
                            .map((r) => `${r.label}: ${r.suppressed ? "<5 (গোপন)" : r.count}`)
                            .join(", ")}
                    </p>
                    <p style={{ marginBottom: 0 }}>
                      <strong>ধরন অনুযায়ী টিকিট:</strong>{" "}
                      {report.ticketsByCategory.length === 0
                        ? "কোনো রেকর্ড নেই"
                        : report.ticketsByCategory
                            .map((r) => `${r.label}: ${r.suppressed ? "<5 (গোপন)" : r.count}`)
                            .join(", ")}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Support Tickets Queue (COORDINATOR & WORKER) */}
            {desk.tickets && (
              <div style={{ display: "grid", gap: "0.85rem" }}>
                <h2>সাপোর্ট কেস তালিকা ({desk.tickets.length})</h2>
                {desk.tickets.length === 0 && <p>বর্তমানে কোনো সক্রিয় সাপোর্ট অনুরোধ নেই।</p>}
                {desk.tickets.map((tk) => (
                  <details key={tk.id} className="faq-item">
                    <summary>
                      <span>
                        {tk.category} · {CASE_STATE_LABELS[tk.status]?.bn || tk.status} · ({tk.preferredLanguage})
                      </span>
                    </summary>
                    <div className="faq-body" style={{ display: "grid", gap: "0.9rem" }}>
                      <p style={{ fontSize: "0.88rem" }}>রেফারেন্স ID: <code>{tk.id}</code></p>

                      {desk.role === "COORDINATOR" && desk.workers && desk.workers.length > 0 && (
                        <form
                          style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}
                          onSubmit={(e) => {
                            e.preventDefault();
                            const fd = new FormData(e.currentTarget);
                            void refresh(`/tickets/${tk.id}/assign`, {
                              assigneeId: fd.get("assigneeId"),
                            });
                          }}
                        >
                          <select name="assigneeId" style={{ maxWidth: "260px" }} defaultValue={tk.assignedTo || ""}>
                            <option value="">কর্মী নির্বাচন করুন…</option>
                            {desk.workers.map((w) => (
                              <option key={w.id} value={w.id}>{w.name} ({w.role})</option>
                            ))}
                          </select>
                          <button type="submit" className="btn btn-outline btn-sm" disabled={busy}>
                            কর্মী নির্ধারণ করুন
                          </button>
                        </form>
                      )}

                      <div>
                        <button
                          type="button"
                          className="btn btn-dark btn-sm"
                          disabled={busy}
                          onClick={async () => {
                            try {
                              const d = await request<Omit<NonNullable<typeof detail>, "id">>(
                                `/tickets/${tk.id}/claim`,
                                {},
                              );
                              setDetail({ id: tk.id, ...d });
                            } catch (e) {
                              setMsg(e instanceof Error ? e.message : "কেস খোলা যায়নি।");
                            }
                          }}
                        >
                          দায়িত্ব নিয়ে এনক্রিপ্ট করা বার্তা দেখুন
                        </button>
                      </div>

                      {detail?.id === tk.id && (
                        <div className="notice-box pre-wrap">
                          <p><strong>বার্তা:</strong> {detail.message || "—"}</p>
                          <p><strong>আগের উত্তর:</strong> {detail.reply || "—"}</p>
                          <p><strong>সীমিত কর্মী নোট:</strong> {detail.note || "—"}</p>
                          <p><strong>রেফারেল ফলাফল:</strong> {detail.referralOutcome || "—"}</p>
                          {detail.partner && (
                            <p style={{ marginBottom: 0 }}>
                              <strong>সম্মত রেফারেল প্রতিষ্ঠান:</strong> {detail.partner.bn} ({detail.partnerConsentAt})
                            </p>
                          )}
                        </div>
                      )}

                      <form
                        style={{ display: "grid", gap: "0.75rem" }}
                        onSubmit={(e) => {
                          e.preventDefault();
                          void refresh(
                            `/tickets/${tk.id}`,
                            Object.fromEntries(new FormData(e.currentTarget)),
                          );
                        }}
                      >
                        <div className="grid-2">
                          <div className="field">
                            <label>অবস্থা (৮ ধাপের SRS লাইফসাইকেল)</label>
                            <select name="status" defaultValue={tk.status === "NEW" ? "REVIEWED" : tk.status}>
                              {[
                                "REVIEWED",
                                "ASSIGNED",
                                "CONTACT_ATTEMPTED",
                                "REFERRED",
                                "FOLLOW_UP",
                                "CLOSED",
                                "REOPENED",
                              ].map((s) => (
                                <option key={s} value={s}>{CASE_STATE_LABELS[s]?.bn || s}</option>
                              ))}
                            </select>
                          </div>
                          <div className="field">
                            <label>ফলো-আপ তারিখ (ঐচ্ছিক)</label>
                            <input type="date" name="followUpDueAt" />
                          </div>
                        </div>
                        <div className="field">
                          <label>শুধু কর্মীর গোপন নোট (ঐচ্ছিক)</label>
                          <textarea name="note" maxLength={1000} />
                        </div>
                        <div className="field">
                          <label>রেফারেল ফলাফল (ঐচ্ছিক)</label>
                          <input type="text" name="referralOutcome" maxLength={500} />
                        </div>
                        <div className="field">
                          <label>ব্যবহারকারীর জন্য উত্তর (ব্যক্তিগত পরিচয় লিখবেন না)</label>
                          <textarea name="reply" required maxLength={1000} />
                        </div>
                        <button type="submit" className="btn btn-sm" disabled={busy}>
                          আপডেট ও উত্তর সংরক্ষণ করুন
                        </button>
                      </form>
                    </div>
                  </details>
                ))}
              </div>
            )}

            {/* Isolated Opportunity Applications (OPPORTUNITY_STAFF ONLY) */}
            {desk.role === "OPPORTUNITY_STAFF" && desk.applications && (
              <div style={{ display: "grid", gap: "0.85rem" }}>
                <h2>প্রশিক্ষণ ও চাকরির আবেদন ({desk.applications.length})</h2>
                {desk.applications.length === 0 && <p>কোনো সক্রিয় আবেদন নেই।</p>}
                {desk.applications.map((ap) => (
                  <details key={ap.id} className="faq-item">
                    <summary>
                      <span>
                        {ap.opportunity.bn} · {APPLICATION_STATE_LABELS[ap.status]?.bn || ap.status}
                      </span>
                    </summary>
                    <div className="faq-body" style={{ display: "grid", gap: "0.75rem" }}>
                      <p><strong>আবেদনকারী:</strong> {ap.applicantName || "—"}</p>
                      <p><strong>যোগাযোগ:</strong> {ap.contactNote || "—"}</p>
                      <p className="pre-wrap"><strong>বিবরণ:</strong> {ap.statement || "—"}</p>
                      <form
                        style={{ display: "grid", gap: "0.75rem" }}
                        onSubmit={(e) => {
                          e.preventDefault();
                          void refresh(
                            `/applications/${ap.id}/review`,
                            Object.fromEntries(new FormData(e.currentTarget)),
                          );
                        }}
                      >
                        <div className="field">
                          <label>আবেদনের অবস্থা</label>
                          <select name="status" defaultValue={ap.status === "SUBMITTED" ? "UNDER_REVIEW" : ap.status}>
                            {["UNDER_REVIEW", "SHORTLISTED", "ACCEPTED", "REJECTED"].map((s) => (
                              <option key={s} value={s}>{APPLICATION_STATE_LABELS[s]?.bn || s}</option>
                            ))}
                          </select>
                        </div>
                        <div className="field">
                          <label>আবেদনকারীর জন্য বার্তা (ঐচ্ছিক)</label>
                          <textarea name="reply" maxLength={1000} defaultValue={ap.staffReply || ""} />
                        </div>
                        <button type="submit" className="btn btn-sm" disabled={busy}>
                          আবেদন আপডেট করুন
                        </button>
                      </form>
                    </div>
                  </details>
                ))}
              </div>
            )}

            {/* ADMIN Control Hub: Registered Users Table, Staff Creation/Management & Audit Logs */}
            {desk.role === "ADMIN" && (
              <div style={{ display: "grid", gap: "1.5rem" }}>
                {/* Overview Summary Cards */}
                <div className="grid-3">
                  <div className="card card-featured">
                    <span className="badge badge-red">Registered Users</span>
                    <strong style={{ fontSize: "2rem" }}>
                      {desk.registeredUsers?.length ?? 0}
                    </strong>
                    <span style={{ fontSize: "0.86rem", color: "var(--muted)" }}>
                      Optional accounts (HIV status never collected)
                    </span>
                  </div>
                  <div className="card card-featured">
                    <span className="badge badge-dark">Staff & Admins</span>
                    <strong style={{ fontSize: "2rem" }}>
                      {desk.staffUsers?.length ?? 0}
                    </strong>
                    <span style={{ fontSize: "0.86rem", color: "var(--muted)" }}>
                      Role-based operational accounts
                    </span>
                  </div>
                  <div className="card card-featured">
                    <span className="badge">Published Records</span>
                    <strong style={{ fontSize: "2rem" }}>
                      {desk.publishedEntries ?? 0}
                    </strong>
                    <span style={{ fontSize: "0.86rem", color: "var(--muted)" }}>
                      Live public articles, sources & services
                    </span>
                  </div>
                </div>

                {/* Registered Users Table */}
                <div className="card" style={{ overflowX: "auto" }}>
                  <h2>Registered Users Table ({desk.registeredUsers?.length ?? 0})</h2>
                  <p style={{ fontSize: "0.9rem" }}>
                    All optional user accounts registered on HIV Care BD appear here. Private support messages and HIV status are never stored or displayed here.
                  </p>
                  {!desk.registeredUsers || desk.registeredUsers.length === 0 ? (
                    <p style={{ color: "var(--muted)" }}>
                      No registered users yet. When a visitor registers via the Account modal, their details will appear in this table immediately.
                    </p>
                  ) : (
                    <table className="meta-table">
                      <thead>
                        <tr>
                          <th scope="col">Display Name</th>
                          <th scope="col">Email</th>
                          <th scope="col">Joined</th>
                          <th scope="col">Last Login</th>
                          <th scope="col">Requests</th>
                          <th scope="col">Apps</th>
                          <th scope="col">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {desk.registeredUsers.map((u) => (
                          <tr key={u.id}>
                            <td><strong>{u.displayName}</strong></td>
                            <td>{u.email}</td>
                            <td>{new Date(u.createdAt).toLocaleString()}</td>
                            <td>{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : "—"}</td>
                            <td>{u.ticketCount}</td>
                            <td>{u.applicationCount}</td>
                            <td>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                disabled={busy}
                                onClick={() => void refresh(`/members/${u.id}/delete`, {})}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                {/* Add New Staff Member Directly from Admin Dashboard */}
                <form
                  className="form-card"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const f = e.currentTarget;
                    const payload = Object.fromEntries(new FormData(f));
                    if (await refresh("/users", payload)) {
                      f.reset();
                    }
                  }}
                >
                  <h2>Add New Staff / Role Account</h2>
                  <div className="grid-2">
                    <div className="field">
                      <label htmlFor="new-staff-name">Full Name</label>
                      <input id="new-staff-name" name="name" required maxLength={100} />
                    </div>
                    <div className="field">
                      <label htmlFor="new-staff-email">Email</label>
                      <input id="new-staff-email" name="email" type="email" required />
                    </div>
                    <div className="field">
                      <label htmlFor="new-staff-pass">Initial Password (min 8 chars)</label>
                      <input id="new-staff-pass" name="password" type="password" required minLength={8} />
                    </div>
                    <div className="field">
                      <label htmlFor="new-staff-role">Role</label>
                      <select id="new-staff-role" name="role" defaultValue="EDITOR">
                        {[
                          "EDITOR",
                          "REVIEWER",
                          "VERIFIER",
                          "COORDINATOR",
                          "WORKER",
                          "OPPORTUNITY_STAFF",
                          "ADMIN",
                        ].map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="btn btn-sm" disabled={busy}>
                    Create Staff Account
                  </button>
                </form>

                {/* Staff Table */}
                <div className="card" style={{ overflowX: "auto" }}>
                  <h2>Staff & Admin Accounts ({desk.staffUsers?.length ?? 0})</h2>
                  <table className="meta-table">
                    <thead>
                      <tr>
                        <th scope="col">Name</th>
                        <th scope="col">Email</th>
                        <th scope="col">Role</th>
                        <th scope="col">Status</th>
                        <th scope="col">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {desk.staffUsers?.map((u) => (
                        <tr key={u.id}>
                          <td>{u.name}</td>
                          <td>{u.email || "— (Key-only)"}</td>
                          <td><span className="badge">{u.role}</span></td>
                          <td>{u.enabled ? "Active" : "Disabled"}</td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              disabled={busy}
                              onClick={() =>
                                void refresh(`/users/${u.id}/toggle`, { enabled: !u.enabled })
                              }
                            >
                              {u.enabled ? "Disable" : "Enable"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Recent Audit Logs */}
                <div className="card" style={{ overflowX: "auto" }}>
                  <h2>Recent Audit Logs (latest {desk.audits?.length ?? 0})</h2>
                  <table className="meta-table">
                    <thead>
                      <tr>
                        <th scope="col">Time</th>
                        <th scope="col">Actor</th>
                        <th scope="col">Action</th>
                        <th scope="col">Target</th>
                      </tr>
                    </thead>
                    <tbody>
                      {desk.audits?.slice(0, 25).map((a) => (
                        <tr key={a.id}>
                          <td>{new Date(a.time).toLocaleString()}</td>
                          <td><code>{a.actor.slice(0, 8)}</code></td>
                          <td>{a.action}</td>
                          <td><code>{a.target.slice(0, 16)}</code></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
