export interface SankirtanFormat {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  badge: string;
}

export interface SankirtanMediaItem {
  id: string;
  title: string;
  description: string | null;
  media_type: "photo" | "video";
  media_url: string;
  thumbnail_url: string | null;
  event_type: string;
  city: string | null;
  event_date: string | null;
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
  created_at: string;
}

export const SANKIRTAN_FORMATS: SankirtanFormat[] = [
  {
    id: "radha-naam",
    title: "राधा नाम संकीर्तन",
    subtitle: "वृंदावन शैली अखंड प्रवाह",
    description:
      "वृंदावन शैली का अखंड नाम संकीर्तन। युगल सरकार के नाम की मधुर धुन, पद-गायन एवं सामूहिक संकीर्तन प्रवाह।",
    highlights: ["नाम महिमा एवं पद", "सत्संग मंडल एवं एकादशी", "समय: 3 से 4 घंटे"],
    badge: "लोकप्रिय",
  },
  {
    id: "bhajan-sandhya",
    title: "भव्य भजन संध्या",
    subtitle: "शास्त्रीय व ब्रज लोक-संगीत",
    description:
      "राधा रमण, बांके बिहारी एवं ब्रज के पारंपरिक भजनों की शास्त्रीय व लोक-संगीतमय संध्या।",
    highlights: ["पारंपरिक भजन गायन", "वार्षिकोत्सव व धार्मिक सभा", "संपूर्ण वाद्यवृंद"],
    badge: "भव्य आयोजन",
  },
  {
    id: "vivah-sankirtan",
    title: "विवाह संकीर्तन एवं मांगलिक रस",
    subtitle: "मर्यादित मांगलिक अनुष्ठान",
    description:
      "विवाह प्रसंग से पूर्व युगल सरकार के चरणों में मांगलिक आशीर्वाद। ब्रज के बधाई गीत और शालीन आध्यात्मिक वातावरण।",
    highlights: ["मांगलिक बधाई पद", "रिंग सेरेमनी व महिला संगीत", "मर्यादित पारिवारिक परिवेश"],
    badge: "मांगलिक उत्सव",
  },
  {
    id: "mata-jagran",
    title: "माता का जागरण एवं चौकी",
    subtitle: "पावन भेंटें व तारा रानी कथा",
    description:
      "मां भगवती की अखंड ज्योति के समक्ष पारंपरिक भेंटें, तारा रानी की कथा एवं श्रद्धापूर्वक महाआरती।",
    highlights: ["पावन भेंटें व कथा", "नवरात्रि व पारिवारिक अनुष्ठान"],
    badge: "देवी उपासना",
  },
  {
    id: "sundarkand",
    title: "सुंदरकांड पाठ एवं हनुमान संकीर्तन",
    subtitle: "संगीतमय चौपाई एवं भाव-व्याख्या",
    description:
      "श्री रामचरितमानस के सुंदरकांड का संगीतमय दोहा व चौपाई पाठ, भाव-व्याख्या एवं हनुमान चालीसा।",
    highlights: ["संगीतमय चौपाई पाठ", "मंगलवार / शनिवार विशेष"],
    badge: "मंगल पाठ",
  },
];

export const MANDAL_ARRANGEMENT_INFO = {
  heading: "आयोजन स्वरूप एवं कार्यक्रम व्यवस्था",
  serviceArea: "संपूर्ण भारत में सेवा उपलब्ध (All India)",
  leadArtist: "राघवेन्द्र ब्रजवासी जी एवं संपूर्ण सांगीतिक मंडली",
  whatsappNumber: "919548638761",
  instruments: ["हारमोनियम", "ढोलक", "तबला", "पैड", "कोरस"],
  body: "राघवेन्द्र ब्रजवासी जी के साथ उनकी संपूर्ण सांगीतिक मंडली (हारमोनियम, ढोलक, तबला, पैड एवं कोरस) उपस्थित रहती है। पारिवारिक उत्सव, मंदिर महोत्सव अथवा सार्वजनिक सत्संग के अनुकूल व्यवस्था की जाती है।",
};

