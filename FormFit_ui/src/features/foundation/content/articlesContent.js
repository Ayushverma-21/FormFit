import studioGuides from './studioGuides.js'
import compression from './compressionGuides.js';
import images from './imagesGuides.js';
import pdf from './pdfGuides.js';
import exam from './examGuides.js';
import privacy from './privacyGuides.js';
import education from './educationGuides.js';

export const articleCategories = [
  { id: 'compression', title: { en: 'Image Compression', hi: 'इमेज कंप्रेशन' } },
  { id: 'images', title: { en: 'Image Tools', hi: 'इमेज टूल्स' } },
  { id: 'pdf', title: { en: 'PDF Tools', hi: 'PDF टूल्स' } },
  { id: 'exam', title: { en: 'Exam Guides', hi: 'परीक्षा गाइड' } },
  { id: 'privacy', title: { en: 'Privacy', hi: 'गोपनीयता' } },
  { id: 'education', title: { en: 'Educational Guides', hi: 'शैक्षिक गाइड' } },
];

export const articlesCopy = {
  en: {
    eyebrow: 'Articles & guides',
    heading: 'Practical guides for photos, signatures and PDFs',
    intro: 'Plain-language guides for preparing application files and understanding how FormFit processes them locally in your browser.',
    searchLabel: 'Search articles',
    searchPlaceholder: 'Search guides by title or topic…',
    filterLabel: 'Filter article categories',
    all: 'All Articles',
    resultCount: '{{count}} articles',
    resultCountOne: '1 article',
    empty: 'No articles match your search. Try another keyword or choose a different topic.',
    generalNote: 'These guides are general information, not official recruitment rules or legal advice. Always confirm requirements in the current official notification.',
    readGuide: 'Read article',
    readMinutes: '{{count}} min read',
    updated: 'Updated {{date}}',
    backToArticles: 'All articles',
    relatedTools: 'Try it in FormFit',
    relatedToolsIntro: 'These browser-local tools are available now.',
    comingSoon: 'Coming Soon',
    sourceNote: 'Have a question about a tool? Read the FAQ or check what is planned on the About page.',
    moreGuides: 'More guides',
    notFoundTitle: 'Article not found',
    notFoundBody: 'That guide does not exist or may have moved. Browse all articles to find another topic.',
    notFoundCta: 'Browse articles',
    ctaTitle: 'Need to prepare a file now?',
    ctaBody: 'Open the tool directory and work on your photo, signature or PDF right in this browser.',
    ctaTools: 'Browse all tools',
    ctaFaq: 'Read the FAQ',
  },
  hi: {
    eyebrow: 'लेख और गाइड',
    heading: 'फ़ोटो, हस्ताक्षर और PDF के व्यावहारिक गाइड',
    intro: 'आवेदन फ़ाइलें तैयार करने और FormFit आपके ब्राउज़र में उन्हें स्थानीय रूप से कैसे प्रोसेस करता है, यह समझने के सरल गाइड।',
    searchLabel: 'लेख खोजें',
    searchPlaceholder: 'शीर्षक या विषय से गाइड खोजें…',
    filterLabel: 'लेख श्रेणियाँ छानें',
    all: 'सभी लेख',
    resultCount: '{{count}} लेख',
    resultCountOne: '1 लेख',
    empty: 'आपकी खोज से मेल खाता कोई लेख नहीं। दूसरा शब्द या दूसरा विषय आज़माएँ।',
    generalNote: 'ये गाइड सामान्य जानकारी हैं, आधिकारिक भर्ती नियम या कानूनी सलाह नहीं। आवश्यकताएँ हमेशा वर्तमान आधिकारिक अधिसूचना में पुष्टि करें।',
    readGuide: 'लेख पढ़ें',
    readMinutes: '{{count}} मिनट पढ़ें',
    updated: 'अपडेट: {{date}}',
    backToArticles: 'सभी लेख',
    relatedTools: 'FormFit में आज़माएँ',
    relatedToolsIntro: 'ये ब्राउज़र-स्थानीय टूल अभी उपलब्ध हैं।',
    comingSoon: 'जल्द आ रहा है',
    sourceNote: 'किसी टूल के बारे में सवाल है? सामान्य प्रश्न पढ़ें या About पेज पर देखें कि क्या नियोजित है।',
    moreGuides: 'और गाइड',
    notFoundTitle: 'लेख नहीं मिला',
    notFoundBody: 'यह गाइड मौजूद नहीं है या उसका स्थान बदल गया है। दूसरा विषय ढूँढने के लिए सभी लेख देखें।',
    notFoundCta: 'लेख देखें',
    ctaTitle: 'अभी कोई फ़ाइल तैयार करनी है?',
    ctaBody: 'टूल डायरेक्टरी खोलें और अपनी फ़ोटो, हस्ताक्षर या PDF पर इसी ब्राउज़र में काम करें।',
    ctaTools: 'सभी टूल देखें',
    ctaFaq: 'सामान्य प्रश्न पढ़ें',
  },
};

