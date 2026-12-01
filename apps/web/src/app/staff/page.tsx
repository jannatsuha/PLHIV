"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  DonutPieChart,
  TopPagesChart,
  VisitsBarGraph,
} from "@/components/AdminCharts";
import {
  APPLICATION_STATE_LABELS,
  BD_DISTRICTS_BY_DIVISION,
  BD_DIVISION_LABELS,
  BD_DIVISIONS,
  type BdDivision,
  CASE_STATE_LABELS,
  DEFAULT_NEWS_IMAGE,
  formatDistrictDivision,
  NEWS_CATEGORIES,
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
  sourceTitle?: string;
  url: string;
  imageUrl?: string;
  countryApplicability?: string;
  division: string;
  district: string;
  upazila: string;
  address: string;
  publicPhone?: string;
  publicEmail?: string;
  openingHours: string;
  eligibility?: string;
  providerName: string;
  deliveryMode: string;
  schedule?: string;
  costInfo?: string;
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
  contactConsent?: boolean;
  message?: string | null;
  reply?: string | null;
  note?: string | null;
  referralOutcome?: string | null;
  followUpDueAt: string | null;
  createdAt: string;
  expiresAt?: string;
};

type ChatLeadRow = {
  id: string;
  sessionId: string;
  language: string;
  userMessage: string;
  botReply: string;
  extractedName: string;
  extractedPhone: string;
  extractedEmail: string;
  status: string;
  adminNote: string;
  createdAt: string;
  updatedAt: string;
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
  blocked: boolean;
  blockedReason: string;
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

type AdminAnalytics = {
  totalVisits: number;
  todayVisits: number;
  visitsByDay: Array<{ day: string; count: number }>;
  topPages: Array<{ route: string; count: number }>;
  visitsByLang: { en: number; bn: number };
  contentBreakdown: Array<{ label: string; count: number; color: string }>;
  userBreakdown: {
    active: number;
    blocked: number;
    activeLast7Days: number;
  };
};

type Desk = {
  role: string;
  name: string;
  email?: string | null;
  entries?: RecordRow[];
  tickets?: TicketRow[];
  chatLeads?: ChatLeadRow[];
  workers?: Array<{ id: string; name: string; role: string }>;
  applications?: ApplicationRow[];
  staffUsers?: StaffUserRow[];
  registeredUsers?: RegisteredUserRow[];
  audits?: AuditRow[];
  publishedEntries?: number;
  stats?: {
    totalEntries: number;
    publishedEntries: number;
    plhivCentres: number;
    newsPosts: number;
    knowledgeEntries: number;
    opportunities: number;
    activeStaff: number;
    activeTickets: number | null;
    chatLeadsCount?: number;
    activeApplications: number | null;
  };
  analytics?: AdminAnalytics;
};

type ReportResponse = {
  period: string;
  suppressionThreshold: number;
  publishedEntries: number;
  activeApplications: number | null;
  ticketsByStatus: Array<{ label: string; count: number | null; suppressed: boolean }>;
  ticketsByCategory: Array<{ label: string; count: number | null; suppressed: boolean }>;
};

const AUDIT_LABELS: Record<string, { label: string; group: "users" | "content" | "admin" }> = {
  user_register: { label: "User Registered", group: "users" },
  user_login: { label: "User Signed In", group: "users" },
  user_self_delete: { label: "User Deleted Account", group: "users" },
  admin_update_user: { label: "Updated User Profile", group: "users" },
  block_user: { label: "Blocked User", group: "users" },
  unblock_user: { label: "Unblocked User", group: "users" },
  delete_registered_user: { label: "Deleted User", group: "users" },
  admin_publish_entry: { label: "Published Content", group: "content" },
  admin_update_entry: { label: "Edited Content", group: "content" },
  admin_delete_entry: { label: "Deleted Content", group: "content" },
  draft: { label: "Drafted Content", group: "content" },
  publish: { label: "Published Record", group: "content" },
  unpublish: { label: "Unpublished Record", group: "content" },
  archive: { label: "Archived Record", group: "content" },
  staff_login: { label: "Admin / Staff Login", group: "admin" },
  create_staff: { label: "Created Staff Account", group: "admin" },
  toggle_staff: { label: "Toggled Staff Status", group: "admin" },
  update_own_credentials: { label: "Updated Admin Credentials", group: "admin" },
  view_admin_overview: { label: "Viewed Admin Dashboard", group: "admin" },
  view_reports: { label: "Viewed Aggregate Report", group: "admin" },
  case_update: { label: "Updated Support Request", group: "users" },
  admin_delete_ticket: { label: "Deleted Support Request", group: "admin" },
  update_chat_lead: { label: "Updated Chatbot Lead", group: "users" },
  delete_chat_lead: { label: "Deleted Chatbot Lead", group: "admin" },
  upload_media: { label: "Uploaded News Image", group: "content" },
};

const CHAT_LEAD_STATUS_OPTIONS = [
  { id: "NEW", label: "New" },
  { id: "REVIEWED", label: "Reviewed" },
  { id: "CONTACTED", label: "Contacted" },
  { id: "CLOSED", label: "Closed" },
] as const;

const ALL_ENTRY_KINDS = [
  "SERVICE",
  "NEWS",
  "ARTICLE",
  "RESOURCE",
  "FAQ",
  "RIGHTS",
  "TRAINING",
  "JOB",
  "INTERNSHIP",
  "SCHOLARSHIP",
] as const;

const KNOWLEDGE_CATEGORIES = [
  { id: "global-org", label: "Global Org (UNAIDS / UNICEF / WHO)" },
  { id: "hiv-global", label: "HIV & AIDS Global Overview" },
  { id: "hiv-basics", label: "HIV Basics" },
  { id: "treatment-art", label: "Treatment & ART" },
  { id: "prevention", label: "Prevention & Testing" },
  { id: "legal-aid", label: "Rights & Legal Aid" },
  { id: "skills", label: "Skills & Training" },
] as const;

function PasswordInput({
  id,
  name,
  value,
  onChange,
  required,
  minLength,
  autoComplete,
  placeholder,
}: {
  id: string;
  name?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  minLength?: number;
  autoComplete?: string;
  placeholder?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="password-wrap">
      <input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        required={required}
        minLength={minLength}
        autoComplete={autoComplete}
        placeholder={placeholder}
        {...(value !== undefined ? { value, onChange } : {})}
      />
      <button
        type="button"
        className="password-eye-btn"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? "Hide password" : "Show password"}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {visible ? (
            <>
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
              <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
              <line x1="1" y1="1" x2="23" y2="23" />
            </>
          ) : (
            <>
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </>
          )}
        </svg>
      </button>
    </div>
  );
}