export const MANDAL_SOCIAL_LINKS = {
  youtube: "https://www.youtube.com/@RaghvendraBrijwasi",
  instagram: "https://www.instagram.com/raghvendrabrajwasi_official",
  facebook: "https://www.facebook.com/share/1M9Z1HnSwS/",
};

export const SANKIRTAN_TRUST_PILLARS = [
  {
    title: "वृंदावन की शुद्ध भक्ति परंपरा",
    desc: "शालीन, मर्यादित और हृदय को छूने वाले पारंपरिक पद व भजन — बिना किसी फूहड़पन या अनावश्यक शोर के।",
  },
  {
    title: "संपूर्ण सांगीतिक मंडली",
    desc: "हारमोनियम, ढोलक, तबला, पैड और कोरस वादकों की सधी हुई टीम, जो हर आयोजन को जीवंत बनाती है।",
  },
  {
    title: "संपूर्ण भारत में सेवा",
    desc: "मथुरा-वृंदावन, दिल्ली-NCR, राजस्थान, उत्तर प्रदेश, मध्य प्रदेश सहित देश के किसी भी शहर में आयोजन।",
  },
  {
    title: "समय की पाबंदी एवं सरल संवाद",
    desc: "निःशुल्क परामर्श, स्पष्ट व्यवस्था और आयोजन से पूर्व ही समय व रूपरेखा की पूर्ण पुष्टि।",
  },
];

export const SANKIRTAN_FAQS = [
  {
    q: "कार्यक्रम से कितने दिन पहले संकीर्तन बुक करना उचित रहता है?",
    a: "विवाह, एकादशी, नवरात्रि या बड़े पारिवारिक उत्सवों के लिए कम से कम 15 से 30 दिन पहले तिथि सुरक्षित कर लेना उत्तम रहता है। यदि तिथि निकट है, तो कृपया सीधे WhatsApp या फॉर्म के माध्यम से उपलब्धता जाँच लें।",
  },
  {
    q: "क्या वृंदावन/मथुरा से बाहर अन्य राज्यों में भी बुकिंग होती है?",
    a: "जी हाँ, हमारी मंडली संपूर्ण भारत (All India) में भजन संध्या, राधा नाम संकीर्तन, माता की चौकी, विवाह संकीर्तन और सुंदरकांड पाठ के लिए सेवाएँ देती है।",
  },
  {
    q: "क्या वाद्य यंत्र और साउंड व्यवस्था साथ में रहती है?",
    a: "राघवेन्द्र ब्रजवासी जी के साथ संपूर्ण वाद्यवृंद (हारमोनियम, ढोलक, तबला, पैड एवं कोरस) साथ रहता है। आवश्यकता के अनुसार साउंड सिस्टम की व्यवस्था स्थानीय स्तर पर या आपसी समन्वय से की जाती है।",
  },
  {
    q: "क्या बुकिंग अनुरोध भेजने पर कोई अग्रिम शुल्क (Advance Fee) लगता है?",
    a: "नहीं। वेबसाइट पर बुकिंग अनुरोध भेजना पूरी तरह निःशुल्क है। अनुरोध प्राप्त होने के बाद हमारी टीम आपसे फ़ोन/WhatsApp पर बात करके तिथि, समय और सेवा विवरण तय करती है।",
  },
  {
    q: "क्या हम अपने पसंदीदा भजन या विशेष प्रसंग (जैसे मायरा, रिंग सेरेमनी, गृह प्रवेश) शामिल कर सकते हैं?",
    a: "अवश्य! आप बुकिंग विवरण में या बातचीत के दौरान अपने परिवार की परंपरा और पसंदीदा भजन बता सकते हैं — कार्यक्रम उसी भाव के अनुसार सजाया जाता है।",
  },
];

