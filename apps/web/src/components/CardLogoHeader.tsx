import logoManifest from "@/lib/logo-manifest.json";
import type { PublicEntry } from "@/lib/portal-data";

type LogoKey = keyof typeof logoManifest;

type LogoMeta = {
  key: LogoKey;
  shortName: string;
  subtitle: string;
};

const SLUG_TO_LOGO: Record<string, LogoMeta> = {
  // 14 Bangladesh Government ART & Medical College Hospitals
  "bsmmu-art-centre-dhaka": { key: "bsmmu", shortName: "BMU / BSMMU", subtitle: "National Referral · Dhaka" },
  "idh-mohakhali-art-centre-dhaka": { key: "idh-mohakhali", shortName: "IDH · Mohakhali", subtitle: "DGHS ART Centre · Dhaka" },
  "dmch-art-htc-corner-dhaka": { key: "dmch", shortName: "DMCH · Dhaka", subtitle: "Medical College · NASP" },
  "narayanganj-300-bed-hospital-art": { key: "narayanganj-hospital", shortName: "300-Bed Hospital", subtitle: "DGHS ART · Narayanganj" },
  "cmch-art-centre-chattogram": { key: "cmch", shortName: "CMCH · Chattogram", subtitle: "Divisional ART Hub" },
  "cumilla-mch-art-centre": { key: "cumilla-mch", shortName: "CuMCH · Cumilla", subtitle: "Medical College ART" },
  "coxsbazar-sadar-hospital-art-centre": { key: "coxsbazar-hospital", shortName: "250-Bed Sadar Hospital", subtitle: "DGHS ART · Cox's Bazar" },
  "sylhet-mag-osmani-art-centre": { key: "sylhet-osmani", shortName: "SOMCH · Sylhet", subtitle: "Divisional ART Hub" },
  "moulvibazar-sadar-hospital-art-centre": { key: "moulvibazar-hospital", shortName: "250-Bed Sadar Hospital", subtitle: "DGHS ART · Moulvibazar" },
  "khulna-mch-art-centre": { key: "khulna-mch", shortName: "KMCH · Khulna", subtitle: "Divisional ART Hub" },
  "rajshahi-mch-art-centre": { key: "rmch", shortName: "RMCH · Rajshahi", subtitle: "Divisional ART Hub" },
  "dinajpur-general-hospital-art-centre": { key: "dinajpur-hospital", shortName: "250-Bed General Hospital", subtitle: "DGHS ART · Dinajpur" },
  "barishal-sbmch-art-htc-hub": { key: "barishal-sbmch", shortName: "SBMCH · Barishal", subtitle: "Divisional HIV Hub" },
  "mymensingh-mch-hiv-referral-hub": { key: "mymensingh-mch", shortName: "MMCH · Mymensingh", subtitle: "Medical College Hub" },

  // 4 PLHIV Community Organizations
  "ashar-alo-society-bangladesh": { key: "ashar-alo", shortName: "Ashar Alo Society", subtitle: "PLHIV-Led · Est. 1998" },
  "mukto-akash-bangladesh-mab": { key: "mukto-akash", shortName: "Mukto Akash BD", subtitle: "PLHIV Self-Help · Est. 2003" },
  "caap-confidential-approach-aids-prevention": { key: "caap", shortName: "CAAP Bangladesh", subtitle: "Community Support & Care" },
  "bandhu-social-welfare-society": { key: "bandhu", shortName: "Bandhu", subtitle: "Community Welfare · Est. 1996" },

  // Global Agencies & Knowledge / Resource Records
  "unaids-global-hiv-response": { key: "unaids", shortName: "UNAIDS", subtitle: "UN Programme on HIV/AIDS" },
  "unaids-bangladesh-publications": { key: "unaids", shortName: "UNAIDS Bangladesh", subtitle: "Official Country Profile" },
  "unaids-global-95-95-95-progress": { key: "unaids", shortName: "UNAIDS", subtitle: "Global 95-95-95 Update" },
  "unaids-bangladesh-official-hiv-estimates-coverage": { key: "unaids", shortName: "UNAIDS Bangladesh", subtitle: "National Surveillance Data" },
  "unicef-hiv-children-adolescents-pmtct": { key: "unicef", shortName: "UNICEF", subtitle: "Children, Youth & PMTCT" },
  "unicef-regional-adolescents-stigma-free-hiv-care": { key: "unicef", shortName: "UNICEF", subtitle: "Youth-Friendly HIV Care" },
  "unicef-pmtct-protecting-mothers-and-children": { key: "unicef", shortName: "UNICEF", subtitle: "Maternal & Newborn Care" },
  "who-global-hiv-clinical-guidelines": { key: "who", shortName: "WHO", subtitle: "Global Clinical Standards" },
  "who-hiv-information": { key: "who", shortName: "WHO", subtitle: "Official HIV Fact Sheet" },
  "hiv-and-aids-global-overview-facts": { key: "who", shortName: "WHO · UNAIDS", subtitle: "Global HIV/AIDS Overview" },
  "uu-undetectable-equals-untransmittable-explained": { key: "who", shortName: "WHO · NIH", subtitle: "U=U Clinical Science" },
  "modern-hiv-prevention-prep-pep-testing": { key: "who", shortName: "WHO", subtitle: "PrEP, PEP & Testing" },
  "global-fund-hiv-support-bangladesh": { key: "global-fund", shortName: "The Global Fund", subtitle: "Global Health Financing" },
  "nih-hiv-fact-sheets": { key: "nih", shortName: "NIH HIVinfo", subtitle: "Clinical Fact Sheets" },
  "blast-legal-aid-contacts": { key: "blast", shortName: "BLAST", subtitle: "Legal Aid & Rights · BD" },
  "ending-hiv-stigma-workplace-rights-bangladesh": { key: "blast", shortName: "BLAST · Rights", subtitle: "Dignity & Legal Protection" },
  "bangladesh-national-skills-portal": { key: "nsda", shortName: "NSDA Bangladesh", subtitle: "National Skills Portal" },
  "bangladesh-art-centre-list": { key: "dghs", shortName: "NASP · DGHS", subtitle: "Bangladesh ART Directory" },
  "bangladesh-free-government-art-centres-guide": { key: "dghs", shortName: "NASP · DGHS", subtitle: "Free Public ART Guide" },
  "bangladesh-nasp-dghs-official-hiv-surveillance-update": { key: "dghs", shortName: "NASP · DGHS", subtitle: "Official BD Surveillance" },
  "bangladesh-government-hospital-pmtct-maternal-care": { key: "dghs", shortName: "DGHS · PMTCT", subtitle: "Public Hospital Maternal Care" },
  "bangladesh-fifth-national-strategic-plan-hiv-aids": { key: "gov-bd", shortName: "MoHFW · DGHS", subtitle: "5th National Strategic Plan" },
  "shastho-batayon-16263-bangladesh-government-helpline": { key: "shastho-batayon", shortName: "Shastho Batayon 16263", subtitle: "24/7 Gov Health Helpline" },
};

