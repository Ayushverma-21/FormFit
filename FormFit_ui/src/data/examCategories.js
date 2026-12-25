const local = (en, hi = en) => ({ en, hi });

export const examCategories = [
  {
    slug: 'ssc', name: local('SSC', 'एसएससी'), filter: local('SSC', 'एसएससी'),
    exams: local('CGL · CHSL · MTS · GD', 'सीजीएल · सीएचएसएल · एमटीएस · जीडी'),
    description: local('Crop signatures and prepare files for Staff Selection Commission applications.', 'कर्मचारी चयन आयोग के आवेदन के लिए हस्ताक्षर क्रॉप करें और फ़ाइलें तैयार करें।'),
    alt: local('SSC application checklist and pencil', 'एसएससी आवेदन की जाँच सूची और पेंसिल'),
    sites: { SSC: 'https://ssc.gov.in/' },
  },
  {
    slug: 'railway', name: local('Railway', 'रेलवे'), filter: local('RRB', 'आरआरबी'),
    exams: local('RRB NTPC · Group D · ALP · Technician', 'आरआरबी एनटीपीसी · ग्रुप डी · एएलपी · तकनीशियन'),
    description: local('Resize photos and compress scans for Railway Recruitment Board forms.', 'रेलवे भर्ती बोर्ड के फ़ॉर्म के लिए फ़ोटो का आकार बदलें और स्कैन कंप्रेस करें।'),
    alt: local('Blue passenger train on railway tracks', 'रेल की पटरियों पर नीली यात्री ट्रेन'),
    sites: { 'RRB Chandigarh': 'https://www.rrbcdg.gov.in/' },
  },
  {
    slug: 'upsc', name: local('UPSC', 'यूपीएससी'), filter: local('UPSC', 'यूपीएससी'),
    exams: local('CSE · NDA · CDS', 'सीएसई · एनडीए · सीडीएस'),
    description: local('Prepare portraits and PDF documents for civil services and defence exams.', 'सिविल सेवा और रक्षा परीक्षाओं के लिए फ़ोटो और पीडीएफ दस्तावेज़ तैयार करें।'),
    alt: local('Globe on civil services study books', 'सिविल सेवा की पुस्तकों पर ग्लोब'),
    sites: { UPSC: 'https://upsc.gov.in/' },
  },
  {
    slug: 'banking', name: local('Banking', 'बैंकिंग'), filter: local('IBPS / SBI', 'आईबीपीएस / एसबीआई'),
    exams: local('IBPS · SBI PO · Clerk', 'आईबीपीएस · एसबीआई पीओ · क्लर्क'),
    description: local('Adjust signature scans and photo file sizes for bank recruitment forms.', 'बैंक भर्ती फ़ॉर्म के लिए हस्ताक्षर के स्कैन और फ़ोटो का फ़ाइल आकार बदलें।'),
    alt: local('Bank building with a rupee coin', 'बैंक भवन और रुपये का सिक्का'),
    sites: { IBPS: 'https://www.ibps.in/', SBI: 'https://sbi.co.in/web/careers' },
  },
  {
    slug: 'entrance', name: local('Entrance Exams', 'प्रवेश परीक्षाएँ'), filter: local('JEE / NEET / CUET', 'जेईई / नीट / सीयूईटी'),
    exams: local('JEE · NEET · CUET', 'जेईई · नीट · सीयूईटी'),
    description: local('Convert photos and assemble certificates for college entrance applications.', 'प्रवेश फ़ॉर्म के लिए फ़ोटो का फ़ॉर्मेट बदलें और प्रमाणपत्रों को जोड़ें।'),
    alt: local('Graduation cap resting on textbooks', 'पाठ्यपुस्तकों पर दीक्षांत टोपी'),
    sites: { 'JEE Main': 'https://jeemain.nta.nic.in/', NEET: 'https://neet.nta.nic.in/', 'CUET UG': 'https://cuet.nta.nic.in/' },
  },
  {
    slug: 'up-police', name: local('UP Police', 'यूपी पुलिस'), filter: local('UP Police', 'यूपी पुलिस'),
    exams: local('Constable · Sub Inspector', 'आरक्षी · उप निरीक्षक'),
    description: local('Prepare photos, signatures and PDFs for Uttar Pradesh Police recruitment.', 'उत्तर प्रदेश पुलिस भर्ती के लिए फ़ोटो, हस्ताक्षर और पीडीएफ तैयार करें।'),
    alt: local('Navy patrol cap and handheld radio', 'गश्त की नीली टोपी और वायरलेस सेट'),
    sites: { UPPRPB: 'https://uppbpb.gov.in/' },
  },
].map(category => ({
  ...category,
  path: '/exam-tools/' + category.slug,
  // Production prerender copies the same files to stable social preview URLs.
  image: (import.meta.env?.DEV ? '/src/assets/exams/' : '/exams/') + category.slug + '.webp',
}));
