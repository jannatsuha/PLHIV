"use client";

import { useEffect, useState } from "react";
import {
  CASE_STATE_LABELS,
  formatBdDate,
  type Lang,
  type PublicEntry,
} from "@/lib/portal-data";

export default function SupportWorkspace({
  lang,
  defaultCategory = "peer",
  mode = "support",
}: {
  lang: Lang;
  defaultCategory?: string;
  mode?: "support" | "contact";
}) {
  const bn = lang === "bn";
  const t = (b: string, e: string) => (bn ? b : e);

  const [availability, setAvailability] = useState<{
    staffed: boolean;
    hours: string | null;
  } | null>(null);
  const [providers, setProviders] = useState<PublicEntry[]>([]);

  useEffect(() => {
    const c = new AbortController();
    fetch("/gateway/availability", { signal: c.signal, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then(setAvailability)
      .catch(() => {});
    fetch("/gateway/services", { signal: c.signal, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : []))
      .then((rows: unknown) => {
        if (Array.isArray(rows)) setProviders(rows as PublicEntry[]);
      })
      .catch(() => {});
    return () => c.abort();
  }, []);

  const [category, setCategory] = useState(
    mode === "contact" ? "contact" : defaultCategory,
  );
  const [contactDetails, setContactDetails] = useState("");
  const [message, setMessage] = useState("");
  const [memberKey, setMemberKey] = useState("");
  const [partnerId, setPartnerId] = useState("");
  const [share, setShare] = useState(false);
  const [contactConsent, setContactConsent] = useState(false);
  const [consent, setConsent] = useState(false);
  const [websiteHp, setWebsiteHp] = useState("");
  const [busy, setBusy] = useState(false);
  const [issuedKey, setIssuedKey] = useState("");
  const [submitResult, setSubmitResult] = useState("");

  // Existing request status & withdrawal
  const [lookupKey, setLookupKey] = useState("");
  const [lookupBusy, setLookupBusy] = useState(false);
  const [lookupData, setLookupData] = useState<{
    category: string;
    status: string;
    reply: string | null;
    followUpDueAt: string | null;
    expiresAt: string;
  } | null>(null);
  const [lookupMsg, setLookupMsg] = useState("");
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);

  const categories: Record<string, string> =
    mode === "contact"
      ? {
          contact: t("সাধারণ যোগাযোগ", "General contact"),
          correction: t("তথ্য সংশোধনের রিপোর্ট", "Report incorrect information"),
        }
      : {
          peer: t("সহযাত্রী সহায়তা (Peer Support)", "Peer support"),
          counselling: t("কাউন্সেলিং সহায়তা", "Counselling support"),
          referral: t("রেফারেল সম্পর্কে জানতে চাই", "Medical / service referral enquiry"),
          legal: t("আইনি সহায়তা ও অধিকার", "Legal & rights support"),
          career: t("ক্যারিয়ার ও দক্ষতা নির্দেশনা", "Career guidance"),
          correction: t("ভুল তথ্য সংশোধন", "Report incorrect information"),
          contact: t("সাধারণ যোগাযোগ", "General contact"),
        };

  async function submitTicket(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setSubmitResult("");
    setIssuedKey("");
    try {
      const idempotencyKey =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : String(Date.now());
      const combinedMessage = [
        contactDetails.trim() ? `Contact Details: ${contactDetails.trim()}` : "",
        message.trim(),
      ]
        .filter(Boolean)
        .join("\n\n")
        .slice(0, 1000);
      const r = await fetch("/gateway/tickets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify({
          category,
          language: lang,
          consent,
          contactConsent: contactConsent || Boolean(contactDetails.trim()),
          message: combinedMessage,
          memberKey: memberKey.trim() || undefined,
          partnerId: category === "referral" && partnerId ? partnerId : undefined,
          share: category === "referral" && partnerId ? share : false,
          website: websiteHp,
        }),
      });
      if (!r.ok) {
        const err = (await r.json().catch(() => null)) as { message?: string } | null;
        throw new Error(err?.message || String(r.status));
      }
      const d = (await r.json()) as { key: string; expiresAt: string };
      setIssuedKey(d.key);
      setLookupKey(d.key);
      setContactDetails("");
      setMessage("");
      setPartnerId("");
      setShare(false);
      setContactConsent(false);
      setConsent(false);
      setSubmitResult(
        t(
          "আপনার গোপনীয় অনুরোধ গৃহীত হয়েছে। উত্তর দেখতে নিচের গোপন কোডটি নিরাপদে সংরক্ষণ করুন।",
          "Your confidential request has been received. Save the private code below to check for a staff response.",
        ),
      );
    } catch (err) {
      const m = err instanceof Error ? err.message : "";
      setSubmitResult(
        m.includes("not staffed")
          ? t(
              "বর্তমানে সাপোর্ট কর্মী নিযুক্ত না থাকায় নতুন অনুরোধ গ্রহণ বন্ধ রয়েছে।",
              "New support intake is currently closed until staff are provisioned.",
            )
          : t(
              "অনুরোধ জমা দেওয়া যায়নি। সম্মতি ও তথ্য যাচাই করে আবার চেষ্টা করুন।",
              "Could not submit request. Please check your consent and try again.",
            ),
      );
    } finally {
      setBusy(false);
    }
  }

  async function checkStatus(e: React.FormEvent) {
    e.preventDefault();
    setLookupBusy(true);
    setLookupMsg("");
    setLookupData(null);
    try {
      const r = await fetch("/gateway/tickets/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: lookupKey.trim() }),
      });
      if (!r.ok) throw new Error(String(r.status));
      const d = (await r.json()) as {
        category: string;
        status: string;
        reply: string | null;
        followUpDueAt: string | null;
        expiresAt: string;
      };
      setLookupData(d);
    } catch {
      setLookupMsg(
        t(
          "এই কোডের কোনো সক্রিয় অনুরোধ পাওয়া যায়নি বা ৩০ দিনের মেয়াদ শেষ হয়েছে।",
          "No active request found for this code, or the 30-day retention period has expired.",
        ),
      );
    } finally {
      setLookupBusy(false);
    }
  }

  async function withdrawTicket() {
    setLookupBusy(true);
    setLookupMsg("");
    try {
      const r = await fetch("/gateway/tickets/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: lookupKey.trim() }),
      });
      if (!r.ok) throw new Error();
      setLookupData(null);
      setLookupKey("");
      setIssuedKey("");
      setConfirmWithdraw(false);
      setLookupMsg(
        t(
          "আপনার অনুরোধ, বার্তা ও সম্মতি স্থায়ীভাবে প্রত্যাহার ও মুছে দেওয়া হয়েছে।",
          "Your request, message, and consent have been permanently withdrawn and deleted.",
        ),
      );
    } catch {
      setLookupMsg(
        t("অনুরোধ প্রত্যাহার করা যায়নি। কোড যাচাই করুন।", "Could not withdraw request. Please verify your code."),
      );
    } finally {
      setLookupBusy(false);
    }
  }

  return (
    <div className="grid-2" style={{ alignItems: "start" }}>
      {/* Submit New Confidential Request */}
      <form className="form-card" onSubmit={submitTicket} aria-labelledby="new-req-title">
        <div>
          <h2 id="new-req-title">
            {mode === "contact"
              ? t("যোগাযোগ বা ভুল তথ্য জানান", "Send a Message or Correction")
              : t("নতুন গোপনীয় সহায়তার অনুরোধ", "Open a Confidential Request")}
          </h2>
          <p style={{ fontSize: "0.92rem", marginBottom: "0.5rem" }}>
            {t(
              "আপনি চাইলে সম্পূর্ণ বেনামি থাকতে পারেন অথবা প্রয়োজনে আপনার যোগাযোগের তথ্য দিতে পারেন। আপনার বার্তা সার্ভারে এনক্রিপ্ট (AES-256-GCM) করে সুরক্ষিত রাখা হয় এবং কখনোই পাবলিক করা হয় না।",
              "You may stay completely anonymous or optionally include your contact details if you want follow-up. Your message is encrypted at rest (AES-256-GCM) and never made public.",
            )}
          </p>
          <div className="notice-box" role="status" style={{ padding: "0.85rem 1rem" }}>
            <span>
              <strong>{t("সাপোর্ট চালু আছে:", "Support intake open:")}</strong>{" "}
              {availability?.hours || "Sun–Thu 09:00–17:00 BST"}
            </span>
          </div>
        </div>

        {/* Honeypot anti-spam field hidden from assistive tech */}
        <div
          aria-hidden="true"
          style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", overflow: "hidden" }}
        >
          <label htmlFor="hp-website">Website</label>
          <input
            id="hp-website"
            tabIndex={-1}
            autoComplete="off"
            value={websiteHp}
            onChange={(e) => setWebsiteHp(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="ticket-cat">{t("অনুরোধের ধরন", "Request category")}</label>
          <select
            id="ticket-cat"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {Object.entries(categories).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="ticket-contact">
            {t(
              "আপনার নাম / ফোন বা ইমেইল (ঐচ্ছিক — বেনামি থাকতে চাইলে খালি রাখুন)",
              "Your name, phone, or email (optional — leave blank to stay anonymous)",
            )}
          </label>
          <input
            id="ticket-contact"
            type="text"
            maxLength={200}
            value={contactDetails}
            onChange={(e) => setContactDetails(e.target.value)}
            placeholder={t("যেমন: নাম, 01XXXXXXXXX অথবা email@example.com", "e.g., Name, 01XXXXXXXXX or email@example.com")}
          />
        </div>

        <div className="field">
          <label htmlFor="ticket-msg">
            {t("আপনার বার্তা (ঐচ্ছিক, সর্বোচ্চ ১০০০ অক্ষর)", "Your message (optional, max 1000 chars)")}
          </label>
          <p id="ticket-msg-hint" className="field-hint">
            {t(
              "কোনো মেডিকেল রিপোর্ট, প্রেসক্রিপশন বা জাতীয় পরিচয়পত্রের নম্বর লিখবেন না।",
              "Do not paste medical test reports, prescriptions, or national ID numbers.",
            )}
          </p>
          <textarea
            id="ticket-msg"
            aria-describedby="ticket-msg-hint"
            maxLength={1000}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>

        {category === "referral" && providers.length > 0 && (
          <fieldset
            style={{
              border: "1px solid var(--line)",
              borderRadius: "var(--radius-sm)",
              padding: "1rem",
              display: "grid",
              gap: "0.75rem",
            }}
          >
            <legend style={{ fontWeight: 700, paddingInline: "0.4rem" }}>
              {t("নির্দিষ্ট প্রতিষ্ঠানে রেফারেল (ঐচ্ছিক)", "Named Partner Referral (Optional)")}
            </legend>
            <div className="field">
              <label htmlFor="ticket-partner">
                {t("যাচাইকৃত প্রতিষ্ঠান নির্বাচন করুন", "Select verified organisation")}
              </label>
              <select
                id="ticket-partner"
                value={partnerId}
                onChange={(e) => {
                  setPartnerId(e.target.value);
                  setShare(false);
                }}
              >
                <option value="">
                  {t("আগে কর্মীর পরামর্শ চাই (কোনো প্রতিষ্ঠানে নয়)", "Ask staff first (do not share externally)")}
                </option>
                {providers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {bn ? p.bn : p.en} {p.district ? `(${p.district})` : ""}
                  </option>
                ))}
              </select>
            </div>
            {partnerId && (
              <label className="check-row">
                <input
                  type="checkbox"
                  required
                  checked={share}
                  onChange={(e) => setShare(e.target.checked)}
                />
                <span>
                  {t(
                    "আমি নির্দিষ্টভাবে নির্বাচিত প্রতিষ্ঠানে আমার অনুরোধ ও বার্তা অনুমোদিত কর্মীর মাধ্যমে হস্তান্তরের আলাদা সম্মতি দিচ্ছি।",
                    "I give separate, explicit consent for authorised staff to share my request and message with the selected organisation.",
                  )}
                </span>
              </label>
            )}
          </fieldset>
        )}

        <div className="field">
          <label htmlFor="ticket-member-key">
            {t("ঐচ্ছিক অ্যাকাউন্ট কী (যদি যুক্ত করতে চান)", "Optional account key (to link to your history)")}
          </label>
          <input
            id="ticket-member-key"
            type="text"
            autoComplete="off"
            spellCheck={false}
            value={memberKey}
            onChange={(e) => setMemberKey(e.target.value)}
            placeholder={t("খালি রাখলে সম্পূর্ণ বেনামি থাকবে", "Leave blank to stay fully anonymous")}
          />
        </div>

        <label className="check-row">
          <input
            type="checkbox"
            checked={contactConsent}
            onChange={(e) => setContactConsent(e.target.checked)}
          />
          <span>
            {t(
              "(ঐচ্ছিক) আমি আমার বার্তায় উল্লেখিত যোগাযোগের মাধ্যমে ফলো-আপ গ্রহণে সম্মত।",
              "(Optional) I consent to follow-up via any contact preference I choose to mention in my message.",
            )}
          </span>
        </label>

        <label className="check-row">
          <input
            type="checkbox"
            required
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
          />
          <span>
            {t(
              "আমি আমার অনুরোধের ধরন, এনক্রিপ্ট করা বার্তা ও উত্তর ৩০ দিন সংরক্ষণ এবং অনুমোদিত সাপোর্ট কর্মীর দেখার সম্মতি দিচ্ছি। এটি কোনো বাহ্যিক প্রতিষ্ঠানে তথ্য পাঠানোর সম্মতি নয়।",
              "I consent to storing my request category, encrypted message, and reply for 30 days for authorised support staff only. This does not authorise external sharing.",
            )}
          </span>
        </label>

        <button
          type="submit"
          className="btn"
          disabled={busy}
        >
          {busy
            ? t("পাঠানো হচ্ছে…", "Submitting…")
            : t("গোপনীয় অনুরোধ পাঠান", "Submit confidential request")}
        </button>

        {issuedKey && (
          <div>
            <strong style={{ display: "block", marginBottom: "0.35rem" }}>
              {t("আপনার গোপন রেফারেন্স কোড (সংরক্ষণ করুন)", "Your private reference code (save securely)")}
            </strong>
            <div className="code-box">{issuedKey}</div>
          </div>
        )}

        {submitResult && (
          <p role="status" aria-live="polite" style={{ fontWeight: 650, margin: 0 }}>
            {submitResult}
          </p>
        )}
      </form>

      {/* Check Existing Request Status & Withdraw Consent */}
      <div className="form-card">
        <div>
          <h2>{t("আগের অনুরোধের অবস্থা ও উত্তর দেখুন", "Check Existing Request & Reply")}</h2>
          <p style={{ fontSize: "0.92rem" }}>
            {t(
              "অনুরোধ জমা দেওয়ার সময় পাওয়া গোপন কোডটি দিয়ে বর্তমান অবস্থা, কর্মীর উত্তর ও ফলো-আপ তারিখ দেখুন অথবা যেকোনো সময় সম্মতি প্রত্যাহার করে তথ্য মুছে দিন।",
              "Enter the private code you received to view your status, staff reply, and follow-up date, or withdraw consent and permanently delete your request at any time.",
            )}
          </p>
        </div>

        <form onSubmit={checkStatus} style={{ display: "grid", gap: "0.9rem" }}>
          <div className="field">
            <label htmlFor="lookup-key">
              {t("গোপন রেফারেন্স কোড", "Private reference code")}
            </label>
            <input
              id="lookup-key"
              type="text"
              required
              autoComplete="off"
              spellCheck={false}
              value={lookupKey}
              onChange={(e) => {
                setLookupKey(e.target.value);
                setConfirmWithdraw(false);
              }}
            />
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem" }}>
            <button type="submit" className="btn" disabled={lookupBusy}>
              {t("অবস্থা ও উত্তর দেখুন", "Check status")}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              disabled={lookupBusy || !lookupKey.trim()}
              onClick={() =>
                confirmWithdraw ? void withdrawTicket() : setConfirmWithdraw(true)
              }
            >
              {confirmWithdraw
                ? t("হ্যাঁ, স্থায়ীভাবে মুছে দিন", "Confirm permanent deletion")
                : t("সম্মতি প্রত্যাহার ও মুছুন", "Withdraw & delete")}
            </button>
          </div>
        </form>

        {lookupMsg && (
          <p role="status" aria-live="polite" style={{ fontWeight: 650, margin: 0 }}>
            {lookupMsg}
          </p>
        )}

        {lookupData && (
          <div className="notice-box" aria-live="polite">
            <div className="badge-row" style={{ marginBottom: "0.5rem" }}>
              <span className="badge badge-dark">
                {CASE_STATE_LABELS[lookupData.status]?.[lang] || lookupData.status}
              </span>
              <span className="badge">{lookupData.category}</span>
            </div>
            <p className="pre-wrap" style={{ marginBottom: "0.5rem" }}>
              <strong>{t("কর্মীর উত্তর:", "Staff response:")}</strong>{" "}
              {lookupData.reply ||
                t("এখনো কোনো উত্তর যোগ করা হয়নি।", "No staff reply yet.")}
            </p>
            {lookupData.followUpDueAt && (
              <p style={{ fontSize: "0.88rem", marginBottom: "0.35rem" }}>
                <strong>{t("পরবর্তী ফলো-আপ:", "Follow-up date:")}</strong>{" "}
                {formatBdDate(lookupData.followUpDueAt, lang)}
              </p>
            )}
            <p style={{ fontSize: "0.84rem", marginBottom: 0 }}>
              {t("স্বয়ংক্রিয়ভাবে মুছে যাওয়ার তারিখ:", "Auto-deletion date:")}{" "}
              {formatBdDate(lookupData.expiresAt, lang)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
