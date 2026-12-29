import { pages, limits, verified } from './search.js';

// The registry provides default steps. These details come from tool-specific controls.
const actions = {
  'photo-resizer': ['Set width and height in pixels, cm or inches and an optional KB range. Crop if needed, then choose Process & Validate.', 'चौड़ाई और ऊँचाई पिक्सेल, सेमी या इंच में भरें। ज़रूरत हो तो KB सीमा और क्रॉप चुनें, फिर प्रोसेस करें।','Width aur height px, cm ya inch mein set karein. Zaroorat ho to KB range aur crop chunein, phir Process & Validate dabayein.'],
  'signature-resizer': ['Trim the blank margins, then set the width, height and KB range from your notice. Keep every stroke visible.', 'खाली किनारे काटें। सूचना के अनुसार चौड़ाई, ऊँचाई और KB सीमा भरें। सभी रेखाएँ साफ़ रखें।','Blank margins crop karein. Notice ke hisaab se width, height aur KB range set karein. Strokes check karein.'],
  'merge-pdf': ['Choose at least two PDFs, arrange them in order and merge.','कम से कम दो PDF चुनें, क्रम लगाएँ और जोड़ें।','Kam se kam do PDFs select karein, order set karein aur merge karein.'],
  'split-pdf': ['Set pages per group. Use 1 for separate pages, split, then save individually or as a ZIP.', 'हर भाग के पेज तय करें। अलग पेज के लिए 1 चुनें, बाँटें और अलग फ़ाइलें या ZIP सहेजें।','Har group ke pages set karein. Single pages ke liye 1 select karein, split karke files ya ZIP save karein.'],
  'pdf-compressor': ['Run structural optimization and compare sizes. It does not downsample images. Keep the original if it is smaller.', 'ऑप्टिमाइज़ करें और आकार की तुलना करें। चित्रों का रिज़ॉल्यूशन नहीं घटता। मूल फ़ाइल छोटी हो तो उसे रखें।','Optimize karke size compare karein. Images downsample nahi hoti. Original chhota ho to use rakhein.'],
  'jpg-to-pdf': ['Arrange the images in page order, review page settings and create one PDF. Each image becomes a page.', 'चित्रों का क्रम और पेज सेटिंग जाँचें, फिर PDF बनाएँ। हर चित्र एक पेज बनेगा।','Images ko page order mein lagayein, settings check karke PDF banayein. Har image ek page banegi.'],
  'passport-photo-maker': ['Enter the required print dimensions and DPI, frame the face and check the preview. Example sizes are not official rules.', 'ज़रूरी माप और DPI भरें, चेहरा फ़्रेम में रखें और प्रीव्यू जाँचें। उदाहरण आधिकारिक नियम नहीं हैं।','Required size aur DPI set karein, face frame karein aur preview check karein. Example sizes official rules nahi hain.'],
  'white-background': ['Use a plain background or transparent cutout. Choose white and refine edges with the brush. Try a smaller image if separation fails.', 'सादा बैकग्राउंड या पारदर्शी कटआउट लें। सफ़ेद रंग चुनें और ब्रश से किनारे सुधारें। समस्या हो तो छोटी इमेज लें।','Plain background ya transparent cutout lein. White chunein aur brush se edges sudharein. Issue ho to smaller image try karein.'],
  'png-to-jpg': ['Choose a background color for transparent areas and convert to JPG. JPG cannot retain transparency.', 'पारदर्शी भागों का रंग चुनें और JPG में बदलें। JPG में पारदर्शिता नहीं रहती।','Transparent areas ka background color select karke JPG banayein. JPG mein transparency nahi rahegi.'],
  'exam-photo-signature': ['Read your official notification. Enter the photo and signature dimensions and KB limits separately, then check both previews.', 'आधिकारिक सूचना पढ़ें। फ़ोटो और हस्ताक्षर के माप और KB सीमाएँ अलग भरें। दोनों प्रीव्यू जाँचें।','Official notice dekhein. Photo aur signature ke dimensions aur KB limits alag set karein. Dono previews check karein.'],
};
actions['png-to-pdf'] = actions['jpg-to-pdf'];