// Estimate once per language from the visible introduction and article body.
function readingMinutes(article, lang) {
  const fields = [article.excerpt, ...article.sections.flatMap(section =>
    [section.heading, ...section.paragraphs, ...(section.bullets ?? [])]
  )];
  const words = fields.map(text => text[lang] ?? text.en).join(' ').match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu);
  return Math.max(1, Math.ceil((words?.length ?? 0) / 200));
}

const originalGuides = [
  {
    slug: 'compress-image-to-exact-kb',
    category: 'compression',
    icon: 'Gauge',
    updated: '2026-12-25',
    title: {
      en: 'How to compress an image to an exact KB target',
      hi: 'इमेज को सटीक KB लक्ष्य तक कैसे कंप्रेस करें',
    },
    excerpt: {
      en: 'A practical workflow for hitting a file-size limit without guessing, plus what to do when a target cannot be reached.',
      hi: 'अनुमान लगाए बिना फ़ाइल साइज़ की सीमा पूरी करने का सीधा तरीका, और जब लक्ष्य पूरा न हो तो क्या करें।',
    },
    alt: { en: 'Image file with a compression gauge', hi: 'कंप्रेशन पैमाने के साथ इमेज' },
    sections: [
      {
        heading: { en: 'Start with the real limit', hi: 'असली सीमा से शुरू करें' },
        paragraphs: [
          {
            en: 'Portals often ask for a photograph under a specific size such as 50 KB, 100 KB or another exact figure. Use the number from the current official notification or application form, not from an old tutorial. Size limits usually sit alongside pixel dimensions and an accepted format such as JPG or PNG.',
            hi: 'पोर्टल अक्सर फ़ोटो के लिए 50 KB, 100 KB या कोई अन्य सटीक आकार तय करते हैं। पुराने ट्यूटोरियल के बजाय वर्तमान आधिकारिक अधिसूचना या आवेदन फ़ॉर्म में दिया नंबर लें। साइज़ सीमा के साथ अक्सर पिक्सेल आयाम और स्वीकृत फ़ॉर्मेट जैसे JPG या PNG भी तय होता है।',
          },
        ],
      },
      {
        heading: { en: 'Pick a target and let the tool verify it', hi: 'लक्ष्य चुनें और टूल से उसे सत्यापित कराएँ' },
        paragraphs: [
          {
            en: 'Compress Image to Exact KB lets you enter a custom limit or use a common preset. The tool compresses the image, re-inspects the result and confirms the output byte size before offering a download. If the requested size cannot be reached with the current dimensions and format, it reports that instead of handing you an oversized file.',
            hi: 'Compress Image to Exact KB में आप अपनी सीमा लिख सकते हैं या आम प्रीसेट चुन सकते हैं। टूल इमेज को कंप्रेस करता है, परिणाम को फिर से जाँचता है और डाउनलोड देने से पहले आउटपुट की बाइट साइज़ की पुष्टि करता है। मौजूदा आयाम और फ़ॉर्मेट से अनुरोधित आकार न बन पाए तो बड़ी फ़ाइल देने के बजाय यह साफ बता देता है।',
          },
          {
            en: 'When a small target is hard to reach, allow dimension reduction or lower the width and height first with Photo Resizer. Every image has a practical floor: fewer pixels and an efficient format such as JPG usually reach smaller sizes than a full-resolution PNG.',
            hi: 'छोटा लक्ष्य मुश्किल हो तो आयाम घटाने की अनुमति दें या पहले Photo Resizer से चौड़ाई और ऊँचाई कम करें। हर इमेज की एक व्यावहारिक न्यूनतम सीमा होती है: कम पिक्सेल और JPG जैसा कुशल फ़ॉर्मेट आमतौर पर पूरी रिज़ॉल्यूशन वाली PNG से छोटा आकार देते हैं।',
          },
        ],
        bullets: [
          {
            en: 'Check the output size shown on the result card before downloading.',
            hi: 'डाउनलोड से पहले परिणाम कार्ड पर दिखाई गई आउटपुट साइज़ जाँचें।',
          },
          {
            en: 'Open the downloaded file and review sharpness and legibility.',
            hi: 'डाउनलोड की गई फ़ाइल खोलकर स्पष्टता और पठनीयता जाँचें।',
          },
          {
            en: 'Keep the original photo so you can try another setting if needed.',
            hi: 'मूल फ़ोटो रखें ताकि ज़रूरत पड़ने पर दूसरी सेटिंग आज़मा सकें।',
          },
        ],
      },
      {
        heading: { en: 'Batch jobs and honest checks', hi: 'बैच काम और ईमानदार जाँच' },
        paragraphs: [
          {
            en: 'Use Bulk Image Compressor when several photos need the same size limit. Each result is checked separately and can be downloaded as a ZIP archive. For a single photo with a fixed target, a preset such as Compress Image to 50 KB is faster.',
            hi: 'जब कई फ़ोटो पर एक ही साइज़ सीमा लागू करनी हो तो Bulk Image Compressor इस्तेमाल करें। हर परिणाम अलग से जाँचा जाता है और सभी को ZIP फ़ाइल में डाउनलोड कर सकते हैं। एक फ़ोटो और तय लक्ष्य के लिए Compress Image to 50 KB जैसा प्रीसेट ज़्यादा तेज़ है।',
          },
          {
            en: 'No tool can guarantee that a portal will approve a photo just because the bytes match. Check background, framing, recency and any live-capture rule in the notification as well.',
            hi: 'केवल फ़ाइल साइज़ मेल खाने से पोर्टल फ़ोटो स्वीकार करेगा, इसकी गारंटी कोई टूल नहीं दे सकता। अधिसूचना में बैकग्राउंड, फ़्रेमिंग, नई फ़ोटो और लाइव कैप्चर से जुड़े नियम भी ज़रूर जाँचें।',
          },
        ],
      },
      {
        heading: { en: 'What if the portal still rejects it?', hi: 'पोर्टल फिर भी अस्वीकार करे तो?' },
        paragraphs: [{
          en: 'For a 50 KB maximum, inspect the bytes in the downloaded file. A rounded label can hide an overrun. Leave a little headroom if the permitted range allows, and confirm you selected the new copy.',
          hi: '50 KB सीमा के लिए डाउनलोड की बाइट जाँचें। गोल संख्या अधिक आकार छिपा सकती है। अनुमति हो तो थोड़ी गुंजाइश रखें और नई प्रति ही चुनें।',
        }],
      },
    ],
    toolSlugs: ['compress-image-to-kb', 'image-compressor', 'bulk-image-compressor', 'resize-image-to-50kb'],
  },
  {
    slug: 'exam-photo-signature-checklist',
    category: 'exam',
    icon: 'GraduationCap',
    updated: '2026-12-25',
    title: {
      en: 'Exam photo and signature checklist: verify before you upload',
      hi: 'परीक्षा फ़ोटो और हस्ताक्षर चेकलिस्ट: अपलोड से पहले जाँचें',
    },
    excerpt: {
      en: 'What to confirm in the official notification, how to prepare both files separately, and why you should inspect the real output.',
      hi: 'आधिकारिक अधिसूचना में क्या पुष्टि करें, दोनों फ़ाइलें अलग कैसे तैयार करें और वास्तविक आउटपुट क्यों जाँचना चाहिए।',
    },
    alt: { en: 'Portrait frame and signed checklist', hi: 'फ़ोटो फ़्रेम और हस्ताक्षरित सूची' },
    sections: [
      {
        heading: { en: 'Read the current notification first', hi: 'पहले वर्तमान अधिसूचना पढ़ें' },
        paragraphs: [
          {
            en: 'Recruitment notifications list the exact photo and signature rules for that cycle: width and height in pixels, accepted format, minimum and maximum KB, signature aspect ratio and sometimes a live photo-capture requirement. These rules change between exams and even between cycles, so confirm them at the official source.',
            hi: 'भर्ती अधिसूचना में उस चक्र के फ़ोटो और हस्ताक्षर के सटीक नियम होते हैं: पिक्सेल में चौड़ाई और ऊँचाई, स्वीकृत फ़ॉर्मेट, न्यूनतम और अधिकतम KB, हस्ताक्षर का अनुपात और कभी-कभी लाइव फ़ोटो कैप्चर की शर्त। ये नियम परीक्षा और चक्र के साथ बदलते हैं, इसलिए आधिकारिक स्रोत पर ही पुष्टि करें।',
          },
          {
            en: 'FormFit does not publish hardcoded exam presets as if they were official. The exam tools let you enter the numbers from your own notification, and any example values are only there to show how the fields work.',
            hi: 'FormFit किसी भी परीक्षा के लिए निश्चित आयाम को आधिकारिक बताकर प्रकाशित नहीं करता। परीक्षा टूल में आप अपनी अधिसूचना के नंबर स्वयं भरते हैं, और उदाहरण मान केवल फ़ील्ड का उपयोग समझाने के लिए होते हैं।',
          },
        ],
      },
      {
        heading: { en: 'Prepare the photo and signature separately', hi: 'फ़ोटो और हस्ताक्षर अलग-अलग तैयार करें' },
        paragraphs: [
          {
            en: 'Use Exam Photo and Signature Maker to prepare both files side by side with your own dimensions. A signature usually needs a wider, shorter frame than a portrait, and compressing it too aggressively can break thin strokes. Signature Resizer helps crop extra space while preserving the strokes.',
            hi: 'Exam Photo and Signature Maker में दोनों फ़ाइलें अपने आयामों के साथ साथ-साथ तैयार करें। हस्ताक्षर को आमतौर पर पोर्ट्रेट से अधिक चौड़ा और कम ऊँचा फ़्रेम चाहिए, और बहुत ज़्यादा कंप्रेस करने से पतली रेखाएँ टूट सकती हैं। Signature Resizer अतिरिक्त जगह काटने में मदद करता है और रेखाएँ सुरक्षित रखता है।',
          },
          {
            en: 'Use Passport Photo Maker when you need a photo in chosen dimensions or a printable sheet. Resizing only changes the file — it does not fix a dark background, unclear face or signature that does not match the required style, and an upload-based tool cannot replace a live photo capture.',
            hi: 'चुने हुए आयामों में फ़ोटो या प्रिंट योग्य शीट चाहिए तो Passport Photo Maker इस्तेमाल करें। रीसाइज़िंग केवल फ़ाइल बदलती है — यह गहरा बैकग्राउंड, अस्पष्ट चेहरा या अपेक्षित शैली से अलग हस्ताक्षर ठीक नहीं करती, और अपलोड आधारित टूल लाइव फ़ोटो कैप्चर की जगह नहीं ले सकता।',
          },
        ],
      },
      {
        heading: { en: 'Inspect the downloaded file before submitting', hi: 'जमा करने से पहले डाउनलोड फ़ाइल जाँचें' },
        paragraphs: [
          {
            en: 'Open the downloaded photo and signature, check pixel dimensions and file properties, and confirm the byte size is inside the required range. Keep the original scans and photos until the application is submitted. Matching the file specs is necessary for many portals, but the accepting authority still decides whether a document is valid.',
            hi: 'डाउनलोड की गई फ़ोटो और हस्ताक्षर खोलें, पिक्सेल आयाम और फ़ाइल प्रॉपर्टी जाँचें, और पुष्टि करें कि बाइट साइज़ आवश्यक सीमा में है। आवेदन जमा होने तक मूल स्कैन और फ़ोटो रखें। कई पोर्टलों के लिए फ़ाइल मानक मिलना ज़रूरी है, लेकिन दस्तावेज़ मान्य है या नहीं यह अंतिम निर्णय स्वीकार करने वाली संस्था का होता है।',
          },
        ],
        bullets: [
          { en: 'Photo width, height and format match the current notification.', hi: 'फ़ोटो की चौड़ाई, ऊँचाई और फ़ॉर्मेट वर्तमान अधिसूचना से मेल खाते हैं।' },
          { en: 'Photo and signature file sizes are within the required KB range.', hi: 'फ़ोटो और हस्ताक्षर की फ़ाइल साइज़ आवश्यक KB सीमा में है।' },
          { en: 'Signature strokes are clear and fully inside the frame.', hi: 'हस्ताक्षर की रेखाएँ स्पष्ट हैं और पूरी तरह फ़्रेम के अंदर हैं।' },
          { en: 'You confirmed every number against an official source.', hi: 'आपने हर नंबर की पुष्टि किसी आधिकारिक स्रोत से की है।' },
        ],
      },
      {
        heading: { en: 'Can one folder cover two exams?', hi: 'क्या एक फ़ोल्डर दो परीक्षाओं में चलेगा?' },
        paragraphs: [{
          en: 'Keep originals together but separate exports by exam and year. For instance, SSC CGL 2026 uses live capture while IBPS PO XV 2025 also requested a saved portrait. Mark each row complete only after checking that portal’s preview.',
          hi: 'मूल साथ रखें पर निर्यात परीक्षा और वर्ष से बाँटें। SSC CGL 2026 में लाइव फ़ोटो है जबकि IBPS PO XV 2025 में सहेजी फ़ोटो भी चाहिए थी। संबंधित पोर्टल का प्रीव्यू देखकर ही सूची पूरी करें।',
        }],
      },
    ],
    toolSlugs: ['exam-photo-signature', 'passport-photo-maker', 'signature-resizer', 'photo-resizer'],
  },
  {
    slug: 'merge-split-organize-pdf',
    category: 'pdf',
    icon: 'Files',
    updated: '2026-12-25',
    title: {
      en: 'Merge, split and organize PDFs in your browser',
      hi: 'अपने ब्राउज़र में PDF जोड़ें, विभाजित करें और व्यवस्थित करें',
    },
    excerpt: {
      en: 'How to combine documents, extract selected pages and reorder a PDF in your browser, plus what rewriting changes.',
      hi: 'ब्राउज़र में दस्तावेज़ जोड़ने, चुने हुए पेज निकालने और PDF का क्रम बदलने का तरीका, और PDF दोबारा सेव करने पर क्या बदलता है।',
    },
    alt: { en: 'Three numbered sheets combined into one PDF', hi: 'एक PDF में जुड़े तीन पन्ने' },
    sections: [
      {
        heading: { en: 'Combine documents in the right order', hi: 'सही क्रम में दस्तावेज़ जोड़ें' },
        paragraphs: [
          {
            en: 'Merge PDF combines two or more PDF files into one document. Add the files, use “Move earlier” to arrange the order, then run the merge. The combined job accepts up to 50 MB total and 200 pages after merging. If you are unsure how large an existing PDF is, PDF Page Counter shows its page count and file size on your device before you start.',
            hi: 'Merge PDF दो या अधिक PDF फ़ाइलों को एक दस्तावेज़ में जोड़ता है। फ़ाइलें जोड़ें, क्रम ठीक करने के लिए “पहले रखें” इस्तेमाल करें और फिर मर्ज चलाएँ। जोड़ने के बाद कुल अधिकतम 50 MB और 200 पेज की अनुमति है। शुरू करने से पहले मौजूदा PDF का आकार न पता हो तो PDF Page Counter आपके डिवाइस पर पेज संख्या और फ़ाइल साइज़ दिखाता है।',
          },
        ],
      },
      {
        heading: { en: 'Split, extract or remove pages', hi: 'पेज विभाजित करें, निकालें या हटाएँ' },
        paragraphs: [
          {
            en: 'Split PDF breaks a document into separate files by page group. Set a group size: 1 creates one PDF per page, while a larger number keeps several pages together. Every output stays in the browser until you download it individually or as a ZIP file.',
            hi: 'Split PDF दस्तावेज़ को पेज समूह के अनुसार अलग फ़ाइलों में बाँटता है। समूह आकार चुनें: 1 रखने पर हर पेज की अलग PDF बनती है, जबकि बड़ा नंबर कई पेज साथ रखता है। हर आउटपुट डाउनलोड करने तक ब्राउज़र में रहता है, और आप इन्हें अलग-अलग या ZIP फ़ाइल में डाउनलोड कर सकते हैं।',
          },
          {
            en: 'Extract PDF Pages and Organize PDF accept page selections and ranges such as 3,1-2. In Organize PDF the selection is the order of pages in the new document. Remove PDF Pages deletes the listed pages and keeps at least one remaining page. The page organizer shows a thumbnail grid to make selecting pages easier.',
            hi: 'Extract PDF Pages और Organize PDF में पेज चयन और रेंज जैसे 3,1-2 डाल सकते हैं। Organize PDF में चयन नए दस्तावेज़ में पेजों का क्रम तय करता है। Remove PDF Pages सूचीबद्ध पेज हटाता है और कम से कम एक पेज बचा रहने देता है। पेज चुनना आसान बनाने के लिए पेज ऑर्गनाइज़र थंबनेल ग्रिड दिखाता है।',
          },
        ],
      },
      {
        heading: { en: 'What rewriting a PDF changes', hi: 'PDF दोबारा लिखने पर क्या बदलता है' },
        paragraphs: [
          {
            en: 'Saving a new PDF rewrites the document structure. That can invalidate digital signatures and may change forms, annotations, bookmarks or accessibility information, so always keep the original and review the output. These tools also cannot open password-protected PDFs; OCR, repair, password protection and PDF signing are marked Coming Soon.',
            hi: 'नई PDF सेव करने पर दस्तावेज़ की संरचना दोबारा लिखी जाती है। इससे डिजिटल हस्ताक्षर अमान्य हो सकते हैं और फ़ॉर्म, टिप्पणियाँ, बुकमार्क या एक्सेसिबिलिटी जानकारी बदल सकती है, इसलिए मूल फ़ाइल रखें और आउटपुट जाँचें। ये टूल पासवर्ड से सुरक्षित PDF नहीं खोल सकते; OCR, मरम्मत, पासवर्ड सुरक्षा और PDF हस्ताक्षर जल्द आ रहे हैं।',
          },
        ],
      },
      {
        heading: { en: 'How do I spot a wrong range?', hi: 'गलत पन्ने कैसे पहचानें?' },
        paragraphs: [{
          en: 'Suppose the file has an unnumbered cover followed by chapters 1 and 2. Extract the second physical page to get chapter 1. Compare its first line with the original and check the last page too, especially after deleting blanks.',
          hi: 'बिना नंबर के कवर के बाद अध्याय 1 और 2 हों तो अध्याय 1 के लिए फ़ाइल का दूसरा पन्ना निकालें। पहली पंक्ति और अंतिम पन्ना मूल से मिलाएँ, खासकर खाली पन्ने हटाने के बाद।',
        }],
      },
    ],
    toolSlugs: ['merge-pdf', 'split-pdf', 'organize-pdf', 'remove-pdf-pages', 'extract-pdf-pages', 'pdf-page-counter'],
  },
  {
    slug: 'pdf-to-jpg-and-images-to-pdf',
    category: 'pdf',
    icon: 'FileImage',
    updated: '2026-12-25',
    title: {
      en: 'PDF to JPG and images to PDF: choosing the right direction',
      hi: 'PDF से JPG और इमेज से PDF: सही दिशा कैसे चुनें',
    },
    excerpt: {
      en: 'When to turn images into a PDF, when to render pages as images, and what changes to text and sharpness to expect.',
      hi: 'इमेज को PDF कब बनाना है, पेजों को इमेज कब बनाना है, और टेक्स्ट व स्पष्टता में क्या बदलाव अपेक्षित हैं।',
    },
    alt: { en: 'Photograph and typeset PDF connected by a two-way arrow', hi: 'फ़ोटो और PDF के बीच दोतरफ़ा तीर' },
    sections: [
      {
        heading: { en: 'When images should become one PDF', hi: 'इमेज को एक PDF कब बनाना चाहिए' },
        paragraphs: [
          {
            en: 'JPG to PDF accepts JPG or PNG images (up to 100 files and 50 MB total) and puts each image on its own PDF page. Use the reorder controls before creating the file if page order matters. Full-resolution scans and photos usually produce large PDFs, so check the output size and keep the originals.',
            hi: 'JPG to PDF में आप JPG या PNG इमेज (अधिकतम 100 फ़ाइलें और कुल 50 MB) जोड़ सकते हैं और हर इमेज अलग PDF पेज बनती है। पेज का क्रम ज़रूरी हो तो फ़ाइल बनाने से पहले क्रम बदल लें। पूरी रिज़ॉल्यूशन वाले स्कैन और फ़ोटो से बड़ी PDF बनती है, इसलिए आउटपुट साइज़ जाँचें और मूल फ़ाइलें सुरक्षित रखें।',
          },
          {
            en: 'PDF Compressor cleans up the PDF structure without reducing image quality. It does not guarantee a smaller file, and it clearly tells you if the new file is not smaller than the original.',
            hi: 'PDF Compressor इमेज की गुणवत्ता घटाए बिना PDF की संरचना ऑप्टिमाइज़ करता है। यह छोटी फ़ाइल की गारंटी नहीं देता, और नई फ़ाइल मूल से छोटी न होने पर साफ बता देता है।',
          },
        ],
      },
      {
        heading: { en: 'When PDF pages should become images', hi: 'PDF पेजों को इमेज कब बनाना चाहिए' },
        paragraphs: [
          {
            en: 'PDF to JPG renders selected pages as JPG or PNG images. Leave the page field blank to render all pages, or enter a range (up to 50 pages per run). You can also use PDF to PNG or PDF to GIF for those formats, and download pages individually or as a ZIP file.',
            hi: 'PDF to JPG चुने हुए पेजों को JPG या PNG इमेज के रूप में बनाता है। सभी पेज बदलने के लिए पेज फ़ील्ड खाली छोड़ें या रेंज लिखें (एक बार में अधिकतम 50 पेज)। PNG और GIF आउटपुट के लिए PDF to PNG या PDF to GIF भी उपलब्ध हैं। आप पेज अलग-अलग या ZIP फ़ाइल में डाउनलोड कर सकते हैं।',
          },
          {
            en: 'A rendered PDF page is a picture. Text in the image is no longer selectable or searchable, and small print depends on the render scale. Keep the original PDF if you still need selectable text or a small file size.',
            hi: 'बदला गया PDF पेज एक तस्वीर होता है। इमेज का टेक्स्ट अब चुनने या खोजने योग्य नहीं रहता, और छोटा प्रिंट रेंडर स्केल पर निर्भर करता है। चयन योग्य टेक्स्ट या छोटी फ़ाइल साइज़ चाहिए तो मूल PDF रखें।',
          },
        ],
      },
      {
        heading: { en: 'Finishing touches for a PDF', hi: 'PDF के लिए आखिरी बदलाव' },
        paragraphs: [
          {
            en: 'Rotate PDF turns every page by 90°, 180° or 270°. Add Page Numbers places sequential numbers at a chosen corner or center and can include the total, while PDF Watermark overlays text on every page with adjustable opacity, font size and angle. Because all of these rewrite the PDF, keep the original and re-check the downloaded file before sending it anywhere.',
            hi: 'Rotate PDF हर पेज को 90°, 180° या 270° घुमाता है। Add Page Numbers चुने कोने या मध्य में क्रमिक नंबर लगाता है और कुल संख्या भी दिखा सकता है, जबकि PDF Watermark हर पेज पर समायोज्य अपारदर्शिता, फ़ॉन्ट आकार और कोण के साथ टेक्स्ट लगाता है। ये सभी PDF दोबारा लिखते हैं, इसलिए मूल फ़ाइल रखें और भेजने से पहले डाउनलोड की गई फ़ाइल फिर जाँचें।',
          },
        ],
      },
      {
        heading: { en: 'Which version should I send?', hi: 'कौन सी प्रति भेजें?' },
        paragraphs: [{
          en: 'For two receipts going into one upload field, make a two-page PDF if accepted. For a single JPG field, render only the requested page. Zoom in on the smallest amount and check the decimal point before sending.',
          hi: 'एक खाने में दो रसीदों के लिए अनुमति हो तो दो पन्नों की PDF बनाएँ। JPG माँगने पर केवल संबंधित पन्ना निकालें। भेजने से पहले सबसे छोटी राशि का दशमलव जाँचें।',
        }],
      },
    ],
    toolSlugs: ['jpg-to-pdf', 'pdf-to-jpg', 'rotate-pdf', 'add-page-numbers', 'pdf-watermark', 'pdf-compressor'],
  },
  {
    slug: 'heic-to-jpg-iphone-photos',
    category: 'images',
    icon: 'Camera',
    updated: '2026-12-25',
    title: {
      en: 'Converting iPhone HEIC photos for online forms',
      hi: 'ऑनलाइन फ़ॉर्म के लिए iPhone HEIC फ़ोटो कैसे बदलें',
    },
    excerpt: {
      en: 'Why some portals reject HEIC files, how to convert them to JPG, PNG or WebP locally, and why the reverse conversion is still pending.',
      hi: 'कुछ पोर्टल HEIC फ़ाइलें क्यों अस्वीकार करते हैं, उन्हें स्थानीय रूप से JPG, PNG या WebP में कैसे बदलें, और उल्टा रूपांतरण अभी क्यों लंबित है।',
    },
    alt: { en: 'Phone photograph exported as a JPG print', hi: 'फ़ोन की फ़ोटो से निकली JPG' },
    sections: [
      {
        heading: { en: 'Why HEIC can be a problem', hi: 'HEIC समस्या क्यों बन सकता है' },
        paragraphs: [
          {
            en: 'iPhones often save photos as HEIC or HEIF. The format stores good-looking photos in less space, but many application portals and older upload tools only accept JPG, PNG or PDF. Check the accepted formats in the official notification or form before you start converting.',
            hi: 'iPhone अक्सर फ़ोटो को HEIC या HEIF में सेव करते हैं। यह फ़ॉर्मेट अच्छी दिखने वाली फ़ोटो कम जगह में रखता है, लेकिन कई आवेदन पोर्टल और पुराने अपलोड टूल केवल JPG, PNG या PDF स्वीकार करते हैं। बदलना शुरू करने से पहले आधिकारिक अधिसूचना या फ़ॉर्म में स्वीकृत फ़ॉर्मेट जाँचें।',
          },
        ],
      },
      {
        heading: { en: 'Convert to a common format locally', hi: 'स्थानीय रूप से सामान्य फ़ॉर्मेट में बदलें' },
        paragraphs: [
          {
            en: 'HEIC Converter decodes HEIC or HEIF photos to JPG, PNG or WebP in your browser. Universal Image Converter handles JPG, PNG, WebP, AVIF, GIF and HEIC in batches. After converting, check the dimensions and byte size with Photo Resizer or Compress Image to Exact KB, because changing format also changes the file size.',
            hi: 'HEIC Converter आपके ब्राउज़र में HEIC या HEIF फ़ोटो को JPG, PNG या WebP में बदलता है। Universal Image Converter JPG, PNG, WebP, AVIF, GIF और HEIC को बैच में संभालता है। बदलने के बाद Photo Resizer या Compress Image to Exact KB से आयाम और बाइट साइज़ जाँचें, क्योंकि फ़ॉर्मेट बदलने से फ़ाइल आकार भी बदलता है।',
          },
        ],
      },
      {
        heading: { en: 'HEIC encoding is still Coming Soon', hi: 'HEIC एन्कोडिंग अभी जल्द आ रही है' },
        paragraphs: [
          {
            en: 'Converting JPG, PNG or WebP to HEIC is marked Coming Soon. No reliable browser HEIC encoder is bundled yet, so the page does not accept a file. Renaming a JPG file to .heic does not change its format and will not create a real HEIC image.',
            hi: 'JPG, PNG या WebP को HEIC में बदलना जल्द आ रहा है। अभी कोई भरोसेमंद ब्राउज़र HEIC एन्कोडर शामिल नहीं है, इसलिए पेज फ़ाइल स्वीकार नहीं करता। JPG फ़ाइल का नाम .heic करने से फ़ॉर्मेट नहीं बदलता और असली HEIC इमेज नहीं बनती।',
          },
        ],
      },
      {
        heading: { en: 'What if the converter cannot open a photo?', hi: 'कन्वर्टर फ़ोटो न खोले तो क्या करें?' },
        paragraphs: [{
          en: 'Download the full original from your photo library first. Try one file with other tabs closed. If that variant still fails, export a JPEG from the device that took it. Check orientation and colours side by side before uploading.',
          hi: 'पहले लाइब्रेरी से पूरी मूल फ़ाइल डाउनलोड करें। बाकी टैब बंद करके एक फ़ोटो आज़माएँ। असफल हो तो उसी डिवाइस से JPEG निकालें। अपलोड से पहले रंग और दिशा साथ रखकर मिलाएँ।',
        }],
      },
    ],
    toolSlugs: ['heic-converter', 'universal-image-converter', 'jpg-to-png', 'jpg-to-webp'],
  },
  {
    slug: 'browser-local-file-processing',
    category: 'privacy',
    icon: 'ShieldCheck',
    updated: '2026-12-25',
    title: {
      en: 'How browser-local processing keeps files on your device',
      hi: 'ब्राउज़र-स्थानीय प्रोसेसिंग आपकी फ़ाइलें डिवाइस पर कैसे रखती है',
    },
    excerpt: {
      en: 'What “runs in your browser” means at FormFit, what preferences are stored, and where the honest limits are.',
      hi: 'FormFit में “आपके ब्राउज़र में चलता है” का क्या मतलब है, कौन सी पसंद सेव होती है और वास्तविक सीमाएँ क्या हैं।',
    },
    alt: { en: 'Browser window enclosing files and a lock', hi: 'ब्राउज़र के अंदर फ़ाइल और ताला' },
    sections: [
      {
        heading: { en: 'What runs in the browser', hi: 'ब्राउज़र में क्या चलता है' },
        paragraphs: [
          {
            en: 'When you choose a file in a working FormFit tool, the page reads that file on your device and creates the output there using browser features and bundled JavaScript libraries. For photo, signature and PDF tools, the file contents are not uploaded to FormFit, and you do not need an account.',
            hi: 'जब आप किसी काम करने वाले FormFit टूल में फ़ाइल चुनते हैं, तो पेज उस फ़ाइल को आपके डिवाइस पर पढ़ता है और ब्राउज़र सुविधाओं तथा शामिल JavaScript लाइब्रेरी से वहीं आउटपुट बनाता है। फ़ोटो, हस्ताक्षर और PDF टूल में फ़ाइल की सामग्री FormFit पर अपलोड नहीं होती, और खाते की ज़रूरत नहीं है।',
          },
        ],
      },
      {
        heading: { en: 'What is stored on your device', hi: 'आपके डिवाइस पर क्या सेव होता है' },
        paragraphs: [
          {
            en: 'FormFit saves your consent choice and remembers language and theme only with permission. This release does not load advertising or analytics scripts. You can clear those preferences from your browser’s site-data settings, and clearing them does not delete files you already downloaded.',
            hi: 'FormFit सहमति का निर्णय रखता है और अनुमति मिलने पर ही भाषा और थीम याद रखता है। यह संस्करण विज्ञापन या एनालिटिक्स स्क्रिप्ट लोड नहीं करता। आप ब्राउज़र की साइट-डेटा सेटिंग से ये पसंद हटा सकते हैं, और हटाने से पहले डाउनलोड की गई फ़ाइलें नहीं मिटतीं।',
          },
        ],
      },
      {
        heading: { en: 'Limits, downloads and Coming Soon tools', hi: 'सीमाएँ, डाउनलोड और जल्द आने वाले टूल' },
        paragraphs: [
          {
            en: 'Local processing still needs the page to be loaded, and some features fetch extra code the first time you use them, such as PDF rendering or ZIP export. Install FormFit from Get App and open the tools online before trying them offline. Outputs stay in browser memory until you download them, so download what you need before closing the tab, and keep your original files as a backup.',
            hi: 'स्थानीय प्रोसेसिंग के लिए भी पेज लोड होना ज़रूरी है, और कुछ सुविधाएँ पहली बार उपयोग पर अतिरिक्त कोड लेती हैं, जैसे PDF रेंडरिंग या ZIP निर्यात। ऐप लें से FormFit इंस्टॉल करें और पहले टूल ऑनलाइन खोलें। आउटपुट डाउनलोड तक ब्राउज़र मेमोरी में रहते हैं, इसलिए टैब बंद करने से पहले ज़रूरी फ़ाइलें डाउनलोड करें और मूल फ़ाइलें बैकअप के रूप में रखें।',
          },
        ],
      },
      {
        heading: { en: 'How can I check a particular operation?', hi: 'किसी एक प्रक्रिया को कैसे जाँचें?' },
        paragraphs: [{
          en: 'Use a harmless test image. In developer tools open Network, clear the log, resize the sample and inspect any new requests and payloads. Fetching a script is different from sending a file. This check covers only the tested path, version and browser.',
          hi: 'साधारण नमूना लें। डेवलपर टूल में नेटवर्क लॉग साफ़ करें, आकार बदलें और नए अनुरोध व उनकी सामग्री जाँचें। स्क्रिप्ट लेना और फ़ाइल भेजना अलग हैं। जाँच केवल उसी प्रक्रिया, संस्करण और ब्राउज़र पर लागू है।',
        }],
      },
    ],
    toolSlugs: ['image-compressor', 'merge-pdf', 'pdf-page-counter', 'heic-converter'],
  },
];

