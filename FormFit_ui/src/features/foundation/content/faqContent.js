import { CONTACT_EMAIL } from './contactContent.js';

export const faqPageCopy = {
  en: {
    eyebrow: 'Help centre',
    heading: 'Frequently asked questions',
    intro: 'Straight answers about FormFit tools, local processing, PDF limits, and what is still planned.',
    searchLabel: 'Search FAQs',
    searchPlaceholder: 'Search questions and answers…',
    filterLabel: 'Filter FAQ categories',
    all: 'All topics',
    resultCount: '{{count}} questions',
    resultCountOne: '1 question',
    empty: 'No questions match your search. Try another keyword or choose a different topic.',
    stillTitle: 'Still need an answer?',
    stillBody: `Read a practical guide or check the About page for how FormFit handles files and limits. Still stuck? Email FormFit at ${CONTACT_EMAIL}.`,
    articlesCta: 'Browse articles',
    aboutCta: 'About FormFit',
    contactCta: 'Contact & email',
  },
  hi: {
    eyebrow: 'सहायता केंद्र',
    heading: 'सामान्य प्रश्न',
    intro: 'FormFit टूल, स्थानीय प्रोसेसिंग, PDF सीमाओं और आगे आने वाली सुविधाओं के सीधे उत्तर।',
    searchLabel: 'सामान्य प्रश्न खोजें',
    searchPlaceholder: 'प्रश्न और उत्तर खोजें…',
    filterLabel: 'सामान्य प्रश्न श्रेणियाँ छानें',
    all: 'सभी विषय',
    resultCount: '{{count}} प्रश्न',
    resultCountOne: '1 प्रश्न',
    empty: 'आपकी खोज से मेल खाता कोई प्रश्न नहीं। दूसरा शब्द आज़माएँ या दूसरा विषय चुनें।',
    stillTitle: 'फिर भी उत्तर चाहिए?',
    stillBody: `व्यावहारिक गाइड पढ़ें या About पेज पर देखें कि FormFit फ़ाइलों और सीमाओं को कैसे संभालता है। फिर भी समस्या हो? FormFit को ${CONTACT_EMAIL} पर ईमेल करें।`,
    articlesCta: 'लेख देखें',
    aboutCta: 'FormFit के बारे में',
    contactCta: 'संपर्क और ईमेल',
  },
};