export function toolAnswer(path, lang, pick, formatsOnly = false) {
  const tool = pages[path];
  const label = tool.title[lang];
  if (tool.status !== 'available') return label + ' — ' + pick('Coming soon. This feature is unavailable.', 'जल्द आ रहा है। अभी उपलब्ध नहीं है।','Abhi available nahi hai.');
  if(path==='/document-scanner')return pick('On a phone, open Document Scanner over HTTPS. Tap Start Scanning, allow camera access, capture the page and adjust its corners. Confirm each page, then choose Create PDF. Desktop support is coming soon. Scan the QR code there to continue on your phone.', 'फ़ोन पर दस्तावेज़ स्कैनर खोलें। स्कैन शुरू करें दबाएँ और कैमरे की अनुमति दें। पेज लें, कोने सुधारें और पुष्टि करें। फिर PDF बनाएँ। कंप्यूटर पर QR कोड स्कैन करके फ़ोन पर जारी रखें।','Phone par Document Scanner kholen. Start Scanning dabayen, camera allow karein aur page capture karein. Corners set karke Confirm page aur Create PDF chunein. Desktop par QR scan karein.')
  const formats = tool.formats.join(', ');
  let limit = '';
  if (tool.category === 'pdf') {
    if (path === '/word-to-pdf') limit = limits.docxMB + ' MB';
    else if (path === '/pdf-to-word') limit = limits.pdfMB + ' MB · ' + limits.docxPages + ' ' + pick('pages','पेज','pages');
    else if (path === '/jpg-to-pdf' || path === '/png-to-pdf') limit = '100 ' + pick('images','चित्र','images') + ' · ' + limits.pdfMB + ' MB ' + pick('total','कुल','total');
    else {
      limit = limits.pdfMB + ' MB · ' + limits.pages + ' ' + pick('pages','पेज','pages');
      if (/pdf-to-(jpg|png|gif)/.test(path)) limit += ' · ' + limits.render + ' ' + pick('pages per render','पेज प्रति बार','pages per render');
    }
  }
  if (path === '/white-background') limit = '4 / 13 MP ' + pick('depending on device','डिवाइस के अनुसार','device ke hisaab se');
  const intro = label + (limit ? ' · ' + limit : '');
  if (formatsOnly) return intro + '\n' + pick('Input','इनपुट','Input') + ' — ' + formats + '. ' + tool.text[lang];
  let action = actions[tool.slug] ? pick(...actions[tool.slug]) : tool.text[lang];
  if (tool.size || ['image-compressor','compress-image-to-kb'].includes(tool.slug)) {
    const size = tool.size || pick('your KB limit','अपनी KB सीमा','apna KB target');
    action = pick('Set the maximum to ' + size + '. Compress and check the actual size. Reduce dimensions if allowed. An exact byte count is not guaranteed.',
      size + ' अधिकतम रखें। कंप्रेस करके असली आकार जाँचें। अनुमति हो तो माप घटाएँ। ठीक उतने बाइट की गारंटी नहीं है।',
      size + ' maximum set karein. Compress karke actual size check karein. Allowed ho to dimensions ghataayein. Exact bytes guaranteed nahi hain.');
  }
  const end = /counter|picker/.test(path) ? pick('Read the result on screen.','स्क्रीन पर परिणाम देखें।','Result screen par dekhein.') :
    pick('Check the result and download it.','परिणाम जाँचकर डाउनलोड करें।','Result check karke download karein.');
  return [intro, '1. ' + pick('Choose','फ़ाइल चुनें','Select karein') + ' — ' + formats + '.', '2. ' + action, '3. ' + end].join('\n');
}

const categories = [
  [/ssc|cgl|chsl|\bmts\b|एसएससी/,'ssc'], [/railway|rrb|ntpc|रेलवे|आरआरबी/,'railway'],
  [/upsc|\bnda\b|यूपीएससी/,'upsc'], [/up police|uttar pradesh police|upprpb|यूपी पुलिस|उत्तर प्रदेश पुलिस/,'up-police'],
  [/\b(jee|neet|cuet)\b|जेईई|नीट|सीयूईटी|entrance/,'entrance'], [/ibps|banking|\bsbi\b|आईबीपीएस|बैंकिंग/,'banking'],
];

export function examAnswer(q, path, pick, lang) {
  const category = categories.find(([pattern]) => pattern.test(q))?.[1] || pages[path]?.exam;
  const year = q.match(/\b20\d\d\b/g)?.at(-1);
  const preset = verified.find(p => p.category === category && String(p.year) === year &&
    /ibps|आईबीपीएस/.test(q) && /\b(po|mt)\b|पीओ/.test(q) && !/clerk|sbi|rrb|specialist/.test(q));
  if (preset) {
    const spec = (name, value) => name + ' — ' + value.preferredPixels.join(' × ') + ' px ' +
      pick('(preferred)','(अनुशंसित)','(preferred)') + ', ' + value.sizeKB.join('–') + ' KB';
    return { text: [preset.exam + ' · ' + preset.year + ' · ' + preset.formats.join('/'),
      spec(pick('Photo','फ़ोटो','Photo'),preset.photo),spec(pick('Signature','हस्ताक्षर','Signature'),preset.signature),
      preset.livePhotoAlsoRequired && pick('A live photo was also required. These limits apply only to this cycle.',
        'लाइव फ़ोटो भी ज़रूरी थी। यह सीमा केवल इसी भर्ती की है।','Live photo bhi zaroori thi. Ye limits sirf isi cycle ki hain.')].filter(Boolean).join('\n'),
      paths: ['/exam-tools/'+category, preset.source, '/exam-photo-signature'] };
  }
  const route = category ? '/exam-tools/' + category : '/exam-photo-resizer';
  const sites = Object.entries(pages[route]?.sites || {});
  const relevant = sites.filter(([name]) => q.includes(name.split(' ')[0].toLowerCase()));
  const names = (relevant.length ? relevant : sites).map(([,url]) => url);
  const list = /tools|टूल|available/.test(q);
  const text = pick('I could not verify the requirements for this exam and year. Check the official notification for format, dimensions and KB limits. If live capture is required, use the portal camera. Otherwise enter the listed values in Exam Photo & Signature.',
    'इस परीक्षा और वर्ष के नियम सत्यापित नहीं हैं। आधिकारिक सूचना में फ़ॉर्मेट, माप और KB सीमा देखें। लाइव फ़ोटो माँगी जाए तो पोर्टल का कैमरा इस्तेमाल करें। अन्यथा फ़ोटो और हस्ताक्षर टूल में दिए गए माप भरें।',
    'Is exam aur year ke rules verified nahi hain. Official notification mein format, dimensions aur KB limits dekhein. Live photo chahiye to portal ka camera use karein. Warna Exam Photo & Signature mein values daalein.');
  const routes = ['/photo-resizer','/signature-resizer','/compress-image-to-kb','/universal-image-converter','/jpg-to-pdf','/pdf-compressor'];
  return { text: (category ? pages[route].title[lang] + '\n' : '') +
    (list && category ? routes.map(r => pages[r].title[lang]).join(', ') + '.\n' : '') + text,
    paths: [route, list ? '/photo-resizer' : '/exam-photo-signature', ...names, '/signature-resizer'] };
}