const ssc = { label: 'SSC CGL 2026 · §9.4–9.6', url: 'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_cgl_2025.pdf#page=18' };
const ibps = { label: 'IBPS CRP PO/MT XV · 2025', url: 'https://www.ibps.in/wp-content/uploads/Detailed-Notification_CRP-PO-XV_10.7.25.pdf#page=38' };
const rrb = { label: 'RRB CEN 06/2025 · FAQ §14.4–14.5.1', url: 'https://www.rrbcdg.gov.in/uploads/2025/06-NTPCG/062025NTPCG-ApplicationFAQs.pdf#page=15' };
const references = {
  'exam-photo-signature-checklist': [ssc, ibps],
  'ssc-cgl-live-photo': [ssc],
  'rrb-ntpc-signature': [rrb],
  'ibps-po-two-photos': [ibps],
  'application-upload-errors': [ibps],
};

export const articles = [
  ...originalGuides, ...compression, ...images, ...exam, ...pdf, ...privacy, ...education, ...studioGuides,
].map(article => ({
  ...(references[article.slug] && { sources: references[article.slug], verified: '2026-12-25' }),
  ...article,
  readMinutes: { en: readingMinutes(article, 'en'), hi: readingMinutes(article, 'hi') },
}));

export const articleBySlug = new Map(articles.map(article => [article.slug, article]));