export const DEFAULT_SANKIRTAN_MEDIA: SankirtanMediaItem[] = [
  {
    id: "default-1",
    title: "भव्य राधा नाम संकीर्तन — मंच प्रस्तुति",
    description: "राघवेन्द्र ब्रजवासी जी एवं मंडली द्वारा संगीतमय संकीर्तन प्रस्तुति।",
    media_type: "photo",
    media_url: "/images/sankirtan/raghvendradi_06.jpg",
    thumbnail_url: "/images/sankirtan/raghvendradi_06.jpg",
    event_type: "radha-naam",
    city: "वृंदावन धाम",
    event_date: "कार्यक्रम झलक",
    is_featured: true,
    is_published: true,
    sort_order: 1,
    created_at: "2026-12-01T00:00:00Z",
  },
  {
    id: "default-2",
    title: "संपूर्ण सांगीतिक मंडली के साथ भजन संध्या",
    description: "हारमोनियम, ढोलक, तबला व कोरस के साथ दिव्य भजन प्रवाह।",
    media_type: "photo",
    media_url: "/images/sankirtan/raghvendradi_05.jpg",
    thumbnail_url: "/images/sankirtan/raghvendradi_05.jpg",
    event_type: "bhajan-sandhya",
    city: "मथुरा",
    event_date: "कार्यक्रम झलक",
    is_featured: true,
    is_published: true,
    sort_order: 2,
    created_at: "2026-12-01T00:00:00Z",
  },
  {
    id: "default-3",
    title: "भव्य भजन संध्या — भावपूर्ण गायन",
    description: "पारंपरिक ब्रज भजनों की संगीतमय प्रस्तुति।",
    media_type: "photo",
    media_url: "/images/sankirtan/raghvendradi_01.jpg",
    thumbnail_url: "/images/sankirtan/raghvendradi_01.jpg",
    event_type: "bhajan-sandhya",
    city: "ब्रज धाम",
    event_date: "कार्यक्रम झलक",
    is_featured: true,
    is_published: true,
    sort_order: 3,
    created_at: "2026-12-01T00:00:00Z",
  },
  {
    id: "default-4",
    title: "विवाह संकीर्तन एवं मांगलिक रस",
    description: "पारिवारिक मांगलिक उत्सव में शालीन भक्ति संकीर्तन।",
    media_type: "photo",
    media_url: "/images/sankirtan/raghvendradi_00.jpg",
    thumbnail_url: "/images/sankirtan/raghvendradi_00.jpg",
    event_type: "vivah-sankirtan",
    city: "संपूर्ण भारत",
    event_date: "कार्यक्रम झलक",
    is_featured: true,
    is_published: true,
    sort_order: 4,
    created_at: "2026-12-01T00:00:00Z",
  },
  {
    id: "default-5",
    title: "मंदिर प्रांगण भक्ति रस",
    description: "राघवेन्द्र ब्रजवासी जी पावन मंदिर प्रांगण में।",
    media_type: "photo",
    media_url: "/images/sankirtan/raghvendradi_10.jpg",
    thumbnail_url: "/images/sankirtan/raghvendradi_10.jpg",
    event_type: "mata-jagran",
    city: "वृंदावन धाम",
    event_date: "कार्यक्रम झलक",
    is_featured: true,
    is_published: true,
    sort_order: 5,
    created_at: "2026-12-01T00:00:00Z",
  },
  {
    id: "default-6",
    title: "सत्संग मंडल एवं संकीर्तन प्रवाह",
    description: "युगल सरकार के नाम की मधुर संकीर्तन धुन।",
    media_type: "photo",
    media_url: "/images/sankirtan/raghvendradi_02.jpg",
    thumbnail_url: "/images/sankirtan/raghvendradi_02.jpg",
    event_type: "radha-naam",
    city: "संपूर्ण भारत",
    event_date: "कार्यक्रम झलक",
    is_featured: true,
    is_published: true,
    sort_order: 6,
    created_at: "2026-12-01T00:00:00Z",
  },
];

export interface SankirtanCityHub {
  id: string;
  cityHi: string;
  cityValue: string;
  regionLabel: string;
  seoSubtitle: string;
  serviceHighlight: string;
}

