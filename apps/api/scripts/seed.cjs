const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();

const NASP_ART_URL = 'https://dghs.gov.bd/';
const UNAIDS_BD_URL =
  'https://www.unaids.org/en/regionscountries/countries/bangladesh';

const resources = [
  // --- 1. Core Official Resources (original 6 preserved) ---
  {
    id: 'who',
    slug: 'who-hiv-information',
    kind: 'RESOURCE',
    category: 'hiv-basics',
    bn: 'WHO দাপ্তরিক HIV ও AIDS তথ্যপত্র (লক্ষণ, সংক্রমণ, চিকিৎসা ও প্রতিরোধ)',
    en: 'WHO Official HIV and AIDS Fact Sheet (Symptoms, Transmission, ART & Prevention)',
    summaryBn:
      'WHO তথ্যপত্র অনুযায়ী HIV হলো CD4 কোষে আক্রমণকারী ভাইরাস; সাধারণ মেলামেশায় ছড়ায় না, নিয়মিত ART চিকিৎসায় দীর্ঘ ও সুস্থ জীবনযাপন সম্ভব এবং U=U প্রমাণিত।',
    summaryEn:
      'WHO Fact Sheet: HIV targets CD4 cells, never spreads through casual contact, is manageable with daily ART (U=U), and preventable via condoms, PrEP, PEP & PMTCT.',
    bodyBn:
      'বিশ্ব স্বাস্থ্য সংস্থার (WHO) দাপ্তরিক HIV ও AIDS তথ্যপত্র (who.int/news-room/fact-sheets/detail/hiv-aids) অনুযায়ী মূল বিষয়সমূহ:\n\n• HIV ও AIDS কী: HIV শরীরের রোগ-প্রতিরোধী CD4 শ্বেত রক্তকণিকাকে দুর্বল করে। চিকিৎসা ছাড়া চূড়ান্ত পর্যায় (CD4 <200 বা গুরুতর সুযোগসন্ধানী সংক্রমণ) হলে তাকে AIDS বলে। নিয়মিত ART-এ HIV সম্পূর্ণ নিয়ন্ত্রণযোগ্য।\n• লক্ষণ (ধাপ অনুযায়ী): প্রাথমিক ২–৪ সপ্তাহে জ্বর, মাথাব্যথা, র‍্যাশ বা গলাব্যথার মতো ফ্লু লক্ষণ হতে পারে; দীর্ঘমেয়াদি ধাপে বছরের পর বছর কোনো লক্ষণ নাও থাকতে পারে।\n• কীভাবে ছড়ায় (এবং কীভাবে ছড়ায় না): শুধু রক্ত, বীর্য, যোনি/মলদ্বারের রস ও বুকের দুধের মাধ্যমে ছড়াতে পারে। হাত মেলানো, জড়িয়ে ধরা, একসাথে খাওয়া, পানি বা টয়লেট ব্যবহারে কখনোই HIV ছড়ায় না।\n• চিকিৎসা ও প্রতিরোধ: নিয়মিত ART সেবনে ভাইরাল লোড অদৃশ্য থাকে (U=U — যৌন সংক্রমণের ঝুঁকি শূন্য)। প্রতিরোধে কনডম, PrEP, ঝুঁকির ৭২ ঘণ্টার মধ্যে PEP এবং গর্ভবতী মায়ের ART (PMTCT) অত্যন্ত কার্যকর।\n• বৈশ্বিক পরিসংখ্যান (WHO/UNAIDS): বিশ্বে প্রায় ৪.১ কোটি PLHIV, ৩.২ কোটির বেশি ART চিকিৎসায়, ৯৫-৯৫-৯৫ লক্ষ্যমাত্রায় বর্তমান অগ্রগতি ৮৮% – ৮৯% – ৯৫%।',
    bodyEn:
      'Key verified facts from the World Health Organization (WHO) HIV and AIDS Fact Sheet (who.int/news-room/fact-sheets/detail/hiv-aids):\n\n• What are HIV & AIDS: HIV targets CD4 white blood cells. AIDS is the advanced stage (CD4 <200 cells/mm³ or severe opportunistic infections). With modern ART, HIV is a manageable long-term condition.\n• Symptoms by Stage: Acute phase (2–4 weeks) may feel flu-like (fever, headache, rash, sore throat, swollen lymph nodes); chronic latency often has no symptoms for years.\n• Transmission: Spread only via blood, semen, vaginal/rectal fluids, or breast milk. HIV is NEVER spread through hugging, shaking hands, kissing, or sharing food, water, or toilets.\n• Treatment & Prevention: Daily ART suppresses viral load to undetectable levels (U=U — zero sexual transmission). Prevention includes condoms, PrEP, 72-hour emergency PEP, sterile needles, and maternal ART (PMTCT).\n• Global WHO/UNAIDS Estimates: ~41.0M people living with HIV, ~1.2M new infections, ~570,000 HIV-related deaths, 32M+ accessing ART, and 88%–89%–95% global progress toward 95-95-95.',
    source: 'World Health Organization (WHO)',
    sourceTitle: 'WHO Newsroom — HIV and AIDS Fact Sheet',
    url: 'https://www.who.int/news-room/fact-sheets/detail/hiv-aids',
    countryApplicability: 'global',
  },
  {
    id: 'nih',
    slug: 'nih-hiv-fact-sheets',
    kind: 'RESOURCE',
    category: 'treatment-art',
    bn: 'HIV সম্পর্কিত তথ্যপত্র (NIH HIVinfo)',
    en: 'HIV fact sheets (NIH HIVinfo)',
    summaryBn:
      'ART, CD4, Viral Load, U=U ও দৈনন্দিন জীবনযাপন বিষয়ে সহজবোধ্য তথ্যপত্রের সংগ্রহ।',
    summaryEn:
      'Plain-language fact sheets covering ART, CD4, viral load, U=U, and living with HIV.',
    bodyBn:
      'রোগী ও পরিবারের জন্য তথ্যপত্রের সংগ্রহ। আন্তর্জাতিক উৎস হিসেবে যুক্ত করা হয়েছে; বাংলাদেশের জাতীয় প্রোটোকলের সঙ্গে মিলিয়ে দেখতে স্থানীয় চিকিৎসকের পরামর্শ নিন।',
    bodyEn:
      'A collection of plain-language fact sheets for individuals and families from NIH HIVinfo. Confirm Bangladesh-specific clinical protocols with a local clinician.',
    source: 'NIH HIVinfo',
    sourceTitle:
      'HIVinfo — Information on HIV/AIDS Treatment, Prevention and Research',
    url: 'https://hivinfo.nih.gov/',
    countryApplicability: 'global',
  },
  {
    id: 'asp',
    slug: 'bangladesh-art-centre-list',
    kind: 'RESOURCE',
    category: 'art-centre',
    bn: 'বাংলাদেশের সরকারি এআরটি (ART) কেন্দ্রের তালিকা',
    en: 'Bangladesh national ART centre list',
    summaryBn:
      'স্বাস্থ্য অধিদপ্তরের AIDS/STD Programme (NASP) প্রকাশিত সরকারি ART কেন্দ্রের তালিকা।',
    summaryEn:
      'Official list of government ART centres published by the Bangladesh AIDS/STD Programme (NASP).',
    bodyBn:
      'জাতীয় কর্মসূচির প্রকাশিত তালিকা। যাওয়ার আগে সংশ্লিষ্ট প্রতিষ্ঠানে সময়সূচি, প্রয়োজনীয় কাগজপত্র ও সেবার প্রাপ্যতা সরাসরি নিশ্চিত করুন। এই তালিকা প্রদর্শনের অর্থ কোনো প্রতিষ্ঠানের সঙ্গে আনুষ্ঠানিক অংশীদারিত্ব নয়।',
    bodyEn:
      'Consult the national programme’s official ART centre list and confirm hours and availability directly before visiting. Listing an official government resource does not imply a formal partnership.',
    source: 'AIDS/STD Programme (NASP) · Bangladesh',
    sourceTitle: 'Bangladesh AIDS/STD Programme — ART Centre List',
    url: NASP_ART_URL,
    countryApplicability: 'bangladesh',
  },
  {
    id: 'rights',
    slug: 'blast-legal-aid-contacts',
    kind: 'RIGHTS',
    category: 'legal-aid',
    bn: 'আইনি সহায়তার যোগাযোগ (BLAST)',
    en: 'Legal assistance contacts (BLAST)',
    summaryBn:
      'বৈষম্য, কর্মক্ষেত্রে অধিকার ও আইনি সুরক্ষার জন্য বাংলাদেশ লিগ্যাল এইড অ্যান্ড সার্ভিসেস ট্রাস্টের সহায়তা পাতা।',
    summaryEn:
      'Public legal-aid contact directory from the Bangladesh Legal Aid and Services Trust (BLAST).',
    bodyBn:
      'বাংলাদেশ লিগ্যাল এইড অ্যান্ড সার্ভিসেস ট্রাস্টের (BLAST) প্রকাশ্য সহায়তা পাতা। আইনি পরামর্শের জন্য সরাসরি যোগ্য আইনজীবী বা অনুমোদিত আইনি সহায়তা সংস্থার সঙ্গে যোগাযোগ করুন।',
    bodyEn:
      'Public help page of the Bangladesh Legal Aid and Services Trust (BLAST). Consult a qualified lawyer or authorised legal-aid organisation for specific legal advice.',
    source: 'BLAST',
    sourceTitle: 'BLAST — Get Help',
    url: 'https://blast.org.bd/gethelp/',
    countryApplicability: 'bangladesh',
  },
  {
    id: 'skills',
    slug: 'bangladesh-national-skills-portal',
    kind: 'RESOURCE',
    category: 'skills',
    bn: 'জাতীয় দক্ষতা পোর্টাল (NSDA)',
    en: 'National Skills Portal (NSDA)',
    summaryBn:
      'বাংলাদেশে কারিগরি ও বৃত্তিমূলক প্রশিক্ষণ এবং দক্ষতা উন্নয়নের সরকারি পোর্টাল।',
    summaryEn:
      'Bangladesh’s public portal for technical training and national skills development.',
    bodyBn:
      'বাংলাদেশে দক্ষতা উন্নয়ন ও প্রশিক্ষণের সরকারি পোর্টাল। কোনো প্রশিক্ষণ বা চাকরির আবেদনে আপনার HIV স্ট্যাটাস প্রকাশ করার প্রয়োজন নেই।',
    bodyEn:
      'Bangladesh’s official public portal for skills development and training. You are never required to disclose HIV status when exploring training or employment.',
    source: 'NSDA',
    sourceTitle: 'National Skills Development Authority Portal',
    url: 'https://www.skillsportal.gov.bd/',
    countryApplicability: 'bangladesh',
  },
  {
    id: 'unaids',
    slug: 'unaids-bangladesh-publications',
    kind: 'RESOURCE',
    category: 'hiv-basics',
    bn: 'বাংলাদেশে HIV পরিসংখ্যান ও দেশভিত্তিক প্রোফাইল (UNAIDS)',
    en: 'Bangladesh HIV Country Profile & Estimates (UNAIDS)',
    summaryBn:
      'UNAIDS বাংলাদেশ প্রোফাইল: আনুমানিক ১৯,০০০ PLHIV (পরিসর ১৭,০০০–২১,০০০), প্রাদুর্ভাব <০.১%, ৬৩% স্ট্যাটাস জানেন এবং ৪৪% ART চিকিৎসায় যুক্ত।',
    summaryEn:
      'UNAIDS Bangladesh Country Profile: ~19,000 estimated PLHIV (range 17,000–21,000), <0.1% adult prevalence, ~63% status awareness, and ~44% ART coverage.',
    bodyBn:
      'UNAIDS-এর দাপ্তরিক বাংলাদেশ প্রোফাইল (unaids.org) অনুযায়ী বাংলাদেশের প্রধান HIV পরিসংখ্যান:\n\n• সাধারণ প্রাপ্তবয়স্ক (১৫–৪৯ বছর) প্রাদুর্ভাব: <০.১% (নিম্ন-প্রাদুর্ভাব দেশ, তবে ঝুঁকিপূর্ণ জনগোষ্ঠীতে কেন্দ্রীভূত)\n• আনুমানিক মোট PLHIV (সব বয়স): প্রায় ১৯,০০০ জন (পরিসর ১৭,০০০–২১,০০০) — এর মধ্যে প্রাপ্তবয়স্ক প্রায় ১৮,০০০ এবং শিশু (০–১৪) ৫০০-এর কম\n• বার্ষিক নতুন সংক্রমণ: আনুমানিক ১,৫০০ (পরিসর ১,৩০০–১,৭০০)\n• বার্ষিক এইডস-জনিত মৃত্যু: আনুমানিক ৫৭০ জন\n• নিজের স্ট্যাটাস জানেন: প্রায় ৬৩%\n• ART চিকিৎসা কভারেজ: প্রায় ৪৪% (পরিসর ৪০%–৪৮%, শিশুদের মধ্যে প্রায় ৪৫%)\n\nসর্বশেষ বার্ষিক পরিসংখ্যান ও পদ্ধতি যাচাই করতে নিচের মূল UNAIDS বাংলাদেশ লিংকটি দেখুন।',
    bodyEn:
      'Key official epidemiological estimates from the UNAIDS Bangladesh Country Profile (unaids.org):\n\n• Adult (15–49) HIV Prevalence: <0.1% (low overall prevalence, with concentrated epidemics among key populations)\n• Estimated People Living with HIV (All Ages): ~19,000 (modeled range 17,000–21,000), including ~18,000 adults (15+) and <500 children (0–14)\n• Annual New HIV Infections: ~1,500 (range 1,300–1,700; <100 among children 0–14)\n• Annual AIDS-Related Deaths: ~570\n• Status Awareness: ~63% of people living with HIV know their status\n• Antiretroviral Therapy (ART) Coverage: ~44% overall (range 40%–48%; ~45% among children 0–14)\n\nAlways consult the official UNAIDS Bangladesh country page linked below for reference year and methodology.',
    source: 'UNAIDS',
    sourceTitle: 'UNAIDS — Bangladesh Country Profile',
    url: UNAIDS_BD_URL,
    countryApplicability: 'bangladesh',
  },

  // --- 2. Global Organizations (UNAIDS, UNICEF, WHO, Global Fund) & Global HIV/AIDS Briefs ---
  {
    id: 'org-unaids',
    slug: 'unaids-global-hiv-response',
    kind: 'ARTICLE',
    category: 'global-org',
    bn: 'UNAIDS — জাতিসংঘের যৌথ এইচআইভি/এইডস কর্মসূচি',
    en: 'UNAIDS — Joint United Nations Programme on HIV/AIDS',
    summaryBn:
      '২০৩০ সালের মধ্যে এইডস নির্মূলের লক্ষ্যে বিশ্বব্যাপী এবং বাংলাদেশে ৯৫-৯৫-৯৫ লক্ষ্যমাত্রা, মানবাধিকার ও বৈষম্য নিরসনে নেতৃত্বদানকারী জাতিসংঘ সংস্থা।',
    summaryEn:
      'Leads the global and Bangladesh effort to end AIDS as a public health threat by 2030 through 95-95-95 targets, data tracking, and human rights advocacy.',
    bodyBn:
      'UNAIDS হলো ১১টি জাতিসংঘ সংস্থার সমন্বয়ে গঠিত বৈশ্বিক নেতৃত্বদানকারী প্ল্যাটফর্ম। এটি বিশ্বজুড়ে এবং বাংলাদেশে সরকারের National AIDS/STD Programme (NASP), সিভিল সোসাইটি এবং PLHIV কমিউনিটি নেটওয়ার্কগুলোর সাথে কাজ করে।\n\nমূল কাজ:\n• ৯৫-৯৫-৯৫ লক্ষ্যমাত্রা (রোগ নির্ণয়, চিকিৎসা ও ভাইরাল সাপ্রেশন) পর্যবেক্ষণ\n• সামাজিক কুসংস্কার ও বৈষম্য দূরীকরণে নীতিনির্ধারণী সহায়তা\n• বিশ্বস্ত বৈশ্বিক ও দেশভিত্তিক পরিসংখ্যান এবং U=U সচেতনতা প্রচার।',
    bodyEn:
      'UNAIDS unites the efforts of 11 UN agencies to lead the global response to end AIDS by 2030. In Bangladesh, UNAIDS works alongside the government National AIDS/STD Programme (NASP), civil society, and PLHIV networks.\n\nCore focus:\n• Tracking the 95-95-95 diagnosis, ART treatment, and viral suppression targets\n• Championing human rights, zero discrimination, and stigma reduction\n• Publishing authoritative global & country HIV data and supporting the U=U consensus.',
    source: 'UNAIDS',
    sourceTitle: 'UNAIDS — About & Global AIDS Strategy',
    url: 'https://www.unaids.org/en/aboutunaids',
    countryApplicability: 'global',
  },
  {
    id: 'org-unicef',
    slug: 'unicef-hiv-children-adolescents-pmtct',
    kind: 'ARTICLE',
    category: 'global-org',
    bn: 'UNICEF — শিশু, কিশোর-কিশোরী ও গর্ভবতী মায়ের HIV সুরক্ষা (PMTCT)',
    en: 'UNICEF — Children, Adolescents & Pregnant Women HIV Programme',
    summaryBn:
      'unicef.org/hiv ও unicef.org/eca/what-we-do/hiv অনুযায়ী শিশুদের ART ব্যবধান দূর করা, নবজাতকের দ্রুত পরীক্ষা (EID), PMTCT এবং কিশোর-কিশোরীদের বৈষম্যমুক্ত সেবা নিশ্চিত করে।',
    summaryEn:
      'Per unicef.org/hiv and UNICEF regional programmes: closing the pediatric ART gap, Early Infant Diagnosis (EID), PMTCT for mothers, and stigma-free adolescent care.',
    bodyBn:
      'ইউনিসেফ (UNICEF)-এর দাপ্তরিক HIV কর্মসূচি (unicef.org/hiv এবং unicef.org/eca/what-we-do/hiv) বিশ্বজুড়ে শিশু, কিশোর-কিশোরী ও গর্ভবতী মায়েদের সুরক্ষায় নিবেদিত:\n\n• শিশুদের চিকিৎসা ব্যবধান (০–১৪ বছর): প্রাপ্তবয়স্কদের তুলনায় শিশুদের ART প্রাপ্তির হার এখনও কম এবং ৫ বছরের নিচের শিশুদের ঝুঁকি সবচেয়ে বেশি—তাই নবজাতকের দ্রুত রোগ নির্ণয় (Early Infant Diagnosis — EID) অত্যন্ত জরুরি।\n• মা থেকে শিশুতে সংক্রমণ প্রতিরোধ (PMTCT): গর্ভবতী ও স্তন্যদানকারী মায়েদের সময়মতো পরীক্ষা ও আজীবন ART চিকিৎসা নিশ্চিত করে নবজাতককে HIV-মুক্ত রাখা।\n• কিশোর-কিশোরী ও তরুণ (১০–২৪ বছর): সামাজিক কুসংস্কার দূর করে গোপনীয়, যুব-বান্ধব স্বাস্থ্যসেবা, পরীক্ষা ও মানসিক সহায়তা পৌঁছে দেওয়া।\n• ঝুঁকিপূর্ণ ও এতিম শিশুদের সুরক্ষা: শিক্ষা, সামাজিক নিরাপত্তা ও বৈষম্যহীন পরিবেশ নিশ্চিত করা।',
    bodyEn:
      'UNICEF’s official HIV programmes (unicef.org/hiv and unicef.org/eca/what-we-do/hiv) protect children, adolescents, and mothers worldwide:\n\n• Closing the Pediatric Gap (0–14): Children still trail adults in ART coverage and face disproportionate mortality under age 5, making Early Infant Diagnosis (EID) and immediate treatment critical.\n• Prevention of Mother-to-Child Transmission (PMTCT): Expanding timely antenatal testing and lifelong ART for pregnant and breastfeeding women to eliminate vertical transmission.\n• Adolescents & Young People (10–24): Tackling stigma, gender barriers, and testing gaps through youth-friendly, confidential health and psychosocial services.\n• Child Protection: Supporting children orphaned or made vulnerable by AIDS to stay in school and free from discrimination.',
    source: 'UNICEF',
    sourceTitle: 'UNICEF — HIV and AIDS Global & Regional Programmes',
    url: 'https://www.unicef.org/hiv',
    countryApplicability: 'global',
  },
  {
    id: 'unicef-eca-youth',
    slug: 'unicef-regional-adolescents-stigma-free-hiv-care',
    kind: 'RESOURCE',
    category: 'hiv-basics',
    bn: 'UNICEF আঞ্চলিক কার্যক্রম: কিশোর-কিশোরীদের HIV প্রতিরোধ, পরীক্ষা ও বৈষম্য নিরসন',
    en: 'UNICEF Regional Action: Youth-Friendly HIV Prevention, Testing & Ending Stigma',
    summaryBn:
      'unicef.org/eca/what-we-do/hiv থেকে নেওয়া কিশোর-কিশোরী ও তরুণদের জন্য গোপনীয় পরীক্ষা, কুসংস্কারমুক্ত কাউন্সেলিং ও স্বাস্থ্যসেবা সংযোগের নির্দেশিকা।',
    summaryEn:
      'Insights from unicef.org/eca/what-we-do/hiv on youth-friendly testing, breaking stigma barriers, maternal care, and community support for young people.',
    bodyBn:
      'ইউনিসেফের আঞ্চলিক HIV কর্মসূচি (unicef.org/eca/what-we-do/hiv) দেখায় যে অনেক কিশোর-কিশোরী সামাজিক ভয় ও কুসংস্কারের কারণে নিজের HIV স্ট্যাটাস জানে না এবং যুব-বান্ধব স্বাস্থ্যসেবায় পৌঁছাতে বাধার মুখে পড়ে।\n\nমূল উদ্যোগসমূহ:\n• কিশোর-কিশোরীদের জন্য গোপনীয় ও বন্ধুত্বপূর্ণ HIV টেস্টিং ও কাউন্সেলিং।\n• মা-ও-শিশু স্বাস্থ্যসেবার সাথে PMTCT সমন্বয়।\n• কমিউনিটি ও স্বাস্থ্যকর্মীদের মাঝে বৈষম্যহীন মনোভাব গড়ে তোলা।',
    bodyEn:
      'UNICEF’s regional HIV programme (unicef.org/eca/what-we-do/hiv) addresses hidden barriers faced by adolescents and vulnerable families — including fear of stigma, limited youth-friendly testing, and gaps in treatment continuity.\n\nKey Focus Areas:\n• Confidential, youth-friendly HIV testing and psychosocial support.\n• Integrating PMTCT into maternal and child healthcare.\n• Partnering with communities and clinicians to eliminate discrimination.',
    source: 'UNICEF (ECA Regional HIV Programme)',
    sourceTitle: 'UNICEF — What We Do: HIV',
    url: 'https://www.unicef.org/eca/what-we-do/hiv',
    countryApplicability: 'global',
  },
  {
    id: 'org-who-global',
    slug: 'who-global-hiv-clinical-guidelines',
    kind: 'ARTICLE',
    category: 'global-org',
    bn: 'WHO — বিশ্ব স্বাস্থ্য সংস্থার HIV তথ্যপত্র ও বৈশ্বিক চিকিৎসা নির্দেশিকা',
    en: 'WHO — Global HIV Fact Sheet, Treatment Guidelines & Prevention Standards',
    summaryBn:
      'who.int/news-room/fact-sheets/detail/hiv-aids অনুযায়ী নিরাপদ ART চিকিৎসা, U=U বৈজ্ঞানিক ঐকমত্য, PrEP/PEP প্রতিরোধ ও বিশ্বজুড়ে ৩.২ কোটির বেশি মানুষের চিকিৎসা নির্দেশিকা।',
    summaryEn:
      'Based on WHO’s official HIV/AIDS Fact Sheet: daily ART & U=U consensus, PrEP/PEP prevention, non-transmission through casual contact, and global clinical standards.',
    bodyBn:
      'বিশ্ব স্বাস্থ্য সংস্থা (WHO)-এর দাপ্তরিক তথ্যপত্র (who.int/news-room/fact-sheets/detail/hiv-aids) অনুযায়ী:\n\n• HIV কোনো সাধারণ মেলামেশায় (হাত মেলানো, জড়িয়ে ধরা, একসাথে খাওয়া) ছড়ায় না।\n• নিয়মিত ART ওষুধ সেবনের মাধ্যমে ভাইরাল লোড অদৃশ্য পর্যায়ে থাকে (U=U), ফলে যৌন সংক্রমণের ঝুঁকি শূন্য।\n• প্রতিরোধে কনডম, PrEP, ৭২ ঘণ্টার মধ্যে PEP এবং গর্ভবতী মায়ের ART অত্যন্ত কার্যকর।\n• বৈশ্বিকভাবে প্রায় ৪.১ কোটি মানুষ HIV নিয়ে জীবনযাপন করছেন এবং ৩.২ কোটির বেশি মানুষ ART গ্রহণ করছেন।',
    bodyEn:
      'According to the official WHO HIV/AIDS Fact Sheet (who.int/news-room/fact-sheets/detail/hiv-aids):\n\n• HIV is never spread by hugging, shaking hands, or sharing food, water, or toilets.\n• Consistent daily ART reduces viral load to undetectable levels (U=U — zero sexual transmission risk).\n• Effective prevention combines condoms, PrEP, 72-hour emergency PEP, sterile equipment, and maternal ART.\n• Globally ~41.0 million people live with HIV, with over 32 million accessing lifesaving ART.',
    source: 'World Health Organization (WHO)',
    sourceTitle: 'WHO Newsroom — HIV and AIDS Fact Sheet',
    url: 'https://www.who.int/news-room/fact-sheets/detail/hiv-aids',
    countryApplicability: 'global',
  },
  {
    id: 'org-global-fund',
    slug: 'global-fund-hiv-support-bangladesh',
    kind: 'ARTICLE',
    category: 'global-org',
    bn: 'The Global Fund — HIV চিকিৎসা ও কমিউনিটি কার্যক্রমে বৈশ্বিক অর্থায়ন',
    en: 'The Global Fund — Financing HIV Care & Community Programs',
    summaryBn:
      'বাংলাদেশসহ উন্নয়নশীল দেশগুলোতে বিনামূল্যে ART ওষুধ, পরীক্ষা ও কমিউনিটি-ভিত্তিক PLHIV সহায়তায় অর্থায়নকারী আন্তর্জাতিক অংশীদারিত্ব।',
    summaryEn:
      'International financing partnership supporting free ART supply, confidential testing, and community-led HIV programs in Bangladesh and worldwide.',
    bodyBn:
      'দ্য গ্লোবাল ফান্ড (The Global Fund) বিশ্বব্যাপী এইচআইভি, যক্ষ্মা ও ম্যালেরিয়া প্রতিরোধে অন্যতম বৃহৎ অর্থায়নকারী সংস্থা।\n\nমূল কাজ:\n• সরকারি ও কমিউনিটি অংশীদারদের মাধ্যমে বিনামূল্যে ART ওষুধ ও ল্যাব পরীক্ষা সহায়তা\n• ঝুঁকিপূর্ণ জনগোষ্ঠী ও PLHIV-নেতৃত্বাধীন কমিউনিটি সেবা জোরদার করা\n• মানবাধিকার ও স্বাস্থ্যব্যবস্থার টেকসই উন্নয়নে বিনিয়োগ।',
    bodyEn:
      'The Global Fund invests globally and in Bangladesh alongside national programmes and community organisations to expand HIV treatment and prevention.\n\nCore focus:\n• Supporting uninterrupted access to free ART medicines and diagnostics\n• Funding community-led PLHIV networks and drop-in counselling centres\n• Strengthening resilient, rights-based public health systems.',
    source: 'The Global Fund',
    sourceTitle: 'The Global Fund — HIV & AIDS Overview',
    url: 'https://www.theglobalfund.org/en/hiv/',
    countryApplicability: 'global',
  },
  {
    id: 'global-hiv-overview',
    slug: 'hiv-and-aids-global-overview-facts',
    kind: 'ARTICLE',
    category: 'hiv-global',
    bn: 'HIV ও AIDS — বৈশ্বিক চিত্র, ৯৫-৯৫-৯৫ লক্ষ্যমাত্রা ও U=U',
    en: 'HIV and AIDS — Global Overview, 95-95-95 Targets & U=U',
    summaryBn:
      'বিশ্বজুড়ে প্রায় ৪.০৮ কোটি মানুষ HIV নিয়ে সুস্থভাবে জীবনযাপন করছেন এবং ৩.১৬ কোটির বেশি মানুষ নিয়মিত ART চিকিৎসা নিচ্ছেন (UNAIDS)।',
    summaryEn:
      'Around 40.8M people live with HIV worldwide, over 31.6M access lifesaving ART, and U=U confirms effective treatment prevents sexual transmission (UNAIDS).',
    bodyBn:
      'আধুনিক চিকিৎসায় HIV এখন একটি নিয়ন্ত্রণযোগ্য দীর্ঘমেয়াদি স্বাস্থ্য অবস্থা। UNAIDS-এর বৈশ্বিক তথ্যপত্র অনুযায়ী:\n\n• বিশ্বজুড়ে প্রায় ৪ কোটি ৮ লক্ষ মানুষ HIV নিয়ে বসবাস করছেন।\n• প্রায় ৩ কোটি ১৬ লক্ষের বেশি মানুষ নিয়মিত অ্যান্টিরেট্রোভাইরাল থেরাপি (ART) গ্রহণ করছেন, ফলে এইডস-জনিত মৃত্যু ২০০০-এর দশকের শুরু থেকে ৬০%–৭০%-এর বেশি কমেছে।\n• ৯৫-৯৫-৯৫ লক্ষ্যমাত্রা: ৯৫% আক্রান্ত মানুষ নিজের অবস্থা জানবেন, তাদের ৯৫% নিয়মিত ART নেবেন, এবং চিকিৎসায় থাকা ৯৫%-এর ভাইরাল লোড নিয়ন্ত্রিত (undetectable) থাকবে।\n• U=U (Undetectable = Untransmittable): নিয়মিত ART সেবনের মাধ্যমে ভাইরাল লোড অদৃশ্য পর্যায়ে থাকলে যৌন সম্পর্কের মাধ্যমে অন্য কারও শরীরে HIV ছড়ায় না।',
    bodyEn:
      'With modern antiretroviral therapy (ART), HIV is a manageable long-term health condition. According to official UNAIDS global fact sheets:\n\n• Approximately 40.8 million people worldwide are living with HIV.\n• Over 31.6 million people are accessing lifesaving ART, cutting AIDS-related deaths by more than 60%–70% since their peak.\n• 95-95-95 Targets: 95% of people living with HIV know their status, 95% of those diagnosed receive sustained ART, and 95% of those on ART achieve viral suppression.\n• U=U (Undetectable = Untransmittable): Clinical trials prove that maintaining an undetectable viral load through daily ART reduces the risk of sexual transmission to zero.',
    source: 'UNAIDS',
    sourceTitle: 'UNAIDS Global HIV & AIDS Statistics Fact Sheet',
    url: 'https://www.unaids.org/en/resources/fact-sheet',
    countryApplicability: 'global',
  },

  // --- 3. Bangladesh PLHIV & Government ART Centres (All 8 Divisions — Full Verified Details) ---
  {
    id: 'plhiv-bsmmu-dhaka',
    slug: 'bsmmu-art-centre-dhaka',
    kind: 'SERVICE',
    category: 'art-centre',
    bn: 'বাংলাদেশ মেডিকেল বিশ্ববিদ্যালয় (BSMMU) ART কেন্দ্র, ঢাকা',
    en: 'Bangladesh Medical University (BSMMU) ART Centre, Dhaka',
    summaryBn:
      'শাহবাগ, ঢাকায় অবস্থিত বাংলাদেশের অন্যতম প্রধান সরকারি ART, ভাইরাল লোড ফলো-আপ ও কাউন্সেলিং কেন্দ্র।',
    summaryEn:
      'Premier government ART, viral load follow-up, and counselling centre at Shahbag, Dhaka under NASP/DGHS.',
    bodyBn:
      'বাংলাদেশ মেডিকেল বিশ্ববিদ্যালয় (পূর্বতন BSMMU) দেশের অন্যতম প্রধান সরকারি রেফারেল হাসপাতাল ও NASP/DGHS পরিচালিত ART কেন্দ্র।\n\nএখানে যেসব সেবা ও সহায়তা পাবেন:\n• সম্পূর্ণ বিনামূল্যে অ্যান্টিরেট্রোভাইরাল থেরাপি (ART) ওষুধ বিতরণ ও নিয়মিত রিফিল\n• গোপনীয় HIV পরীক্ষা ও প্রি/পোস্ট-টেস্ট কাউন্সেলিং (HTC)\n• CD4 কাউন্ট, ভাইরাল লোড পরীক্ষা ও ক্লিনিক্যাল ফলো-আপ সমন্বয়\n• জটিল বা সুযোগসন্ধানী সংক্রমণের (OI) জন্য বিশেষজ্ঞ চিকিৎসকের পরামর্শ ও রেফারেল\n• গর্ভবতী মায়েদের জন্য মা-ও-শিশু সুরক্ষা (PMTCT) সেবা।',
    bodyEn:
      'Bangladesh Medical University (formerly BSMMU) is Bangladesh’s flagship tertiary referral hospital and a primary NASP/DGHS government ART centre.\n\nServices & Help Available:\n• 100% free Antiretroviral Therapy (ART) medicines and regular prescription refills\n• Confidential HIV Testing & Counselling (HTC)\n• CD4 count, viral load monitoring, and routine clinical follow-up\n• Specialist medical referrals for opportunistic infections (OI) and co-morbidities\n• Maternal & child prevention (PMTCT) guidance for expectant mothers.',
    source: 'Bangladesh Medical University (BMU / BSMMU) · DGHS/NASP',
    sourceTitle: 'Bangladesh Medical University Official Portal',
    url: 'https://www.bmu.ac.bd',
    countryApplicability: 'bangladesh',
    division: 'Dhaka',
    district: 'Dhaka',
    upazila: 'Shahbag',
    address: 'Shahbag, Dhaka-1000 (BMU / BSMMU ART Corner)',
    publicPhone: '+88-02-55165600, +88-02-55165612',
    publicEmail: 'info@bmu.ac.bd',
    openingHours: 'Sat–Thu, 8:30 AM – 2:30 PM (Government Outdoor)',
    eligibility: 'Free ART medicine, viral load follow-up, confidential counselling & specialist care',
  },
  {
    id: 'plhiv-idh-dhaka',
    slug: 'idh-mohakhali-art-centre-dhaka',
    kind: 'SERVICE',
    category: 'art-centre',
    bn: 'সংক্রামক ব্যাধি হাসপাতাল (IDH) ART কেন্দ্র, মহাখালী, ঢাকা',
    en: 'Infectious Diseases Hospital (IDH) ART Centre, Mohakhali, Dhaka',
    summaryBn:
      'মহাখালী, ঢাকায় অবস্থিত সরকারি সংক্রামক ব্যাধি হাসপাতালের ডেডিকেটেড ART, OI চিকিৎসা ও কাউন্সেলিং কেন্দ্র।',
    summaryEn:
      'Dedicated government ART dispensing, opportunistic infection care, and counselling unit at Mohakhali, Dhaka.',
    bodyBn:
      'মহাখালীর সরকারি সংক্রামক ব্যাধি হাসপাতাল (IDH) বাংলাদেশের অন্যতম প্রধান ডেডিকেটেড সংক্রামক রোগ চিকিৎসা ও সরকারি ART কেন্দ্র।\n\nএখানে যেসব সেবা ও সহায়তা পাবেন:\n• বিনামূল্যে সরকারি ART (ARV) ওষুধ প্রদান ও নিয়মিত ফলো-আপ\n• সুযোগসন্ধানী সংক্রমণ (যেমন টিবি, নিউমোনিয়া, ফাঙ্গাল ইনফেকশন) চিকিৎসা ও ভর্তি সেবা\n• গোপনীয় HIV কাউন্সেলিং, পরীক্ষা ও ওষুধ নিয়মিত খাওয়ার পরামর্শ\n• ঢাকা ও আশেপাশের জেলার রোগীদের জন্য জরুরি সংক্রামক রোগ ব্যবস্থাপনা।',
    bodyEn:
      'The Infectious Diseases Hospital (IDH) at Mohakhali is Bangladesh’s dedicated public infectious-disease hospital housing a core NASP-supported ART unit.\n\nServices & Help Available:\n• Free government Antiretroviral (ARV) medicines and routine follow-up\n• Outpatient and inpatient management of opportunistic infections (TB, fungal, respiratory)\n• Confidential HIV counselling, testing, and adherence support\n• 24/7 emergency infectious-disease triage with daytime ART outpatient dispensing.',
    source: 'Infectious Diseases Hospital (IDH) · DGHS/NASP',
    sourceTitle: 'DGHS — Infectious Diseases Hospital, Mohakhali',
    url: 'https://dghs.gov.bd/',
    countryApplicability: 'bangladesh',
    division: 'Dhaka',
    district: 'Dhaka',
    upazila: 'Mohakhali',
    address: 'Mohakhali (TB Gate Area), Dhaka-1212',
    publicPhone: '+8802-9899432, +8801715-472261',
    publicEmail: 'didh@hospi.dghs.gov.bd',
    openingHours: 'Sat–Thu, 8:00 AM – 2:30 PM (Hospital Emergency 24/7)',
    eligibility: 'Free government ART, opportunistic infection treatment, inpatient care & counselling',
  },
  {
    id: 'plhiv-dmch-dhaka',
    slug: 'dmch-art-htc-corner-dhaka',
    kind: 'SERVICE',
    category: 'testing',
    bn: 'ঢাকা মেডিকেল কলেজ হাসপাতাল (DMCH) HIV টেস্টিং ও ART কর্নার',
    en: 'Dhaka Medical College Hospital (DMCH) HTC & ART Corner',
    summaryBn:
      'ঢাকা মেডিকেল কলেজ হাসপাতালে গোপনীয় HIV পরীক্ষা (HTC), PMTCT স্ক্রিনিং, কাউন্সেলিং ও চিকিৎসা সমন্বয়।',
    summaryEn:
      'Confidential HIV testing & counselling (HTC), antenatal PMTCT screening, and clinical care linkage at DMCH.',
    bodyBn:
      'দেশের বৃহত্তম সরকারি মেডিকেল কলেজ হাসপাতাল ঢাকা মেডিকেল কলেজ হাসপাতালে (DMCH) NASP-নির্দেশিত গোপনীয় HIV পরীক্ষা, কাউন্সেলিং ও রেফারেল সেবা চালু আছে।\n\nএখানে যেসব সেবা ও সহায়তা পাবেন:\n• গোপনীয় HIV টেস্টিং ও কাউন্সেলিং (HTC)\n• গর্ভবতী মায়েদের জন্য প্রসবকালীন HIV স্ক্রিনিং ও মা-থেকে-শিশুতে সংক্রমণ প্রতিরোধ (PMTCT)\n• সরকারি ART কেন্দ্রে সরাসরি রেফারেল ও ফলো-আপ সমন্বয়\n• জরুরি ও বহির্বিভাগে সকল ধরনের বিশেষজ্ঞ চিকিৎসা সহায়তা।',
    bodyEn:
      'As Bangladesh’s largest public tertiary teaching hospital, Dhaka Medical College Hospital (DMCH) provides NASP-aligned HIV testing, maternal screening, and clinical linkage.\n\nServices & Help Available:\n• Confidential HIV Testing & Counselling (HTC)\n• Antenatal screening and Prevention of Mother-to-Child Transmission (PMTCT)\n• Direct linkage and referral to free government ART units\n• Full multi-specialty public hospital support.',
    source: 'Dhaka Medical College Hospital (DMCH) · DGHS',
    sourceTitle: 'Dhaka Medical College Hospital Official Website',
    url: 'https://dmch.gov.bd',
    countryApplicability: 'bangladesh',
    division: 'Dhaka',
    district: 'Dhaka',
    upazila: 'Bakshibazar',
    address: 'Secretariat Road, Bakshibazar, Dhaka-1000',
    publicPhone: '+88-02-55165001',
    publicEmail: 'dmch@hospi.dghs.gov.bd',
    openingHours: 'Sat–Thu, 8:00 AM – 2:30 PM (HTC & Outdoor)',
    eligibility: 'Confidential HTC testing, PMTCT antenatal screening & NASP clinical care linkage',
  },
  {
    id: 'plhiv-narayanganj',
    slug: 'narayanganj-300-bed-hospital-art',
    kind: 'SERVICE',
    category: 'art-centre',
    bn: '৩০০ শয্যাবিশিষ্ট জেনারেল হাসপাতাল ART কর্নার, নারায়ণগঞ্জ',
    en: '300-Bedded General Hospital ART & HTC Corner, Narayanganj',
    summaryBn:
      'খানপুর, নারায়ণগঞ্জের সরকারি ৩০০ শয্যা হাসপাতালে গোপনীয় HIV পরীক্ষা, কাউন্সেলিং ও ART ফলো-আপ সেবা।',
    summaryEn:
      'District public hospital in Khanpur, Narayanganj offering confidential HIV counselling, testing, and ART care linkage.',
    bodyBn:
      'নারায়ণগঞ্জ ও আশেপাশের এলাকার মানুষ যেন ঢাকায় যাতায়াত না করেই স্থানীয়ভাবে চিকিৎসা নিতে পারেন, সেজন্য খানপুর ৩০০ শয্যাবিশিষ্ট জেনারেল হাসপাতালে NASP-সমর্থিত সেবা দেওয়া হয়।\n\nএখানে যেসব সেবা ও সহায়তা পাবেন:\n• গোপনীয় HIV পরীক্ষা ও কাউন্সেলিং (HTC)\n• নিবন্ধিত ব্যক্তিদের জন্য সরকারি ART ফলো-আপ ও ওষুধ সমন্বয়\n• টিবি/সংক্রমণ স্ক্রিনিং ও প্রয়োজনীয় রেফারেল সহায়তা।',
    bodyEn:
      'Located in Khanpur, Narayanganj 300-Bedded General Hospital delivers district-level HIV testing, counselling, and treatment continuity under DGHS/NASP.\n\nServices & Help Available:\n• Confidential HIV Testing & Counselling (HTC)\n• Local ART follow-up and free government medicine linkage\n• Opportunistic infection screening and referral to Dhaka tertiary centres when needed.',
    source: '300-Bedded General Hospital, Narayanganj · DGHS',
    sourceTitle: 'Narayanganj District Public Health Portal',
    url: 'https://www.narayanganj.gov.bd/',
    countryApplicability: 'bangladesh',
    division: 'Dhaka',
    district: 'Narayanganj',
    upazila: 'Narayanganj Sadar',
    address: '17/1 Isha Kha Road, Khanpur, Narayanganj',
    publicPhone: '+8802-7643622, +8801730-324785',
    publicEmail: 'narayanganjd@hospi.dghs.gov.bd',
    openingHours: 'Sat–Thu, 8:00 AM – 2:30 PM',
    eligibility: 'Confidential HIV testing, counselling & ART follow-up under DGHS/NASP',
  },
  {
    id: 'plhiv-cmch-chattogram',
    slug: 'cmch-art-centre-chattogram',
    kind: 'SERVICE',
    category: 'art-centre',
    bn: 'চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল (CMCH) ART কেন্দ্র',
    en: 'Chattogram Medical College Hospital (CMCH) ART Centre',
    summaryBn:
      'চট্টগ্রাম বিভাগের মূল সরকারি ART, ভাইরাল লোড ফলো-আপ, PMTCT ও গোপনীয় কাউন্সেলিং কেন্দ্র।',
    summaryEn:
      'Primary regional government ART, PMTCT, counselling, and clinical follow-up hub for Chattogram division.',
    bodyBn:
      'চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল (CMCH) চট্টগ্রাম বিভাগের সবচেয়ে বড় সরকারি মেডিকেল কলেজ হাসপাতাল ও NASP-পরিচালিত মূল ART কেন্দ্র।\n\nএখানে যেসব সেবা ও সহায়তা পাবেন:\n• সম্পূর্ণ বিনামূল্যে সরকারি ART ওষুধ বিতরণ ও নিয়মিত রিফিল\n• গোপনীয় HIV পরীক্ষা (HTC) ও প্রি/পোস্ট-টেস্ট কাউন্সেলিং\n• গর্ভবতী মায়েদের জন্য PMTCT স্ক্রিনিং ও মা-শিশু সুরক্ষা চিকিৎসা\n• নিয়মিত ক্লিনিক্যাল ফলো-আপ ও জটিল রোগের বিশেষজ্ঞ চিকিৎসা।',
    bodyEn:
      'Chattogram Medical College Hospital (CMCH) is the main regional public tertiary hospital and NASP-operated ART centre for Chattogram division.\n\nServices & Help Available:\n• Free government Antiretroviral Therapy (ART) dispensing and refills\n• Confidential HIV testing (HTC) and psychosocial counselling\n• Antenatal PMTCT screening and maternal-infant care\n• Routine clinical monitoring and multi-specialty hospital referrals.',
    source: 'Chattogram Medical College Hospital (CMCH) · DGHS/NASP',
    sourceTitle: 'Chattogram Medical College Hospital Official Website',
    url: 'https://cmch.gov.bd',
    countryApplicability: 'bangladesh',
    division: 'Chattogram',
    district: 'Chattogram',
    upazila: 'Chattogram Sadar',
    address: 'K.B. Fazlul Kader Road, Panchlaish, Chattogram',
    publicPhone: '+88-02-41356220',
    publicEmail: 'cmch@hospi.dghs.gov.bd',
    openingHours: 'Sat–Thu, 8:00 AM – 2:30 PM',
    eligibility: 'Free government ART medicine, PMTCT maternal care, testing & clinical follow-up',
  },
  {
    id: 'plhiv-cumilla-mch',
    slug: 'cumilla-mch-art-centre',
    kind: 'SERVICE',
    category: 'art-centre',
    bn: 'কুমিল্লা মেডিকেল কলেজ হাসপাতাল ART কেন্দ্র',
    en: 'Cumilla Medical College Hospital ART Centre',
    summaryBn:
      'কুমিল্লা ও পার্শ্ববর্তী জেলাগুলোর জন্য NASP-পরিচালিত সরকারি ART চিকিৎসা ও কাউন্সেলিং কেন্দ্র।',
    summaryEn:
      'Government ART treatment and confidential counselling centre serving Cumilla and neighbouring districts.',
    bodyBn:
      'কুমিল্লা মেডিকেল কলেজ হাসপাতালের সরকারি ART কেন্দ্রে কুমিল্লা, ব্রাহ্মণবাড়িয়া, চাঁদপুর ও আশেপাশের জেলার রোগীরা বিনামূল্যে চিকিৎসা ও পরামর্শ নিতে পারেন।\n\nএখানে যেসব সেবা ও সহায়তা পাবেন:\n• নিবন্ধিত PLHIV-দের জন্য বিনামূল্যে নিয়মিত ART ওষুধ\n• গোপনীয় HIV পরীক্ষা ও কাউন্সেলিং\n• নিয়মিত স্বাস্থ্য পরীক্ষা, ওষুধ সেবনের পরামর্শ ও ফলো-আপ।',
    bodyEn:
      'Cumilla Medical College Hospital operates a NASP-supported government ART centre serving Cumilla, Brahmanbaria, Chandpur, and nearby districts.\n\nServices & Help Available:\n• Free regular Antiretroviral Therapy (ART) medicines for registered patients\n• Confidential HIV testing and counselling\n• Ongoing clinical check-ups, adherence counselling, and hospital referrals.',
    source: 'Cumilla Medical College Hospital · DGHS/NASP',
    sourceTitle: 'DGHS — Cumilla Medical College Hospital',
    url: 'https://dghs.gov.bd/',
    countryApplicability: 'bangladesh',
    division: 'Chattogram',
    district: 'Cumilla',
    upazila: 'Cumilla Sadar',
    address: 'Kuchaitoli, Cumilla',
    publicPhone: '+8801820-652123, +8801701-248093',
    publicEmail: 'comch@hospi.dghs.gov.bd',
    openingHours: 'Sat–Thu, 8:00 AM – 2:30 PM',
    eligibility: 'Free government ART medicine, confidential counselling & clinical follow-up',
  },
  {
    id: 'plhiv-coxsbazar',
    slug: 'coxsbazar-sadar-hospital-art-centre',
    kind: 'SERVICE',
    category: 'art-centre',
    bn: '২৫০ শয্যাবিশিষ্ট জেলা সদর হাসপাতাল ART কেন্দ্র, কক্সবাজার',
    en: '250-Bed District Sadar Hospital ART Centre, Cox’s Bazar',
    summaryBn:
      'কক্সবাজার জেলা সদর হাসপাতালে সরকারি ART, গোপনীয় পরীক্ষা ও কাউন্সেলিং কেন্দ্র (উখিয়া UHC-এর সাথে সমন্বিত)।',
    summaryEn:
      'Government ART and confidential counselling hub at Cox’s Bazar 250-Bed Sadar Hospital (linked with Ukhia UHC).',
    bodyBn:
      'কক্সবাজার ২৫০ শয্যাবিশিষ্ট জেলা সদর হাসপাতালের সরকারি ART কেন্দ্রটি স্থানীয় জনগোষ্ঠী ও পুরো কক্সবাজার অঞ্চলের জন্য বিনামূল্যে HIV চিকিৎসা ও কাউন্সেলিং দেয়।\n\nএখানে যেসব সেবা ও সহায়তা পাবেন:\n• বিনামূল্যে সরকারি ART ওষুধ বিতরণ ও ফলো-আপ\n• গোপনীয় HIV টেস্টিং ও কাউন্সেলিং (HTC)\n• উখিয়া উপজেলা স্বাস্থ্য কমপ্লেক্সসহ স্থানীয় স্বাস্থ্যকেন্দ্রের সাথে সমন্বিত রেফারেল ও মাতৃস্বাস্থ্য সেবা।',
    bodyEn:
      'Cox’s Bazar 250-Bed District Sadar Hospital runs a major NASP government ART unit coordinated alongside Ukhia Upazila Health Complex.\n\nServices & Help Available:\n• Free Antiretroviral Therapy (ART) dispensing and ongoing follow-up\n• Confidential HIV Testing & Counselling (HTC)\n• Coordinated care referrals with Ukhia UHC and district maternal health services.',
    source: "250-Bed District Sadar Hospital, Cox's Bazar · DGHS/NASP",
    sourceTitle: "DGHS — Cox's Bazar 250-Bed District Sadar Hospital",
    url: 'https://dghs.gov.bd/',
    countryApplicability: 'bangladesh',
    division: 'Chattogram',
    district: "Cox's Bazar",
    upazila: "Cox's Bazar Sadar",
    address: "Hospital Road, Cox's Bazar Sadar, Cox's Bazar",
    publicPhone: '+880341-63884, +8801701-248199',
    publicEmail: 'coxsbazar@hospi.dghs.gov.bd',
    openingHours: 'Sat–Thu, 8:00 AM – 2:30 PM',
    eligibility: 'Free government ART dispensing, HTC testing, counselling & Ukhia UHC coordination',
  },
  {
    id: 'plhiv-sylhet-mag',
    slug: 'sylhet-mag-osmani-art-centre',
    kind: 'SERVICE',
    category: 'art-centre',
    bn: 'সিলেট এমএজি ওসমানী মেডিকেল কলেজ হাসপাতাল ART কেন্দ্র',
    en: 'Sylhet MAG Osmani Medical College Hospital ART Centre',
    summaryBn:
      'সিলেট বিভাগের প্রধান সরকারি ART চিকিৎসা, পরীক্ষা, PMTCT ও কাউন্সেলিং কেন্দ্র।',
    summaryEn:
      'Primary divisional government ART, testing, PMTCT, and counselling hub in Sylhet.',
    bodyBn:
      'সিলেট এমএজি ওসমানী মেডিকেল কলেজ হাসপাতাল (SOMCH) সিলেট বিভাগের প্রধান সরকারি মেডিকেল কলেজ হাসপাতাল ও NASP-পরিচালিত ART কেন্দ্র।\n\nএখানে যেসব সেবা ও সহায়তা পাবেন:\n• সম্পূর্ণ বিনামূল্যে সরকারি ART ওষুধ ও নিয়মিত ফলো-আপ\n• গোপনীয় HIV পরীক্ষা (HTC) ও প্রি/পোস্ট-টেস্ট কাউন্সেলিং\n• গর্ভবতী মায়েদের জন্য PMTCT স্ক্রিনিং ও নিরাপদ প্রসব পরামর্শ\n• সিলেট বিভাগের চার জেলার জন্য বিশেষজ্ঞ চিকিৎসা ও রেফারেল সেবা।',
    bodyEn:
      'Sylhet MAG Osmani Medical College Hospital (SOMCH) is the central divisional public hospital and NASP government ART hub for Sylhet division.\n\nServices & Help Available:\n• Free Antiretroviral Therapy (ART) medication and routine monitoring\n• Confidential HIV Testing & Counselling (HTC)\n• Antenatal PMTCT screening and mother-child protection services\n• Divisional tertiary specialist referrals across all four Sylhet districts.',
    source: 'Sylhet MAG Osmani Medical College Hospital (SOMCH) · DGHS/NASP',
    sourceTitle: 'SOMCH Official Website',
    url: 'https://www.somch.gov.bd',
    countryApplicability: 'bangladesh',
    division: 'Sylhet',
    district: 'Sylhet',
    upazila: 'Sylhet Sadar',
    address: 'Medical Road, Kajolshah, Sylhet',
    publicPhone: '+8802-996631213, +8801312-130300',
    publicEmail: 'magomch@hospi.dghs.gov.bd',
    openingHours: 'Sat–Thu, 8:00 AM – 2:30 PM',
    eligibility: 'Free government ART medicine, confidential HTC testing, PMTCT & divisional referrals',
  },
  {
    id: 'plhiv-moulvibazar',
    slug: 'moulvibazar-sadar-hospital-art-centre',
    kind: 'SERVICE',
    category: 'art-centre',
    bn: 'মৌলভীবাজার ২৫০ শয্যা জেলা সদর হাসপাতাল ART কেন্দ্র',
    en: 'Moulvibazar 250-Bed District Sadar Hospital ART Centre',
    summaryBn:
      'মৌলভীবাজার ও সিলেট অঞ্চলের জন্য জেলা সদর হাসপাতালের সরকারি ART রিফিল ও কাউন্সেলিং ইউনিট।',
    summaryEn:
      'District government ART refill and counselling unit serving Moulvibazar and nearby Sylhet division areas.',
    bodyBn:
      'মৌলভীবাজার ২৫০ শয্যাবিশিষ্ট জেলা সদর হাসপাতালে NASP-এর অধীনে সরকারি ART ও কাউন্সেলিং সেবা দেওয়া হয়, যাতে স্থানীয় মানুষ দীর্ঘ পথ ভ্রমণ না করেই নিয়মিত চিকিৎসা চালিয়ে যেতে পারেন।\n\nএখানে যেসব সেবা ও সহায়তা পাবেন:\n• বিনামূল্যে সরকারি ART ওষুধ বিতরণ ও নিয়মিত রিফিল\n• গোপনীয় HIV পরীক্ষা ও কাউন্সেলিং\n• স্থানীয় স্বাস্থ্য ফলো-আপ ও প্রয়োজনে সিলেট ওসমানী হাসপাতালে রেফারেল।',
    bodyEn:
      'Moulvibazar 250-Bed District Sadar Hospital delivers decentralized NASP government ART and counselling so local residents can maintain uninterrupted care close to home.\n\nServices & Help Available:\n• Free Antiretroviral Therapy (ART) refills and treatment follow-up\n• Confidential HIV testing and counselling\n• Local outpatient clinical support with linkage to Sylhet SOMCH when required.',
    source: '250-Bed District Sadar Hospital, Moulvibazar · DGHS/NASP',
    sourceTitle: 'Moulvibazar District Portal',
    url: 'https://www.moulvibazar.gov.bd/',
    countryApplicability: 'bangladesh',
    division: 'Sylhet',
    district: 'Moulvibazar',
    upazila: 'Moulvibazar Sadar',
    address: 'Dhaka-Sylhet Highway, Moulvibazar Sadar, Moulvibazar',
    publicPhone: '+880861-53038, +8801716-374301',
    publicEmail: 'moulavibazar@hospi.dghs.gov.bd',
    openingHours: 'Sat–Thu, 8:00 AM – 2:30 PM',
    eligibility: 'Free district-level ART refills, confidential counselling & HIV testing',
  },
  {
    id: 'plhiv-khulna-mch',
    slug: 'khulna-mch-art-centre',
    kind: 'SERVICE',
    category: 'art-centre',
    bn: 'খুলনা মেডিকেল কলেজ হাসপাতাল (KMCH) ART কেন্দ্র',
    en: 'Khulna Medical College Hospital (KMCH) ART Centre',
    summaryBn:
      'খুলনা বিভাগের প্রধান সরকারি ART চিকিৎসা, ল্যাব ফলো-আপ ও গোপনীয় কাউন্সেলিং কেন্দ্র।',
    summaryEn:
      'Divisional government ART, laboratory monitoring, counselling, and follow-up centre serving Khulna division.',
    bodyBn:
      'খুলনা মেডিকেল কলেজ হাসপাতাল (KMCH) খুলনা বিভাগের প্রধান সরকারি মেডিকেল কলেজ হাসপাতাল ও NASP-পরিচালিত ART কেন্দ্র।\n\nএখানে যেসব সেবা ও সহায়তা পাবেন:\n• সম্পূর্ণ বিনামূল্যে সরকারি ART ওষুধ ও নিয়মিত রিফিল\n• গোপনীয় HIV পরীক্ষা (HTC) ও কাউন্সেলিং\n• ল্যাবরেটরি ফলো-আপ ও সুযোগসন্ধানী সংক্রমণের চিকিৎসা\n• খুলনা বিভাগের সকল জেলার রোগীদের জন্য বিশেষজ্ঞ রেফারেল সেবা।',
    bodyEn:
      'Khulna Medical College Hospital (KMCH) serves as the divisional government ART and HIV care hub for Khulna division under NASP/DGHS.\n\nServices & Help Available:\n• Free Antiretroviral Therapy (ART) medicines and refills\n• Confidential HIV Testing & Counselling (HTC)\n• Laboratory monitoring and treatment of opportunistic infections\n• Regional tertiary referrals across Khulna division.',
    source: 'Khulna Medical College Hospital (KMCH) · DGHS/NASP',
    sourceTitle: 'Khulna Medical College Hospital Official Website',
    url: 'https://kmch.khulna.gov.bd',
    countryApplicability: 'bangladesh',
    division: 'Khulna',
    district: 'Khulna',
    upazila: 'Khulna Sadar',
    address: 'Boyra, Khulna-9000',
    publicPhone: '+8801701-248107',
    publicEmail: 'kmch@hospi.dghs.gov.bd',
    openingHours: 'Sat–Thu, 8:00 AM – 2:30 PM',
    eligibility: 'Free government ART medicine, confidential counselling & divisional clinical care',
  },
  {
    id: 'plhiv-rajshahi-mch',
    slug: 'rajshahi-mch-art-centre',
    kind: 'SERVICE',
    category: 'art-centre',
    bn: 'রাজশাহী মেডিকেল কলেজ হাসপাতাল (RMCH) ART কেন্দ্র',
    en: 'Rajshahi Medical College Hospital (RMCH) ART Centre',
    summaryBn:
      'রাজশাহী ও উত্তরাঞ্চলের জন্য সরকারি মেডিকেল কলেজ হাসপাতালে বিনামূল্যে ART চিকিৎসা ও কাউন্সেলিং।',
    summaryEn:
      'Divisional government ART and confidential HIV counselling centre at Rajshahi Medical College Hospital.',
    bodyBn:
      'রাজশাহী মেডিকেল কলেজ হাসপাতাল (RMCH) উত্তরাঞ্চল ও রাজশাহী বিভাগের প্রধান সরকারি মেডিকেল কলেজ হাসপাতাল এবং NASP-পরিচালিত ART কেন্দ্র।\n\nএখানে যেসব সেবা ও সহায়তা পাবেন:\n• নিবন্ধিত রোগীদের জন্য সম্পূর্ণ বিনামূল্যে ART ওষুধ\n• গোপনীয় HIV পরীক্ষা ও প্রি/পোস্ট-টেস্ট কাউন্সেলিং\n• নিয়মিত ক্লিনিক্যাল চেক-আপ, ফলো-আপ ও বিশেষজ্ঞ চিকিৎসকের পরামর্শ।',
    bodyEn:
      'Rajshahi Medical College Hospital (RMCH) is the main regional public hospital and NASP government ART hub for Rajshahi division.\n\nServices & Help Available:\n• Free Antiretroviral Therapy (ART) medicines and refills\n• Confidential HIV testing and psychosocial counselling\n• Routine clinical check-ups, monitoring, and multi-specialty public hospital care.',
    source: 'Rajshahi Medical College Hospital (RMCH) · DGHS/NASP',
    sourceTitle: 'Rajshahi Medical College Official Website',
    url: 'https://rmc.edu.bd',
    countryApplicability: 'bangladesh',
    division: 'Rajshahi',
    district: 'Rajshahi',
    upazila: 'Rajshahi Sadar',
    address: 'Laxmipur, Rajshahi-6100',
    publicPhone: '+88-0721-772150',
    publicEmail: 'rmch@hospi.dghs.gov.bd',
    openingHours: 'Sat–Thu, 8:00 AM – 2:30 PM',
    eligibility: 'Free government ART refills, confidential testing & medical follow-up',
  },
  {
    id: 'plhiv-dinajpur',
    slug: 'dinajpur-general-hospital-art-centre',
    kind: 'SERVICE',
    category: 'art-centre',
    bn: '২৫০ শয্যাবিশিষ্ট জেনারেল হাসপাতাল ART কর্নার, দিনাজপুর',
    en: '250-Bed General Hospital ART & HTC Corner, Dinajpur',
    summaryBn:
      'রংপুর বিভাগের জন্য দিনাজপুর সরকারি জেনারেল হাসপাতালে HIV পরীক্ষা, কাউন্সেলিং ও ART সমন্বয়।',
    summaryEn:
      'Regional public hospital HIV testing, counselling, and ART coordination hub in Rangpur division.',
    bodyBn:
      'রংপুর বিভাগের মানুষদের জন্য দিনাজপুর ২৫০ শয্যাবিশিষ্ট জেনারেল হাসপাতালে NASP-সমর্থিত HIV পরীক্ষা, কাউন্সেলিং ও চিকিৎসা ফলো-আপ সেবা প্রদান করা হয়।\n\nএখানে যেসব সেবা ও সহায়তা পাবেন:\n• গোপনীয় HIV পরীক্ষা ও কাউন্সেলিং (HTC)\n• সরকারি ART চিকিৎসা সমন্বয় ও নিয়মিত ফলো-আপ\n• উত্তরাঞ্চলের রোগীদের জন্য রেফারেল ও সাধারণ চিকিৎসা সহায়তা।',
    bodyEn:
      'Dinajpur 250-Bed General Hospital supports Rangpur division with NASP-guided HIV testing, counselling, and treatment coordination.\n\nServices & Help Available:\n• Confidential HIV Testing & Counselling (HTC)\n• Regional ART treatment coordination and follow-up\n• Public hospital outpatient care and referral linkage.',
    source: '250-Bed General Hospital, Dinajpur · DGHS/NASP',
    sourceTitle: 'Dinajpur District Public Portal',
    url: 'https://www.dinajpur.gov.bd/',
    countryApplicability: 'bangladesh',
    division: 'Rangpur',
    district: 'Dinajpur',
    upazila: 'Dinajpur Sadar',
    address: 'Hospital Road, Dinajpur Sadar, Dinajpur-5200',
    publicPhone: '+880531-64023, +8801712-711585',
    publicEmail: 'dinajpur@hospi.dghs.gov.bd',
    openingHours: 'Sat–Thu, 8:00 AM – 2:30 PM',
    eligibility: 'Confidential HIV testing, counselling & ART treatment coordination in Rangpur division',
  },
  {
    id: 'plhiv-barishal-sbmch',
    slug: 'barishal-sbmch-art-htc-hub',
    kind: 'SERVICE',
    category: 'hospital',
    bn: 'শের-ই-বাংলা মেডিকেল কলেজ হাসপাতাল (SBMCH) HIV সেবা ও রেফারেল হাব, বরিশাল',
    en: 'Sher-e-Bangla Medical College Hospital (SBMCH) HIV Care Hub, Barishal',
    summaryBn:
      'বরিশাল বিভাগের প্রধান সরকারি মেডিকেল কলেজ হাসপাতালে গোপনীয় HIV স্ক্রিনিং, কাউন্সেলিং ও চিকিৎসা সমন্বয়।',
    summaryEn:
      'Primary divisional public hospital for confidential HIV screening, counselling, and treatment linkage in Barishal division.',
    bodyBn:
      'শের-ই-বাংলা মেডিকেল কলেজ হাসপাতাল (SBMCH) বরিশাল বিভাগের সর্বোচ্চ সরকারি চিকিৎসা কেন্দ্র। পটুয়াখালী ২৫০ শয্যা জেনারেল হাসপাতালের সাথে সমন্বয়ে এটি দক্ষিণাঞ্চলের HIV স্ক্রিনিং ও রেফারেল হাব হিসেবে কাজ করে।\n\nএখানে যেসব সেবা ও সহায়তা পাবেন:\n• গোপনীয় HIV স্ক্রিনিং ও কাউন্সেলিং সেবা\n• জাতীয় NASP প্রোটোকল অনুযায়ী সরকারি ART কেন্দ্রে সরাসরি চিকিৎসা সংযোগ ও রেফারেল\n• গর্ভবতী মা ও সাধারণ রোগীদের জন্য বহির্বিভাগ এবং অন্তঃবিভাগ চিকিৎসা\n• জরুরি স্বাস্থ্য পরামর্শের জন্য হাসপাতালের হেল্পডেস্ক ও স্বাস্থ্য বাতায়ন ১৬২৬৩ সমন্বয়।',
    bodyEn:
      'Sher-e-Bangla Medical College Hospital (SBMCH) is the premier divisional public tertiary hospital in Barishal (working alongside Patuakhali 250-Bed General Hospital).\n\nServices & Help Available:\n• Confidential HIV screening and pre/post-test counselling\n• Direct NASP-guided referral and linkage to free government ART centres\n• Full outpatient and inpatient medical care across Barishal division\n• Maternal screening support and emergency medical services.',
    source: 'Sher-e-Bangla Medical College Hospital (SBMCH) · DGHS',
    sourceTitle: 'Sher-e-Bangla Medical College Official Website',
    url: 'https://sbmc.edu.bd',
    countryApplicability: 'bangladesh',
    division: 'Barishal',
    district: 'Barishal',
    upazila: 'Barishal Sadar',
    address: 'Band Road, Barishal-8200',
    publicPhone: '+88-0431-2173547',
    publicEmail: 'sbmch@hospi.dghs.gov.bd',
    openingHours: 'Sat–Thu, 8:00 AM – 2:30 PM (Hospital Emergency 24/7)',
    eligibility: 'Confidential HIV screening, counselling, clinical care & NASP ART referral',
  },
  {
    id: 'plhiv-mymensingh-mch',
    slug: 'mymensingh-mch-hiv-referral-hub',
    kind: 'SERVICE',
    category: 'hospital',
    bn: 'ময়মনসিংহ মেডিকেল কলেজ হাসপাতাল HIV কাউন্সেলিং ও রেফারেল হাব',
    en: 'Mymensingh Medical College Hospital HIV Counselling & Referral Hub',
    summaryBn:
      'ময়মনসিংহ বিভাগের প্রধান সরকারি মেডিকেল কলেজ হাসপাতালে গোপনীয় HIV পরীক্ষা, কাউন্সেলিং ও NASP রেফারেল।',
    summaryEn:
      'Divisional tertiary public hospital supporting confidential HIV counselling, testing, and NASP care referrals in Mymensingh.',
    bodyBn:
      'ময়মনসিংহ মেডিকেল কলেজ হাসপাতাল (MMCH) ময়মনসিংহ বিভাগের প্রধান সরকারি হাসপাতাল হিসেবে জেলা সিভিল সার্জন নেটওয়ার্কের সাথে সমন্বয়ে HIV সচেতনতা, পরীক্ষা ও রেফারেল সেবা দেয়।\n\nএখানে যেসব সেবা ও সহায়তা পাবেন:\n• গোপনীয় HIV পরীক্ষা ও কাউন্সেলিং সেবা\n• NASP নির্দেশিকা অনুযায়ী সরকারি ART কেন্দ্রে দ্রুত রেফারেল ও ফলো-আপ সহায়তা\n• সাধারণ ও বিশেষজ্ঞ বহির্বিভাগ/অন্তঃবিভাগ চিকিৎসা।',
    bodyEn:
      'Mymensingh Medical College Hospital (MMCH) serves as the divisional public tertiary centre supporting HIV screening, counselling, and NASP referral pathways across Mymensingh division.\n\nServices & Help Available:\n• Confidential HIV screening and counselling\n• Structured NASP referral pathways for free government ART enrolment\n• Multi-specialty outpatient and inpatient public hospital care.',
    source: 'Mymensingh Medical College Hospital (MMCH) · DGHS',
    sourceTitle: 'Mymensingh Medical College Hospital Official Website',
    url: 'https://mmch.gov.bd',
    countryApplicability: 'bangladesh',
    division: 'Mymensingh',
    district: 'Mymensingh',
    upazila: 'Mymensingh Sadar',
    address: 'Charpara, Mymensingh-2206',
    publicPhone: '+8802-996666061, +8802-996666062',
    publicEmail: 'mmch@hospi.dghs.gov.bd',
    openingHours: 'Sat–Thu, 8:00 AM – 2:30 PM (Hospital Emergency 24/7)',
    eligibility: 'Confidential HIV screening, counselling, clinical care & NASP ART referral',
  },

  // --- 4. Bangladesh PLHIV Community & Support Organizations (Full Verified Details) ---
  {
    id: 'plhiv-ashar-alo',
    slug: 'ashar-alo-society-bangladesh',
    kind: 'SERVICE',
    category: 'ngo',
    bn: 'আশার আলো সোসাইটি (Ashar Alo Society — AAS)',
    en: 'Ashar Alo Society (AAS) — National PLHIV-Led Organization',
    summaryBn:
      '১৯৯৮ সালে প্রতিষ্ঠিত বাংলাদেশের বৃহত্তম PLHIV-নেতৃত্বাধীন সংস্থা — পিয়ার সাপোর্ট, কাউন্সেলিং, ART সংযোগ ও মানবাধিকার সহায়তা।',
    summaryEn:
      'Bangladesh’s pioneer PLHIV-led national community organisation (est. 1998) offering peer support, counselling, ART linkage, and rights advocacy.',
    bodyBn:
      'আশার আলো সোসাইটি (AAS) ১৯৯৮ সালে প্রতিষ্ঠিত বাংলাদেশে HIV নিয়ে বসবাসরত মানুষদের (PLHIV) দ্বারা পরিচালিত প্রথম ও বৃহত্তম জাতীয় কমিউনিটি সংস্থা।\n\nএখানে যেসব সেবা ও সহায়তা পাবেন:\n• গোপনীয় পিয়ার সাপোর্ট এবং ব্যক্তিগত ও পারিবারিক মানসিক কাউন্সেলিং\n• সরকারি ART কেন্দ্রে নিবন্ধন, নিয়মিত ওষুধ গ্রহণে সহায়তা (Adherence Support) ও ফলো-আপ সঙ্গী\n• সুযোগসন্ধানী সংক্রমণ (OI) ও পুষ্টি বিষয়ক সচেতনতা\n• সামাজিক কুসংস্কার ও বৈষম্যের বিরুদ্ধে আইনি দিকনির্দেশনা ও জীবিকা সহায়তা।',
    bodyEn:
      'Founded in 1998, Ashar Alo Society (AAS) is Bangladesh’s largest national community-based organisation led by and for people living with HIV (PLHIV).\n\nServices & Help Available:\n• Confidential peer support groups and individual/family psychosocial counselling\n• Accompaniment and linkage to government ART centres plus medication adherence coaching\n• Opportunistic infection (OI) awareness and home/community-based care guidance\n• Anti-stigma advocacy, human rights referrals, and livelihood support.',
    source: 'Ashar Alo Society (AAS)',
    sourceTitle: 'Ashar Alo Society Official Website',
    url: 'https://asharalo.org.bd/',
    countryApplicability: 'bangladesh',
    division: 'Dhaka',
    district: 'Dhaka',
    upazila: 'Mohammadpur',
    address: 'House 13, Road 06, Block Kha, P.C. Culture Housing, Shekertek, Mohammadpur, Dhaka-1207',
    publicPhone: '+88-02-9133968, +8801680-936538',
    publicEmail: 'info@asharalo.org.bd',
    openingHours: 'Sun–Thu, 9:00 AM – 5:00 PM',
    eligibility: 'PLHIV peer support, family counselling, ART adherence linkage & rights advocacy',
  },
  {
    id: 'plhiv-mukto-akash',
    slug: 'mukto-akash-bangladesh-mab',
    kind: 'SERVICE',
    category: 'ngo',
    bn: 'মুক্ত আকাশ বাংলাদেশ (Mukto Akash Bangladesh — MAB)',
    en: 'Mukto Akash Bangladesh (MAB)',
    summaryBn:
      'কমিউনিটি-ভিত্তিক PLHIV সেলফ-হেল্প সংস্থা — গোপনীয় কাউন্সেলিং, সচেতনতা, ঝুঁকি হ্রাস ও সরকারি ART সংযোগ।',
    summaryEn:
      'Community-based self-help organisation providing HIV awareness, confidential counselling, harm reduction, and ART linkage.',
    bodyBn:
      'মুক্ত আকাশ বাংলাদেশ (MAB) বাংলাদেশের অন্যতম সুপরিচিত কমিউনিটি-ভিত্তিক সেলফ-হেল্প সংস্থা, যা জাতীয় কর্মসূচি (NASP) ও আন্তর্জাতিক অংশীদারদের সাথে সমন্বয়ে কাজ করে।\n\nএখানে যেসব সেবা ও সহায়তা পাবেন:\n• PLHIV ও ঝুঁকিপূর্ণ জনগোষ্ঠীর জন্য গোপনীয় পিয়ার কাউন্সেলিং ও মানসিক সহায়তা\n• সরকারি ART হাসপাতালে নিবন্ধন ও চিকিৎসা সংযোগে (Treatment Linkage) সহায়তা\n• HIV প্রতিরোধ, ঝুঁকি হ্রাস (Harm Reduction) এবং পরিবার-কেন্দ্রিক সচেতনতা\n• সামাজিক মর্যাদা ও বৈষম্যহীন স্বাস্থ্যসেবা নিশ্চিতকরণে কমিউনিটি অ্যাডভোকেসি।',
    bodyEn:
      'Mukto Akash Bangladesh (MAB) is a recognised Bangladesh community-based self-help organisation collaborating with NASP and global partners.\n\nServices & Help Available:\n• Confidential peer counselling and psychosocial support for PLHIV and families\n• Treatment linkage and accompaniment to free government ART centres\n• HIV prevention, harm reduction education, and community awareness\n• Community advocacy for dignity and stigma-free healthcare.',
    source: 'Mukto Akash Bangladesh (MAB) · UNAIDS Bangladesh Network',
    sourceTitle: 'UNAIDS Bangladesh — Community Support Network',
    url: UNAIDS_BD_URL,
    countryApplicability: 'bangladesh',
    division: 'Dhaka',
    district: 'Dhaka',
    upazila: 'Mohammadpur',
    address: 'Mohammadpur, Dhaka & regional field outreach hubs',
    publicPhone: '16263 (Shastho Batayon referral)',
    publicEmail: '',
    openingHours: 'Sun–Thu, 9:00 AM – 5:00 PM (confirm directly)',
    eligibility: 'Community self-help groups, confidential counselling & government ART referral linkage',
  },
  {
    id: 'plhiv-caap',
    slug: 'caap-confidential-approach-aids-prevention',
    kind: 'SERVICE',
    category: 'ngo',
    bn: 'সিএএপি (CAAP — Confidential Approach to AIDS Prevention)',
    en: 'CAAP — Confidential Approach to AIDS Prevention',
    summaryBn:
      'বাংলাদেশে গোপনীয় HIV পরীক্ষা (VCT), কাউন্সেলিং ও নিরাপদ চিকিৎসা রেফারেলের অন্যতম পথিকৃৎ সংস্থা।',
    summaryEn:
      'Specialized Bangladesh initiative known for confidential Voluntary Counselling & Testing (VCT) and clinical care linkage.',
    bodyBn:
      'CAAP (Confidential Approach to AIDS Prevention) বাংলাদেশে গোপনীয় স্বেচ্ছায় কাউন্সেলিং ও পরীক্ষা (VCT) এবং নিরাপদ পরিবেশে HIV চিকিৎসা ও রেফারেল সহায়তার অন্যতম পথিকৃৎ সংস্থা।\n\nএখানে যেসব সেবা ও সহায়তা পাবেন:\n• সম্পূর্ণ গোপনীয় পরিবেশে স্বেচ্ছায় HIV কাউন্সেলিং ও পরীক্ষা (VCT) নির্দেশনা\n• প্রাথমিক স্বাস্থ্য পরামর্শ ও সরকারি ART কেন্দ্রে নিরাপদ রেফারেল\n• প্রতিরোধ, নিরাপদ আচরণ ও সচেতনতামূলক শিক্ষা।',
    bodyEn:
      'CAAP (Confidential Approach to AIDS Prevention) is one of Bangladesh’s pioneer specialised NGOs focused on confidential Voluntary Counselling and Testing (VCT) and safe clinical referrals.\n\nServices & Help Available:\n• Strictly confidential Voluntary Counselling & Testing (VCT) guidance\n• Safe clinical referrals to government ART centres and physicians\n• HIV prevention education and awareness support.',
    source: 'CAAP · Bangladesh HIV Community Network',
    sourceTitle: 'UNAIDS Bangladesh — National HIV Support Network',
    url: UNAIDS_BD_URL,
    countryApplicability: 'bangladesh',
    division: 'Dhaka',
    district: 'Dhaka',
    upazila: 'Banani',
    address: 'House 63/D (1st Floor), Road 15, Banani, Dhaka',
    publicPhone: '+880-2-9884266',
    publicEmail: '',
    openingHours: 'Sun–Thu, 9:00 AM – 5:00 PM (confirm directly)',
    eligibility: 'Confidential VCT guidance, counselling & safe clinical referral linkage',
  },
  {
    id: 'plhiv-bandhu',
    slug: 'bandhu-social-welfare-society',
    kind: 'SERVICE',
    category: 'ngo',
    bn: 'বন্ধু সোশ্যাল ওয়েলফেয়ার সোসাইটি (Bandhu)',
    en: 'Bandhu Social Welfare Society (Bandhu)',
    summaryBn:
      '১৯৯৬ সালে প্রতিষ্ঠিত কমিউনিটি-নেতৃত্বাধীন সংস্থা — যৌন ও প্রজনন স্বাস্থ্য, গোপনীয় HIV পরীক্ষা ও আইনি সহায়তা দেয়।',
    summaryEn:
      'Community-led organisation (est. 1996) offering stigma-free HIV prevention, SRHR counselling, testing linkage, and legal aid.',
    bodyBn:
      'বন্ধু সোশ্যাল ওয়েলফেয়ার সোসাইটি (Bandhu) ১৯৯৬ সাল থেকে বাংলাদেশে বৈষম্যমুক্ত স্বাস্থ্যসেবা, যৌন ও প্রজনন স্বাস্থ্য (SRHR), HIV প্রতিরোধ এবং মানবাধিকার ও আইনি সহায়তায় কাজ করছে।\n\nএখানে যেসব সেবা ও সহায়তা পাবেন:\n• বৈষম্যমুক্ত ও গোপনীয় HIV প্রতিরোধ, পরীক্ষা ও সরকারি ART রেফারেল সহায়তা\n• যৌন ও প্রজনন স্বাস্থ্য (SRHR) ও মানসিক স্বাস্থ্য কাউন্সেলিং\n• বৈষম্য, হয়রানি বা অধিকার লঙ্ঘনের ক্ষেত্রে আইনি পরামর্শ ও মানবাধিকার সহায়তা\n• ঢাকা ও দেশব্যাপী ড্রপ-ইন ও কমিউনিটি আউটরিচ সেবা।',
    bodyEn:
      'Established in 1996, Bandhu Social Welfare Society delivers community-led, stigma-free HIV prevention, SRHR services, mental health support, and legal advocacy across Bangladesh.\n\nServices & Help Available:\n• Stigma-free HIV prevention, confidential testing referrals, and ART linkage\n• Sexual & Reproductive Health and Rights (SRHR) and mental health counselling\n• Legal aid guidance and human rights advocacy against discrimination\n• Nationwide drop-in and community outreach centres.',
    source: 'Bandhu Social Welfare Society',
    sourceTitle: 'Bandhu Social Welfare Society Official Portal',
    url: 'https://www.bandhu-bd.org/',
    countryApplicability: 'bangladesh',
    division: 'Dhaka',
    district: 'Dhaka',
    upazila: 'Kakrail',
    address: '99 Kakrail (3rd & 4th Floor), Dhaka-1000',
    publicPhone: '+88-02-9339898, +88-02-9356868',
    publicEmail: 'info@bandhu-bd.org',
    openingHours: 'Sun–Thu, 9:00 AM – 5:00 PM',
    eligibility: 'Stigma-free HIV prevention, testing referral, SRHR counselling & legal aid',
  },

  // --- 5. News Portal (Blog) — 6 Sourced Bilingual Cards ---
  {
    id: 'news-global-95-95-95',
    slug: 'unaids-global-95-95-95-progress',
    kind: 'NEWS',
    category: 'unaids-global',
    bn: 'বৈশ্বিক ৯৫-৯৫-৯৫ লক্ষ্যমাত্রায় অগ্রগতি: বিশ্বজুড়ে ৩.১৬ কোটির বেশি মানুষ ART চিকিৎসায়',
    en: 'Global 95-95-95 Progress: Over 31.6 Million People Accessing Lifesaving ART',
    summaryBn:
      'UNAIDS-এর তথ্য অনুযায়ী, নিয়মিত ART চিকিৎসার প্রসারে এইডস-জনিত মৃত্যু ৬০%–৭০%-এর বেশি কমেছে এবং চিকিৎসায় থাকা ৯৫% মানুষের ভাইরাল লোড নিয়ন্ত্রণে।',
    summaryEn:
      'UNAIDS reports AIDS-related deaths have fallen over 60%–70% since peak levels, with roughly 95% of people on ART achieving viral suppression.',
    bodyBn:
      'জাতিসংঘের যৌথ এইচআইভি/এইডস কর্মসূচি (UNAIDS)-এর সাম্প্রতিক বৈশ্বিক প্রতিবেদন অনুযায়ী, বিশ্বজুড়ে প্রায় ৪ কোটি ৮ লক্ষ মানুষ HIV নিয়ে জীবনযাপন করছেন এবং তাদের মধ্যে ৩ কোটি ১৬ লক্ষের বেশি মানুষ নিয়মিত অ্যান্টিরেট্রোভাইরাল থেরাপি (ART) গ্রহণ করছেন।\n\n৯৫-৯৫-৯৫ লক্ষ্যমাত্রার বর্তমান অবস্থা:\n• প্রথম ৯৫ (শনাক্তকরণ): প্রায় ৮৭%–৮৮% আক্রান্ত ব্যক্তি নিজের HIV স্ট্যাটাস জানেন।\n• দ্বিতীয় ৯৫ (চিকিৎসা): যারা স্ট্যাটাস জানেন তাদের প্রায় ৮৯% নিয়মিত ART নিচ্ছেন।\n• তৃতীয় ৯৫ (ভাইরাল সাপ্রেশন): চিকিৎসায় থাকা প্রায় ৯৫% মানুষের ভাইরাল লোড অদৃশ্য পর্যায়ে নেমে এসেছে।\n\nবিশেষজ্ঞরা বলছেন, ২০৩০ সালের মধ্যে এইডসকে জনস্বাস্থ্য হুমকি হিসেবে নির্মূল করতে হলে গোপনীয় পরীক্ষা বাড়ানো এবং সামাজিক বৈষম্য সম্পূর্ণ দূর করা জরুরি।',
    bodyEn:
      'According to official UNAIDS global epidemiological updates, approximately 40.8 million people worldwide are living with HIV, with more than 31.6 million accessing lifesaving antiretroviral therapy (ART).\n\nGlobal 95-95-95 Cascade Highlights:\n• First 95 (Diagnosis): 87%–88% of people living with HIV know their status.\n• Second 95 (Treatment): About 89% of diagnosed individuals are receiving sustained ART.\n• Third 95 (Viral Suppression): Approximately 95% of people on ART achieve viral suppression.\n\nUNAIDS emphasises that closing remaining gaps for children, adolescents, and marginalised communities requires stigma-free testing, sustained funding, and human-rights protection.',
    source: 'UNAIDS',
    sourceTitle: 'UNAIDS Global HIV & AIDS Fact Sheet',
    url: 'https://www.unaids.org/en/resources/fact-sheet',
    imageUrl: '/images/hiv/news/news-global-95.jpg',
    countryApplicability: 'global',
    sourcePublishedAt: new Date('2026-11-20T06:00:00Z'),
  },
  {
    id: 'news-uu-science',
    slug: 'uu-undetectable-equals-untransmittable-explained',
    kind: 'NEWS',
    category: 'treatment-art',
    bn: 'U=U কী? নিয়মিত চিকিৎসায় ভাইরাল লোড অদৃশ্য থাকলে HIV ছড়ায় না',
    en: 'U=U Explained: Why Undetectable Viral Load Means Zero Sexual Transmission',
    summaryBn:
      'WHO ও UNAIDS অনুমোদিত বৈজ্ঞানিক সত্য: নিয়মিত ART সেবনে ভাইরাল লোড অদৃশ্য (Undetectable) থাকলে সঙ্গীর শরীরে HIV সংক্রমণের ঝুঁকি শূন্য।',
    summaryEn:
      'Backed by WHO and UNAIDS clinical consensus, sustained daily ART keeps viral load undetectable and eliminates sexual transmission risk.',
    bodyBn:
      'U=U অর্থাৎ Undetectable = Untransmittable আধুনিক HIV বিজ্ঞানের সবচেয়ে আশাব্যঞ্জক প্রমাণিত সত্য।\n\nবৃহৎ আন্তর্জাতিক ক্লিনিক্যাল ট্রায়াল (যেমন HPTN 052 ও PARTNER স্টাডি) প্রমাণ করেছে যে, কোনো HIV পজিটিভ ব্যক্তি প্রতিদিন নিয়মিত নির্ধারিত ART ওষুধ সেবন করলে রক্তে ভাইরাসের পরিমাণ এতটাই কমে যায় যে পরীক্ষায় ধরা পড়ে না (Undetectable)। এই অবস্থা বজায় থাকলে যৌন সম্পর্কের মাধ্যমে তার সঙ্গীর শরীরে HIV ছড়ানোর কোনো ঝুঁকি থাকে না।\n\nকীভাবে U=U বজায় রাখবেন:\n• চিকিৎসকের পরামর্শ অনুযায়ী প্রতিদিন সময়মতো ART ওষুধ সেবন করুন।\n• নির্ধারিত সময়ে Viral Load পরীক্ষা করান।\n• ওষুধের কোনো পরিবর্তন কখনোই নিজে করবেন না—সর্বদা যোগ্য চিকিৎসকের পরামর্শ নিন।',
    bodyEn:
      'U=U — Undetectable = Untransmittable — is one of the most transformative scientific breakthroughs in HIV care, endorsed by WHO, UNAIDS, and major clinical bodies.\n\nLandmark studies (including HPTN 052 and PARTNER) proved that people living with HIV who take daily ART and maintain an undetectable viral load cannot sexually transmit HIV to their partners.\n\nKey Takeaways:\n• Take prescribed ART consistently every day.\n• Complete routine viral load monitoring as advised by your ART clinician.\n• U=U dismantles stigma, supports healthy relationships, and reinforces why early treatment saves lives.',
    source: 'UNAIDS & WHO',
    sourceTitle: 'UNAIDS — Undetectable = Untransmittable Public Health Explainer',
    url: 'https://www.unaids.org/en/resources/presscentre/featurestories/2018/july/undetectable-untransmittable',
    imageUrl: '/images/hiv/news/news-treatment-art.jpg',
    countryApplicability: 'global',
    sourcePublishedAt: new Date('2026-11-18T06:00:00Z'),
  },
  {
    id: 'news-bd-art-centres',
    slug: 'bangladesh-free-government-art-centres-guide',
    kind: 'NEWS',
    category: 'bangladesh-update',
    bn: 'বাংলাদেশের ৮ বিভাগে বিনামূল্যে সরকারি ART ও কাউন্সেলিং সেবা কোথায় পাবেন',
    en: 'Guide to Free Government ART & Counselling Centres Across Bangladesh',
    summaryBn:
      'ঢাকা, চট্টগ্রাম, সিলেট, খুলনা, রাজশাহী, কুমিল্লা, কক্সবাজারসহ সারা বাংলাদেশে NASP/DGHS-এর সরকারি হাসপাতালগুলোতে বিনামূল্যে ART সেবা।',
    summaryEn:
      'Overview of NASP/DGHS government medical college and district hospital ART centres providing free HIV treatment and counselling in Bangladesh.',
    bodyBn:
      'বাংলাদেশ সরকারের স্বাস্থ্য অধিদপ্তরের National AIDS/STD Programme (NASP)-এর মাধ্যমে দেশের প্রধান সরকারি মেডিকেল কলেজ হাসপাতাল ও জেলা সদর হাসপাতালগুলোতে বিনামূল্যে অ্যান্টিরেট্রোভাইরাল থেরাপি (ART) এবং গোপনীয় কাউন্সেলিং সেবা দেওয়া হয়।\n\nপ্রধান কেন্দ্রগুলোর মধ্যে রয়েছে: ঢাকার BSMMU ও মহাখালী সংক্রামক ব্যাধি হাসপাতাল (IDH), চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল, সিলেট এমএজি ওসমানী মেডিকেল কলেজ হাসপাতাল, মৌলভীবাজার সদর হাসপাতাল, খুলনা মেডিকেল কলেজ হাসপাতাল, কুমিল্লা মেডিকেল কলেজ হাসপাতাল, কক্সবাজার সদর হাসপাতাল এবং রাজশাহী মেডিকেল কলেজ হাসপাতাল।\n\nআমাদের PLHIV ও Services পেজ থেকে বিভাগ ও জেলা অনুযায়ী কেন্দ্রের সংক্ষিপ্ত বিবরণ দেখে নিন এবং যাওয়ার আগে সরাসরি সময়সূচি নিশ্চিত করুন।',
    bodyEn:
      'Through the Directorate General of Health Services (DGHS) National AIDS/STD Programme (NASP), free Antiretroviral Therapy (ART) and confidential counselling are provided across major public hospitals in Bangladesh.\n\nKey hubs include BSMMU and IDH Mohakhali in Dhaka, Chattogram Medical College Hospital, Sylhet MAG Osmani Medical College Hospital, Moulvibazar Sadar Hospital, Khulna Medical College Hospital, Cumilla Medical College Hospital, Cox’s Bazar 250-Bed Sadar Hospital, and Rajshahi Medical College Hospital.\n\nBrowse our PLHIV Hub or Service Directory to filter by division and district, and always verify current outdoor hours directly before visiting.',
    source: 'AIDS/STD Programme (NASP) · Bangladesh',
    sourceTitle: 'NASP/DGHS Bangladesh ART Services Directory',
    url: NASP_ART_URL,
    imageUrl: '/images/hiv/news/news-bd-art-centres.jpg',
    countryApplicability: 'bangladesh',
    sourcePublishedAt: new Date('2026-11-15T06:00:00Z'),
  },
  {
    id: 'news-unicef-pmtct',
    slug: 'unicef-pmtct-protecting-mothers-and-children',
    kind: 'NEWS',
    category: 'unicef-children',
    bn: 'UNICEF ও PMTCT: গর্ভবতী মা ও নবজাতককে HIV মুক্ত রাখার নিরাপদ উপায়',
    en: 'UNICEF & PMTCT: Protecting Mothers, Newborns, and Adolescents',
    summaryBn:
      'গর্ভাবস্থায় সময়মতো পরীক্ষা ও নিরাপদ ART চিকিৎসার মাধ্যমে মা থেকে শিশুতে HIV সংক্রমণ প্রায় সম্পূর্ণ প্রতিরোধ করা সম্ভব (UNICEF)।',
    summaryEn:
      'Timely antenatal screening, lifelong maternal ART, and early infant diagnosis make HIV-free births achievable across Bangladesh and worldwide.',
    bodyBn:
      'ইউনিসেফ (UNICEF)-এর তথ্য অনুযায়ী, গর্ভাবস্থা, প্রসব কিংবা স্তন্যদানের সময় মা থেকে শিশুতে HIV সংক্রমণ প্রতিরোধ (PMTCT) এখন আধুনিক চিকিৎসায় অত্যন্ত সফল।\n\nযেসব বিষয়ে গুরুত্ব দেওয়া হয়:\n• গর্ভাবস্থার শুরুতেই নিরাপদ ও গোপনীয় HIV স্ক্রিনিং।\n• মায়ের জন্য নিয়মিত ART চিকিৎসা চালু রাখা, যা মা ও সন্তান উভয়কে সুস্থ রাখে।\n• নবজাতকের জন্য দ্রুত পরীক্ষা (Early Infant Diagnosis — EID) ও শিশু-বান্ধব স্বাস্থ্য ফলো-আপ।\n• কিশোর-কিশোরীদের (১০–১৯ বছর) জন্য বৈষম্যহীন কাউন্সেলিং ও মানসিক সহায়তা।',
    bodyEn:
      'UNICEF highlights that Prevention of Mother-to-Child Transmission (PMTCT) enables mothers living with HIV to give birth to healthy, HIV-negative babies.\n\nCore Pillars:\n• Confidential antenatal HIV screening early in pregnancy.\n• Continuous maternal ART to protect both mother and child.\n• Early Infant Diagnosis (EID) and timely pediatric follow-up.\n• Youth-friendly, non-stigmatising health and mental wellbeing services for adolescents aged 10–19.',
    source: 'UNICEF',
    sourceTitle: 'UNICEF — Elimination of Mother-to-Child Transmission (PMTCT)',
    url: 'https://www.unicef.org/hiv',
    imageUrl: '/images/hiv/news/news-unicef-pmtct.jpg',
    countryApplicability: 'global',
    sourcePublishedAt: new Date('2026-11-12T06:00:00Z'),
  },
  {
    id: 'news-zero-stigma-rights',
    slug: 'ending-hiv-stigma-workplace-rights-bangladesh',
    kind: 'NEWS',
    category: 'rights-stigma',
    bn: 'কুসংস্কার নয়, মর্যাদা: বাংলাদেশে কর্মক্ষেত্রে গোপনীয়তা ও আইনি সুরক্ষা',
    en: 'Dignity Over Stigma: Workplace Privacy & Legal Protection in Bangladesh',
    summaryBn:
      'সাধারণ মেলামেশা বা কর্মক্ষেত্রে একসাথে কাজ করলে HIV ছড়ায় না—বৈষম্য বা গোপনীয়তা লঙ্ঘনের ক্ষেত্রে আইনি সহায়তা জানুন।',
    summaryEn:
      'HIV cannot spread through everyday workplace contact—understand your right to medical privacy and where to seek legal aid in Bangladesh.',
    bodyBn:
      'HIV কখনোই হাত মেলানো, একসাথে খাওয়া, একই অফিসে কাজ করা বা সাধারণ সামাজিক মেলামেশায় ছড়ায় না। তবুও ভুল ধারণা ও সামাজিক ভীতি অনেক মানুষকে পরীক্ষা ও চিকিৎসা থেকে দূরে সরিয়ে রাখে।\n\nমনে রাখবেন:\n• আপনার স্বাস্থ্যগত তথ্য সম্পূর্ণ ব্যক্তিগত—চাকরি বা প্রশিক্ষণের জন্য HIV স্ট্যাটাস প্রকাশ করা বাধ্যতামূলক নয়।\n• কর্মক্ষেত্রে বা সমাজে বৈষম্য বা হয়রানির মুখোমুখি হলে বাংলাদেশের অনুমোদিত আইনি সহায়তা সংস্থা (যেমন BLAST) এবং গোপনীয় কমিউনিটি নেটওয়ার্কের পরামর্শ নিতে পারেন।',
    bodyEn:
      'HIV is never transmitted through casual social contact, sharing meals, or working alongside colleagues. Yet stigma remains one of the biggest barriers to testing and care.\n\nKey Protections:\n• Your medical information is private—routine training or employment does not require disclosing HIV status.\n• If you face workplace discrimination or privacy breaches in Bangladesh, authorised legal-aid organisations such as BLAST and community networks can provide confidential guidance.',
    source: 'BLAST & UNAIDS',
    sourceTitle: 'Human Rights, Non-Discrimination & Legal Aid in Bangladesh',
    url: 'https://blast.org.bd/gethelp/',
    imageUrl: '/images/hiv/news/news-workplace-rights.jpg',
    countryApplicability: 'bangladesh',
    sourcePublishedAt: new Date('2026-11-08T06:00:00Z'),
  },
  {
    id: 'news-prep-pep-guide',
    slug: 'modern-hiv-prevention-prep-pep-testing',
    kind: 'NEWS',
    category: 'prevention',
    bn: 'আধুনিক HIV প্রতিরোধ: PrEP, PEP ও গোপনীয় পরীক্ষার সহজ গাইড',
    en: 'Modern HIV Prevention: Understanding PrEP, PEP, and Confidential Testing',
    summaryBn:
      'ঝুঁকির আগে PrEP এবং জরুরি ঝুঁকির ৭২ ঘণ্টার মধ্যে PEP কীভাবে HIV সংক্রমণ প্রতিরোধে কার্যকর ভূমিকা রাখে (WHO/NIH)।',
    summaryEn:
      'How pre-exposure prophylaxis (PrEP), 72-hour emergency post-exposure prophylaxis (PEP), and routine testing protect health (WHO/NIH).',
    bodyBn:
      'আধুনিক চিকিৎসাবিজ্ঞানে HIV প্রতিরোধের জন্য কয়েকটি অত্যন্ত কার্যকর ও প্রমাণিত উপায় রয়েছে:\n\n• PrEP (Pre-Exposure Prophylaxis): উচ্চ ঝুঁকিতে থাকা HIV নেগেটিভ ব্যক্তিরা চিকিৎসকের পরামর্শে নিয়মিত PrEP গ্রহণ করলে সংক্রমণের ঝুঁকি প্রায় ৯৯% পর্যন্ত কমে।\n• PEP (Post-Exposure Prophylaxis): অনাকাঙ্ক্ষিত ঝুঁকির (যেমন দুর্ঘটনাজনিত সূঁচ ফোটা বা অরক্ষিত সংস্পর্শ) ৭২ ঘণ্টার মধ্যে জরুরি চিকিৎসকের পরামর্শে ২৮ দিনের PEP কোর্স শুরু করলে সংক্রমণ প্রতিরোধ করা সম্ভব।\n• গোপনীয় পরীক্ষা (VCT): নিয়মিত ও গোপনীয় পরীক্ষা নিজের এবং প্রিয়জনের সুরক্ষার প্রথম ধাপ।',
    bodyEn:
      'Evidence-based HIV prevention today combines multiple effective tools recommended by WHO and NIH HIVinfo:\n\n• PrEP (Pre-Exposure Prophylaxis): Prescribed preventive medicine for HIV-negative individuals at elevated risk that dramatically lowers infection risk when taken as directed.\n• PEP (Post-Exposure Prophylaxis): An emergency 28-day course started within 72 hours of a potential exposure—consult a doctor immediately if exposed.\n• Confidential Testing: Knowing your status early unlocks free treatment and peace of mind.',
    source: 'NIH HIVinfo & WHO',
    sourceTitle: 'HIV Prevention — PrEP, PEP and Testing Fact Sheets',
    url: 'https://hivinfo.nih.gov/understanding-hiv/fact-sheets',
    imageUrl: '/images/hiv/news/news-prep-pep.jpg',
    countryApplicability: 'global',
    sourcePublishedAt: new Date('2026-11-04T06:00:00Z'),
  },
  {
    id: 'news-bd-nasp-official-report',
    slug: 'bangladesh-nasp-dghs-official-hiv-surveillance-update',
    kind: 'NEWS',
    category: 'bangladesh-update',
    bn: 'বাংলাদেশে HIV পরিসংখ্যান ও সরকারি কার্যক্রম (NASP / DGHS দাপ্তরিক প্রতিবেদন)',
    en: 'Bangladesh Official HIV Surveillance & Public Health Update (NASP / DGHS)',
    summaryBn:
      'স্বাস্থ্য অধিদপ্তরের NASP অনুযায়ী বাংলাদেশে সাধারণ জনগোষ্ঠীতে HIV হার ০.০১%-এর নিচে, আনুমানিক PLHIV প্রায় ১৭,৪৮০ জন এবং নিবন্ধিত সবার জন্য বিনামূল্যে ART চালু রয়েছে।',
    summaryEn:
      'DGHS/NASP data shows adult prevalence remains below 0.01% in Bangladesh, with ~17,480 estimated PLHIV, 1,891 recent annual detections, and 100% free public ART.',
    bodyBn:
      'স্বাস্থ্য ও পরিবার কল্যাণ মন্ত্রণালয়ের অধীন স্বাস্থ্য অধিদপ্তরের National AIDS/STD Programme (NASP) বাংলাদেশে HIV/AIDS নজরদারি, প্রতিরোধ ও বিনামূল্যে চিকিৎসা কার্যক্রম পরিচালনা করে।\n\nদাপ্তরিক মূল তথ্য:\n• বাংলাদেশের সাধারণ জনগোষ্ঠীতে HIV সংক্রমণের হার এখনও ০.০১%-এর নিচে (নিম্ন-প্রাদুর্ভাব)।\n• দেশে আনুমানিক মোট ১৭,৪৮০ জন মানুষ HIV নিয়ে বসবাস করছেন; সাম্প্রতিক বার্ষিক বিশ্ব এইডস দিবস প্রতিবেদনে ১,৮৯১ জন নতুন আক্রান্ত শনাক্তের তথ্য প্রকাশিত হয়েছে।\n• ঝুঁকিপূর্ণ জনগোষ্ঠী (PWID, MSM, ট্রান্সজেন্ডার), অভিবাসী কর্মী এবং কক্সবাজার অঞ্চলে বিশেষ প্রতিরোধ ও টেস্টিং সেবা চালু রয়েছে।\n• সরকারি হাসপাতালে নিবন্ধিত সকল PLHIV-এর জন্য অ্যান্টিরেট্রোভাইরাল থেরাপি (ART) সম্পূর্ণ বিনামূল্যে প্রদান করা হয়।',
    bodyEn:
      'The National AIDS/STD Programme (NASP) under the Directorate General of Health Services (DGHS), Ministry of Health and Family Welfare, coordinates Bangladesh’s national HIV surveillance, testing, and free treatment network.\n\nOfficial Highlights:\n• Overall adult HIV prevalence in Bangladesh remains low (<0.01%), with focused surveillance among key populations, migrant workers, and Cox’s Bazar.\n• National estimates place total PLHIV at approximately 17,480, with 1,891 newly identified infections reported in recent annual NASP World AIDS Day tracking.\n• Lifesaving Antiretroviral Therapy (ART) and clinical counselling are provided 100% free of charge to all registered PLHIV at government ART centres.',
    source: 'AIDS/STD Programme (NASP) · DGHS Bangladesh',
    sourceTitle: 'DGHS / NASP Official National HIV Programme Portal',
    url: NASP_ART_URL,
    imageUrl: '/images/hiv/news/news-bd-surveillance.jpg',
    countryApplicability: 'bangladesh',
    sourcePublishedAt: new Date('2026-11-26T06:00:00Z'),
  },
  {
    id: 'news-bd-5th-nsp-strategy',
    slug: 'bangladesh-fifth-national-strategic-plan-hiv-aids',
    kind: 'NEWS',
    category: 'bangladesh-update',
    bn: 'বাংলাদেশের ৫ম জাতীয় কৌশলগত পরিকল্পনা (NSP): ২০৩০ লক্ষ্যমাত্রায় সরকারি উদ্যোগ',
    en: 'Bangladesh 5th National Strategic Plan (NSP) for HIV & AIDS Response',
    summaryBn:
      'স্বাস্থ্য ও পরিবার কল্যাণ মন্ত্রণালয় ও NASP-এর পঞ্চম জাতীয় কৌশলগত পরিকল্পনায় গোপনীয় পরীক্ষা সম্প্রসারণ, বিনামূল্যে ART এবং বৈষম্যমুক্ত সেবার অঙ্গীকার।',
    summaryEn:
      'MoHFW and DGHS’s 5th National Strategic Plan accelerates confidential HTC testing, universal free ART coverage, and stigma-free care toward 2030 targets.',
    bodyBn:
      'বাংলাদেশ সরকারের স্বাস্থ্য ও পরিবার কল্যাণ মন্ত্রণালয়ের নেতৃত্বে প্রণীত পঞ্চম জাতীয় কৌশলগত পরিকল্পনা (5th National Strategic Plan for HIV and AIDS Response) ২০৩০ সালের মধ্যে এইডস নির্মূলের বৈশ্বিক ৯৫-৯৫-৯৫ লক্ষ্যমাত্রার সাথে সামঞ্জস্যপূর্ণ।\n\nকৌশলগত অগ্রাধিকার:\n• জেলা ও মেডিকেল কলেজ হাসপাতাল পর্যায়ে গোপনীয় HIV টেস্টিং ও কাউন্সেলিং (HTC) সম্প্রসারণ।\n• সরকারি ART কেন্দ্র ও কমিউনিটি ড্রপ-ইন সেন্টার (DIC)-এর সমন্বয়ে নিরবচ্ছিন্ন বিনামূল্যে ওষুধ নিশ্চিতকরণ।\n• স্বাস্থ্যসেবা কেন্দ্রে গোপনীয়তা রক্ষা এবং বৈষম্যহীন আচরণ নিশ্চিত করা।',
    bodyEn:
      'Guided by the Ministry of Health and Family Welfare (MoHFW) and NASP/DGHS, Bangladesh’s Fifth National Strategic Plan (NSP) aligns national HIV services with the 2030 global 95-95-95 goals.\n\nStrategic Priorities:\n• Expanding confidential HIV Testing and Counselling (HTC) booths across medical college and district sadar hospitals.\n• Ensuring uninterrupted free ART supply in collaboration with public facilities and community Drop-In Centres (DICs).\n• Protecting patient confidentiality and eliminating healthcare stigma nationwide.',
    source: 'Ministry of Health & Family Welfare · DGHS',
    sourceTitle: 'DGHS Bangladesh — National AIDS/STD Control (NASP)',
    url: 'https://dghs.gov.bd/',
    imageUrl: '/images/hiv/news/news-bd-strategy.jpg',
    countryApplicability: 'bangladesh',
    sourcePublishedAt: new Date('2026-11-24T06:00:00Z'),
  },
  {
    id: 'news-bd-16263-shastho-batayon',
    slug: 'shastho-batayon-16263-bangladesh-government-helpline',
    kind: 'NEWS',
    category: 'bangladesh-update',
    bn: 'স্বাস্থ্য বাতায়ন ১৬২৬৩: HIV পরীক্ষা ও সরকারি ART কেন্দ্রের তথ্যে ২৪/৭ সরকারি হেল্পলাইন',
    en: 'Shastho Batayon 16263: 24/7 Government Health Helpline for HIV Guidance',
    summaryBn:
      'বাংলাদেশ সরকারের স্বাস্থ্য অধিদপ্তরের ১৬২৬৩ হেল্পলাইনে কল করে গোপনীয়ভাবে HIV প্রতিরোধ, নিকটস্থ সরকারি পরীক্ষা কেন্দ্র ও ART রেফারেলের তথ্য জানা যায়।',
    summaryEn:
      'Citizens across Bangladesh can call DGHS’s national health call centre 16263 for confidential guidance on HIV testing locations, counselling, and NASP referrals.',
    bodyBn:
      'স্বাস্থ্য অধিদপ্তর (DGHS) পরিচালিত জাতীয় স্বাস্থ্য কল সেন্টার **স্বাস্থ্য বাতায়ন ১৬২৬৩** সারাদেশের মানুষের জন্য ২৪ ঘণ্টা খোলা থাকে।\n\nযেসব সরকারি তথ্য পাবেন:\n• আপনার কাছাকাছি সরকারি হাসপাতালের HIV টেস্টিং ও কাউন্সেলিং (HTC) কর্নারের তথ্য।\n• NASP-এর সরকারি ART কেন্দ্রে যোগাযোগ ও প্রাথমিক রেফারেল নির্দেশনা।\n• জরুরি স্বাস্থ্য পরামর্শ এবং চিকিৎসকের দিকনির্দেশনা (জরুরি বিপদে ৯৯৯ কল করুন)।',
    bodyEn:
      'Operated by the Directorate General of Health Services (DGHS), Bangladesh’s national health helpline **Shastho Batayon (16263)** operates 24/7.\n\nOfficial Support Available:\n• Confidential guidance on finding nearby government HIV Testing & Counselling (HTC) corners.\n• Referral information for NASP government ART centres across Bangladesh.\n• Direct access to qualified medical call-centre staff (for life-threatening emergencies, always dial 999).',
    source: 'DGHS · Shastho Batayon 16263',
    sourceTitle: 'Directorate General of Health Services — National Health Helpline',
    url: 'https://dghs.gov.bd/',
    imageUrl: '/images/hiv/news/news-helpline-16263.jpg',
    countryApplicability: 'bangladesh',
    sourcePublishedAt: new Date('2026-11-22T06:00:00Z'),
  },
  {
    id: 'news-bd-gov-pmtct-screening',
    slug: 'bangladesh-government-hospital-pmtct-maternal-care',
    kind: 'NEWS',
    category: 'bangladesh-update',
    bn: 'সরকারি মেডিকেল কলেজ হাসপাতালে মা-ও-শিশু HIV প্রতিরোধ (PMTCT) ও প্রসবকালীন স্ক্রিনিং',
    en: 'Government Medical College PMTCT & Maternal HIV Screening in Bangladesh',
    summaryBn:
      'ঢাকা, চট্টগ্রাম, সিলেটসহ প্রধান সরকারি মেডিকেল কলেজ হাসপাতালে NASP ও UNICEF-এর সমন্বয়ে গর্ভবতী মায়েদের গোপনীয় HIV স্ক্রিনিং ও PMTCT সেবা।',
    summaryEn:
      'NASP/DGHS and UNICEF integrate confidential antenatal HIV screening and Prevention of Mother-to-Child Transmission (PMTCT) across major public hospitals in Bangladesh.',
    bodyBn:
      'মা থেকে শিশুতে HIV সংক্রমণ প্রতিরোধে (PMTCT) বাংলাদেশের স্বাস্থ্য অধিদপ্তর (NASP/DGHS) এবং ইউনিসেফ-এর সহায়তায় প্রধান সরকারি মেডিকেল কলেজ হাসপাতালগুলোতে (ঢাকা, চট্টগ্রাম, সিলেটসহ আঞ্চলিক কেন্দ্র) মাতৃস্বাস্থ্য সেবার সাথে গোপনীয় HIV স্ক্রিনিং যুক্ত করা হয়েছে।\n\nএতে গর্ভবতী মায়েরা নিরাপদে পরীক্ষা ও বিনামূল্যে ART চিকিৎসার আওতায় আসতে পারেন, যা সুস্থ ও HIV-মুক্ত সন্তানের জন্ম নিশ্চিত করতে সহায়ক।',
    bodyEn:
      'To eliminate mother-to-child transmission (PMTCT), Bangladesh’s NASP/DGHS alongside UNICEF and maternal health departments integrates confidential antenatal HIV screening across major public medical college hospitals including Dhaka, Chattogram, and Sylhet.\n\nEarly screening connects expectant mothers promptly to free government ART, protecting both maternal health and ensuring HIV-free births.',
    source: 'NASP (DGHS) & UNICEF Bangladesh',
    sourceTitle: 'Bangladesh PMTCT Integration in Public Maternal Health Services',
    url: NASP_ART_URL,
    imageUrl: '/images/hiv/news/news-bd-maternal-clinic.jpg',
    countryApplicability: 'bangladesh',
    sourcePublishedAt: new Date('2026-11-17T06:00:00Z'),
  },
  {
    id: 'news-unaids-bd-country-data',
    slug: 'unaids-bangladesh-official-hiv-estimates-coverage',
    kind: 'NEWS',
    category: 'bangladesh-update',
    bn: 'UNAIDS বাংলাদেশ পরিসংখ্যান: আনুমানিক ১৯,০০০ PLHIV, ৬৩% শনাক্ত ও ৪৪% ART কভারেজ',
    en: 'UNAIDS Bangladesh Country Data: ~19,000 Estimated PLHIV, 63% Aware & 44% ART Coverage',
    summaryBn:
      'unaids.org-এর বাংলাদেশ প্রোফাইল অনুযায়ী প্রাদুর্ভাব <০.১%, বার্ষিক নতুন সংক্রমণ প্রায় ১,৫০০ এবং চিকিৎসা কভারেজ ৪৪%—প্রয়োজন আরও গোপনীয় পরীক্ষা ও বিনামূল্যে ART সম্প্রসারণ।',
    summaryEn:
      'Official UNAIDS Bangladesh estimates report <0.1% adult prevalence, ~19,000 PLHIV, ~1,500 annual new infections, ~63% status awareness, and ~44% ART coverage.',
    bodyBn:
      'জাতিসংঘের যৌথ এইচআইভি/এইডস কর্মসূচি (UNAIDS)-এর বাংলাদেশ দেশভিত্তিক প্রোফাইল (unaids.org/en/regionscountries/countries/bangladesh) অনুযায়ী:\n\n• প্রাপ্তবয়স্ক (১৫–৪৯ বছর) প্রাদুর্ভাব: <০.১%\n• আনুমানিক মোট PLHIV: প্রায় ১৯,০০০ জন (পরিসর ১৭,০০০–২১,০০০), যার মধ্যে প্রায় ১৮,০০০ প্রাপ্তবয়স্ক এবং ৫০০-এর কম শিশু (০–১৪)\n• বার্ষিক নতুন সংক্রমণ: আনুমানিক ১,৫০০ জন (পরিসর ১,৩০০–১,৭০০)\n• বার্ষিক এইডস-জনিত মৃত্যু: আনুমানিক ৫৭০ জন\n• স্ট্যাটাস জানা (Awareness): প্রায় ৬৩% PLHIV নিজের অবস্থা জানেন\n• ART কভারেজ: প্রায় ৪৪% (পরিসর ৪০%–৪৮%, শিশুদের মধ্যে প্রায় ৪৫%)\n\nএই পরিসংখ্যান স্পষ্ট করে যে, বাংলাদেশে বিনামূল্যে সরকারি ART সেবা ও গোপনীয় পরীক্ষা আরও সহজলভ্য করা এবং সামাজিক কুসংস্কার দূর করা অত্যন্ত জরুরি।',
    bodyEn:
      'According to the official UNAIDS Country Profile for Bangladesh (unaids.org/en/regionscountries/countries/bangladesh):\n\n• Adult (15–49) Prevalence: <0.1% (concentrated among key and vulnerable populations)\n• Estimated PLHIV (All Ages): ~19,000 (modeled range 17,000–21,000), including ~18,000 adults and <500 children (0–14)\n• Annual New Infections: ~1,500 (range 1,300–1,700)\n• Annual AIDS-Related Deaths: ~570\n• Know Their Status: ~63% of people living with HIV\n• Accessing ART: ~44% overall (range 40%–48%; ~45% among children 0–14)\n\nClosing the gap between diagnosis (~63%) and sustained treatment (~44%) relies on stigma-free testing, confidential support, and accessible free government ART centres.',
    source: 'UNAIDS · Bangladesh Country Profile',
    sourceTitle: 'UNAIDS — Bangladesh Epidemiological Estimates',
    url: UNAIDS_BD_URL,
    imageUrl: '/images/hiv/news/news-unaids-bd-data.jpg',
    countryApplicability: 'bangladesh',
    sourcePublishedAt: new Date('2026-11-28T06:00:00Z'),
  },
];

