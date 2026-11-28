import type { Lang } from "@/lib/portal-data";

export default function EmergencyBanner({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  return (
    <aside
      className="emergency-banner"
      aria-label={bn ? "জরুরি সহায়তার নির্দেশনা" : "Emergency guidance"}
    >
      <div>
        <span
          className="badge badge-red"
          style={{ marginBottom: "0.5rem" }}
        >
          {bn ? "জরুরি সতর্কতা" : "Emergency Notice"}
        </span>
        <h2>
          {bn
            ? "HIV Care BD কোনো জরুরি উদ্ধার বা ২৪/৭ চিকিৎসা সেবা নয়"
            : "HIV Care BD is not an emergency dispatch service"}
        </h2>
        <p>
          {bn
            ? "তাৎক্ষণিক শারীরিক বিপদ, তীব্র উপসর্গ, আত্মহানির ঝুঁকি বা নিরাপত্তাজনিত জরুরি অবস্থায় সরাসরি বাংলাদেশের জাতীয় জরুরি সেবা ৯৯৯ অথবা সরকারি স্বাস্থ্য বাতায়ন ১৬২৬৩-এ কল করুন অথবা নিকটস্থ সরকারি হাসপাতালের জরুরি বিভাগে যান।"
            : "If you face an immediate medical emergency, severe symptoms, self-harm risk, or urgent safety threat in Bangladesh, call National Emergency Service 999 or Government Health Helpline Shastho Batayon 16263, or go to the nearest hospital emergency department."}
        </p>
      </div>
      <div className="emergency-numbers">
        <div className="emergency-chip">
          <strong>999</strong>
          <span>{bn ? "জাতীয় জরুরি সেবা" : "National Emergency"}</span>
        </div>
        <div className="emergency-chip">
          <strong>16263</strong>
          <span>{bn ? "স্বাস্থ্য বাতায়ন (সরকারি)" : "Shastho Batayon"}</span>
        </div>
      </div>
    </aside>
  );
}