export const faqCategories = [
  {
    id: 'getting-started',
    title: { en: 'Getting started', hi: 'शुरुआत' },
    questions: [
      {
        id: 'free',
        featured: true,
        q: { en: 'Is FormFit free to use?', hi: 'क्या FormFit मुफ़्त है?' },
        a: {
          en: 'Yes. The browser-local tools in this release are free, with no account, watermark, or payment required. Optional premium features may be introduced later, but nothing in the current toolkit is paywalled.',
          hi: 'हाँ। इस संस्करण के ब्राउज़र-स्थानीय टूल मुफ़्त हैं, बिना खाते, वॉटरमार्क या भुगतान के। आगे वैकल्पिक प्रीमियम सुविधाएँ आ सकती हैं, लेकिन मौजूदा टूलकिट में कुछ भी पेडवॉल के पीछे नहीं है।',
        },
        links: [{ to: '/all-tools', label: { en: 'Browse all tools', hi: 'सभी टूल देखें' } }],
      },
      {
        id: 'account',
        q: { en: 'Do I need an account or registration?', hi: 'क्या खाता या पंजीकरण ज़रूरी है?' },
        a: {
          en: 'No. You can open any available tool and process supported files without signing in or creating a profile.',
          hi: 'नहीं। आप बिना साइन इन या प्रोफ़ाइल बनाए कोई भी उपलब्ध टूल खोलकर समर्थित फ़ाइलें प्रोसेस कर सकते हैं।',
        },
      },
      {
        id: 'official',
        q: { en: 'Is FormFit an official government website?', hi: 'क्या FormFit कोई आधिकारिक सरकारी वेबसाइट है?' },
        a: {
          en: 'No. FormFit is an independent utility platform and is not affiliated with the Government of India or any examination authority. Always confirm dimensions, formats, and other requirements in the current official notification.',
          hi: 'नहीं। FormFit एक स्वतंत्र उपयोगिता प्लेटफ़ॉर्म है और भारत सरकार या किसी परीक्षा संस्था से संबद्ध नहीं है। आयाम, फ़ॉर्मेट और अन्य आवश्यकताएँ हमेशा वर्तमान आधिकारिक अधिसूचना में जाँचें।',
        },
        links: [{ to: '/disclaimer', label: { en: 'Read the disclaimer', hi: 'अस्वीकरण पढ़ें' } }],
      },
      {
        id: 'available-tools',
        q: { en: 'Which tools are available today?', hi: 'आज कौन से टूल उपलब्ध हैं?' },
        a: {
          en: 'The working toolkit covers photo resizing and cropping, compression to KB targets, signature and exam-photo preparation, image format conversion, and browser-based PDF tools (JPG/PNG to PDF, merge, split, organize, remove pages, rotate, PDF to JPG/PNG/GIF, page numbers, watermarks, optimization, and page count). Background Remover, HEIC encoding, Office conversions, OCR, repair, PDF security tools, and AI image tools are marked Coming Soon.',
          hi: 'उपलब्ध टूलकिट में फ़ोटो रीसाइज़ और क्रॉप, KB लक्ष्य तक कंप्रेशन, हस्ताक्षर और परीक्षा फ़ोटो तैयारी, इमेज फ़ॉर्मेट बदलना, और ब्राउज़र-आधारित PDF टूल (JPG/PNG से PDF, जोड़ना, विभाजित करना, व्यवस्थित करना, पेज हटाना, घुमाना, PDF से JPG/PNG/GIF, पेज नंबर, वॉटरमार्क, ऑप्टिमाइज़ेशन और पेज गिनती) शामिल हैं। बैकग्राउंड रिमूवर, HEIC एन्कोडिंग, Office रूपांतरण, OCR, मरम्मत, PDF सुरक्षा और AI इमेज टूल जल्द आ रहे हैं।',
        },
        links: [{ to: '/all-tools', label: { en: 'Open the full directory', hi: 'पूरी सूची खोलें' } }],
      },
    ],
  },
  {
    id: 'privacy',
    title: { en: 'Privacy & files', hi: 'प्राइवेसी और फ़ाइलें' },
    questions: [
      {
        id: 'uploads',
        featured: true,
        q: { en: 'Are my files uploaded to a server?', hi: 'क्या मेरी फ़ाइलें सर्वर पर अपलोड होती हैं?' },
        a: {
          en: 'No. Supported image and PDF operations run in your browser using local processing. The tool engine reads the file on your device and creates the output there; it does not send file contents to FormFit.',
          hi: 'नहीं। समर्थित इमेज और PDF कार्य आपके ब्राउज़र में स्थानीय प्रोसेसिंग से चलते हैं। टूल इंजन फ़ाइल को आपके डिवाइस पर पढ़ता है और वहीं आउटपुट बनाता है; यह फ़ाइल की सामग्री FormFit को नहीं भेजता।',
        },
        links: [
          { to: '/about', label: { en: 'How local processing works', hi: 'स्थानीय प्रोसेसिंग कैसे काम करती है' } },
          { to: '/privacy', label: { en: 'Privacy Policy', hi: 'गोपनीयता नीति' } },
        ],
      },
      {
        id: 'stored-data',
        q: { en: 'What is stored on my device?', hi: 'मेरे डिवाइस पर क्या सेव होता है?' },
        a: {
          en: 'FormFit saves your consent choice and remembers language and theme only with permission. It does not load advertising or analytics scripts in this release. You can clear those preferences from your browser’s site-data settings.',
          hi: 'FormFit सहमति का निर्णय रखता है और अनुमति मिलने पर ही भाषा और थीम याद रखता है। यह संस्करण विज्ञापन या एनालिटिक्स स्क्रिप्ट लोड नहीं करता। आप ब्राउज़र की साइट-डेटा सेटिंग से ये पसंद हटा सकते हैं।',
        },
        links: [{ to: '/cookie-policy', label: { en: 'Cookie Policy', hi: 'कुकी नीति' } }],
      },
      {
        id: 'offline',
        q: { en: 'Do the tools work offline?', hi: 'क्या टूल ऑफ़लाइन काम करते हैं?' },
        a: {
          en: 'Processing is local, but the page must already be loaded and some features download code when first used, such as PDF rendering or ZIP export. FormFit is not currently an installable offline app, so an initial connection is still required.',
          hi: 'प्रोसेसिंग स्थानीय है, लेकिन पेज पहले से लोड होना चाहिए और कुछ सुविधाएँ पहली बार उपयोग पर कोड डाउनलोड करती हैं, जैसे PDF रेंडरिंग या ZIP निर्यात। FormFit अभी इंस्टॉल होने वाला ऑफ़लाइन ऐप नहीं है, इसलिए शुरुआती कनेक्शन ज़रूरी है।',
        },
      },
      {
        id: 'impossible-target',
        q: { en: 'Why does a tool say a KB target is impossible?', hi: 'टूल किसी KB लक्ष्य को असंभव क्यों बताता है?' },
        a: {
          en: 'Different formats and dimensions have practical size floors. FormFit compresses, re-inspects, and re-decodes the output, and reports an error when the requested limit cannot be met instead of silently giving you a file that is too large. Reducing dimensions or choosing another format can make a smaller target reachable.',
          hi: 'अलग-अलग फ़ॉर्मेट और आयामों की व्यावहारिक न्यूनतम सीमा होती है। FormFit आउटपुट को कंप्रेस करके फिर से जाँचता और डिकोड करता है, और अनुरोधित सीमा पूरी न होने पर चुपचाप बड़ी फ़ाइल देने के बजाय त्रुटि बताता है। आयाम घटाने या दूसरा फ़ॉर्मेट चुनने से छोटा लक्ष्य संभव हो सकता है।',
        },
        links: [{ to: '/compress-image-to-kb', label: { en: 'Compress Image to Exact KB', hi: 'इमेज को सटीक KB तक कंप्रेस करें' } }],
      },
    ],
  },
  {
    id: 'images',
    title: { en: 'Images & exam documents', hi: 'इमेज और परीक्षा दस्तावेज़' },
    questions: [
      {
        id: 'kb-target',
        q: { en: 'How do I compress a photo to a specific KB size?', hi: 'फ़ोटो को तय KB आकार तक कैसे कंप्रेस करें?' },
        a: {
          en: 'Use Compress Image to Exact KB or Image Compressor, choose a target, and optionally allow dimension reduction. Download only after the result shows the verified output size. Keep your original file.',
          hi: 'Compress Image to Exact KB या Image Compressor खोलें, लक्ष्य चुनें और चाहें तो आयाम घटाने की अनुमति दें। परिणाम में सत्यापित आउटपुट आकार दिखने के बाद ही डाउनलोड करें। मूल फ़ाइल रखें।',
        },
        links: [
          { to: '/compress-image-to-kb', label: { en: 'Compress Image to Exact KB', hi: 'इमेज को सटीक KB तक कंप्रेस करें' } },
          { to: '/image-compressor', label: { en: 'Image Compressor', hi: 'इमेज कंप्रेसर' } },
        ],
      },
      {
        id: 'exam-presets',
        q: { en: 'Does FormFit provide official exam photo presets?', hi: 'क्या FormFit आधिकारिक परीक्षा फ़ोटो प्रीसेट देता है?' },
        a: {
          en: 'No hardcoded dimensions are presented as official requirements. Exam-focused tools let you enter the sizes from your own official notification, and example starting values are illustrative. Some applications require live photo capture, which an upload-based tool cannot replace.',
          hi: 'कोई भी निश्चित आयाम आधिकारिक आवश्यकता के रूप में नहीं दिखाया जाता। परीक्षा टूल में आप अपनी आधिकारिक अधिसूचना के आकार स्वयं भरते हैं, और उदाहरण शुरुआती मान केवल समझाने के लिए हैं। कुछ आवेदनों में लाइव फ़ोटो ज़रूरी होती है, जिसे अपलोड आधारित टूल नहीं बदल सकता।',
        },
        links: [
          { to: '/exam-photo-signature', label: { en: 'Exam Photo and Signature Maker', hi: 'परीक्षा फ़ोटो और हस्ताक्षर मेकर' } },
          { to: '/passport-photo-maker', label: { en: 'Passport Photo Maker', hi: 'पासपोर्ट फ़ोटो मेकर' } },
        ],
      },
      {
        id: 'heic',
        q: { en: 'Can I convert HEIC photos, or convert images to HEIC?', hi: 'क्या HEIC फ़ोटो बदल सकते हैं, या इमेज को HEIC में बदल सकते हैं?' },
        a: {
          en: 'HEIC Converter decodes HEIC/HEIF photos locally to JPG, PNG, or WebP. Converting in the other direction is marked Coming Soon because no reliable browser HEIC encoder is bundled.',
          hi: 'HEIC कन्वर्टर HEIC/HEIF फ़ोटो को स्थानीय रूप से JPG, PNG या WebP में बदलता है। दूसरी दिशा में बदलना जल्द आ रहा है क्योंकि कोई भरोसेमंद ब्राउज़र HEIC एन्कोडर शामिल नहीं है।',
        },
        links: [{ to: '/heic-converter', label: { en: 'HEIC Converter', hi: 'HEIC कन्वर्टर' } }],
      },
      {
        id: 'background',
        q: { en: 'Can I remove or replace a photo background?', hi: 'क्या फ़ोटो का बैकग्राउंड हटा या बदल सकते हैं?' },
        a: {
          en: 'Not yet. Background Remover is marked Coming Soon because FormFit does not bundle a licensed, reliable on-device background-removal model. Other tools that only resize or compress do not replace a background.',
          hi: 'अभी नहीं। बैकग्राउंड रिमूवर जल्द आ रहा है क्योंकि FormFit में कोई लाइसेंसयुक्त, भरोसेमंद ऑन-डिवाइस बैकग्राउंड-रिमूवल मॉडल शामिल नहीं है। केवल रीसाइज़ या कंप्रेस करने वाले अन्य टूल बैकग्राउंड नहीं बदलते।',
        },
        links: [{ to: '/background-remover', label: { en: 'Background Remover status', hi: 'बैकग्राउंड रिमूवर स्थिति' } }],
      },
    ],
  },
  {
    id: 'pdf',
    title: { en: 'PDF tools', hi: 'PDF टूल्स' },
    questions: [
      {
        id: 'which-pdf-tools',
        featured: true,
        q: { en: 'Which PDF tasks can I do in FormFit?', hi: 'FormFit में कौन से PDF काम कर सकते हैं?' },
        a: {
          en: 'You can create a PDF from JPG or PNG images, merge PDFs, split or extract pages, reorder or remove pages, rotate all pages, save pages as JPG, PNG, or GIF, add page numbers, add a text watermark, count pages, and run a structural optimization pass. Files are limited to 50 MB and 200 pages, and PDF-to-image runs render up to 50 pages at a time.',
          hi: 'आप JPG या PNG इमेज से PDF बना सकते हैं, PDF जोड़ सकते हैं, पेज विभाजित या निकाल सकते हैं, पेजों का क्रम बदल या हटा सकते हैं, सभी पेज घुमा सकते हैं, पेजों को JPG, PNG या GIF में सेव कर सकते हैं, पेज नंबर या टेक्स्ट वॉटरमार्क जोड़ सकते हैं, पेज गिन सकते हैं और PDF संरचना ऑप्टिमाइज़ कर सकते हैं। फ़ाइलें 50 MB और 200 पेज तक सीमित हैं, और PDF-से-इमेज में एक बार में 50 पेज तक बदले जा सकते हैं।',
        },
        links: [{ to: '/all-tools?category=pdf', label: { en: 'Open PDF tools', hi: 'PDF टूल खोलें' } }],
      },
      {
        id: 'pdf-compression',
        q: { en: 'Does PDF Compressor always make a file smaller?', hi: 'क्या PDF कंप्रेसर हमेशा फ़ाइल छोटी करता है?' },
        a: {
          en: 'No. It rewrites the document structure without downsampling images. Some PDFs shrink a little and some do not change. If the output is not smaller, the tool tells you and you can keep the original.',
          hi: 'नहीं। यह इमेज डाउनसैंपल किए बिना दस्तावेज़ की संरचना फिर से लिखता है। कुछ PDF थोड़ी छोटी होती हैं और कुछ नहीं बदलतीं। आउटपुट छोटा न हो तो टूल बता देता है और आप मूल फ़ाइल रख सकते हैं।',
        },
        links: [{ to: '/pdf-compressor', label: { en: 'PDF Compressor', hi: 'PDF कंप्रेसर' } }],
      },
      {
        id: 'pdf-signatures',
        q: { en: 'Will editing a PDF affect signatures, forms, or bookmarks?', hi: 'क्या PDF बदलने से हस्ताक्षर, फ़ॉर्म या बुकमार्क प्रभावित होते हैं?' },
        a: {
          en: 'Rewriting a PDF can invalidate digital signatures and may change forms, annotations, bookmarks, or accessibility information. Always keep the original and review the output before submitting it.',
          hi: 'PDF फिर से लिखने से डिजिटल हस्ताक्षर अमान्य हो सकते हैं और फ़ॉर्म, टिप्पणियाँ, बुकमार्क या एक्सेसिबिलिटी जानकारी बदल सकती है। मूल फ़ाइल हमेशा रखें और जमा करने से पहले आउटपुट जाँचें।',
        },
        links: [
          { to: '/merge-pdf', label: { en: 'Merge PDF', hi: 'PDF जोड़ें' } },
          { to: '/organize-pdf', label: { en: 'Organize PDF', hi: 'PDF व्यवस्थित करें' } },
        ],
      },
      {
        id: 'pdf-to-image',
        q: { en: 'What changes when I convert a PDF to JPG or PNG?', hi: 'PDF को JPG या PNG में बदलने पर क्या बदलता है?' },
        a: {
          en: 'Each selected page is rendered as an image, so text is no longer selectable or searchable and sharpness depends on the render scale. You can download pages individually or together as a ZIP file, up to 50 pages per run.',
          hi: 'हर चुना हुआ पेज इमेज के रूप में बनता है, इसलिए टेक्स्ट चुनने या खोजने योग्य नहीं रहता और स्पष्टता रेंडर स्केल पर निर्भर करती है। आप पेज अलग-अलग या ZIP फ़ाइल में एक साथ डाउनलोड कर सकते हैं, एक बार में 50 पेज तक।',
        },
        links: [{ to: '/pdf-to-jpg', label: { en: 'PDF to JPG', hi: 'PDF से JPG' } }],
      },
      {
        id: 'locked-and-office',
        q: { en: 'Can I open a password-protected PDF or convert Word/Excel files?', hi: 'क्या पासवर्ड वाली PDF खोल सकते हैं या Word/Excel फ़ाइलें बदल सकते हैं?' },
        a: {
          en: 'Not currently. Encrypted PDFs cannot be opened by these tools, and Word, Excel, PowerPoint, OCR, repair, protect/unlock, and PDF signing are marked Coming Soon. FormFit does not fake these conversions or remove passwords.',
          hi: 'अभी नहीं। ये टूल एन्क्रिप्टेड PDF नहीं खोल सकते, और Word, Excel, PowerPoint, OCR, मरम्मत, सुरक्षा/अनलॉक और PDF हस्ताक्षर जल्द आ रहे हैं। FormFit इन रूपांतरणों का नकली दावा नहीं करता और पासवर्ड नहीं हटाता।',
        },
        links: [
          { to: '/excel-to-pdf', label: { en: 'Excel to PDF status', hi: 'Excel से PDF स्थिति' } },
          { to: '/ocr-pdf', label: { en: 'OCR PDF status', hi: 'OCR PDF स्थिति' } },
        ],
      },
    ],
  },
  {
    id: 'site',
    title: { en: 'Articles & support', hi: 'लेख और सहायता' },
    questions: [
      {
        id: 'articles',
        featured: true,
        q: { en: 'What are the FormFit articles for?', hi: 'FormFit के लेख किसके लिए हैं?' },
        a: {
          en: 'They are practical guides about preparing photos, signatures, and PDFs and about how local browser processing works. They are general information, not official recruitment advice or legal advice. Always follow the handbook or notification for your application.',
          hi: 'ये फ़ोटो, हस्ताक्षर और PDF तैयार करने तथा ब्राउज़र में स्थानीय प्रोसेसिंग के व्यावहारिक गाइड हैं। ये सामान्य जानकारी हैं, आधिकारिक भर्ती सलाह या कानूनी सलाह नहीं। अपने आवेदन के लिए हमेशा आधिकारिक हैंडबुक या अधिसूचना का पालन करें।',
        },
        links: [{ to: '/articles', label: { en: 'Read the articles', hi: 'लेख पढ़ें' } }],
      },
      {
        id: 'contact',
        q: { en: 'How do I contact FormFit or report a problem?', hi: 'FormFit से संपर्क या समस्या कैसे बताएँ?' },
        a: {
          en: `Email FormFit at ${CONTACT_EMAIL}. There is no phone number or postal address; email is the only published contact channel. The form on the Contact page prepares an email draft that you review and send in your email app.`,
          hi: `FormFit को ${CONTACT_EMAIL} पर ईमेल करें। कोई फ़ोन नंबर या डाक पता नहीं है; ईमेल ही एकमात्र प्रकाशित संपर्क माध्यम है। संपर्क पेज का फ़ॉर्म एक ईमेल ड्राफ़्ट तैयार करता है जिसे आप अपने ईमेल ऐप में जाँचकर भेज सकते हैं।`,
        },
        links: [
          { to: '/contact', label: { en: 'Contact & email', hi: 'संपर्क और ईमेल' } },
          { to: '/about', label: { en: 'About FormFit', hi: 'FormFit के बारे में' } },
        ],
      },
      {
        id: 'accepted',
        q: { en: 'Does a valid format and file size guarantee my application will be accepted?', hi: 'सही फ़ॉर्मेट और फ़ाइल आकार क्या आवेदन स्वीकार होने की गारंटी है?' },
        a: {
          en: 'No. Correct pixels, format, and byte size do not establish that a photo, signature, or document meets content, appearance, or live-capture rules. The accepting authority decides whether a file is valid for a particular application.',
          hi: 'नहीं। सही पिक्सेल, फ़ॉर्मेट और बाइट आकार यह सिद्ध नहीं करते कि फ़ोटो, हस्ताक्षर या दस्तावेज़ सामग्री, रूप या लाइव कैप्चर नियमों पर खरा है। किसी आवेदन के लिए फ़ाइल मान्य है या नहीं, यह स्वीकार करने वाली संस्था तय करती है।',
        },
        links: [{ to: '/disclaimer', label: { en: 'Read the disclaimer', hi: 'अस्वीकरण पढ़ें' } }],
      },
    ],
  },
];

export const allFaqs = faqCategories.flatMap(category => category.questions.map(question => ({
  ...question,
  categoryId: category.id,
  categoryTitle: category.title,
})));

export const featuredFaqs = allFaqs.filter(question => question.featured);