async function run() {
  for (const r of resources) {
    const existing = await db.entry.findUnique({
      where: { id: r.id },
      select: { imageUrl: true },
    });
    const nextImageUrl =
      existing?.imageUrl && existing.imageUrl.startsWith('/gateway/media/')
        ? existing.imageUrl
        : (r.imageUrl ?? '');
    await db.entry.upsert({
      where: { id: r.id },
      update: {
        slug: r.slug,
        kind: r.kind,
        category: r.category,
        bn: r.bn,
        en: r.en,
        summaryBn: r.summaryBn,
        summaryEn: r.summaryEn,
        bodyBn: r.bodyBn,
        bodyEn: r.bodyEn,
        source: r.source,
        sourceTitle: r.sourceTitle,
        url: r.url,
        imageUrl: nextImageUrl,
        countryApplicability: r.countryApplicability,
        division: r.division ?? '',
        district: r.district ?? '',
        upazila: r.upazila ?? '',
        address: r.address ?? '',
        publicPhone: r.publicPhone ?? '',
        publicEmail: r.publicEmail ?? '',
        openingHours: r.openingHours ?? '',
        eligibility: r.eligibility ?? '',
        sourcePublishedAt: r.sourcePublishedAt ?? null,
        reviewerRole: 'Official source index',
        workflowStatus: 'PUBLISHED',
        published: true,
      },
      create: {
        id: r.id,
        slug: r.slug,
        kind: r.kind,
        category: r.category,
        bn: r.bn,
        en: r.en,
        summaryBn: r.summaryBn,
        summaryEn: r.summaryEn,
        bodyBn: r.bodyBn,
        bodyEn: r.bodyEn,
        source: r.source,
        sourceTitle: r.sourceTitle,
        url: r.url,
        imageUrl: r.imageUrl ?? '',
        countryApplicability: r.countryApplicability,
        division: r.division ?? '',
        district: r.district ?? '',
        upazila: r.upazila ?? '',
        address: r.address ?? '',
        publicPhone: r.publicPhone ?? '',
        publicEmail: r.publicEmail ?? '',
        openingHours: r.openingHours ?? '',
        eligibility: r.eligibility ?? '',
        sourcePublishedAt: r.sourcePublishedAt ?? null,
        reviewerRole: 'Official source index',
        workflowStatus: 'PUBLISHED',
        createdBy: 'source-index',
        published: true,
      },
    });
  }
  console.log(`Seeded ${resources.length} verified records into PostgreSQL.`);
}

if (require.main === module) {
  run()
    .catch((e) => {
      console.error(e.message);
      process.exitCode = 1;
    })
    .finally(() => db.$disconnect());
}

module.exports = { runSeed: async () => { try { await run(); } finally { await db.$disconnect(); } } };