function resolveEntryLogo(entry: Pick<PublicEntry, "slug" | "en" | "source" | "url">): {
  src: string;
  alt: string;
  shortName: string;
  subtitle: string;
} {
  if (entry.slug && entry.slug in SLUG_TO_LOGO) {
    const hit = SLUG_TO_LOGO[entry.slug];
    return {
      src: logoManifest[hit.key],
      alt: `${hit.shortName} logo`,
      shortName: hit.shortName,
      subtitle: hit.subtitle,
    };
  }

  const hay = `${entry.en} ${entry.source} ${entry.url}`.toLowerCase();
  const match = (needle: string) => hay.includes(needle);

  let key: LogoKey = "dghs";
  let shortName = entry.source || "HIV Care BD";
  let subtitle = "Verified Official Source";

  if (match("bsmmu") || match("bangladesh medical university")) {
    key = "bsmmu";
    shortName = "BMU / BSMMU";
    subtitle = "National Referral · Dhaka";
  } else if (match("dhaka medical college") || match("dmch")) {
    key = "dmch";
    shortName = "DMCH · Dhaka";
    subtitle = "Government ART Centre";
  } else if (match("infectious diseases") || match("mohakhali")) {
    key = "idh-mohakhali";
    shortName = "IDH · Mohakhali";
    subtitle = "DGHS ART Centre";
  } else if (match("chattogram") || match("chittagong")) {
    key = "cmch";
    shortName = "CMCH · Chattogram";
    subtitle = "Divisional ART Hub";
  } else if (match("cumilla") || match("comilla")) {
    key = "cumilla-mch";
    shortName = "CuMCH · Cumilla";
    subtitle = "Government ART Centre";
  } else if (match("cox")) {
    key = "coxsbazar-hospital";
    shortName = "250-Bed Sadar Hospital";
    subtitle = "DGHS ART · Cox's Bazar";
  } else if (match("osmani") || match("sylhet")) {
    key = "sylhet-osmani";
    shortName = "SOMCH · Sylhet";
    subtitle = "Divisional ART Hub";
  } else if (match("moulvibazar")) {
    key = "moulvibazar-hospital";
    shortName = "250-Bed Sadar Hospital";
    subtitle = "DGHS ART · Moulvibazar";
  } else if (match("khulna")) {
    key = "khulna-mch";
    shortName = "KMCH · Khulna";
    subtitle = "Divisional ART Hub";
  } else if (match("rajshahi")) {
    key = "rmch";
    shortName = "RMCH · Rajshahi";
    subtitle = "Divisional ART Hub";
  } else if (match("dinajpur")) {
    key = "dinajpur-hospital";
    shortName = "250-Bed General Hospital";
    subtitle = "DGHS ART · Dinajpur";
  } else if (match("barishal") || match("sher-e-bangla")) {
    key = "barishal-sbmch";
    shortName = "SBMCH · Barishal";
    subtitle = "Divisional HIV Hub";
  } else if (match("mymensingh")) {
    key = "mymensingh-mch";
    shortName = "MMCH · Mymensingh";
    subtitle = "Medical College Hub";
  } else if (match("narayanganj")) {
    key = "narayanganj-hospital";
    shortName = "300-Bed Hospital";
    subtitle = "DGHS ART · Narayanganj";
  } else if (match("ashar alo")) {
    key = "ashar-alo";
    shortName = "Ashar Alo Society";
    subtitle = "PLHIV Community Organization";
  } else if (match("mukto akash")) {
    key = "mukto-akash";
    shortName = "Mukto Akash BD";
    subtitle = "PLHIV Self-Help Organization";
  } else if (match("caap")) {
    key = "caap";
    shortName = "CAAP Bangladesh";
    subtitle = "Community Support & Care";
  } else if (match("bandhu")) {
    key = "bandhu";
    shortName = "Bandhu";
    subtitle = "Social Welfare Society";
  } else if (match("unaids")) {
    key = "unaids";
    shortName = "UNAIDS";
    subtitle = "UN Programme on HIV/AIDS";
  } else if (match("unicef")) {
    key = "unicef";
    shortName = "UNICEF";
    subtitle = "Children & Adolescents";
  } else if (match("global fund")) {
    key = "global-fund";
    shortName = "The Global Fund";
    subtitle = "Global Health Partner";
  } else if (match("nih") || match("hivinfo")) {
    key = "nih";
    shortName = "NIH HIVinfo";
    subtitle = "Clinical Information";
  } else if (match("who.int") || match("world health")) {
    key = "who";
    shortName = "WHO";
    subtitle = "World Health Organization";
  } else if (match("blast")) {
    key = "blast";
    shortName = "BLAST";
    subtitle = "Legal Aid & Rights · BD";
  } else if (match("nsda") || match("skills")) {
    key = "nsda";
    shortName = "NSDA Bangladesh";
    subtitle = "Skills Development";
  } else if (match("16263") || match("shastho batayon")) {
    key = "shastho-batayon";
    shortName = "Shastho Batayon 16263";
    subtitle = "24/7 Gov Health Helpline";
  } else if (match("ministry of health") || match("mohfw")) {
    key = "gov-bd";
    shortName = "MoHFW · DGHS";
    subtitle = "Government of Bangladesh";
  }

  return {
    src: logoManifest[key],
    alt: `${shortName} logo`,
    shortName,
    subtitle,
  };
}

export default function CardLogoHeader({
  entry,
  variant = "default",
}: {
  entry: Pick<PublicEntry, "slug" | "en" | "source" | "url">;
  variant?: "default" | "dark" | "crimson";
}) {
  const { src, alt, shortName, subtitle } = resolveEntryLogo(entry);
  const stageClass =
    variant === "dark"
      ? "card-logo-stage card-logo-stage-dark"
      : variant === "crimson"
        ? "card-logo-stage card-logo-stage-crimson"
        : "card-logo-stage";

  return (
    <div className={stageClass}>
      <div className="card-logo-frame">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          className="card-logo-img"
          loading="lazy"
        />
      </div>
      <div className="card-logo-meta">
        <strong className="card-logo-title">{shortName}</strong>
        <span className="card-logo-sub">{subtitle}</span>
      </div>
    </div>
  );
}
