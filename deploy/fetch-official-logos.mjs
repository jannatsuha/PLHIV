#!/usr/bin/env node
/**
 * Optional online updater: downloads original official logos from Wikimedia Commons,
 * Wikipedia, and official Bangladesh NGO/Gov portals into apps/web/public/images/hiv/logos/
 * and automatically updates apps/web/src/lib/logo-manifest.json.
 *
 * Usage (from repo root): node deploy/fetch-official-logos.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const WEB_OUT = path.join(ROOT, "apps", "web", "public", "images", "hiv", "logos");
const ROOT_OUT = path.join(ROOT, "images", "hiv", "logos");
const MANIFEST_PATH = path.join(ROOT, "apps", "web", "src", "lib", "logo-manifest.json");

fs.mkdirSync(WEB_OUT, { recursive: true });
fs.mkdirSync(ROOT_OUT, { recursive: true });

const manifest = fs.existsSync(MANIFEST_PATH)
  ? JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"))
  : {};

const UA = "HIVCareBD/1.0 (https://demo.tactsoftacademy.com; public health directory)";

const WIKI_TARGETS = [
  { id: "who", files: ["File:World Health Organization Logo.svg", "File:WHO logo.svg"] },
  { id: "unaids", files: ["File:UNAIDS.svg", "File:UNAIDS logo.svg"] },
  { id: "unicef", files: ["File:Logo of UNICEF.svg", "File:UNICEF.svg", "File:UNICEF Logo.png"] },
  { id: "global-fund", files: ["File:The Global Fund logo.svg", "File:The global fund.svg", "File:The Global Fund logo.png"] },
  { id: "nih", files: ["File:NIH logo.svg", "File:NIH 2013 logo vertical.svg"] },
  { id: "dghs", files: ["File:Directorate General of Health Services(DGHS).svg", "File:Directorate General of Health Services.png"] },
  { id: "gov-bd", files: ["File:Government Seal of Bangladesh.svg"] },
  { id: "barishal-sbmch", files: ["File:শেবামেক লোগো ২০২৫.svg"] },
  { id: "cumilla-mch", files: ["File:Comilla Medical college.png"] },
  { id: "mymensingh-mch", files: ["File:MMC Emblem.png", "চিত্র:মমেক লোগো.png"] },
  { id: "bsmmu", files: ["File:Bangladesh Medical University Logo.png", "চিত্র:বাংলাদেশ মেডিক্যাল বিশ্ববিদ্যালয় লোগো.png", "File:BSMMU Logo.png"] },
  { id: "dmch", files: ["File:Morogram of Dhaka Medical College.svg", "চিত্র:ঢাকা মেডিকেল কলেজের লোগো.svg"] },
  { id: "cmch", files: ["File:Chittagong Medical College logo.png", "চিত্র:চট্টগ্রাম মেডিকেল কলেজের লোগো.png"] },
  { id: "rmch", files: ["File:Rajshahi Medical College logo.png", "চিত্র:রাজশাহী মেডিকেল কলেজের লোগো.png"] },
  { id: "sylhet-osmani", files: ["File:MAG Osmani Medical College logo.png", "চিত্র:সিলেট এম.এ.জি. ওসমানী মেডিকেল কলেজ লোগো.png"] },
  { id: "khulna-mch", files: ["File:Khulna Medical College (emblem).jpg", "চিত্র:খুলনা মেডিকেল কলেজের লোগো.jpg"] },
  { id: "blast", files: ["File:BLAST logo.png", "File:Bangladesh Legal Aid and Services Trust logo.png"] },
  { id: "nsda", files: ["File:National Skills Development Authority.png", "File:NSDA logo.png"] },
];

const SITE_LOGOS = [
  { id: "ashar-alo", pageUrl: "https://asharalo.org.bd/" },
  { id: "bandhu", pageUrl: "https://www.bandhu-bd.org/" },
  { id: "blast", pageUrl: "https://www.blast.org.bd/" },
  { id: "nsda", pageUrl: "https://nsda.gov.bd/" },
  { id: "shastho-batayon", pageUrl: "https://16263.dghs.gov.bd/" },
];

function extFromMime(mime, url) {
  if (mime?.includes("svg")) return ".svg";
  if (mime?.includes("png")) return ".png";
  if (mime?.includes("webp")) return ".webp";
  if (mime?.includes("jpeg") || mime?.includes("jpg")) return ".jpg";
  const m = url.match(/\.(svg|png|jpe?g|webp)(?:\?|$)/i);
  return m ? "." + m[1].toLowerCase().replace("jpeg", "jpg") : ".png";
}

function isValidImageBuffer(buf, ext) {
  if (!buf || buf.length < 150) return false;
  if (ext === ".svg") {
    const txt = buf.toString("utf8", 0, Math.min(buf.length, 800)).toLowerCase();
    return txt.includes("<svg");
  }
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return true;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true;
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return true;
  return false;
}

function saveBoth(id, ext, buf) {
  const filename = `${id}-official${ext}`;
  fs.writeFileSync(path.join(WEB_OUT, filename), buf);
  fs.writeFileSync(path.join(ROOT_OUT, filename), buf);
  manifest[id] = `/images/hiv/logos/${filename}`;
  return filename;
}

const APIS = [
  "https://commons.wikimedia.org/w/api.php",
  "https://en.wikipedia.org/w/api.php",
  "https://bn.wikipedia.org/w/api.php",
];

async function fetchWikiLogo(target) {
  for (const title of target.files) {
    const ordered = title.startsWith("চিত্র:") ? [APIS[2], APIS[0], APIS[1]] : APIS;
    for (const api of ordered) {
      try {
        const u = `${api}?action=query&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url|mime&iiurlwidth=360&format=json`;
        const res = await fetch(u, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(10000) });
        if (!res.ok) continue;
        const json = await res.json();
        const page = Object.values(json?.query?.pages || {})[0];
        const info = page?.imageinfo?.[0];
        if (!info?.url) continue;
        const isSvg = info.mime?.includes("svg");
        const downloadUrl = isSvg ? info.url : (info.thumburl || info.url);
        const imgRes = await fetch(downloadUrl, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(10000) });
        if (!imgRes.ok) continue;
        const buf = Buffer.from(await imgRes.arrayBuffer());
        const ext = extFromMime(imgRes.headers.get("content-type") || info.mime, downloadUrl);
        if (!isValidImageBuffer(buf, ext)) continue;
        const fname = saveBoth(target.id, ext, buf);
        console.log(`OK [wiki] ${fname}`);
        return true;
      } catch {
        // continue
      }
    }
  }
  console.log(`KEEP local vector emblem for ${target.id}`);
  return false;
}

async function fetchSiteLogo(target) {
  if (manifest[target.id]?.includes("-official.")) return true;
  try {
    const res = await fetch(target.pageUrl, {
      headers: { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)" },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return false;
    const html = await res.text();
    const candidates = [];
    for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
      const tag = m[0];
      const srcM = tag.match(/\b(?:src|data-src)=["']([^"']+)["']/i);
      if (srcM && (/logo|brand|emblem|header/i.test(tag) || /logo/i.test(srcM[1]))) {
        candidates.push(srcM[1]);
      }
    }
    for (const raw of [...new Set(candidates)]) {
      try {
        const abs = new URL(raw, target.pageUrl).toString();
        const imgRes = await fetch(abs, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(10000) });
        if (!imgRes.ok) continue;
        const buf = Buffer.from(await imgRes.arrayBuffer());
        const ext = extFromMime(imgRes.headers.get("content-type"), abs);
        if (!isValidImageBuffer(buf, ext)) continue;
        const fname = saveBoth(target.id, ext, buf);
        console.log(`OK [site] ${fname}`);
        return true;
      } catch {
        // continue
      }
    }
  } catch {
    // keep local emblem
  }
  console.log(`KEEP local vector emblem for ${target.id}`);
  return false;
}

await Promise.all(WIKI_TARGETS.map((t) => fetchWikiLogo(t)));
await Promise.all(SITE_LOGOS.map((s) => fetchSiteLogo(s)));

fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n", "utf8");
console.log("\nUpdated logo-manifest.json cleanly.");
