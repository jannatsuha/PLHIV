"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import {
  APPLICATION_STATE_LABELS,
  CASE_STATE_LABELS,
  type Lang,
  localePath,
} from "@/lib/portal-data";

type MemberHistory = {
  displayName: string | null;
  tickets: Array<{ category: string; status: string; createdAt: string }>;
  applications: Array<{
    status: string;
    createdAt: string;
    opportunity: { bn: string; en: string; kind: string };
  }>;
};

// The AI replies in Markdown; show it as clean text with real bold and bullets.
function formatChatText(text: string) {
  const cleaned = text
    .replace(/^[ \t]{0,3}#{1,6}[ \t]+/gm, "")
    .replace(/^([ \t]*)[*+-][ \t]+/gm, "$1• ")
    .replace(/\*{3}(.+?)\*{3}/g, "**$1**");
  const plain = (part: string) =>
    part.replace(/\*\*/g, "").replace(/\*([^*\s][^*\n]*?)\*/g, "$1");
  return cleaned
    .split(/\*\*(.+?)\*\*/g)
    .map((part, i) =>
      i % 2 === 1 ? <strong key={i}>{plain(part)}</strong> : plain(part),
    );
}

export default function SiteShell({
  lang,
  children,
}: {
  lang: Lang;
  children: React.ReactNode;
}) {
  const bn = lang === "bn";
  const t = (b: string, e: string) => (bn ? b : e);
  const pathname = usePathname() || (bn ? "/bn" : "/");
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [showTopBtn, setShowTopBtn] = useState(false);
  const drawerId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [chatOpen, setChatOpen] = useState(false);

  // rAF-throttled scroll handler for 60fps smooth header reveal & floating Top button
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = window.scrollY;
        setShowTopBtn(y > 260);
        if (y <= 72) {
          setHeaderHidden(false);
        } else if (y - lastY > 10 && !menuOpen) {
          setHeaderHidden(true);
        } else if (lastY - y > 8) {
          setHeaderHidden(false);
        }
        lastY = y;
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [menuOpen]);

  const isHomePage = pathname === "/" || pathname === "/bn" || pathname === "/en";

  function handleSmartBack() {
    if (
      typeof window !== "undefined" &&
      document.referrer &&
      document.referrer.startsWith(window.location.origin) &&
      window.history.length > 1
    ) {
      router.back();
    } else {
      router.push(localePath(lang, "/"));
    }
  }

  // Close left drawer on Escape and lock body scroll while drawer is open
  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  // Live AI Chat modal state (n8n webhook via /gateway/assistant; sessionId stays memory-only)
  const [aiEnabled, setAiEnabled] = useState<boolean | null>(null);
  const [chatInput, setChatInput] = useState("");
  const [chatBusy, setChatBusy] = useState(false);
  const [chatMessages, setChatMessages] = useState<
    Array<{ role: "user" | "assistant"; text: string; sources?: string[] }>
  >([]);
  const chatSessionIdRef = useRef<string>("");
  const chatFeedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/gateway/assistant", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { enabled: false }))
      .then((d: { enabled?: boolean }) => setAiEnabled(d.enabled === true))
      .catch(() => setAiEnabled(false));
  }, []);

  useEffect(() => {
    const feed = chatFeedRef.current;
    if (feed) {
      feed.scrollTop = feed.scrollHeight;
    }
  }, [chatMessages, chatBusy]);

  function safeHostname(url: string) {
    try {
      return new URL(url).hostname;
    } catch {
      return url;
    }
  }

  useEffect(() => {
    if (!chatOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setChatOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [chatOpen]);

  function openChatModal() {
    setMenuOpen(false);
    if (dialogRef.current?.open) {
      dialogRef.current.close();
    }
    setChatOpen(true);
    if (aiEnabled === null) {
      fetch("/gateway/assistant", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : { enabled: false }))
        .then((d: { enabled?: boolean }) => setAiEnabled(d.enabled === true))
        .catch(() => setAiEnabled(false));
    }
  }

  async function sendChatMessage(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    setChatMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setChatInput("");

    if (!aiEnabled) {
      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: bn
            ? "AI চ্যাটবট API এখনো সংযুক্ত হয়নি। আপনার AI টিম থেকে AI_ENDPOINT ও AI_SERVICE_KEY পেলে apps/api/.env-এ বসালেই এটি সরাসরি উত্তর দেবে। এর মধ্যে আপনি জ্ঞানকেন্দ্র পড়তে বা মানব সহায়তার অনুরোধ করতে পারেন।"
            : "The external AI service is not connected yet. Once AI_ENDPOINT and AI_SERVICE_KEY are added in apps/api/.env, this chat will answer directly from approved sources. Meanwhile, please browse the Knowledge Centre or request Private Human Support.",
        },
      ]);
      return;
    }

    setChatBusy(true);
    if (!chatSessionIdRef.current) {
      chatSessionIdRef.current =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? "hiv-" + crypto.randomUUID().replaceAll("-", "").slice(0, 24)
          : "hiv-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    }
    try {
      const r = await fetch("/gateway/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          language: lang,
          consent: true,
          sessionId: chatSessionIdRef.current,
        }),
      });
      if (!r.ok) throw new Error();
      const d = (await r.json()) as { answer: string; sources?: string[]; sessionId?: string };
      if (d.sessionId) chatSessionIdRef.current = d.sessionId;
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", text: d.answer, sources: d.sources ?? [] },
      ]);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: bn
            ? "এই মুহূর্তে AI সার্ভার থেকে উত্তর পাওয়া যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন অথবা জ্ঞানকেন্দ্র / মানব সহায়তা দেখুন।"
            : "Could not reach the AI assistant right now. Please try again in a moment, or check the Knowledge Centre / Human Support.",
        },
      ]);
    } finally {
      setChatBusy(false);
    }
  }

  // Sync <html lang> accurately on client navigation & record anonymous aggregate page visit
  useEffect(() => {
    document.documentElement.lang = lang;
    fetch("/gateway/analytics/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ route: pathname, lang }),
      keepalive: true,
    }).catch(() => {});
  }, [lang, pathname]);

  // Compute task-preserving alternate-language URL (English is default at /, Bangla is at /bn)
  const alternateHref = (() => {
    if (bn) {
      const stripped = pathname.replace(/^\/bn(?=\/|$)/, "");
      return stripped || "/";
    }
    const strippedEn = pathname.replace(/^\/en(?=\/|$)/, "");
    const clean = strippedEn || "/";
    return clean === "/" ? "/bn" : `/bn${clean}`;
  })();

  const navItems = [
    { path: "/", bn: "হোম", en: "Home" },
    { path: "/plhiv", bn: "PLHIV", en: "PLHIV" },
    { path: "/news", bn: "নিউজ ও ব্লগ", en: "News" },
    { path: "/knowledge", bn: "জ্ঞানকেন্দ্র", en: "Knowledge" },
    { path: "/support", bn: "সহায়তা", en: "Support" },
    { path: "/rights", bn: "অধিকার", en: "Rights" },
    { path: "/services", bn: "সেবা খুঁজুন", en: "Services" },
    { path: "/opportunities", bn: "দক্ষতা ও কাজ", en: "Skills & Jobs" },
    { path: "/faq", bn: "প্রশ্নোত্তর", en: "FAQ" },
    { path: "/about", bn: "পরিচিতি", en: "About" },
    { path: "/contact", bn: "যোগাযোগ", en: "Contact" },
  ];

  const isCurrent = (itemPath: string) => {
    const target = localePath(lang, itemPath);
    if (itemPath === "/") return pathname === target;
    return pathname === target || pathname.startsWith(`${target}/`);
  };

  // Optional account modal state (Email + Password, memory only — never localStorage)
  const [tab, setTab] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [sessionToken, setSessionToken] = useState("");
  const [loggedUser, setLoggedUser] = useState<{
    displayName: string | null;
    email: string | null;
  } | null>(null);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [accountMsg, setAccountMsg] = useState("");
  const [history, setHistory] = useState<MemberHistory | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  function openAccountModal(initialTab: "login" | "register") {
    setTab(initialTab);
    setMenuOpen(false);
    setAccountMsg("");
    setConfirmDelete(false);
    setChatOpen(false);
    const el = dialogRef.current;
    if (el && !el.open) {
      if (typeof el.showModal === "function") {
        el.showModal();
      } else {
        el.setAttribute("open", "");
      }
    }
  }

  async function loadMemberHistory(token: string) {
    const r = await fetch("/gateway/members/history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    if (r.ok) {
      setHistory((await r.json()) as MemberHistory);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setAccountMsg("");
    try {
      const r = await fetch("/gateway/members/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: displayName.trim(),
          email: email.trim(),
          password,
          consent,
        }),
      });
      if (!r.ok) {
        const err = (await r.json().catch(() => null)) as { message?: string } | null;
        throw new Error(err?.message || "failed");
      }
      const d = (await r.json()) as {
        token: string;
        displayName: string | null;
        email: string | null;
      };
      setSessionToken(d.token);
      setLoggedUser({ displayName: d.displayName, email: d.email });
      setPassword("");
      setConsent(false);
      setAccountMsg(
        t(
          "অ্যাকাউন্ট তৈরি ও লগইন সম্পন্ন হয়েছে।",
          "Account created and signed in successfully.",
        ),
      );
      await loadMemberHistory(d.token);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      setAccountMsg(
        msg.includes("already exists")
          ? t("এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা আছে।", "An account with this email already exists.")
          : t(
              "অ্যাকাউন্ট তৈরি করা যায়নি। সঠিক ইমেইল, কমপক্ষে ৮ অক্ষরের পাসওয়ার্ড ও সম্মতি দিন।",
              "Could not create account. Please enter a valid email, at least 8-character password, and consent.",
            ),
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setAccountMsg("");
    setHistory(null);
    const trimmedEmail = email.trim();
    try {
      const r = await fetch("/gateway/members/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail, password }),
      });
      if (r.ok) {
        const d = (await r.json()) as {
          token: string;
          displayName: string | null;
          email: string | null;
        };
        setSessionToken(d.token);
        setLoggedUser({ displayName: d.displayName, email: d.email });
        setPassword("");
        setAccountMsg(t("সফলভাবে লগইন হয়েছে।", "Signed in successfully."));
        await loadMemberHistory(d.token);
        return;
      }
      if (r.status >= 500) {
        throw new Error("SERVER_DOWN");
      }
      if (r.status === 403) {
        throw new Error("BLOCKED");
      }

      // Unified standard-website sign-in: check Admin / Staff credentials and hand off to /admin
      const staffRes = await fetch("/gateway/staff/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail, password }),
      });
      if (staffRes.ok) {
        const sd = (await staffRes.json()) as { token: string };
        try {
          window.sessionStorage.setItem("hivcare_staff_handoff", sd.token);
        } catch {
          // Ignore storage restrictions; /admin login form still works directly
        }
        setPassword("");
        dialogRef.current?.close();
        router.push("/admin");
        return;
      }
      if (staffRes.status >= 500) {
        throw new Error("SERVER_DOWN");
      }
      throw new Error("INVALID");
    } catch (err) {
      const code = err instanceof Error ? err.message : "";
      if (code === "SERVER_DOWN") {
        setAccountMsg(
          t(
            "API সার্ভার (port 3001) চালু নেই — apps/api টার্মিনালে npm run start:dev চালান।",
            "API server (port 3001) is not running — start apps/api with npm run start:dev.",
          ),
        );
      } else if (code === "BLOCKED") {
        setAccountMsg(
          t(
            "এই অ্যাকাউন্টটি অ্যাডমিন কর্তৃক ব্লক করা হয়েছে।",
            "This account has been blocked by an administrator.",
          ),
        );
      } else {
        setAccountMsg(
          t(
            "ইমেইল বা পাসওয়ার্ড সঠিক নয়।",
            "Invalid email or password.",
          ),
        );
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteAccount() {
    setBusy(true);
    setAccountMsg("");
    try {
      const r = await fetch("/gateway/members/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: sessionToken }),
      });
      if (!r.ok) throw new Error();
      setSessionToken("");
      setLoggedUser(null);
      setHistory(null);
      setEmail("");
      setPassword("");
      setConfirmDelete(false);
      setAccountMsg(
        t(
          "আপনার অ্যাকাউন্ট ও যুক্ত সব অনুরোধ স্থায়ীভাবে মুছে দেওয়া হয়েছে।",
          "Your account and all linked requests have been permanently deleted.",
        ),
      );
    } catch {
      setAccountMsg(
        t(
          "অ্যাকাউন্ট মুছে ফেলা যায়নি।",
          "Could not delete account.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div lang={lang}>
      <a className="skip-link visually-hidden" href="#main-content">
        {t("মূল অংশে যান", "Skip to main content")}
      </a>

      {/* Top Privacy & Emergency Trust Bar */}
      <div className="trust-bar">
        <div className="wrap trust-bar-inner">
          <span className="trust-pill">
            <span className="trust-dot" aria-hidden="true" />
            {t(
              "লগইন ছাড়াই গোপনে পড়ুন · কোনো HIV স্ট্যাটাস চাওয়া হয় না",
              "Browse anonymously without login · HIV status is never required",
            )}
          </span>
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <span>
              {t("জরুরি সেবা: ৯৯৯ · স্বাস্থ্য বাতায়ন: ১৬২৬৩", "Emergency: 999 · Shastho Batayon: 16263")}
            </span>
          </div>
        </div>
      </div>

      {/* Main Sticky Header (smoothly hides on scroll down, glides back on scroll up) */}
      <header className={headerHidden ? "site-header header-hidden" : "site-header"}>
        <div className="wrap header-inner">
          <div className="header-left">
            <button
              type="button"
              className="menu-toggle"
              aria-expanded={menuOpen}
              aria-controls={drawerId}
              aria-label={
                menuOpen
                  ? t("কন্ট্রোল প্যানেল বন্ধ করুন", "Close control panel")
                  : t("কন্ট্রোল প্যানেল খুলুন", "Open control panel")
              }
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
              >
                {menuOpen ? (
                  <>
                    <line x1="6" y1="6" x2="18" y2="18" />
                    <line x1="18" y1="6" x2="6" y2="18" />
                  </>
                ) : (
                  <>
                    <line x1="4" y1="7" x2="20" y2="7" />
                    <line x1="4" y1="12" x2="16" y2="12" />
                    <line x1="4" y1="17" x2="20" y2="17" />
                  </>
                )}
              </svg>
              <span className="visually-hidden">{t("মেনু", "Menu")}</span>
            </button>

            <Link href={localePath(lang, "/")} className="brand">
              <Image
                src="/images/hiv/world-aids-day-red-ribbon.jpeg"
                alt=""
                width={42}
                height={42}
                priority
              />
              <span>
                HIV Care <span className="brand-accent">BD</span>
              </span>
            </Link>
          </div>

          <nav className="nav-desktop" aria-label={t("মূল মেনু", "Primary")}>
            <ul>
              {navItems.slice(0, 6).map((item) => (
                <li key={item.path}>
                  <Link
                    href={localePath(lang, item.path)}
                    aria-current={isCurrent(item.path) ? "page" : undefined}
                  >
                    {bn ? item.bn : item.en}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="icon-action-btn icon-chat-btn"
              onClick={openChatModal}
              aria-label={t("চ্যাট খুলুন", "Open Chat")}
              title={t("চ্যাট", "Chat")}
            >
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                <path d="M8 10h.01M12 10h.01M16 10h.01" />
              </svg>
            </button>

            <button
              type="button"
              className="icon-action-btn icon-account-btn"
              onClick={() => openAccountModal("login")}
              aria-label={t("অ্যাকাউন্ট লগইন বা রেজিস্টার", "Account Sign In or Register")}
              title={t("অ্যাকাউন্ট", "Account")}
            >
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </button>

            <Link
              href={alternateHref}
              lang={bn ? "en" : "bn"}
              className="btn-lang-trigger"
              aria-label={bn ? "Switch language to English" : "ভাষা বাংলায় পরিবর্তন করুন"}
            >
              {bn ? "EN" : "বাংলা"}
            </Link>
          </div>
        </div>
      </header>

      {/* Left-Side Slide-Out Control Panel Drawer (Always Available on Laptop & Mobile) */}
      {menuOpen && (
        <>
          <div
            className="drawer-backdrop"
            aria-hidden="true"
            onClick={() => setMenuOpen(false)}
          />
          <nav
            id={drawerId}
            className="left-control-drawer"
            aria-label={t("কন্ট্রোল প্যানেল মেনু", "Control panel navigation")}
          >
            <div className="drawer-header">
              <span className="brand" style={{ fontSize: "1.1rem", gap: "0.55rem" }}>
                <Image
                  src="/images/hiv/world-aids-day-red-ribbon.jpeg"
                  alt=""
                  width={34}
                  height={34}
                />
                <span>
                  HIV Care <span className="brand-accent">BD</span>
                </span>
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setMenuOpen(false)}
              >
                {t("বন্ধ", "Close")}
              </button>
            </div>
            <ul>
              {navItems.map((item) => (
                <li key={item.path}>
                  <Link
                    href={localePath(lang, item.path)}
                    aria-current={isCurrent(item.path) ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                  >
                    {bn ? item.bn : item.en}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mobile-drawer-footer">
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => openAccountModal("login")}
              >
                {t("সাইন ইন (Sign In)", "Sign In")}
              </button>
              <button
                type="button"
                className="btn btn-white btn-sm"
                onClick={() => openAccountModal("register")}
              >
                {t("রেজিস্টার (Register)", "Register")}
              </button>
              <div className="drawer-trust-card">
                <div className="drawer-trust-head">
                  <span className="trust-dot" aria-hidden="true" />
                  <span>{t("গোপনীয়তা ও জরুরি তথ্য", "Privacy & Emergency")}</span>
                </div>
                <ul className="drawer-trust-list">
                  <li>{t("লগইন ছাড়াই গোপনে পড়ুন", "Browse anonymously without login")}</li>
                  <li>{t("HIV স্ট্যাটাস কখনোই চাওয়া হয় না", "HIV status is never required")}</li>
                </ul>
                <div className="drawer-trust-helplines">
                  <div>
                    <span>{t("জাতীয় জরুরি সেবা", "National Emergency")}</span>
                    <strong>999</strong>
                  </div>
                  <div>
                    <span>{t("স্বাস্থ্য বাতায়ন", "Shastho Batayon")}</span>
                    <strong>16263</strong>
                  </div>
                </div>
              </div>
            </div>
          </nav>
        </>
      )}

      <main id="main-content" tabIndex={-1}>
        {!isHomePage && (
          <div className="subpage-bar">
            <div className="wrap subpage-bar-inner">
              <div className="subpage-actions">
                <button
                  type="button"
                  className="subpage-pill"
                  onClick={handleSmartBack}
                >
                  <svg
                    aria-hidden="true"
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M19 12H5" />
                    <path d="M12 19l-7-7 7-7" />
                  </svg>
                  <span>{t("পেছনে যান", "Back")}</span>
                </button>
                <Link href={localePath(lang, "/")} className="subpage-pill subpage-home-pill">
                  <svg
                    aria-hidden="true"
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 10.5L12 3l9 7.5" />
                    <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
                  </svg>
                  <span>{t("হোম", "Home")}</span>
                </Link>
              </div>
              <span className="subpage-current">
                {(() => {
                  const active = navItems.find((n) => n.path !== "/" && isCurrent(n.path));
                  return active ? (bn ? active.bn : active.en) : "";
                })()}
              </span>
            </div>
          </div>
        )}
        {children}
      </main>

      {showTopBtn && !chatOpen && (
        <button
          type="button"
          className="floating-top-btn"
          aria-label={t("পেজের উপরে যান", "Scroll to top")}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          ↑ {t("উপরে", "Top")}
        </button>
      )}

      {/* Prominent Bottom-Right Floating Chat Button (replaces itself with popup when clicked) */}
      {!chatOpen && (
        <button
          type="button"
          className="floating-chat-fab"
          onClick={openChatModal}
          aria-label={t("চ্যাট খুলুন", "Open Chat")}
          title={t("চ্যাট", "Chat")}
        >
          <svg
            aria-hidden="true"
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            <circle cx="9" cy="10" r="1" fill="currentColor" stroke="none" />
            <circle cx="12" cy="10" r="1" fill="currentColor" stroke="none" />
            <circle cx="15" cy="10" r="1" fill="currentColor" stroke="none" />
          </svg>
          <span className="floating-chat-label">{t("চ্যাট", "Chat")}</span>
        </button>
      )}

      <footer className="site-footer">
        <div className="wrap">
          <div className="footer-grid">
            <div className="footer-brand-col">
              <div className="footer-brand-row">
                <Image
                  src="/images/hiv/world-aids-day-red-ribbon.jpeg"
                  alt=""
                  width={40}
                  height={40}
                  style={{ borderRadius: "8px", border: "1px solid rgba(255,255,255,0.18)" }}
                />
                <div>
                  <h2 className="footer-brand-title">
                    HIV Care <span style={{ color: "#ff4d67" }}>BD</span>
                  </h2>
                  <span className="footer-bd-tag">
                    {t("বাংলাদেশ · গোপনীয়তা-প্রথম", "Bangladesh · Privacy-First")}
                  </span>
                </div>
              </div>
              <p className="footer-desc">
                {t(
                  "বাংলাদেশের মানুষের জন্য নির্ভরযোগ্য এইচআইভি তথ্য, যাচাইকৃত সেবাকেন্দ্রের তালিকা এবং গোপনীয় মানব সহায়তা প্ল্যাটফর্ম।",
                  "Reliable HIV information, verified service directory, and confidential human support built with dignity for Bangladesh.",
                )}
              </p>
              <p className="footer-disclaimer">
                {t(
                  "অনলাইন তথ্য কখনোই যোগ্য চিকিৎসকের পরামর্শের বিকল্প নয়।",
                  "Online information is never a substitute for professional medical care.",
                )}
              </p>
            </div>

            <div className="footer-col">
              <h3 className="footer-heading">{t("তথ্য ও সেবা", "Information & Services")}</h3>
              <ul className="footer-links">
                <li>
                  <Link href={localePath(lang, "/plhiv")}>
                    {t("PLHIV কেন্দ্র ও বৈশ্বিক সংস্থা", "PLHIV Centres & Global Orgs")}
                  </Link>
                </li>
                <li>
                  <Link href={localePath(lang, "/news")}>
                    {t("নিউজ পোর্টাল (ব্লগ)", "News Portal (Blog)")}
                  </Link>
                </li>
                <li>
                  <Link href={localePath(lang, "/knowledge")}>
                    {t("এইচআইভি জ্ঞানকেন্দ্র", "HIV Knowledge Centre")}
                  </Link>
                </li>
                <li>
                  <Link href={localePath(lang, "/services")}>
                    {t("বাংলাদেশ সেবা ডিরেক্টরি", "Bangladesh Service Directory")}
                  </Link>
                </li>
                <li>
                  <Link href={localePath(lang, "/opportunities")}>
                    {t("দক্ষতা, প্রশিক্ষণ ও কর্মসংস্থান", "Skills, Training & Jobs")}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="footer-col">
              <h3 className="footer-heading">{t("সহায়তা ও পরিচিতি", "Support & Platform")}</h3>
              <ul className="footer-links">
                <li>
                  <Link href={localePath(lang, "/support")}>
                    {t("ব্যক্তিগত মানব সহায়তা", "Private Human Support")}
                  </Link>
                </li>
                <li>
                  <Link href={localePath(lang, "/faq")}>
                    {t("সাধারণ প্রশ্নোত্তর (FAQ)", "Frequently Asked Questions")}
                  </Link>
                </li>
                <li>
                  <Link href={localePath(lang, "/about")}>
                    {t("আমাদের সম্পর্কে ও নীতিমালা", "About & Governance")}
                  </Link>
                </li>
                <li>
                  <Link href={localePath(lang, "/contact")}>
                    {t("যোগাযোগ ও ভুল সংশোধন", "Contact & Report Issue")}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="footer-col">
              <h3 className="footer-heading">{t("জরুরি ও পরিচালনা", "Emergency & Operations")}</h3>
              <div className="footer-emergency-box">
                <div>
                  <span className="footer-em-num">999</span>
                  <span className="footer-em-lbl">{t("জাতীয় জরুরি", "National Emergency")}</span>
                </div>
                <div>
                  <span className="footer-em-num">16263</span>
                  <span className="footer-em-lbl">{t("স্বাস্থ্য বাতায়ন", "Shastho Batayon")}</span>
                </div>
              </div>
              <ul className="footer-links" style={{ marginTop: "0.9rem" }}>
                <li>
                  <Link href={alternateHref} lang={bn ? "en" : "bn"}>
                    {bn ? "Switch to English" : "বাংলা সংস্করণে যান"}
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span className="footer-copy">
              © {new Date().getFullYear()} <strong>HIV Care BD</strong> ·{" "}
              {t(
                "বাংলাদেশের মানুষের জন্য নির্মিত (Bangladesh)",
                "Dedicated to People & Communities in Bangladesh",
              )}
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
            <span className="footer-privacy-pill">
              <span className="trust-dot" aria-hidden="true" />
              {t(
                "শূন্য বিজ্ঞাপন ট্র্যাকার · সম্পূর্ণ গোপনীয়",
                "Zero Ad Trackers · Privacy-First",
              )}
            </span>
          </div>
        </div>
      </footer>

      {/* Native <dialog> for Optional Pseudonymous Account (Login / Register / History / Delete) */}
      <dialog
        ref={dialogRef}
        className="modal-dialog"
        aria-labelledby="account-modal-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="modal-inner">
        <div className="modal-header">
          <h2 id="account-modal-title" style={{ margin: 0, fontSize: "1.35rem" }}>
            {t("ঐচ্ছিক ব্যক্তিগত অ্যাকাউন্ট", "Optional Private Account")}
          </h2>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => dialogRef.current?.close()}
          >
            {t("বন্ধ করুন", "Close")}
          </button>
        </div>

        <p style={{ fontSize: "0.92rem" }}>
          {t(
            "পাবলিক তথ্য পড়তে অ্যাকাউন্ট লাগে না। চাইলে ছদ্মনামে একটি ঐচ্ছিক অ্যাকাউন্ট খুলে আপনার সাপোর্ট অনুরোধ ও প্রশিক্ষণ/চাকরির আবেদনের অবস্থা এক জায়গায় দেখতে পারেন। কোনো HIV স্ট্যাটাস চাওয়া হয় না।",
            "No account is required to browse public content. You may optionally create a pseudonymous account to track your support requests and opportunity applications. HIV status is never asked.",
          )}
        </p>

        {!loggedUser ? (
          <>
            <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
              <button
                type="button"
                className={tab === "login" ? "btn btn-sm" : "btn btn-ghost btn-sm"}
                onClick={() => setTab("login")}
              >
                {t("লগইন (Sign In)", "Sign In")}
              </button>
              <button
                type="button"
                className={tab === "register" ? "btn btn-sm" : "btn btn-ghost btn-sm"}
                onClick={() => setTab("register")}
              >
                {t("নতুন অ্যাকাউন্ট (Register)", "Create Account")}
              </button>
            </div>

            {tab === "register" ? (
              <form onSubmit={handleRegister} style={{ display: "grid", gap: "0.9rem" }}>
                <div className="field">
                  <label htmlFor="reg-alias">
                    {t("নাম বা ছদ্মনাম (Display Name)", "Name or Display Name")}
                  </label>
                  <input
                    id="reg-alias"
                    type="text"
                    required
                    maxLength={60}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={t("যেমন: আকাশ বা প্রদর্শিত নাম", "e.g., Akash or display name")}
                  />
                </div>
                <div className="field">
                  <label htmlFor="reg-email">{t("ইমেইল", "Email address")}</label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                  />
                </div>
                <div className="field">
                  <label htmlFor="reg-pass">
                    {t("পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)", "Password (min 8 characters)")}
                  </label>
                  <div className="password-wrap">
                    <input
                      id="reg-pass"
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="password-eye-btn"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? t("পাসওয়ার্ড লুকান", "Hide password") : t("পাসওয়ার্ড দেখুন", "Show password")}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        {showPassword ? (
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
                      "আমি একটি ঐচ্ছিক অ্যাকাউন্ট তৈরি এবং যুক্ত অনুরোধের তালিকা সংরক্ষণে সম্মতি দিচ্ছি। কোনো HIV স্ট্যাটাস চাওয়া হচ্ছে না।",
                      "I consent to creating an optional account and storing my linked request history. HIV status is never required.",
                    )}
                  </span>
                </label>
                <button type="submit" className="btn" disabled={busy}>
                  {busy
                    ? t("তৈরি হচ্ছে…", "Creating…")
                    : t("অ্যাকাউন্ট তৈরি করুন", "Create Account")}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} style={{ display: "grid", gap: "0.9rem" }}>
                <div className="field">
                  <label htmlFor="login-email">{t("ইমেইল", "Email address")}</label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                  />
                </div>
                <div className="field">
                  <label htmlFor="login-pass">{t("পাসওয়ার্ড", "Password")}</label>
                  <div className="password-wrap">
                    <input
                      id="login-pass"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="password-eye-btn"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? t("পাসওয়ার্ড লুকান", "Hide password") : t("পাসওয়ার্ড দেখুন", "Show password")}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        {showPassword ? (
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
                </div>
                <button type="submit" className="btn" disabled={busy}>
                  {busy ? t("যাচাই হচ্ছে…", "Signing in…") : t("লগইন করুন", "Sign In")}
                </button>
              </form>
            )}
          </>
        ) : (
          <div style={{ display: "grid", gap: "0.85rem" }}>
            <div className="notice-box" style={{ padding: "0.85rem 1rem" }}>
              <strong>{loggedUser.displayName || "User"}</strong>
              <p style={{ margin: "0.2rem 0 0", fontSize: "0.88rem" }}>{loggedUser.email}</p>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setSessionToken("");
                  setLoggedUser(null);
                  setHistory(null);
                  setAccountMsg("");
                }}
              >
                {t("লগ আউট", "Sign Out")}
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={busy}
                onClick={() =>
                  confirmDelete ? void handleDeleteAccount() : setConfirmDelete(true)
                }
              >
                {confirmDelete
                  ? t("হ্যাঁ, অ্যাকাউন্ট স্থায়ীভাবে মুছুন", "Confirm Permanent Deletion")
                  : t("অ্যাকাউন্ট মুছুন", "Delete Account")}
              </button>
            </div>
          </div>
        )}

        {accountMsg && (
          <p role="status" aria-live="polite" style={{ marginTop: "1rem", fontWeight: 600 }}>
            {accountMsg}
          </p>
        )}

        {history && (
          <div style={{ marginTop: "1rem", borderTop: "1px solid var(--line)", paddingTop: "1rem" }}>
            {history.displayName && (
              <p>
                <strong>{t("নাম:", "Display name:")}</strong> {history.displayName}
              </p>
            )}
            <h3 style={{ fontSize: "1rem" }}>
              {t("সাপোর্ট অনুরোধ", "Support Requests")} ({history.tickets.length})
            </h3>
            {history.tickets.length === 0 ? (
              <p style={{ fontSize: "0.9rem" }}>
                {t("কোনো সক্রিয় সাপোর্ট অনুরোধ নেই।", "No active support requests.")}
              </p>
            ) : (
              <ul>
                {history.tickets.map((tk, i) => (
                  <li key={i}>
                    {tk.category} ·{" "}
                    {CASE_STATE_LABELS[tk.status]?.[lang] || tk.status}
                  </li>
                ))}
              </ul>
            )}

            <h3 style={{ fontSize: "1rem", marginTop: "0.75rem" }}>
              {t("প্রশিক্ষণ ও চাকরির আবেদন", "Opportunity Applications")} (
              {history.applications.length})
            </h3>
            {history.applications.length === 0 ? (
              <p style={{ fontSize: "0.9rem" }}>
                {t("কোনো সক্রিয় আবেদন নেই।", "No active applications.")}
              </p>
            ) : (
              <ul>
                {history.applications.map((ap, i) => (
                  <li key={i}>
                    {bn ? ap.opportunity.bn : ap.opportunity.en} ·{" "}
                    {APPLICATION_STATE_LABELS[ap.status]?.[lang] || ap.status}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        </div>
      </dialog>

      {/* Bottom-Right Anchored Floating Chat Popup Widget */}
      {chatOpen && (
        <section
          className="floating-chat-window"
          role="dialog"
          aria-modal="false"
          aria-labelledby="chat-modal-title"
        >
          <div className="messenger-shell">
            <div className="messenger-header">
              <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                <span className="messenger-avatar messenger-avatar-logo" aria-hidden="true">
                  <Image
                    src="/images/hiv/world-aids-day-red-ribbon.jpeg"
                    alt=""
                    width={38}
                    height={38}
                    className="messenger-avatar-img"
                  />
                </span>
                <div>
                  <h2 id="chat-modal-title" className="messenger-title">
                    {t("HIV Care BD · AI সহকারী", "HIV Care BD · AI Assistant")}
                  </h2>
                  <span className="messenger-status">
                    <span className="messenger-dot" aria-hidden="true" />
                    {aiEnabled
                      ? t("সংযুক্ত · সক্রিয়", "Active · Source-grounded")
                      : t("চ্যাট প্রস্তুত", "Chat ready")}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="messenger-close-btn"
                onClick={() => setChatOpen(false)}
                aria-label={t("বন্ধ করুন", "Close chat")}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="messenger-notice">
              {t(
                "আপনার সকল তথ্য সম্পূর্ণ সুরক্ষিত থাকবে এবং কখনোই পাবলিক করা হবে না।",
                "Your information stays completely secure and private — it will never be made public.",
              )}
            </div>

            <div ref={chatFeedRef} className="messenger-feed" aria-live="polite">
              {chatMessages.length === 0 ? (
                <div className="messenger-empty">
                  <div className="chat-bubble chat-bubble-bot">
                    <p style={{ margin: 0 }}>
                      {t(
                        "স্বাগতম! HIV তথ্য, ART কেন্দ্র বা গোপনীয়তা বিষয়ে যেকোনো সাধারণ প্রশ্ন লিখুন।",
                        "Hello! Ask any general question about HIV care, ART centres in Bangladesh, or privacy.",
                      )}
                    </p>
                  </div>
                  <div className="messenger-quick-pills">
                    {[
                      t("ART চিকিৎসা কী?", "What is ART treatment?"),
                      t("বাংলাদেশে ART কেন্দ্র কোথায়?", "ART centres in BD?"),
                      t("আমার গোপনীয়তা কীভাবে সুরক্ষিত?", "How is privacy protected?"),
                    ].map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        className="chat-chip"
                        onClick={() => setChatInput(prompt)}
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                chatMessages.map((m, idx) => (
                  <div
                    key={idx}
                    className={
                      m.role === "user"
                        ? "chat-bubble messenger-bubble-user"
                        : "chat-bubble messenger-bubble-bot"
                    }
                  >
                    <p className="pre-wrap" style={{ margin: 0 }}>
                      {m.role === "assistant" ? formatChatText(m.text) : m.text}
                    </p>
                    {m.sources && m.sources.length > 0 && (
                      <div style={{ marginTop: "0.4rem", fontSize: "0.78rem" }}>
                        <strong>{t("উৎস:", "Sources:")}</strong>{" "}
                        {m.sources.map((s, i) => (
                          <a
                            key={i}
                            href={s}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ marginRight: "0.55rem" }}
                          >
                            {safeHostname(s)} ↗
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
              {chatBusy && (
                <div className="chat-bubble messenger-bubble-bot" role="status">
                  <p style={{ margin: 0, color: "var(--muted)", fontStyle: "italic" }}>
                    {t("উত্তর তৈরি হচ্ছে…", "Thinking…")}
                  </p>
                </div>
              )}
            </div>

            <form onSubmit={sendChatMessage} className="messenger-composer-wrap">
              <div className="messenger-composer">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  maxLength={1000}
                  placeholder={t("মেসেজ লিখুন…", "Message…")}
                  aria-label={t("আপনার প্রশ্ন", "Your message")}
                />
                <button
                  type="submit"
                  className="messenger-send-btn"
                  disabled={chatBusy || !chatInput.trim()}
                  aria-label={t("পাঠান", "Send")}
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </button>
              </div>
            </form>
          </div>
        </section>
      )}
    </div>
  );
}