export default function StaffPortalPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [key, setKey] = useState("");
  const [desk, setDesk] = useState<Desk | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState<RecordRow | null>(null);
  const [entryDivision, setEntryDivision] = useState<string | null>(null);
  const [adminTab, setAdminTab] = useState<
    "overview" | "support" | "chatleads" | "plhiv" | "news" | "knowledge" | "users"
  >("overview");
  const [adminDivision, setAdminDivision] = useState("");
  const [supportSearch, setSupportSearch] = useState("");
  const [supportStatusFilter, setSupportStatusFilter] = useState("ALL");
  const [chatLeadSearch, setChatLeadSearch] = useState("");
  const [chatLeadStatusFilter, setChatLeadStatusFilter] = useState("ALL");
  const [confirmDeleteTicketId, setConfirmDeleteTicketId] = useState<string | null>(null);
  const [confirmDeleteLeadId, setConfirmDeleteLeadId] = useState<string | null>(null);
  const [newNewsImageUrl, setNewNewsImageUrl] = useState("");
  const [editEntryImageUrl, setEditEntryImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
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

  // Admin CMS & User CRUD UI state
  const [showCreatePlhiv, setShowCreatePlhiv] = useState(false);
  const [showCreateNews, setShowCreateNews] = useState(false);
  const [showCreateKnowledge, setShowCreateKnowledge] = useState(false);
  const [plhivSearch, setPlhivSearch] = useState("");
  const [newsSearch, setNewsSearch] = useState("");
  const [knowledgeSearch, setKnowledgeSearch] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [userFilter, setUserFilter] = useState<"all" | "active" | "blocked">("all");
  const [auditSearch, setAuditSearch] = useState("");
  const [auditFilter, setAuditFilter] = useState<"all" | "users" | "content" | "admin">("all");

  const [editingEntry, setEditingEntry] = useState<RecordRow | null>(null);
  const [editEntryKind, setEditEntryKind] = useState("ARTICLE");
  const [editEntryDiv, setEditEntryDiv] = useState("");
  const [editingUser, setEditingUser] = useState<RegisteredUserRow | null>(null);
  const [blockingUser, setBlockingUser] = useState<RegisteredUserRow | null>(null);
  const [blockReason, setBlockReason] = useState("");
  const [confirmDeleteEntryId, setConfirmDeleteEntryId] = useState<string | null>(null);
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState<string | null>(null);

  const editEntryDialogRef = useRef<HTMLDialogElement>(null);
  const editUserDialogRef = useRef<HTMLDialogElement>(null);
  const blockUserDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = editEntryDialogRef.current;
    if (!el) return;
    if (editingEntry && !el.open) {
      if (typeof el.showModal === "function") el.showModal();
      else el.setAttribute("open", "");
    } else if (!editingEntry && el.open) {
      el.close();
    }
  }, [editingEntry]);

  useEffect(() => {
    const el = editUserDialogRef.current;
    if (!el) return;
    if (editingUser && !el.open) {
      if (typeof el.showModal === "function") el.showModal();
      else el.setAttribute("open", "");
    } else if (!editingUser && el.open) {
      el.close();
    }
  }, [editingUser]);

  useEffect(() => {
    const el = blockUserDialogRef.current;
    if (!el) return;
    if (blockingUser && !el.open) {
      if (typeof el.showModal === "function") el.showModal();
      else el.setAttribute("open", "");
    } else if (!blockingUser && el.open) {
      el.close();
    }
  }, [blockingUser]);

  function openEntryEditor(item: RecordRow) {
    setEditEntryKind(item.kind);
    setEditEntryDiv(item.division || "");
    setEditEntryImageUrl(item.imageUrl || "");
    setEditingEntry(item);
  }

  async function handleImageFileUpload(
    file: File | undefined,
    onUploaded: (url: string) => void,
  ) {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setMsg("শুধুমাত্র PNG, JPEG অথবা WebP ছবি আপলোড করা যাবে।");
      return;
    }
    if (file.size > 2.4 * 1024 * 1024) {
      setMsg("ছবির সাইজ ২.৪ MB-এর কম হতে হবে।");
      return;
    }
    setUploadingImage(true);
    setMsg("");
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("File read failed"));
        reader.readAsDataURL(file);
      });
      const res = await request<{ id: string; url: string }>("/media/upload", {
        dataUrl,
      });
      onUploaded(res.url);
      setMsg("ছবি সফলভাবে আপলোড হয়েছে।");
    } catch (err) {
      setMsg(
        err instanceof Error ? err.message : "ছবি আপলোড করা যায়নি। আবার চেষ্টা করুন।",
      );
    } finally {
      setUploadingImage(false);
    }
  }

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
      const errData = (await response.json().catch(() => null)) as { message?: string } | null;
      if (response.status === 403) {
        throw new Error("এই কাজের জন্য আপনার ভূমিকার অনুমতি নেই।");
      }
      if (response.status >= 500) {
        throw new Error("API সার্ভার এরর (৫০০) — apps/api টার্মিনাল একবার রিস্টার্ট করুন।");
      }
      throw new Error(
        errData?.message || "অনুরোধ সফল হয়নি। ইনপুট যাচাই করুন।",
      );
    }
    return (await response.json()) as T;
  }

  // Seamless one-time handoff when Admin / Staff signs in from the main website Sign In modal
  useEffect(() => {
    let handoffToken = "";
    try {
      handoffToken = window.sessionStorage.getItem("hivcare_staff_handoff") || "";
    } catch {
      return;
    }
    if (!handoffToken) return;
    fetch("/gateway/staff", {
      method: "GET",
      cache: "no-store",
      headers: {
        Authorization: "Bearer " + handoffToken,
        "Content-Type": "application/json",
      },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("handoff_failed");
        const data = (await res.json()) as Desk;
        setKey(handoffToken);
        setDesk(data);
        try {
          window.sessionStorage.removeItem("hivcare_staff_handoff");
        } catch {
          // ignore
        }
      })
      .catch(() => {
        try {
          window.sessionStorage.removeItem("hivcare_staff_handoff");
        } catch {
          // ignore
        }
      });
  }, []);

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
      if (!res.ok) {
        if (res.status >= 500) {
          throw new Error(
            "API সার্ভার (port 3001) চালু নেই বা এরর হয়েছে — apps/api টার্মিনালে npm run start:dev চালু আছে কি না দেখুন।",
          );
        }
        throw new Error("ইমেইল বা পাসওয়ার্ড সঠিক নয়।");
      }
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

  async function refresh(path?: string, body?: object, successMsg?: string) {
    setBusy(true);
    setMsg("");
    try {
      if (path) await request(path, body);
      setDesk(await request<Desk>(""));
      if (path) setMsg(successMsg || "সংরক্ষণ সম্পন্ন হয়েছে।");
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

  function resolveActor(actorId: string) {
    const staffMatch = desk?.staffUsers?.find((s) => s.id === actorId);
    if (staffMatch) return `${staffMatch.name} (${staffMatch.role})`;
    const userMatch = desk?.registeredUsers?.find((u) => u.id === actorId);
    if (userMatch) return `${userMatch.displayName} (User)`;
    return actorId.slice(0, 10);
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
              HIV Care <span className="brand-accent">BD</span> · Admin Panel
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
                  setEditingEntry(null);
                  setEditingUser(null);
                  setBlockingUser(null);
                  setMsg("");
                }}
              >
                লগ আউট
              </button>
            )}
          </div>
        </div>
      </header>

      <main
        className="wrap section-block"
        style={{ maxWidth: desk?.role === "ADMIN" ? "1140px" : "980px" }}
      >
        {!desk ? (
          <div
            className="form-card"
            style={{ maxWidth: "520px", marginInline: "auto" }}
          >
            <span className="eyebrow">Admin Control Panel</span>
            <h1>Admin Login</h1>
            <p style={{ fontSize: "0.92rem" }}>
              Sign in with your Admin email and password to view website analytics, manage every content card &amp; link, and control registered users.
            </p>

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
                  placeholder="admin@hivcarebd.com"
                />
              </div>
              <div className="field">
                <label htmlFor="staff-pass">Password</label>
                <PasswordInput
                  id="staff-pass"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <button type="submit" className="btn" disabled={busy}>
                {busy ? "Signing in…" : "Sign In to Admin Dashboard"}
              </button>
            </form>

            {msg && (
              <p role="alert" style={{ color: "var(--red-dark)", fontWeight: 700, margin: 0 }}>
                {msg}
              </p>
            )}
          </div>
        ) : (
          <div style={{ display: "grid", gap: "1.65rem" }}>
            <div className="card card-featured">
              <div className="admin-toolbar" style={{ marginBottom: 0 }}>
                <div>
                  <div className="badge-row">
                    <span className="badge badge-dark">{desk.role}</span>
                    <span className="badge">{desk.name}</span>
                    {desk.email && <span className="badge badge-red">{desk.email}</span>}
                  </div>
                  <h1 style={{ fontSize: "1.75rem", margin: "0.35rem 0 0" }}>
                    {desk.role === "ADMIN" ? "Admin Control Dashboard" : "কর্মী ড্যাশবোর্ড"}
                  </h1>
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={busy}
                  onClick={() => void refresh(undefined, undefined)}
                >
                  ↻ Refresh Live Data
                </button>
              </div>
              {msg && (
                <p role="status" aria-live="polite" style={{ fontWeight: 700, color: "var(--red-dark)", margin: "0.35rem 0 0" }}>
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
                        : ["ARTICLE", "NEWS", "FAQ", "RESOURCE", "SERVICE", "RIGHTS", "TRAINING", "JOB", "INTERNSHIP", "SCHOLARSHIP"]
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
            {desk.role !== "ADMIN" && desk.entries && (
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

            {/* Aggregate Privacy-Preserving Reports (COORDINATOR standalone) */}
            {desk.role === "COORDINATOR" && (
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

            {/* Support Tickets Queue (COORDINATOR & WORKER only — ADMIN has dedicated tab) */}
            {desk.role !== "ADMIN" && desk.tickets && (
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

            {/* ADMIN Control Dashboard: Full Analytics, Graphs, Pie Charts, Full CMS & User CRUD */}
            {desk.role === "ADMIN" && (() => {
              const allEntries = desk.entries ?? [];
              const plhivCentres = allEntries.filter((e) => e.kind === "SERVICE");
              const newsEntries = allEntries.filter((e) => e.kind === "NEWS");
              const knowledgeEntries = allEntries.filter(
                (e) => e.kind !== "SERVICE" && e.kind !== "NEWS",
              );
              const registeredUsers = desk.registeredUsers ?? [];
              const supportTickets = desk.tickets ?? [];
              const chatLeads = desk.chatLeads ?? [];
              const analytics = desk.analytics;

              const filteredTickets = supportTickets.filter((tk) => {
                if (supportStatusFilter !== "ALL" && tk.status !== supportStatusFilter) {
                  return false;
                }
                const term = supportSearch.trim().toLowerCase();
                if (!term) return true;
                return [
                  tk.id,
                  tk.category,
                  tk.status,
                  tk.message || "",
                  tk.reply || "",
                  tk.note || "",
                ]
                  .join(" ")
                  .toLowerCase()
                  .includes(term);
              });

              const filteredChatLeads = chatLeads.filter((cl) => {
                if (chatLeadStatusFilter !== "ALL" && cl.status !== chatLeadStatusFilter) {
                  return false;
                }
                const term = chatLeadSearch.trim().toLowerCase();
                if (!term) return true;
                return [
                  cl.sessionId,
                  cl.extractedName,
                  cl.extractedPhone,
                  cl.extractedEmail,
                  cl.userMessage,
                  cl.adminNote,
                ]
                  .join(" ")
                  .toLowerCase()
                  .includes(term);
              });

              const filterEntries = (list: RecordRow[], q: string) => {
                const term = q.trim().toLowerCase();
                if (!term) return list;
                return list.filter((item) =>
                  [
                    item.en,
                    item.bn,
                    item.source,
                    item.category,
                    item.district,
                    item.division,
                    item.kind,
                  ]
                    .join(" ")
                    .toLowerCase()
                    .includes(term),
                );
              };

              const filteredPlhiv = filterEntries(plhivCentres, plhivSearch);
              const filteredNews = filterEntries(newsEntries, newsSearch);
              const filteredKnowledge = filterEntries(knowledgeEntries, knowledgeSearch);

              const filteredUsers = registeredUsers.filter((u) => {
                if (userFilter === "active" && u.blocked) return false;
                if (userFilter === "blocked" && !u.blocked) return false;
                const term = userSearch.trim().toLowerCase();
                if (!term) return true;
                return `${u.displayName} ${u.email} ${u.blockedReason}`
                  .toLowerCase()
                  .includes(term);
              });

              const filteredAudits = (desk.audits ?? []).filter((a) => {
                const meta = AUDIT_LABELS[a.action];
                if (auditFilter !== "all" && meta?.group !== auditFilter) {
                  return false;
                }
                const term = auditSearch.trim().toLowerCase();
                if (!term) return true;
                return `${a.action} ${meta?.label ?? ""} ${resolveActor(a.actor)} ${a.target}`
                  .toLowerCase()
                  .includes(term);
              });

              const activeCount =
                analytics?.userBreakdown.active ??
                registeredUsers.filter((u) => !u.blocked).length;
              const blockedCount =
                analytics?.userBreakdown.blocked ??
                registeredUsers.filter((u) => u.blocked).length;
              const active7d = analytics?.userBreakdown.activeLast7Days ?? 0;

              return (
                <div style={{ display: "grid", gap: "1.5rem" }}>
                  {/* Top KPI Summary Grid */}
                  <div className="admin-kpi-grid">
                    <div className="card card-featured">
                      <span className="badge badge-red">Website Visits</span>
                      <strong style={{ fontSize: "1.9rem" }}>
                        {analytics?.totalVisits ?? 0}
                      </strong>
                      <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                        Today: {analytics?.todayVisits ?? 0} · Privacy-safe
                      </span>
                    </div>
                    <div className="card card-featured">
                      <span className="badge badge-red">Support Requests</span>
                      <strong style={{ fontSize: "1.9rem" }}>
                        {supportTickets.length}
                      </strong>
                      <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                        New: {supportTickets.filter((t) => t.status === "NEW").length} · Manage &amp; reply
                      </span>
                    </div>
                    <div className="card card-featured">
                      <span className="badge badge-dark">Chatbot Leads</span>
                      <strong style={{ fontSize: "1.9rem" }}>
                        {chatLeads.length}
                      </strong>
                      <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                        New: {chatLeads.filter((l) => l.status === "NEW").length} · Saved from chat
                      </span>
                    </div>
                    <div className="card card-featured">
                      <span className="badge">PLHIV Centres</span>
                      <strong style={{ fontSize: "1.9rem" }}>
                        {desk.stats?.plhivCentres ?? plhivCentres.length}
                      </strong>
                      <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                        BD ART &amp; community hubs
                      </span>
                    </div>
                    <div className="card card-featured">
                      <span className="badge badge-red">News &amp; Blog</span>
                      <strong style={{ fontSize: "1.9rem" }}>
                        {desk.stats?.newsPosts ?? newsEntries.length}
                      </strong>
                      <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                        Live News Portal posts
                      </span>
                    </div>
                    <div className="card card-featured">
                      <span className="badge badge-dark">Registered Users</span>
                      <strong style={{ fontSize: "1.9rem" }}>
                        {registeredUsers.length}
                      </strong>
                      <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                        Active: {activeCount} · Blocked: {blockedCount}
                      </span>
                    </div>
                  </div>

                  {/* Modular Admin Tabs */}
                  <div className="tab-pills" role="tablist" aria-label="Admin Dashboard Modules">
                    {(
                      [
                        { id: "overview", label: "Overview & Analytics" },
                        { id: "support", label: `Support Requests (${supportTickets.length})` },
                        { id: "chatleads", label: `Chatbot Leads (${chatLeads.length})` },
                        { id: "plhiv", label: `PLHIV Centres (${plhivCentres.length})` },
                        { id: "news", label: `News Portal / Blog (${newsEntries.length})` },
                        { id: "knowledge", label: `Knowledge & Global Orgs (${knowledgeEntries.length})` },
                        { id: "users", label: `Users & Staff (${registeredUsers.length + (desk.staffUsers?.length ?? 0)})` },
                      ] as const
                    ).map((tb) => (
                      <button
                        key={tb.id}
                        type="button"
                        role="tab"
                        aria-selected={adminTab === tb.id}
                        className={adminTab === tb.id ? "tab-pill tab-pill-active" : "tab-pill"}
                        onClick={() => setAdminTab(tb.id)}
                      >
                        {tb.label}
                      </button>
                    ))}
                  </div>

                  {/* TAB 1: Overview, Graphs, Pie Charts, User Activity & Reports */}
                  {adminTab === "overview" && (
                    <div style={{ display: "grid", gap: "1.4rem" }}>
                      {/* Quick CMS & Management Shortcuts */}
                      <div className="card">
                        <div className="admin-toolbar" style={{ marginBottom: 0 }}>
                          <div>
                            <span className="badge badge-red">Quick Actions</span>
                            <h2 style={{ margin: "0.25rem 0 0", fontSize: "1.15rem" }}>
                              Create or Manage Website Content &amp; Users
                            </h2>
                          </div>
                          <div className="admin-quick-bar">
                            <button
                              type="button"
                              className="btn btn-sm"
                              onClick={() => setAdminTab("support")}
                            >
                              Support Requests ({supportTickets.length})
                            </button>
                            <button
                              type="button"
                              className="btn btn-dark btn-sm"
                              onClick={() => setAdminTab("chatleads")}
                            >
                              Chatbot Leads ({chatLeads.length})
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => {
                                setAdminTab("news");
                                setShowCreateNews(true);
                              }}
                            >
                              + New News Post
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => {
                                setAdminTab("plhiv");
                                setShowCreatePlhiv(true);
                              }}
                            >
                              + Add PLHIV Centre
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* 14-Day Website Traffic Bar & Trend Graph */}
                      {analytics && (
                        <VisitsBarGraph
                          days={analytics.visitsByDay}
                          totalVisits={analytics.totalVisits}
                          todayVisits={analytics.todayVisits}
                        />
                      )}

                      {/* Pie Charts Row 1: Content Distribution + Language Split */}
                      {analytics && (
                        <div className="grid-2">
                          <DonutPieChart
                            title="Content Distribution"
                            subtitle="Published Records by Type"
                            slices={analytics.contentBreakdown}
                          />
                          <DonutPieChart
                            title="Visitor Language Split"
                            subtitle="Anonymous Visit Language"
                            slices={[
                              {
                                label: "English (Default)",
                                count: analytics.visitsByLang.en,
                                color: "#b51228",
                              },
                              {
                                label: "বাংলা (Bangla)",
                                count: analytics.visitsByLang.bn,
                                color: "#111111",
                              },
                            ]}
                          />
                        </div>
                      )}

                      {/* Row 2: Top Visited Pages + Registered User Health Pie Chart */}
                      {analytics && (
                        <div className="grid-2">
                          <TopPagesChart pages={analytics.topPages} />
                          <div style={{ display: "grid", gap: "0.75rem" }}>
                            <DonutPieChart
                              title="Registered User Status"
                              subtitle={`Active last 7 days: ${active7d}`}
                              slices={[
                                {
                                  label: "Active Users",
                                  count: activeCount,
                                  color: "#111111",
                                },
                                {
                                  label: "Blocked Users",
                                  count: blockedCount,
                                  color: "#b51228",
                                },
                              ]}
                            />
                          </div>
                        </div>
                      )}

                      {/* Recent Registered User Activity Snapshot */}
                      <div className="card">
                        <div className="admin-toolbar">
                          <div>
                            <span className="badge badge-dark">User Activity Tracker</span>
                            <h2 style={{ margin: "0.25rem 0 0", fontSize: "1.2rem" }}>
                              Recent Registered User Activity ({registeredUsers.length})
                            </h2>
                          </div>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => setAdminTab("users")}
                          >
                            Open Full User Controls →
                          </button>
                        </div>
                        {registeredUsers.length === 0 ? (
                          <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.9rem" }}>
                            No registered users yet. When visitors register via Sign In / Register, their sign-up date, last login, requests, and status appear here automatically.
                          </p>
                        ) : (
                          <div className="admin-table-wrap">
                            <table className="admin-table">
                              <thead>
                                <tr>
                                  <th scope="col">User</th>
                                  <th scope="col">Status</th>
                                  <th scope="col">Last Login</th>
                                  <th scope="col">Support / Apps</th>
                                </tr>
                              </thead>
                              <tbody>
                                {registeredUsers.slice(0, 6).map((u) => (
                                  <tr key={u.id}>
                                    <td>
                                      <strong>{u.displayName}</strong>
                                      <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>{u.email}</div>
                                    </td>
                                    <td>
                                      <span className={u.blocked ? "badge badge-blocked" : "badge badge-active"}>
                                        {u.blocked ? "Blocked" : "Active"}
                                      </span>
                                    </td>
                                    <td>{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : "—"}</td>
                                    <td>{u.ticketCount} req · {u.applicationCount} apps</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>

                      {/* Searchable Activity & Audit Log */}
                      <div className="card">
                        <div className="admin-toolbar">
                          <div>
                            <span className="badge">Real-Time Audit Trail</span>
                            <h2 style={{ margin: "0.25rem 0 0", fontSize: "1.2rem" }}>
                              User &amp; Admin Activity Log ({filteredAudits.length})
                            </h2>
                          </div>
                          <div className="admin-toolbar-controls">
                            <select
                              aria-label="Filter activity type"
                              value={auditFilter}
                              onChange={(e) =>
                                setAuditFilter(e.target.value as "all" | "users" | "content" | "admin")
                              }
                            >
                              <option value="all">All Activity</option>
                              <option value="users">User Activity</option>
                              <option value="content">CMS Content Edits</option>
                              <option value="admin">Admin &amp; Security</option>
                            </select>
                            <input
                              type="search"
                              aria-label="Search activity log"
                              placeholder="Search action or actor…"
                              value={auditSearch}
                              onChange={(e) => setAuditSearch(e.target.value)}
                            />
                          </div>
                        </div>
                        <div className="admin-table-wrap">
                          <table className="admin-table">
                            <thead>
                              <tr>
                                <th scope="col">Time</th>
                                <th scope="col">Actor</th>
                                <th scope="col">Activity</th>
                                <th scope="col">Target</th>
                              </tr>
                            </thead>
                            <tbody>
                              {filteredAudits.slice(0, 30).map((a) => {
                                const info = AUDIT_LABELS[a.action];
                                return (
                                  <tr key={a.id}>
                                    <td style={{ whiteSpace: "nowrap" }}>
                                      {new Date(a.time).toLocaleString()}
                                    </td>
                                    <td>{resolveActor(a.actor)}</td>
                                    <td>
                                      <span
                                        className={
                                          a.action.includes("block") || a.action.includes("delete")
                                            ? "badge badge-red"
                                            : info?.group === "users"
                                              ? "badge badge-dark"
                                              : "badge"
                                        }
                                      >
                                        {info?.label ?? a.action}
                                      </span>
                                    </td>
                                    <td><code>{a.target.slice(0, 18)}</code></td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Privacy-Preserving Aggregate Support Reports */}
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
                    </div>
                  )}

                  {/* TAB: Support Requests Management (View Details, Update Status & Reply) */}
                  {adminTab === "support" && (
                    <div style={{ display: "grid", gap: "1.25rem" }}>
                      <div className="card">
                        <div className="admin-toolbar">
                          <div>
                            <span className="badge badge-red">Confidential Support Desk</span>
                            <h2 style={{ margin: "0.25rem 0 0", fontSize: "1.25rem" }}>
                              Submitted Support Requests ({filteredTickets.length} / {supportTickets.length})
                            </h2>
                          </div>
                          <div className="admin-toolbar-controls">
                            <select
                              aria-label="Filter support status"
                              value={supportStatusFilter}
                              onChange={(e) => setSupportStatusFilter(e.target.value)}
                            >
                              <option value="ALL">All Statuses</option>
                              {[
                                "NEW",
                                "REVIEWED",
                                "ASSIGNED",
                                "CONTACT_ATTEMPTED",
                                "REFERRED",
                                "FOLLOW_UP",
                                "CLOSED",
                                "REOPENED",
                              ].map((st) => (
                                <option key={st} value={st}>
                                  {CASE_STATE_LABELS[st]?.en || st}
                                </option>
                              ))}
                            </select>
                            <input
                              type="search"
                              aria-label="Search support requests"
                              placeholder="Search message, category, reply…"
                              value={supportSearch}
                              onChange={(e) => setSupportSearch(e.target.value)}
                            />
                          </div>
                        </div>

                        {filteredTickets.length === 0 ? (
                          <p style={{ margin: 0, color: "var(--muted)" }}>
                            {supportTickets.length === 0
                              ? "No confidential support requests submitted yet. Once a visitor submits the Support form, their encrypted message, details, and status controls appear here immediately."
                              : "No support requests match the current filter."}
                          </p>
                        ) : (
                          <div style={{ display: "grid", gap: "1rem" }}>
                            {filteredTickets.map((tk) => (
                              <article key={tk.id} className="card card-featured">
                                <div className="admin-toolbar" style={{ marginBottom: "0.35rem" }}>
                                  <div className="badge-row">
                                    <span className={tk.status === "NEW" ? "badge badge-red" : "badge badge-dark"}>
                                      {CASE_STATE_LABELS[tk.status]?.en || tk.status}
                                    </span>
                                    <span className="badge">{tk.category}</span>
                                    <span className="badge">{tk.preferredLanguage.toUpperCase()}</span>
                                    {tk.contactConsent && (
                                      <span className="badge badge-active">Follow-up Consent</span>
                                    )}
                                  </div>
                                  <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                                    Submitted: {new Date(tk.createdAt).toLocaleString()}
                                  </span>
                                </div>

                                <div className="notice-box" style={{ margin: 0 }}>
                                  <strong style={{ display: "block", marginBottom: "0.25rem" }}>
                                    User Message &amp; Details:
                                  </strong>
                                  <p className="pre-wrap" style={{ margin: 0, color: "var(--ink)" }}>
                                    {tk.message || "— (No text message submitted)"}
                                  </p>
                                </div>

                                <form
                                  key={`${tk.id}-${tk.status}-${tk.reply || ""}-${tk.note || ""}`}
                                  style={{ display: "grid", gap: "0.8rem", marginTop: "0.35rem" }}
                                  onSubmit={async (e) => {
                                    e.preventDefault();
                                    const fd = new FormData(e.currentTarget);
                                    const payload = {
                                      status: String(fd.get("status") || tk.status),
                                      reply: String(fd.get("reply") || "").trim(),
                                      note: String(fd.get("note") || "").trim(),
                                      followUpDueAt: String(fd.get("followUpDueAt") || "").trim() || undefined,
                                    };
                                    await refresh(
                                      `/tickets/${tk.id}`,
                                      payload,
                                      "সাপোর্ট রিকোয়েস্টের স্ট্যাটাস ও উত্তর আপডেট হয়েছে।",
                                    );
                                  }}
                                >
                                  <div className="grid-2">
                                    <div className="field">
                                      <label htmlFor={`tk-st-${tk.id}`}>Status</label>
                                      <select
                                        id={`tk-st-${tk.id}`}
                                        name="status"
                                        defaultValue={tk.status}
                                      >
                                        {[
                                          "NEW",
                                          "REVIEWED",
                                          "ASSIGNED",
                                          "CONTACT_ATTEMPTED",
                                          "REFERRED",
                                          "FOLLOW_UP",
                                          "CLOSED",
                                          "REOPENED",
                                        ].map((st) => (
                                          <option key={st} value={st}>
                                            {CASE_STATE_LABELS[st]?.en || st} ({CASE_STATE_LABELS[st]?.bn || st})
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                    <div className="field">
                                      <label htmlFor={`tk-fu-${tk.id}`}>Follow-up Date (optional)</label>
                                      <input
                                        id={`tk-fu-${tk.id}`}
                                        type="date"
                                        name="followUpDueAt"
                                        defaultValue={
                                          tk.followUpDueAt ? tk.followUpDueAt.slice(0, 10) : ""
                                        }
                                      />
                                    </div>
                                  </div>

                                  <div className="grid-2">
                                    <div className="field">
                                      <label htmlFor={`tk-rep-${tk.id}`}>
                                        Reply to User (visible via their private reference code)
                                      </label>
                                      <textarea
                                        id={`tk-rep-${tk.id}`}
                                        name="reply"
                                        maxLength={1000}
                                        style={{ minHeight: "4.5rem" }}
                                        defaultValue={tk.reply || ""}
                                        placeholder="Write a helpful reply or status update…"
                                      />
                                    </div>
                                    <div className="field">
                                      <label htmlFor={`tk-note-${tk.id}`}>
                                        Internal Admin Note (private)
                                      </label>
                                      <textarea
                                        id={`tk-note-${tk.id}`}
                                        name="note"
                                        maxLength={1000}
                                        style={{ minHeight: "4.5rem" }}
                                        defaultValue={tk.note || ""}
                                        placeholder="Internal case notes (not shown to visitor)"
                                      />
                                    </div>
                                  </div>

                                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", justifyContent: "space-between", alignItems: "center" }}>
                                    <span style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
                                      ID: <code>{tk.id.slice(0, 14)}</code>
                                    </span>
                                    <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                                      <button type="submit" className="btn btn-sm" disabled={busy}>
                                        Save Status &amp; Reply
                                      </button>
                                      {confirmDeleteTicketId === tk.id ? (
                                        <>
                                          <button
                                            type="button"
                                            className="btn btn-dark btn-sm"
                                            disabled={busy}
                                            onClick={async () => {
                                              await refresh(
                                                `/tickets/${tk.id}/delete`,
                                                {},
                                                "সাপোর্ট রিকোয়েস্ট মুছে ফেলা হয়েছে।",
                                              );
                                              setConfirmDeleteTicketId(null);
                                            }}
                                          >
                                            Confirm Delete
                                          </button>
                                          <button
                                            type="button"
                                            className="btn btn-ghost btn-sm"
                                            onClick={() => setConfirmDeleteTicketId(null)}
                                          >
                                            Cancel
                                          </button>
                                        </>
                                      ) : (
                                        <button
                                          type="button"
                                          className="btn btn-outline btn-sm"
                                          disabled={busy}
                                          onClick={() => setConfirmDeleteTicketId(tk.id)}
                                        >
                                          Delete
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                </form>
                              </article>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB: Chatbot Personal Info / Leads Saved in Supabase */}
                  {adminTab === "chatleads" && (
                    <div style={{ display: "grid", gap: "1.25rem" }}>
                      <div className="card">
                        <div className="admin-toolbar">
                          <div>
                            <span className="badge badge-dark">AI Chatbot · Supabase Table</span>
                            <h2 style={{ margin: "0.25rem 0 0", fontSize: "1.25rem" }}>
                              Chatbot Shared Personal Info &amp; Inquiries ({filteredChatLeads.length} / {chatLeads.length})
                            </h2>
                          </div>
                          <div className="admin-toolbar-controls">
                            <select
                              aria-label="Filter chatbot lead status"
                              value={chatLeadStatusFilter}
                              onChange={(e) => setChatLeadStatusFilter(e.target.value)}
                            >
                              <option value="ALL">All Statuses</option>
                              {CHAT_LEAD_STATUS_OPTIONS.map((opt) => (
                                <option key={opt.id} value={opt.id}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                            <input
                              type="search"
                              aria-label="Search chatbot leads"
                              placeholder="Search phone, email, name, message…"
                              value={chatLeadSearch}
                              onChange={(e) => setChatLeadSearch(e.target.value)}
                            />
                          </div>
                        </div>

                        <p style={{ fontSize: "0.88rem", color: "var(--muted)", marginTop: 0 }}>
                          Whenever a user shares personal or contact details (phone number, email, name, or contact request) in the AI Chatbot, the record is automatically encrypted and saved to the Supabase <code>ChatLead</code> table and listed here.
                        </p>

                        {filteredChatLeads.length === 0 ? (
                          <p style={{ margin: 0, color: "var(--muted)" }}>
                            {chatLeads.length === 0
                              ? "No chatbot personal-info records yet. Try sharing a phone number, name, or email in the floating AI Chatbot to see it appear here immediately."
                              : "No records match the current filter."}
                          </p>
                        ) : (
                          <div style={{ display: "grid", gap: "1rem" }}>
                            {filteredChatLeads.map((lead) => (
                              <article key={lead.id} className="card card-featured">
                                <div className="admin-toolbar" style={{ marginBottom: "0.35rem" }}>
                                  <div className="badge-row">
                                    <span className={lead.status === "NEW" ? "badge badge-red" : "badge badge-dark"}>
                                      {lead.status}
                                    </span>
                                    <span className="badge">{lead.language.toUpperCase()}</span>
                                    {lead.extractedName && (
                                      <span className="badge badge-active">Name: {lead.extractedName}</span>
                                    )}
                                    {lead.extractedPhone && (
                                      <a
                                        href={`tel:${lead.extractedPhone.replace(/[^\d+]/g, "")}`}
                                        className="badge badge-red"
                                        style={{ textDecoration: "none" }}
                                      >
                                        Phone: {lead.extractedPhone}
                                      </a>
                                    )}
                                    {lead.extractedEmail && (
                                      <a
                                        href={`mailto:${lead.extractedEmail}`}
                                        className="badge"
                                        style={{ textDecoration: "none" }}
                                      >
                                        Email: {lead.extractedEmail}
                                      </a>
                                    )}
                                  </div>
                                  <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                                    Updated: {new Date(lead.updatedAt).toLocaleString()}
                                  </span>
                                </div>

                                <div className="notice-box" style={{ margin: 0 }}>
                                  <strong style={{ display: "block", marginBottom: "0.25rem" }}>
                                    User Chat Messages:
                                  </strong>
                                  <p className="pre-wrap" style={{ margin: 0, color: "var(--ink)" }}>
                                    {lead.userMessage || "—"}
                                  </p>
                                </div>

                                {lead.botReply && (
                                  <details className="faq-item">
                                    <summary style={{ padding: "0.6rem 0.9rem", fontSize: "0.86rem" }}>
                                      View AI Assistant Reply
                                    </summary>
                                    <div className="faq-body">
                                      <p className="pre-wrap" style={{ margin: 0, fontSize: "0.88rem" }}>
                                        {lead.botReply}
                                      </p>
                                    </div>
                                  </details>
                                )}

                                <form
                                  key={`${lead.id}-${lead.status}-${lead.adminNote}`}
                                  style={{ display: "grid", gap: "0.75rem" }}
                                  onSubmit={async (e) => {
                                    e.preventDefault();
                                    const fd = new FormData(e.currentTarget);
                                    await refresh(
                                      `/chat-leads/${lead.id}`,
                                      {
                                        status: String(fd.get("status") || lead.status),
                                        adminNote: String(fd.get("adminNote") || "").trim(),
                                      },
                                      "চ্যাটবট লিড আপডেট হয়েছে।",
                                    );
                                  }}
                                >
                                  <div className="grid-2">
                                    <div className="field">
                                      <label htmlFor={`cl-st-${lead.id}`}>Lead Status</label>
                                      <select
                                        id={`cl-st-${lead.id}`}
                                        name="status"
                                        defaultValue={lead.status}
                                      >
                                        {CHAT_LEAD_STATUS_OPTIONS.map((opt) => (
                                          <option key={opt.id} value={opt.id}>
                                            {opt.label}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                    <div className="field">
                                      <label htmlFor={`cl-note-${lead.id}`}>Admin Note</label>
                                      <input
                                        id={`cl-note-${lead.id}`}
                                        name="adminNote"
                                        maxLength={500}
                                        defaultValue={lead.adminNote || ""}
                                        placeholder="Follow-up note or callback status…"
                                      />
                                    </div>
                                  </div>

                                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", justifyContent: "space-between", alignItems: "center" }}>
                                    <span style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
                                      Session: <code>{lead.sessionId}</code>
                                    </span>
                                    <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                                      <button type="submit" className="btn btn-sm" disabled={busy}>
                                        Save Status
                                      </button>
                                      {confirmDeleteLeadId === lead.id ? (
                                        <>
                                          <button
                                            type="button"
                                            className="btn btn-dark btn-sm"
                                            disabled={busy}
                                            onClick={async () => {
                                              await refresh(
                                                `/chat-leads/${lead.id}/delete`,
                                                {},
                                                "চ্যাটবট রেকর্ড মুছে ফেলা হয়েছে।",
                                              );
                                              setConfirmDeleteLeadId(null);
                                            }}
                                          >
                                            Confirm Delete
                                          </button>
                                          <button
                                            type="button"
                                            className="btn btn-ghost btn-sm"
                                            onClick={() => setConfirmDeleteLeadId(null)}
                                          >
                                            Cancel
                                          </button>
                                        </>
                                      ) : (
                                        <button
                                          type="button"
                                          className="btn btn-outline btn-sm"
                                          disabled={busy}
                                          onClick={() => setConfirmDeleteLeadId(lead.id)}
                                        >
                                          Delete
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                </form>
                              </article>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 2: PLHIV Centres (BD) Full CMS */}
                  {adminTab === "plhiv" && (
                    <div style={{ display: "grid", gap: "1.4rem" }}>
                      <div className="card">
                        <div className="admin-toolbar">
                          <div>
                            <span className="badge badge-red">Bangladesh Directory CMS</span>
                            <h2 style={{ margin: "0.25rem 0 0", fontSize: "1.25rem" }}>
                              PLHIV &amp; ART Centres ({filteredPlhiv.length} / {plhivCentres.length})
                            </h2>
                          </div>
                          <div className="admin-toolbar-controls">
                            <input
                              type="search"
                              aria-label="Search PLHIV centres"
                              placeholder="Search centre, district, division…"
                              value={plhivSearch}
                              onChange={(e) => setPlhivSearch(e.target.value)}
                            />
                            <button
                              type="button"
                              className="btn btn-sm"
                              onClick={() => setShowCreatePlhiv((v) => !v)}
                            >
                              {showCreatePlhiv ? "✕ Close Add Form" : "+ Add PLHIV Centre"}
                            </button>
                          </div>
                        </div>

                        {showCreatePlhiv && (
                          <form
                            className="form-card"
                            style={{ marginBottom: "1.25rem" }}
                            onSubmit={async (e) => {
                              e.preventDefault();
                              const f = e.currentTarget;
                              const fd = new FormData(f);
                              const payload = {
                                ...Object.fromEntries(fd),
                                kind: "SERVICE",
                                countryApplicability: "bangladesh",
                                publishNow: fd.get("publishNow") === "on",
                              };
                              if (await refresh("/entries", payload, "নতুন PLHIV কেন্দ্র যুক্ত হয়েছে।")) {
                                f.reset();
                                setAdminDivision("");
                                setShowCreatePlhiv(false);
                              }
                            }}
                          >
                            <h3>Create New Bangladesh PLHIV / ART Centre Card</h3>
                            <div className="grid-2">
                              <div className="field">
                                <label htmlFor="adm-plhiv-en">Centre Name (English)</label>
                                <input id="adm-plhiv-en" name="en" required placeholder="e.g., Rangpur Medical College ART Centre" />
                              </div>
                              <div className="field">
                                <label htmlFor="adm-plhiv-bn">কেন্দ্রের নাম (বাংলা)</label>
                                <input id="adm-plhiv-bn" name="bn" required placeholder="যেমন: রংপুর মেডিকেল কলেজ ART কেন্দ্র" />
                              </div>
                              <div className="field">
                                <label htmlFor="adm-plhiv-cat">Centre Type</label>
                                <select id="adm-plhiv-cat" name="category" defaultValue="art-centre">
                                  {SERVICE_CATEGORIES.map((c) => (
                                    <option key={c.id} value={c.id}>{c.en} ({c.bn})</option>
                                  ))}
                                </select>
                              </div>
                              <div className="field">
                                <label htmlFor="adm-plhiv-div">Division (8 Divisions)</label>
                                <select
                                  id="adm-plhiv-div"
                                  name="division"
                                  required
                                  value={adminDivision}
                                  onChange={(e) => setAdminDivision(e.target.value)}
                                >
                                  <option value="">Select division…</option>
                                  {BD_DIVISIONS.map((d) => (
                                    <option key={d} value={d}>
                                      {BD_DIVISION_LABELS[d].en} ({BD_DIVISION_LABELS[d].bn})
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div className="field">
                                <label htmlFor="adm-plhiv-dist">District (64 Districts)</label>
                                <select id="adm-plhiv-dist" name="district" required defaultValue="">
                                  <option value="">Select district…</option>
                                  {(adminDivision && adminDivision in BD_DISTRICTS_BY_DIVISION
                                    ? [adminDivision as BdDivision]
                                    : BD_DIVISIONS
                                  ).map((div) => (
                                    <optgroup key={div} label={`${div} Division`}>
                                      {BD_DISTRICTS_BY_DIVISION[div].map((dist) => (
                                        <option key={dist.en} value={dist.en}>
                                          {dist.en} ({dist.bn})
                                        </option>
                                      ))}
                                    </optgroup>
                                  ))}
                                </select>
                              </div>
                              <div className="field">
                                <label htmlFor="adm-plhiv-addr">Address / Campus</label>
                                <input id="adm-plhiv-addr" name="address" placeholder="Hospital Road, District" />
                              </div>
                              <div className="field">
                                <label htmlFor="adm-plhiv-src">Official Source Organisation</label>
                                <input id="adm-plhiv-src" name="source" required defaultValue="AIDS/STD Programme (NASP) · DGHS" />
                              </div>
                              <div className="field">
                                <label htmlFor="adm-plhiv-url">Official Reference HTTPS URL</label>
                                <input
                                  id="adm-plhiv-url"
                                  name="url"
                                  type="url"
                                  required
                                  defaultValue="https://asp.portal.gov.bd/pages/static-pages/6922df0b933eb65569e1f75e"
                                />
                              </div>
                            </div>
                            <div className="grid-2">
                              <div className="field">
                                <label htmlFor="adm-plhiv-sumEn">Short Brief (English)</label>
                                <textarea id="adm-plhiv-sumEn" name="summaryEn" required maxLength={500} style={{ minHeight: "4.5rem" }} />
                              </div>
                              <div className="field">
                                <label htmlFor="adm-plhiv-sumBn">সংক্ষিপ্ত বিবরণ (বাংলা)</label>
                                <textarea id="adm-plhiv-sumBn" name="summaryBn" required maxLength={500} style={{ minHeight: "4.5rem" }} />
                              </div>
                            </div>
                            <div className="grid-2">
                              <div className="field">
                                <label htmlFor="adm-plhiv-bodyEn">Full Details (English)</label>
                                <textarea id="adm-plhiv-bodyEn" name="bodyEn" required maxLength={8000} />
                              </div>
                              <div className="field">
                                <label htmlFor="adm-plhiv-bodyBn">বিস্তারিত বিবরণ (বাংলা)</label>
                                <textarea id="adm-plhiv-bodyBn" name="bodyBn" required maxLength={8000} />
                              </div>
                            </div>
                            <label className="check-row">
                              <input type="checkbox" name="publishNow" defaultChecked />
                              <span>Publish immediately on PLHIV Hub &amp; Service Directory</span>
                            </label>
                            <div style={{ display: "flex", gap: "0.5rem" }}>
                              <button type="submit" className="btn btn-sm" disabled={busy}>
                                Save PLHIV Centre
                              </button>
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() => setShowCreatePlhiv(false)}
                              >
                                Cancel
                              </button>
                            </div>
                          </form>
                        )}

                        <div className="admin-table-wrap">
                          <table className="admin-table">
                            <thead>
                              <tr>
                                <th scope="col">Centre &amp; Source Link</th>
                                <th scope="col">Location</th>
                                <th scope="col">Status</th>
                                <th scope="col">Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {filteredPlhiv.map((item) => (
                                <tr key={item.id}>
                                  <td>
                                    <strong>{item.en}</strong>
                                    <div style={{ fontSize: "0.82rem", color: "var(--muted)" }}>{item.bn}</div>
                                    <a
                                      href={item.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      style={{ fontSize: "0.78rem" }}
                                    >
                                      {item.source} ↗
                                    </a>
                                  </td>
                                  <td>
                                    {formatDistrictDivision(item.district, item.division, "en") || "—"}
                                  </td>
                                  <td>
                                    <span className={item.published ? "badge badge-red" : "badge"}>
                                      {item.published ? "Published" : item.workflowStatus}
                                    </span>
                                  </td>
                                  <td>
                                    <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                                      <button
                                        type="button"
                                        className="btn btn-dark btn-sm"
                                        disabled={busy}
                                        onClick={() => openEntryEditor(item)}
                                      >
                                        Edit
                                      </button>
                                      <button
                                        type="button"
                                        className="btn btn-ghost btn-sm"
                                        disabled={busy}
                                        onClick={() =>
                                          void refresh(`/entries/${item.id}/review`, {
                                            publish: !item.published,
                                          })
                                        }
                                      >
                                        {item.published ? "Unpublish" : "Publish"}
                                      </button>
                                      {confirmDeleteEntryId === item.id ? (
                                        <>
                                          <button
                                            type="button"
                                            className="btn btn-sm"
                                            disabled={busy}
                                            onClick={async () => {
                                              await refresh(`/entries/${item.id}/delete`, {}, "কার্ডটি মুছে ফেলা হয়েছে।");
                                              setConfirmDeleteEntryId(null);
                                            }}
                                          >
                                            Confirm Delete
                                          </button>
                                          <button
                                            type="button"
                                            className="btn btn-ghost btn-sm"
                                            onClick={() => setConfirmDeleteEntryId(null)}
                                          >
                                            Cancel
                                          </button>
                                        </>
                                      ) : (
                                        <button
                                          type="button"
                                          className="btn btn-outline btn-sm"
                                          disabled={busy}
                                          onClick={() => setConfirmDeleteEntryId(item.id)}
                                        >
                                          Delete
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 3: News Portal (Blog) Full CMS */}
                  {adminTab === "news" && (
                    <div style={{ display: "grid", gap: "1.4rem" }}>
                      <div className="card">
                        <div className="admin-toolbar">
                          <div>
                            <span className="badge badge-dark">News Portal / Blog CMS</span>
                            <h2 style={{ margin: "0.25rem 0 0", fontSize: "1.25rem" }}>
                              News &amp; Blog Articles ({filteredNews.length} / {newsEntries.length})
                            </h2>
                          </div>
                          <div className="admin-toolbar-controls">
                            <input
                              type="search"
                              aria-label="Search news posts"
                              placeholder="Search headline or source…"
                              value={newsSearch}
                              onChange={(e) => setNewsSearch(e.target.value)}
                            />
                            <button
                              type="button"
                              className="btn btn-sm"
                              onClick={() => setShowCreateNews((v) => !v)}
                            >
                              {showCreateNews ? "✕ Close Add Form" : "+ Publish New Post"}
                            </button>
                          </div>
                        </div>

                        {showCreateNews && (
                          <form
                            className="form-card"
                            style={{ marginBottom: "1.25rem" }}
                            onSubmit={async (e) => {
                              e.preventDefault();
                              const f = e.currentTarget;
                              const fd = new FormData(f);
                              const payload = {
                                ...Object.fromEntries(fd),
                                kind: "NEWS",
                                imageUrl: newNewsImageUrl,
                                publishNow: fd.get("publishNow") === "on",
                              };
                              if (await refresh("/entries", payload, "নতুন নিউজ / ব্লগ পোস্ট যুক্ত হয়েছে।")) {
                                f.reset();
                                setNewNewsImageUrl("");
                                setShowCreateNews(false);
                              }
                            }}
                          >
                            <h3>Publish New News Portal / Blog Card</h3>
                            <div className="grid-2">
                              <div className="field">
                                <label htmlFor="adm-news-en">Headline (English)</label>
                                <input id="adm-news-en" name="en" required />
                              </div>
                              <div className="field">
                                <label htmlFor="adm-news-bn">শিরোনাম (বাংলা)</label>
                                <input id="adm-news-bn" name="bn" required />
                              </div>
                              <div className="field">
                                <label htmlFor="adm-news-cat">Category</label>
                                <select id="adm-news-cat" name="category" defaultValue="bangladesh-update">
                                  {NEWS_CATEGORIES.map((c) => (
                                    <option key={c.id} value={c.id}>{c.en} ({c.bn})</option>
                                  ))}
                                </select>
                              </div>
                              <div className="field">
                                <label htmlFor="adm-news-country">Scope</label>
                                <select id="adm-news-country" name="countryApplicability" defaultValue="bangladesh">
                                  <option value="bangladesh">Bangladesh</option>
                                  <option value="global">Global</option>
                                </select>
                              </div>
                              <div className="field">
                                <label htmlFor="adm-news-src">Source Organisation</label>
                                <input id="adm-news-src" name="source" required placeholder="UNAIDS / UNICEF / WHO / NASP" />
                              </div>
                              <div className="field">
                                <label htmlFor="adm-news-url">Source Reference HTTPS URL</label>
                                <input id="adm-news-url" name="url" type="url" required placeholder="https://www.unaids.org/..." />
                              </div>
                            </div>
                            <div className="grid-2">
                              <div className="field">
                                <label htmlFor="adm-news-sumEn">Card Short Brief (English)</label>
                                <textarea id="adm-news-sumEn" name="summaryEn" required maxLength={500} style={{ minHeight: "4.5rem" }} />
                              </div>
                              <div className="field">
                                <label htmlFor="adm-news-sumBn">কার্ড সংক্ষিপ্ত বিবরণ (বাংলা)</label>
                                <textarea id="adm-news-sumBn" name="summaryBn" required maxLength={500} style={{ minHeight: "4.5rem" }} />
                              </div>
                            </div>
                            <div className="grid-2">
                              <div className="field">
                                <label htmlFor="adm-news-bodyEn">Full Blog Body (English)</label>
                                <textarea id="adm-news-bodyEn" name="bodyEn" required maxLength={8000} />
                              </div>
                              <div className="field">
                                <label htmlFor="adm-news-bodyBn">সম্পূর্ণ ব্লগ লেখা (বাংলা)</label>
                                <textarea id="adm-news-bodyBn" name="bodyBn" required maxLength={8000} />
                              </div>
                            </div>
                            <div className="field">
                              <label htmlFor="adm-news-image">
                                Event Cover Photo (Optional — PNG, JPEG, or WebP up to 2.4 MB)
                              </label>
                              <div className="admin-image-upload-box">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={newNewsImageUrl || DEFAULT_NEWS_IMAGE}
                                  alt="News cover preview"
                                  className="admin-image-preview"
                                />
                                <div style={{ display: "grid", gap: "0.45rem", flex: 1, minWidth: 0 }}>
                                  <input
                                    id="adm-news-image"
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    disabled={uploadingImage || busy}
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      void handleImageFileUpload(file, setNewNewsImageUrl);
                                    }}
                                  />
                                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                                    <span className="badge">
                                      {uploadingImage
                                        ? "Uploading photo…"
                                        : newNewsImageUrl
                                          ? "Custom Event Image Ready"
                                          : "Using Default Event Image"}
                                    </span>
                                    {newNewsImageUrl && (
                                      <button
                                        type="button"
                                        className="btn btn-ghost btn-sm"
                                        onClick={() => setNewNewsImageUrl("")}
                                      >
                                        Reset to Default Image
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>

                            <label className="check-row">
                              <input type="checkbox" name="publishNow" defaultChecked />
                              <span>Publish immediately on News Portal &amp; Homepage</span>
                            </label>
                            <div style={{ display: "flex", gap: "0.5rem" }}>
                              <button type="submit" className="btn btn-sm" disabled={busy}>
                                Publish News / Blog Post
                              </button>
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() => setShowCreateNews(false)}
                              >
                                Cancel
                              </button>
                            </div>
                          </form>
                        )}

                        <div className="admin-table-wrap">
                          <table className="admin-table">
                            <thead>
                              <tr>
                                <th scope="col">Headline</th>
                                <th scope="col">Source &amp; Category</th>
                                <th scope="col">Status</th>
                                <th scope="col">Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {filteredNews.map((item) => (
                                <tr key={item.id}>
                                  <td>
                                    <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                      <img
                                        src={item.imageUrl || DEFAULT_NEWS_IMAGE}
                                        alt=""
                                        className="admin-news-thumb"
                                      />
                                      <div>
                                        <strong>{item.en}</strong>
                                        <div style={{ fontSize: "0.82rem", color: "var(--muted)" }}>{item.bn}</div>
                                      </div>
                                    </div>
                                  </td>
                                  <td>
                                    <div>{item.source}</div>
                                    {item.category && <span className="badge">{item.category}</span>}
                                  </td>
                                  <td>
                                    <span className={item.published ? "badge badge-red" : "badge"}>
                                      {item.published ? "Published" : item.workflowStatus}
                                    </span>
                                  </td>
                                  <td>
                                    <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                                      <button
                                        type="button"
                                        className="btn btn-dark btn-sm"
                                        disabled={busy}
                                        onClick={() => openEntryEditor(item)}
                                      >
                                        Edit
                                      </button>
                                      <Link
                                        href={`/news/${item.slug || item.id}`}
                                        className="btn btn-ghost btn-sm"
                                        target="_blank"
                                      >
                                        View ↗
                                      </Link>
                                      <button
                                        type="button"
                                        className="btn btn-ghost btn-sm"
                                        disabled={busy}
                                        onClick={() =>
                                          void refresh(`/entries/${item.id}/review`, {
                                            publish: !item.published,
                                          })
                                        }
                                      >
                                        {item.published ? "Unpublish" : "Publish"}
                                      </button>
                                      {confirmDeleteEntryId === item.id ? (
                                        <>
                                          <button
                                            type="button"
                                            className="btn btn-sm"
                                            disabled={busy}
                                            onClick={async () => {
                                              await refresh(`/entries/${item.id}/delete`, {}, "পোস্টটি মুছে ফেলা হয়েছে।");
                                              setConfirmDeleteEntryId(null);
                                            }}
                                          >
                                            Confirm Delete
                                          </button>
                                          <button
                                            type="button"
                                            className="btn btn-ghost btn-sm"
                                            onClick={() => setConfirmDeleteEntryId(null)}
                                          >
                                            Cancel
                                          </button>
                                        </>
                                      ) : (
                                        <button
                                          type="button"
                                          className="btn btn-outline btn-sm"
                                          disabled={busy}
                                          onClick={() => setConfirmDeleteEntryId(item.id)}
                                        >
                                          Delete
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 4: Knowledge, Global Orgs, Rights, FAQs & Opportunities Full CMS */}
                  {adminTab === "knowledge" && (
                    <div style={{ display: "grid", gap: "1.4rem" }}>
                      <div className="card">
                        <div className="admin-toolbar">
                          <div>
                            <span className="badge">Knowledge, Global Orgs, FAQs &amp; Rights CMS</span>
                            <h2 style={{ margin: "0.25rem 0 0", fontSize: "1.25rem" }}>
                              All Knowledge &amp; Resource Cards ({filteredKnowledge.length} / {knowledgeEntries.length})
                            </h2>
                          </div>
                          <div className="admin-toolbar-controls">
                            <input
                              type="search"
                              aria-label="Search knowledge records"
                              placeholder="Search title, type, org…"
                              value={knowledgeSearch}
                              onChange={(e) => setKnowledgeSearch(e.target.value)}
                            />
                            <button
                              type="button"
                              className="btn btn-sm"
                              onClick={() => setShowCreateKnowledge((v) => !v)}
                            >
                              {showCreateKnowledge ? "✕ Close Add Form" : "+ Add Card / Link"}
                            </button>
                          </div>
                        </div>

                        {showCreateKnowledge && (
                          <form
                            className="form-card"
                            style={{ marginBottom: "1.25rem" }}
                            onSubmit={async (e) => {
                              e.preventDefault();
                              const f = e.currentTarget;
                              const fd = new FormData(f);
                              const payload = {
                                ...Object.fromEntries(fd),
                                publishNow: fd.get("publishNow") === "on",
                              };
                              if (await refresh("/entries", payload, "নতুন কনটেন্ট কার্ড যুক্ত হয়েছে।")) {
                                f.reset();
                                setShowCreateKnowledge(false);
                              }
                            }}
                          >
                            <h3>Add Global Organization Brief, Knowledge Article, FAQ, Rights, or Opportunity</h3>
                            <div className="grid-2">
                              <div className="field">
                                <label htmlFor="adm-k-kind">Type</label>
                                <select id="adm-k-kind" name="kind" defaultValue="ARTICLE">
                                  {["ARTICLE", "RESOURCE", "FAQ", "RIGHTS", "TRAINING", "JOB", "INTERNSHIP", "SCHOLARSHIP"].map((k) => (
                                    <option key={k} value={k}>{k}</option>
                                  ))}
                                </select>
                              </div>
                              <div className="field">
                                <label htmlFor="adm-k-cat">Category Tag</label>
                                <select id="adm-k-cat" name="category" defaultValue="global-org">
                                  {KNOWLEDGE_CATEGORIES.map((c) => (
                                    <option key={c.id} value={c.id}>{c.label}</option>
                                  ))}
                                </select>
                              </div>
                              <div className="field">
                                <label htmlFor="adm-k-en">Title (English)</label>
                                <input id="adm-k-en" name="en" required />
                              </div>
                              <div className="field">
                                <label htmlFor="adm-k-bn">শিরোনাম (বাংলা)</label>
                                <input id="adm-k-bn" name="bn" required />
                              </div>
                              <div className="field">
                                <label htmlFor="adm-k-src">Source Organisation</label>
                                <input id="adm-k-src" name="source" required />
                              </div>
                              <div className="field">
                                <label htmlFor="adm-k-url">Reference HTTPS URL</label>
                                <input id="adm-k-url" name="url" type="url" required />
                              </div>
                            </div>
                            <div className="grid-2">
                              <div className="field">
                                <label htmlFor="adm-k-sumEn">Short Description (English)</label>
                                <textarea id="adm-k-sumEn" name="summaryEn" required maxLength={500} style={{ minHeight: "4.5rem" }} />
                              </div>
                              <div className="field">
                                <label htmlFor="adm-k-sumBn">সংক্ষিপ্ত বিবরণ (বাংলা)</label>
                                <textarea id="adm-k-sumBn" name="summaryBn" required maxLength={500} style={{ minHeight: "4.5rem" }} />
                              </div>
                            </div>
                            <div className="grid-2">
                              <div className="field">
                                <label htmlFor="adm-k-bodyEn">Full Text (English)</label>
                                <textarea id="adm-k-bodyEn" name="bodyEn" required maxLength={8000} />
                              </div>
                              <div className="field">
                                <label htmlFor="adm-k-bodyBn">সম্পূর্ণ বিবরণ (বাংলা)</label>
                                <textarea id="adm-k-bodyBn" name="bodyBn" required maxLength={8000} />
                              </div>
                            </div>
                            <label className="check-row">
                              <input type="checkbox" name="publishNow" defaultChecked />
                              <span>Publish immediately</span>
                            </label>
                            <div style={{ display: "flex", gap: "0.5rem" }}>
                              <button type="submit" className="btn btn-sm" disabled={busy}>
                                Save Record
                              </button>
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() => setShowCreateKnowledge(false)}
                              >
                                Cancel
                              </button>
                            </div>
                          </form>
                        )}

                        <div className="admin-table-wrap">
                          <table className="admin-table">
                            <thead>
                              <tr>
                                <th scope="col">Title &amp; Link</th>
                                <th scope="col">Type / Category</th>
                                <th scope="col">Status</th>
                                <th scope="col">Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {filteredKnowledge.map((item) => (
                                <tr key={item.id}>
                                  <td>
                                    <strong>{item.en}</strong>
                                    <div style={{ fontSize: "0.82rem", color: "var(--muted)" }}>{item.bn}</div>
                                    <a
                                      href={item.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      style={{ fontSize: "0.78rem" }}
                                    >
                                      {item.source} ↗
                                    </a>
                                  </td>
                                  <td>
                                    <div className="badge-row">
                                      <span className="badge badge-dark">{item.kind}</span>
                                      {item.category && <span className="badge">{item.category}</span>}
                                    </div>
                                  </td>
                                  <td>
                                    <span className={item.published ? "badge badge-red" : "badge"}>
                                      {item.published ? "Published" : item.workflowStatus}
                                    </span>
                                  </td>
                                  <td>
                                    <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                                      <button
                                        type="button"
                                        className="btn btn-dark btn-sm"
                                        disabled={busy}
                                        onClick={() => openEntryEditor(item)}
                                      >
                                        Edit
                                      </button>
                                      <button
                                        type="button"
                                        className="btn btn-ghost btn-sm"
                                        disabled={busy}
                                        onClick={() =>
                                          void refresh(`/entries/${item.id}/review`, {
                                            publish: !item.published,
                                          })
                                        }
                                      >
                                        {item.published ? "Unpublish" : "Publish"}
                                      </button>
                                      {confirmDeleteEntryId === item.id ? (
                                        <>
                                          <button
                                            type="button"
                                            className="btn btn-sm"
                                            disabled={busy}
                                            onClick={async () => {
                                              await refresh(`/entries/${item.id}/delete`, {}, "রেকর্ডটি মুছে ফেলা হয়েছে।");
                                              setConfirmDeleteEntryId(null);
                                            }}
                                          >
                                            Confirm Delete
                                          </button>
                                          <button
                                            type="button"
                                            className="btn btn-ghost btn-sm"
                                            onClick={() => setConfirmDeleteEntryId(null)}
                                          >
                                            Cancel
                                          </button>
                                        </>
                                      ) : (
                                        <button
                                          type="button"
                                          className="btn btn-outline btn-sm"
                                          disabled={busy}
                                          onClick={() => setConfirmDeleteEntryId(item.id)}
                                        >
                                          Delete
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 5: Registered Users CRUD (Update, Block/Unblock, Delete), Admin Security & Staff */}
                  {adminTab === "users" && (
                    <div style={{ display: "grid", gap: "1.4rem" }}>
                      {/* Registered Users Full CRUD Table */}
                      <div className="card">
                        <div className="admin-toolbar">
                          <div>
                            <div className="badge-row">
                              <span className="badge badge-red">Registered Users CRUD</span>
                              <span className="badge badge-active">Active: {activeCount}</span>
                              <span className="badge badge-blocked">Blocked: {blockedCount}</span>
                            </div>
                            <h2 style={{ margin: "0.3rem 0 0", fontSize: "1.25rem" }}>
                              Registered Users ({filteredUsers.length} / {registeredUsers.length})
                            </h2>
                          </div>
                          <div className="admin-toolbar-controls">
                            <select
                              aria-label="Filter user status"
                              value={userFilter}
                              onChange={(e) =>
                                setUserFilter(e.target.value as "all" | "active" | "blocked")
                              }
                            >
                              <option value="all">All Users</option>
                              <option value="active">Active Only</option>
                              <option value="blocked">Blocked Only</option>
                            </select>
                            <input
                              type="search"
                              aria-label="Search registered users"
                              placeholder="Search name or email…"
                              value={userSearch}
                              onChange={(e) => setUserSearch(e.target.value)}
                            />
                          </div>
                        </div>
                        <p style={{ fontSize: "0.88rem", color: "var(--muted)", marginTop: 0 }}>
                          Edit user details, reset a user&apos;s password, block/unblock access, or permanently delete an account. Private support messages and HIV status are never exposed here.
                        </p>

                        {filteredUsers.length === 0 ? (
                          <p style={{ color: "var(--muted)", margin: 0 }}>
                            {registeredUsers.length === 0
                              ? "No registered users yet. When visitors register via the Account modal, their details will appear here immediately."
                              : "No users match the current search or filter."}
                          </p>
                        ) : (
                          <div className="admin-table-wrap">
                            <table className="admin-table">
                              <thead>
                                <tr>
                                  <th scope="col">User</th>
                                  <th scope="col">Status</th>
                                  <th scope="col">Joined / Last Login</th>
                                  <th scope="col">Activity</th>
                                  <th scope="col">Actions (Update · Block · Delete)</th>
                                </tr>
                              </thead>
                              <tbody>
                                {filteredUsers.map((u) => (
                                  <tr key={u.id}>
                                    <td>
                                      <strong>{u.displayName}</strong>
                                      <div style={{ fontSize: "0.82rem", color: "var(--muted)" }}>{u.email}</div>
                                    </td>
                                    <td>
                                      <span className={u.blocked ? "badge badge-blocked" : "badge badge-active"}>
                                        {u.blocked ? "Blocked" : "Active"}
                                      </span>
                                      {u.blocked && u.blockedReason && (
                                        <div style={{ fontSize: "0.78rem", color: "var(--red-dark)", marginTop: "0.2rem" }}>
                                          {u.blockedReason}
                                        </div>
                                      )}
                                    </td>
                                    <td style={{ fontSize: "0.82rem" }}>
                                      <div>Joined: {new Date(u.createdAt).toLocaleDateString()}</div>
                                      <div style={{ color: "var(--muted)" }}>
                                        Last: {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : "—"}
                                      </div>
                                    </td>
                                    <td style={{ whiteSpace: "nowrap" }}>
                                      <span className="badge">{u.ticketCount} req</span>{" "}
                                      <span className="badge">{u.applicationCount} apps</span>
                                    </td>
                                    <td>
                                      <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                                        <button
                                          type="button"
                                          className="btn btn-dark btn-sm"
                                          disabled={busy}
                                          onClick={() => setEditingUser(u)}
                                        >
                                          Edit
                                        </button>
                                        {u.blocked ? (
                                          <button
                                            type="button"
                                            className="btn btn-ghost btn-sm"
                                            disabled={busy}
                                            onClick={() =>
                                              void refresh(
                                                `/members/${u.id}/block`,
                                                { blocked: false },
                                                "ব্যবহারকারীকে আনব্লক করা হয়েছে।",
                                              )
                                            }
                                          >
                                            Unblock
                                          </button>
                                        ) : (
                                          <button
                                            type="button"
                                            className="btn btn-ghost btn-sm"
                                            disabled={busy}
                                            onClick={() => {
                                              setBlockReason("");
                                              setBlockingUser(u);
                                            }}
                                          >
                                            Block
                                          </button>
                                        )}
                                        {confirmDeleteUserId === u.id ? (
                                          <>
                                            <button
                                              type="button"
                                              className="btn btn-sm"
                                              disabled={busy}
                                              onClick={async () => {
                                                await refresh(
                                                  `/members/${u.id}/delete`,
                                                  {},
                                                  "ব্যবহারকারীর অ্যাকাউন্ট মুছে ফেলা হয়েছে।",
                                                );
                                                setConfirmDeleteUserId(null);
                                              }}
                                            >
                                              Confirm Delete
                                            </button>
                                            <button
                                              type="button"
                                              className="btn btn-ghost btn-sm"
                                              onClick={() => setConfirmDeleteUserId(null)}
                                            >
                                              Cancel
                                            </button>
                                          </>
                                        ) : (
                                          <button
                                            type="button"
                                            className="btn btn-outline btn-sm"
                                            disabled={busy}
                                            onClick={() => setConfirmDeleteUserId(u.id)}
                                          >
                                            Delete
                                          </button>
                                        )}
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>

                      {/* Change My Admin Email & Password */}
                      <form
                        key={desk.email || "admin-creds"}
                        className="form-card"
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const f = e.currentTarget;
                          const fd = new FormData(f);
                          const payload = {
                            currentPassword: String(fd.get("currentPassword") || ""),
                            newEmail: String(fd.get("newEmail") || "").trim(),
                            newPassword: String(fd.get("newPassword") || ""),
                          };
                          if (
                            await refresh(
                              "/me/credentials",
                              payload,
                              "অ্যাডমিন ইমেইল / পাসওয়ার্ড সফলভাবে আপডেট হয়েছে।",
                            )
                          ) {
                            f.reset();
                          }
                        }}
                      >
                        <h2>Change My Admin Email &amp; Password</h2>
                        <p style={{ fontSize: "0.9rem", margin: 0 }}>
                          Update your own login email or password securely. Your current password is required to confirm changes.
                        </p>
                        <div className="grid-3">
                          <div className="field">
                            <label htmlFor="admin-cur-pass">Current Password</label>
                            <PasswordInput
                              id="admin-cur-pass"
                              name="currentPassword"
                              required
                              autoComplete="current-password"
                            />
                          </div>
                          <div className="field">
                            <label htmlFor="admin-new-email">New Email (optional)</label>
                            <input
                              id="admin-new-email"
                              name="newEmail"
                              type="email"
                              defaultValue={desk.email || ""}
                              placeholder="admin@hivcarebd.com"
                            />
                          </div>
                          <div className="field">
                            <label htmlFor="admin-new-pass">New Password (min 8 chars, optional)</label>
                            <PasswordInput
                              id="admin-new-pass"
                              name="newPassword"
                              minLength={8}
                              autoComplete="new-password"
                              placeholder="Leave blank to keep current"
                            />
                          </div>
                        </div>
                        <button type="submit" className="btn btn-sm" disabled={busy}>
                          Update My Email / Password
                        </button>
                      </form>

                      {/* Add New Staff Account */}
                      <form
                        className="form-card"
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const f = e.currentTarget;
                          const payload = Object.fromEntries(new FormData(f));
                          if (await refresh("/users", payload, "নতুন স্টাফ অ্যাকাউন্ট তৈরি হয়েছে।")) {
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
                            <PasswordInput
                              id="new-staff-pass"
                              name="password"
                              required
                              minLength={8}
                              autoComplete="new-password"
                            />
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

                      {/* Staff & Admin Accounts Table */}
                      <div className="card">
                        <h2>Staff &amp; Admin Accounts ({desk.staffUsers?.length ?? 0})</h2>
                        <div className="admin-table-wrap">
                          <table className="admin-table">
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
                                  <td><strong>{u.name}</strong></td>
                                  <td>{u.email || "— (Key-only)"}</td>
                                  <td><span className="badge badge-dark">{u.role}</span></td>
                                  <td>
                                    <span className={u.enabled ? "badge badge-active" : "badge badge-blocked"}>
                                      {u.enabled ? "Active" : "Disabled"}
                                    </span>
                                  </td>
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
                      </div>
                    </div>
                  )}

                  {/* MODAL 1: Full CMS Entry Editor (Edit ANY card, text, link, category, location) */}
                  <dialog
                    ref={editEntryDialogRef}
                    className="modal-dialog modal-wide"
                    aria-labelledby="cms-edit-title"
                    onClose={() => setEditingEntry(null)}
                    onClick={(e) => {
                      if (e.target === editEntryDialogRef.current) setEditingEntry(null);
                    }}
                  >
                    {editingEntry && (
                      <div className="modal-inner">
                        <div className="modal-header">
                          <div>
                            <span className="badge badge-red">Full CMS Editor · v{editingEntry.version}</span>
                            <h2 id="cms-edit-title" style={{ margin: "0.2rem 0 0", fontSize: "1.25rem" }}>
                              Edit Content Card &amp; Link
                            </h2>
                          </div>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => setEditingEntry(null)}
                          >
                            ✕ Close
                          </button>
                        </div>

                        <form
                          key={editingEntry.id}
                          style={{ display: "grid", gap: "0.95rem" }}
                          onSubmit={async (e) => {
                            e.preventDefault();
                            const fd = new FormData(e.currentTarget);
                            const payload = {
                              ...Object.fromEntries(fd),
                              imageUrl: editEntryImageUrl,
                              published: fd.get("published") === "on",
                            };
                            if (
                              await refresh(
                                `/entries/${editingEntry.id}/update`,
                                payload,
                                "কনটেন্ট কার্ড সফলভাবে আপডেট হয়েছে।",
                              )
                            ) {
                              setEditingEntry(null);
                            }
                          }}
                        >
                          <div className="grid-2">
                            <div className="field">
                              <label htmlFor="ed-kind">Content Type</label>
                              <select
                                id="ed-kind"
                                name="kind"
                                value={editEntryKind}
                                onChange={(e) => setEditEntryKind(e.target.value)}
                              >
                                {ALL_ENTRY_KINDS.map((k) => (
                                  <option key={k} value={k}>{k}</option>
                                ))}
                              </select>
                            </div>
                            <div className="field">
                              <label htmlFor="ed-cat">Category Tag</label>
                              <input
                                id="ed-cat"
                                name="category"
                                list="cms-category-list"
                                defaultValue={editingEntry.category || ""}
                                placeholder="e.g., art-centre, bangladesh-update, global-org"
                              />
                              <datalist id="cms-category-list">
                                {SERVICE_CATEGORIES.map((c) => (
                                  <option key={`svc-${c.id}`} value={c.id}>{c.en}</option>
                                ))}
                                {NEWS_CATEGORIES.map((c) => (
                                  <option key={`news-${c.id}`} value={c.id}>{c.en}</option>
                                ))}
                                {KNOWLEDGE_CATEGORIES.map((c) => (
                                  <option key={`know-${c.id}`} value={c.id}>{c.label}</option>
                                ))}
                              </datalist>
                            </div>
                            <div className="field">
                              <label htmlFor="ed-en">Title (English)</label>
                              <input id="ed-en" name="en" required defaultValue={editingEntry.en} />
                            </div>
                            <div className="field">
                              <label htmlFor="ed-bn">শিরোনাম (বাংলা)</label>
                              <input id="ed-bn" name="bn" required defaultValue={editingEntry.bn} />
                            </div>
                            <div className="field">
                              <label htmlFor="ed-source">Official Source Organisation</label>
                              <input id="ed-source" name="source" required defaultValue={editingEntry.source} />
                            </div>
                            <div className="field">
                              <label htmlFor="ed-url">Official HTTPS Link</label>
                              <input id="ed-url" name="url" type="url" required defaultValue={editingEntry.url} />
                            </div>
                            <div className="field">
                              <label htmlFor="ed-sourceTitle">Source Document / Page Title (optional)</label>
                              <input id="ed-sourceTitle" name="sourceTitle" defaultValue={editingEntry.sourceTitle || ""} />
                            </div>
                            <div className="field">
                              <label htmlFor="ed-scope">Scope</label>
                              <select
                                id="ed-scope"
                                name="countryApplicability"
                                defaultValue={editingEntry.countryApplicability || "bangladesh"}
                              >
                                <option value="bangladesh">Bangladesh</option>
                                <option value="global">Global</option>
                              </select>
                            </div>
                          </div>

                          {editEntryKind === "SERVICE" && (
                            <div className="grid-2">
                              <div className="field">
                                <label htmlFor="ed-div">Division (8 Divisions)</label>
                                <select
                                  id="ed-div"
                                  name="division"
                                  value={editEntryDiv}
                                  onChange={(e) => setEditEntryDiv(e.target.value)}
                                >
                                  <option value="">Select division…</option>
                                  {BD_DIVISIONS.map((d) => (
                                    <option key={d} value={d}>
                                      {BD_DIVISION_LABELS[d].en} ({BD_DIVISION_LABELS[d].bn})
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div className="field">
                                <label htmlFor="ed-dist">District (64 Districts)</label>
                                <select id="ed-dist" name="district" defaultValue={editingEntry.district || ""}>
                                  <option value="">Select district…</option>
                                  {(editEntryDiv && editEntryDiv in BD_DISTRICTS_BY_DIVISION
                                    ? [editEntryDiv as BdDivision]
                                    : BD_DIVISIONS
                                  ).map((div) => (
                                    <optgroup key={div} label={`${div} Division`}>
                                      {BD_DISTRICTS_BY_DIVISION[div].map((dist) => (
                                        <option key={dist.en} value={dist.en}>
                                          {dist.en} ({dist.bn})
                                        </option>
                                      ))}
                                    </optgroup>
                                  ))}
                                </select>
                              </div>
                              <div className="field">
                                <label htmlFor="ed-addr">Address / Campus</label>
                                <input id="ed-addr" name="address" defaultValue={editingEntry.address || ""} />
                              </div>
                              <div className="field">
                                <label htmlFor="ed-hours">Opening Hours</label>
                                <input id="ed-hours" name="openingHours" defaultValue={editingEntry.openingHours || ""} />
                              </div>
                              <div className="field">
                                <label htmlFor="ed-phone">Public Phone (optional)</label>
                                <input id="ed-phone" name="publicPhone" defaultValue={editingEntry.publicPhone || ""} />
                              </div>
                              <div className="field">
                                <label htmlFor="ed-elig">Eligibility / Service Notes</label>
                                <input id="ed-elig" name="eligibility" defaultValue={editingEntry.eligibility || ""} />
                              </div>
                            </div>
                          )}

                          <div className="grid-2">
                            <div className="field">
                              <label htmlFor="ed-sumEn">Card Short Brief (English)</label>
                              <textarea
                                id="ed-sumEn"
                                name="summaryEn"
                                maxLength={500}
                                style={{ minHeight: "4.5rem" }}
                                defaultValue={editingEntry.summaryEn || ""}
                              />
                            </div>
                            <div className="field">
                              <label htmlFor="ed-sumBn">কার্ড সংক্ষিপ্ত বিবরণ (বাংলা)</label>
                              <textarea
                                id="ed-sumBn"
                                name="summaryBn"
                                maxLength={500}
                                style={{ minHeight: "4.5rem" }}
                                defaultValue={editingEntry.summaryBn || ""}
                              />
                            </div>
                          </div>

                          <div className="grid-2">
                            <div className="field">
                              <label htmlFor="ed-bodyEn">Full Text / Body (English)</label>
                              <textarea
                                id="ed-bodyEn"
                                name="bodyEn"
                                required
                                maxLength={8000}
                                defaultValue={editingEntry.bodyEn}
                              />
                            </div>
                            <div className="field">
                              <label htmlFor="ed-bodyBn">সম্পূর্ণ লেখা (বাংলা)</label>
                              <textarea
                                id="ed-bodyBn"
                                name="bodyBn"
                                required
                                maxLength={8000}
                                defaultValue={editingEntry.bodyBn}
                              />
                            </div>
                          </div>

                          {editEntryKind === "NEWS" && (
                            <div className="field">
                              <label htmlFor="ed-news-image">
                                News Event Cover Image (leave empty to use default photo)
                              </label>
                              <div className="admin-image-upload-box">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={editEntryImageUrl || DEFAULT_NEWS_IMAGE}
                                  alt="News cover preview"
                                  className="admin-image-preview"
                                />
                                <div style={{ display: "grid", gap: "0.45rem", flex: 1, minWidth: 0 }}>
                                  <input
                                    id="ed-news-image"
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    disabled={uploadingImage || busy}
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      void handleImageFileUpload(file, setEditEntryImageUrl);
                                    }}
                                  />
                                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                                    <span className="badge">
                                      {uploadingImage
                                        ? "Uploading photo…"
                                        : editEntryImageUrl
                                          ? "Custom Event Image"
                                          : "Default Event Image"}
                                    </span>
                                    {editEntryImageUrl && (
                                      <button
                                        type="button"
                                        className="btn btn-ghost btn-sm"
                                        onClick={() => setEditEntryImageUrl("")}
                                      >
                                        Use Default Image
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                          <label className="check-row">
                            <input
                              type="checkbox"
                              name="published"
                              defaultChecked={editingEntry.published}
                            />
                            <span>Published (visible live on the public website)</span>
                          </label>

                          <div style={{ display: "flex", gap: "0.6rem", justifyContent: "flex-end" }}>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => setEditingEntry(null)}
                            >
                              Cancel
                            </button>
                            <button type="submit" className="btn btn-sm" disabled={busy}>
                              Save All Changes
                            </button>
                          </div>
                        </form>
                      </div>
                    )}
                  </dialog>

                  {/* MODAL 2: Edit Registered User (Update Name, Email, or Reset Password) */}
                  <dialog
                    ref={editUserDialogRef}
                    className="modal-dialog"
                    aria-labelledby="edit-user-title"
                    onClose={() => setEditingUser(null)}
                    onClick={(e) => {
                      if (e.target === editUserDialogRef.current) setEditingUser(null);
                    }}
                  >
                    {editingUser && (
                      <div className="modal-inner">
                        <div className="modal-header">
                          <div>
                            <span className="badge badge-dark">Update User</span>
                            <h2 id="edit-user-title" style={{ margin: "0.2rem 0 0", fontSize: "1.2rem" }}>
                              Edit Registered User
                            </h2>
                          </div>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => setEditingUser(null)}
                          >
                            ✕ Close
                          </button>
                        </div>

                        <form
                          key={editingUser.id}
                          style={{ display: "grid", gap: "0.9rem" }}
                          onSubmit={async (e) => {
                            e.preventDefault();
                            const fd = new FormData(e.currentTarget);
                            const payload = {
                              displayName: String(fd.get("displayName") || "").trim(),
                              email: String(fd.get("email") || "").trim(),
                              password: String(fd.get("password") || ""),
                            };
                            if (
                              await refresh(
                                `/members/${editingUser.id}/update`,
                                payload,
                                "ব্যবহারকারীর তথ্য সফলভাবে আপডেট হয়েছে।",
                              )
                            ) {
                              setEditingUser(null);
                            }
                          }}
                        >
                          <div className="field">
                            <label htmlFor="eu-name">Display Name</label>
                            <input
                              id="eu-name"
                              name="displayName"
                              required
                              maxLength={60}
                              defaultValue={editingUser.displayName}
                            />
                          </div>
                          <div className="field">
                            <label htmlFor="eu-email">Email Address</label>
                            <input
                              id="eu-email"
                              name="email"
                              type="email"
                              defaultValue={
                                editingUser.email.includes("@") ? editingUser.email : ""
                              }
                              placeholder="user@example.com"
                            />
                          </div>
                          <div className="field">
                            <label htmlFor="eu-pass">Reset Password (optional, min 8 chars)</label>
                            <PasswordInput
                              id="eu-pass"
                              name="password"
                              minLength={8}
                              autoComplete="new-password"
                              placeholder="Leave blank to keep existing password"
                            />
                          </div>
                          <div style={{ display: "flex", gap: "0.6rem", justifyContent: "flex-end" }}>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => setEditingUser(null)}
                            >
                              Cancel
                            </button>
                            <button type="submit" className="btn btn-sm" disabled={busy}>
                              Update User
                            </button>
                          </div>
                        </form>
                      </div>
                    )}
                  </dialog>

                  {/* MODAL 3: Block Registered User with Optional Reason */}
                  <dialog
                    ref={blockUserDialogRef}
                    className="modal-dialog"
                    aria-labelledby="block-user-title"
                    onClose={() => setBlockingUser(null)}
                    onClick={(e) => {
                      if (e.target === blockUserDialogRef.current) setBlockingUser(null);
                    }}
                  >
                    {blockingUser && (
                      <div className="modal-inner">
                        <div className="modal-header">
                          <div>
                            <span className="badge badge-red">Access Control</span>
                            <h2 id="block-user-title" style={{ margin: "0.2rem 0 0", fontSize: "1.2rem" }}>
                              Block Registered User
                            </h2>
                          </div>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => setBlockingUser(null)}
                          >
                            ✕ Close
                          </button>
                        </div>

                        <form
                          style={{ display: "grid", gap: "0.9rem" }}
                          onSubmit={async (e) => {
                            e.preventDefault();
                            if (
                              await refresh(
                                `/members/${blockingUser.id}/block`,
                                { blocked: true, reason: blockReason.trim() },
                                "ব্যবহারকারীকে সফলভাবে ব্লক করা হয়েছে।",
                              )
                            ) {
                              setBlockingUser(null);
                              setBlockReason("");
                            }
                          }}
                        >
                          <p style={{ margin: 0, fontSize: "0.92rem" }}>
                            Blocking <strong>{blockingUser.displayName}</strong> ({blockingUser.email}) immediately terminates their active session and prevents sign-in until unblocked.
                          </p>
                          <div className="field">
                            <label htmlFor="blk-reason">Reason (optional, visible to admins only)</label>
                            <input
                              id="blk-reason"
                              maxLength={200}
                              value={blockReason}
                              onChange={(e) => setBlockReason(e.target.value)}
                              placeholder="e.g., Policy violation or spam activity"
                            />
                          </div>
                          <div style={{ display: "flex", gap: "0.6rem", justifyContent: "flex-end" }}>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => setBlockingUser(null)}
                            >
                              Cancel
                            </button>
                            <button type="submit" className="btn btn-sm" disabled={busy}>
                              Confirm Block User
                            </button>
                          </div>
                        </form>
                      </div>
                    )}
                  </dialog>
                </div>
              );
            })()}
          </div>
        )}
      </main>

      <footer className="admin-powered-footer">
        <div className="wrap admin-powered-footer-inner">
          <span style={{ color: "#c2b8bb", fontSize: "0.84rem" }}>
            © {new Date().getFullYear()} <strong style={{ color: "#ffffff" }}>HIV Care BD</strong> · Admin Control Panel
          </span>
          <span className="footer-powered-by">
            <span>Powered by</span>
            <a
              href="https://www.tactsoftltd.com"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-tactsoft-link"
              aria-label="Tactsoft Limited"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hiv/logos/tactsoft-logo.png"
                alt="Tactsoft"
                className="footer-tactsoft-logo"
              />
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
