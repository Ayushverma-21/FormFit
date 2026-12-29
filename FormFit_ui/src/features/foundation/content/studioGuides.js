const pair = (en, hi) => ({ en, hi });
const section = (en, hi, body, translation) => ({
  heading: pair(en, hi),
  paragraphs: [pair(body, translation)],
});
function guide(slug, category, title, excerpt, alt, toolSlugs, ...sections) {
  return {
    slug,
    category,
    title,
    excerpt,
    alt,
    toolSlugs,
    sections,
    icon: 'BookOpen',
    published: '2026-12-27',
    updated: '2026-12-27',
  };
}
export default [
  guide(
    'install-and-work-offline',
    'education',
    pair('Install FormFit on Android and Windows', 'Android और Windows पर FormFit इंस्टॉल करें'),
    pair(
      'Prepare your browser before a trip and test the tools you will need without Wi-Fi.',
      'यात्रा से पहले ज़रूरी टूल बिना वाई-फ़ाई के आज़माएँ।',
    ),
    pair('Phone beside a desktop download arrow', 'फ़ोन और कंप्यूटर पर डाउनलोड का तीर'),
    ['photo-resizer', 'image-compressor', 'image-cropper', 'strip-exif'],
    section(
      'Android in Chrome',
      'Android पर Chrome',
      'Open Get App in Chrome itself. If you followed a link inside a messaging app, open it in Chrome first. Tap Install FormFit and approve the browser prompt. If the prompt does not appear, use the three-dot menu, Add to Home screen, then Install. A shortcut that opens a normal tab may be a bookmark.',
      'Chrome में ऐप लें खोलें। संदेश ऐप के अंदर लिंक खुला हो तो पहले Chrome में खोलें। FormFit इंस्टॉल करें दबाएँ और अनुमति दें। संकेत न आए तो तीन बिंदु वाले मेन्यू से Add to Home screen और Install चुनें। साधारण टैब खोलने वाला शॉर्टकट बुकमार्क भी हो सकता है।',
    ),
    section(
      'Windows in Edge',
      'Windows पर Edge',
      'Open Get App in Edge and check the address bar for an install icon. Alternatively open the three-dot menu, Apps, then Install this site as an app. Launch from Start to confirm that the site opens in its own window. Managed computers may hide this option.',
      'Edge में ऐप लें खोलकर एड्रेस बार का इंस्टॉल चिह्न देखें। मेन्यू में Apps और Install this site as an app भी चुन सकते हैं। Start से खोलकर अलग विंडो जाँचें। कार्यालय के कंप्यूटर में यह विकल्प बंद हो सकता है।',
    ),
    section(
      'Test offline before leaving',
      'पहले ऑफ़लाइन जाँचें',
      'While online, open Photo Resizer and process a sample. Save the result. Disconnect, reopen FormFit and try a second sample. An installed icon alone says nothing about which files the browser retained. Keep an internet connection for model downloads, OCR languages, chat and contact. Save work before accepting an update.',
      'ऑनलाइन फ़ोटो रीसाइज़र में नमूना बदलकर सहेजें। इंटरनेट बंद करके ऐप खोलें और दूसरा नमूना आज़माएँ। केवल आइकन से कैश का पता नहीं चलता। मॉडल, OCR भाषा, चैट और संपर्क के लिए इंटरनेट रखें। अपडेट से पहले काम सहेजें।',
    ),
  ),
  guide(
    'scan-to-pdf',
    'pdf',
    pair('Straighten a photographed page and build a PDF', 'पेज की फ़ोटो सीधी करके PDF बनाएँ'),
    pair(
      'Turn a tilted receipt and a second page into one readable file.',
      'तिरछी रसीद और दूसरे पेज की एक पठनीय फ़ाइल बनाएँ।',
    ),
    pair('Page outline with four adjustable handles', 'पेज के चार कोनों पर हैंडल'),
    ['document-scanner', 'ocr-pdf', 'organize-pdf'],
    section(
      'Capture the whole sheet',
      'पूरा पेज लें',
      'Place a light sheet on a dark table. Keep the phone parallel to the surface and leave a narrow border visible on all sides. Tap Start Scanning and allow the camera. Capture the first page, check the preview and confirm. Use Add another page to continue. On a computer, scan the QR code with your phone first.',
      'सफ़ेद पेज गहरी मेज़ पर रखें। फ़ोन समानांतर रखें और चारों ओर थोड़ी मेज़ दिखने दें। स्कैन शुरू करें दबाकर कैमरे की अनुमति दें। पेज लेकर प्रीव्यू जाँचें और पुष्टि करें। फिर दूसरा पेज जोड़ें। कंप्यूटर पर पहले फ़ोन से QR कोड स्कैन करें।',
    ),
    section(
      'Check each corner',
      'हर कोना जाँचें',
      'Select the page number and drag each handle to the paper edge. If a shadow or a second white object confuses detection, choose Full page and start again. Keep the handles in clockwise order. Use Grayscale for pencil marks. B&W can erase faint writing or a light stamp.',
      'पेज चुनकर हर हैंडल कागज़ के किनारे ले जाएँ। छाया से गलती हो तो Full page से फिर शुरू करें। कोने घड़ी की दिशा में रखें। पेंसिल के लिए Grayscale चुनें। B&W से हल्की लिखावट या मुहर मिट सकती है।',
    ),
    section(
      'Inspect the exported pages',
      'PDF जाँचें',
      'Use Earlier and Later to arrange the pages. Pick A4 or Letter and allow enough margin for the printer. Create PDF, zoom in on the smallest figures, then download. The PDF contains pictures. Use PDF OCR separately for editable text.',
      'Earlier और Later से क्रम बदलें। A4 या Letter और मार्जिन चुनें। PDF बनाकर छोटे अंक ज़ूम करके देखें। पेज चित्र हैं। संपादन योग्य टेक्स्ट के लिए PDF OCR अलग चलाएँ।',
    ),
  ),
  guide(
    'portrait-edges',
    'images',
    pair('Remove a portrait background and inspect the edges', 'पोर्ट्रेट की पृष्ठभूमि हटाएँ और किनारे जाँचें'),
    pair(
      'Choose between a portrait model and a plain backdrop workflow before preparing a passport photo.',
      'पासपोर्ट फ़ोटो से पहले मॉडल और सादे बैकग्राउंड में उचित तरीका चुनें।',
    ),
    pair('Portrait over a transparent checkerboard', 'पारदर्शी चौखानों पर पोर्ट्रेट'),
    ['background-remover', 'white-background', 'passport-photo-maker', 'ai-upscaler'],
    section(
      'How local AI works',
      'स्थानीय AI कैसे चलता है',
      'Choose a portrait and press Remove background. The first run downloads MODNet and its runtime from FormFit. A browser worker estimates how much of each pixel belongs to a person. Semi-transparent hair can retain the old wall colour. White Background instead follows plain colours connected to the image border.',
      'पोर्ट्रेट चुनकर पृष्ठभूमि हटाएँ दबाएँ। पहली बार MODNet और रनटाइम डाउनलोड होते हैं। ब्राउज़र में मॉडल हर पिक्सेल में व्यक्ति का हिस्सा आँकता है। बालों में दीवार का रंग रह सकता है। सफ़ेद बैकग्राउंड टूल किनारे से जुड़े सादे रंग देखता है।',
    ),
    section(
      'Review on two colours',
      'दो रंगों पर जाँचें',
      'Switch between white and blue to expose a light halo or missing collar. Restore clipped clothing, then erase stray patches. Select transparent PNG for reuse. For JPEG, select the final solid colour first. Inspect the exported dimensions and size before compressing.',
      'सफ़ेद और नीले पर किनारे व कॉलर देखें। कटे कपड़े वापस लाएँ और बचे धब्बे मिटाएँ। पारदर्शिता के लिए PNG लें। JPEG के लिए पहले ठोस रंग चुनें। कंप्रेशन से पहले माप और आकार देखें।',
    ),
    section(
      'Check the application policy',
      'आवेदन नियम जाँचें',
      'For passport or exam use, read the issuing authority’s current instructions first. If editing is prohibited or live capture is required, take a new photo against the required wall. Avoid filters and neural enlargement on identity photos. An upscaler estimates detail and can change facial texture.',
      'पासपोर्ट या परीक्षा के लिए वर्तमान आधिकारिक निर्देश पढ़ें। संपादन मना हो या लाइव फ़ोटो चाहिए तो सही दीवार के सामने नई फ़ोटो लें। पहचान फ़ोटो पर फ़िल्टर और AI अपस्केलिंग से बचें। अनुमानित विवरण से चेहरे की बनावट बदल सकती है।',
    ),
  ),
  guide(
    'ocr-proofreading',
    'pdf',
    pair(
      'Extract English or Hindi text and catch OCR errors',
      'अंग्रेज़ी या हिंदी टेक्स्ट निकालें और OCR की गलतियाँ पकड़ें',
    ),
    pair(
      'Decide whether to read an existing PDF text layer or recognize the pixels in a scan.',
      'PDF के मौजूदा टेक्स्ट और स्कैन में अंतर समझें।',
    ),
    pair('Magnifier over document lines', 'दस्तावेज़ की पंक्तियों पर आवर्धक शीशा'),
    ['image-to-text', 'pdf-text', 'ocr-pdf'],
    section(
      'Test a line first',
      'पहले एक पंक्ति जाँचें',
      'Try selecting one sentence in a PDF viewer. If copied words look correct, use Extract PDF Text. This preserves existing characters and skips recognition. A scan that only lets you select a whole page needs PDF OCR. For mixed documents, check every page for missing lines.',
      'PDF में एक वाक्य चुनकर कॉपी करें। शब्द सही हों तो Extract PDF Text चुनें। केवल पूरा पेज चुना जाए तो PDF OCR आज़माएँ। मिले-जुले दस्तावेज़ में हर पेज की पंक्तियाँ जाँचें।',
    ),
    section(
      'Recognize a photograph',
      'फ़ोटो पढ़ें',
      'Crop away the desk, rotate the lines upright and choose Image to Text. Pick the dominant language before extracting. The worker downloads language data on demand. For a bilingual page run each language separately, then combine the accurate passages.',
      'मेज़ का हिस्सा काटें और पंक्तियाँ सीधी करें। फ़ोटो से टेक्स्ट में मुख्य भाषा चुनें। भाषा डेटा ज़रूरत पर आता है। दो भाषाओं वाले पेज पर अलग-अलग पहचान चलाकर सही अंश मिलाएँ।',
    ),
    section(
      'Proofread before copying',
      'कॉपी से पहले जाँचें',
      'Compare dates, decimal points, zero and O, and vowel marks against the original even at high confidence. Edit the preview before copying or saving TXT. Plain text does not preserve stamps, columns or signatures. Keep the original document with it.',
      'अधिक विश्वास अंक पर भी तारीख, दशमलव, शून्य, O और मात्राएँ मूल से मिलाएँ। कॉपी या TXT से पहले सुधारें। सादे टेक्स्ट में मुहर, कॉलम और हस्ताक्षर सुरक्षित नहीं रहते। मूल साथ रखें।',
    ),
  ),
  guide(
    'short-video-export',
    'education',
    pair('Compress a short video and verify playback', 'छोटा वीडियो कंप्रेस करें और चलाकर जाँचें'),
    pair(
      'Trim dead time, compare real byte counts and check whether the destination accepts WebM.',
      'अनावश्यक समय काटें, बाइट गिनें और WebM समर्थन जाँचें।',
    ),
    pair('Film frames above a trim range', 'समय पट्टी के ऊपर वीडियो फ़्रेम'),
    ['video-compressor', 'video-trimmer', 'video-resizer', 'mute-video'],
    section(
      'Check compatibility',
      'अनुकूलता जाँचें',
      'Use a short MP4 or WebM the browser can play. Check the duration and preview. The recorder exports WebM on supported browsers. If a portal demands MP4, changing a filename will not convert the recording. Keep the source.',
      'ब्राउज़र में चलने वाली छोटी MP4 या WebM चुनें। अवधि और प्रीव्यू देखें। समर्थित ब्राउज़र में WebM मिलता है। MP4 माँगने पर नाम बदलना रूपांतरण नहीं है। मूल रखें।',
    ),
    section(
      'Export a sample',
      'नमूना निकालें',
      'In Video Compressor, choose a five-second range with fast movement or fine text. Press Export and keep the tab visible. Recording takes roughly the selected duration. Look at the lettering and listen for speech before spending time on a longer clip.',
      'वीडियो कंप्रेसर में तेज़ गति या छोटे अक्षरों वाले पाँच सेकंड चुनें। Export दबाकर टैब सामने रखें। रिकॉर्डिंग में लगभग उतना ही समय लगेगा। लंबा भाग लेने से पहले अक्षर और आवाज़ जाँचें।',
    ),
    section(
      'Compare actual sizes',
      'वास्तविक आकार मिलाएँ',
      'Compare the displayed bytes for the full export against the original. An already efficient clip may grow. Trim pauses or try a narrower frame from the original in Video Resizer. Download and reopen the result in the destination player before deleting any copies.',
      'पूरे निर्यात के बाइट मूल से मिलाएँ। पहले से कंप्रेस वीडियो बड़ा हो सकता है। विराम काटें या मूल को वीडियो रीसाइज़र में छोटा करें। प्रतियाँ हटाने से पहले डाउनलोड को लक्षित प्लेयर में चलाएँ।',
    ),
  ),
];