export const SANKIRTAN_CITY_HUBS: SankirtanCityHub[] = [
  {
    id: "delhi-ncr",
    cityHi: "दिल्ली NCR",
    cityValue: "दिल्ली NCR",
    regionLabel: "नोएडा • गुरुग्राम • गाज़ियाबाद • फ़रीदाबाद",
    seoSubtitle: "Radha Naam Sankirtan & Bhajan Sandhya in Delhi NCR",
    serviceHighlight: "सोसाइटी महोत्सव, गृह प्रवेश एवं पारिवारिक संकीर्तन",
  },
  {
    id: "vrindavan-mathura",
    cityHi: "वृंदावन–मथुरा",
    cityValue: "वृंदावन / मथुरा",
    regionLabel: "ब्रज मंडल • गोवर्धन • बरसाना",
    seoSubtitle: "Vrindavan Braj Bhajan Mandal & Akhand Sankirtan",
    serviceHighlight: "आश्रम उत्सव, परिक्रमा विश्राम व अखंड नाम संकीर्तन",
  },
  {
    id: "jaipur",
    cityHi: "जयपुर",
    cityValue: "जयपुर",
    regionLabel: "संपूर्ण राजस्थान • जोधपुर • उदयपुर • कोटा",
    seoSubtitle: "Bhajan Sandhya Mandal in Jaipur & Rajasthan",
    serviceHighlight: "भव्य भजन संध्या, मायरा व मांगलिक विवाह संकीर्तन",
  },
  {
    id: "lucknow",
    cityHi: "लखनऊ",
    cityValue: "लखनऊ",
    regionLabel: "अवध क्षेत्र • अयोध्या • प्रयागराज",
    seoSubtitle: "Sankirtan & Sundarkand Path in Lucknow",
    serviceHighlight: "राधा नाम संकीर्तन, सुंदरकांड पाठ व वार्षिकोत्सव",
  },
  {
    id: "kanpur",
    cityHi: "कानपुर",
    cityValue: "कानपुर",
    regionLabel: "मध्य उत्तर प्रदेश • झाँसी • आगरा",
    seoSubtitle: "Bhajan Sandhya & Mata Jagran in Kanpur",
    serviceHighlight: "माता का जागरण, चौकी एवं भव्य भजन संध्या",
  },
  {
    id: "indore",
    cityHi: "इंदौर",
    cityValue: "इंदौर",
    regionLabel: "मध्य प्रदेश • उज्जैन • भोपाल • ग्वालियर",
    seoSubtitle: "Devotional Sankirtan Mandal in Indore & MP",
    serviceHighlight: "पारिवारिक उत्सव, मंदिर महोत्सव व संगीतमय पाठ",
  },
  {
    id: "mumbai",
    cityHi: "मुंबई",
    cityValue: "मुंबई",
    regionLabel: "महाराष्ट्र • पुणे • ठाणे • नवी मुंबई",
    seoSubtitle: "Vrindavan Style Bhajan Sandhya in Mumbai",
    serviceHighlight: "वृंदावन शैली में पारिवारिक व सांस्कृतिक संकीर्तन",
  },
  {
    id: "all-india",
    cityHi: "संपूर्ण भारत (All India)",
    cityValue: "अन्य शहर (All India)",
    regionLabel: "चंडीगढ़ • अहमदाबाद • कोलकाता • हैदराबाद • देशभर",
    seoSubtitle: "Pan-India Devotional Bhajan & Sankirtan Booking",
    serviceHighlight: "देश के किसी भी शहर में संपूर्ण मंडली यात्रा सहित",
  },
];

export function getFormatTitleById(id: string): string {
  return SANKIRTAN_FORMATS.find((f) => f.id === id)?.title || id;
}

export function extractYouTubeId(url: string): string | null {
  try {
    const match = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/,
    );
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

export function extractInstagramReelId(url: string): string | null {
  try {
    const match = url.match(
      /instagram\.com\/(?:reel|reels|p)\/([A-Za-z0-9_-]+)/i,
    );
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

export function isVerticalVideoUrl(url: string): boolean {
  return (
    /instagram\.com\/(?:reel|reels)\//i.test(url) ||
    /youtube\.com\/shorts\//i.test(url)
  );
}
