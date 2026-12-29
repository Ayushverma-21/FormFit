import { pages, hasPage, faq, limits, normalize, search, language, risky } from './search.js';
import { toolAnswer, examAnswer } from './tools.js';

const mappings = [
  [/pdf from (?:a |my )?(?:jpg|images?|photos?)/,'jpg-to-pdf'], [/pdf from png/,'png-to-pdf'],
  [/jpg from (?:a )?pdf/,'pdf-to-jpg'], [/jpg from png/,'png-to-jpg'],
  [/png from jpg/,'jpg-to-png'], [/exact kb|specific kb|custom kb/,'compress-image-to-kb'],
  [/excel.*pdf/,'excel-to-pdf'], [/powerpoint.*pdf|ppt.*pdf/,'powerpoint-to-pdf'],
  [/\bocr\b|optical character|scanned\s+(?:pdf|document|file)|scan(?:ned)?\s+pdf|text\s+(?:nikal|extract)|\b(?:extract|read|edit)\s+(?:the\s+)?text\b/,'ocr-pdf'], [/unlock|encrypted|password protected/,'unlock-pdf'],
  [/document\s+scan|\bscanner\b|scan\s+(?:a\s+|my\s+|the\s+)?(?:document|page|paper)|scan\b[^.]*\b(?:to|into)\s+pdf\b|camera\s+(?:to\s+pdf|scan)/,'document-scanner'],
  [/protect pdf|password.*pdf|encrypt pdf|secure.*pdf|pdf.*secure/,'protect-pdf'], [/repair.*pdf/,'repair-pdf'],
  [/sign (?:a )?pdf|digital(?:ly)? sign/,'sign-pdf'], [/ai upscale/,'ai-upscaler'],
  [/to heic/,'to-heic'], [/heic|heif|iphone photo/,'heic-converter'],
  [/pdf.*(?:word|docx)/,'pdf-to-word'], [/(?:docx|word).*pdf/,'word-to-pdf'],
  [/pdf.*(?:jpg|image|photo)/,'pdf-to-jpg'], [/pdf.*png/,'pdf-to-png'], [/pdf.*gif/,'pdf-to-gif'],
  [/png.*pdf/,'png-to-pdf'], [/(jpg|image|photo).*pdf/,'jpg-to-pdf'],
  [/png.*svg/,'png-to-svg'], [/svg/,'svg-converter'], [/png.*jpg/,'png-to-jpg'], [/jpg.*png/,'jpg-to-png'],
  [/webp.*jpg/,'webp-to-jpg'], [/jpg.*webp/,'jpg-to-webp'], [/png.*webp/,'png-to-webp'],
  [/merge|combine|join|जोड़|मिलाएँ|jod/,'merge-pdf'], [/split|विभाजित|बाँट|अलग.*पेज/,'split-pdf'],
  [/reorder|organize|rearrange/,'organize-pdf'], [/extract.*page/,'extract-pdf-pages'],
  [/remove.*page|delete.*page/,'remove-pdf-pages'], [/page.*count|count.*page/,'pdf-page-counter'],
  [/page numbers?/,'add-page-numbers'], [/pdf.*rotat|rotat.*pdf/,'rotate-pdf'], [/watermark.*pdf|pdf.*watermark/,'pdf-watermark'],
  [/pdf.*(reduc|shrink|compress|small|size|कम|छोट|कंप्रेस)|(?:reduc|shrink|compress|small|कम|कंप्रेस).*pdf/,'pdf-compressor'],
  [/background|बैकग्राउंड|पृष्ठभूमि/,'white-background'], [/print sheet|passport.*print/,'passport-photo-print-sheet'],
  [/passport|पासपोर्ट/,'passport-photo-maker'], [/signature|हस्ताक्षर|सिग्नेचर/,'signature-resizer'],
  [/bulk.*resiz|batch.*resiz/,'bulk-image-resizer'], [/bulk.*compress|batch.*compress/,'bulk-image-compressor'],
  [/crop|क्रॉप/,'image-cropper'], [/watermark/,'image-watermark'], [/collage/,'collage-maker'],
  [/color picker|colour picker|hex color/,'color-picker'], [/instagram|social media/,'social-media-image-resizer'],
  [/resize|dimensions?|dpi|रीसाइ|रिसाइ|आकार बदल/,'photo-resizer'],
  [/compress|कंप्रेस|size.*(?:kam|कम)|reduce.*size/,'image-compressor'],
];
const problem = /fail|unable|won t|work|not |can t|stuck|error|nahi|nhi|नहीं|समस्या|दिक्कत/;
const exam = /\b(ssc|upsc|rrb|railway|ibps|jee|cuet|neet|cgl|ntpc|sbi|up police|banking|exams?|examination|application photo|official requirements)\b|परीक्षा|आवेदन|एसएससी|रेलवे|जेईई|सीयूईटी|नीट|पुलिस|आईबीपीएस/;
const follow = /\b(this|it|that|those|here|these|what about|how about|formats?|maximum|limits?|and what|steps|isme|iska|uska)\b|इसका|इसके|इस टूल|इसमें|फ़ॉर्मेट/;
const domain = /formfit|pdf|photos?|images?|jpg|png|webp|heic|docx|svg|gif|signature|passport|background|exam|cookie|privacy|compress|resiz|download|upload|article|tools?|scan(?:ner|ned)?|camera|कंप्रेस|आकार|टूल|हस्ताक्षर|डाउनलोड|अपलोड|लेख/;
const unsupported = /politic|election|president|prime minister|football|cricket|movie|song lyrics|capital of|weather|recipe|stock price|write (?:a )?(?:poem|story|code)|python|javascript|programming|चुनाव|प्रधानमंत्री|मौसम|क्रिकेट|राजधानी/;
const safety = /\b(?:is|are|am i|is it|is this|is my|are my|is formfit|are formfit|is browser|is data|is processing)\b[^.?!]{0,60}\b(?:safe|secure)\b|\b(?:safe|secure)\s+(?:to use|to upload|for my|for me|website|site|platform)\b|\bsafe\s+(?:hai|hain|he)\b|सुरक्षित/;
const dataHandling = /uploaded|anywhere|to (a )?server|stored|store my|store (?:files?|documents?|photos?|images?|pdfs?)|save my|leave my device|files? (?:processed|read|go|goes|sent)|what happens to my|read my files?|do you (?:upload|store|save|keep|read)|upload.*(?:hoti|hote|hai)|सर्वर|स्टोर|अपलोड/;

function resolveTool(q) {
  if (/\b(merge sort|split string|python|algorithm)\b/.test(q)) return;
  const size = q.match(/\b(\d{1,4})(kb|mb)\b/);
  if (size && !/pdf|signature|हस्ताक्षर/.test(q)) {
    const path = '/resize-image-to-' + size[0];
    return hasPage(path) ? path : '/compress-image-to-kb';
  }
  if (domain.test(q) || /collage|instagram|color picker|watermark|crop|ocr|merge|split|पासपोर्ट|बैकग्राउंड/.test(q)) {
    const hit = mappings.find(([re]) => re.test(q));
    if (hit) return '/' + hit[1];
  }
}

export function retrieve({ message, history = [], path = '/', language: locale = 'en' }) {
  const q = normalize(message);
  const previous = history.filter(h=>h.role==='user').at(-1)?.text || '';
  const mode = language(message, locale);
  const lang = mode === 'hi' ? 'hi' : 'en';
  const pick = (en,hi,mix) => mode === 'mix' ? mix : lang === 'hi' ? hi : en;
  const result = (text, ...paths) => ({ text, paths, mode });
  const failed = () => ({ ...result(pick("I couldn't verify that in FormFit. I can help with photo, PDF and exam tools or site settings.",
    'FormFit में इसकी पुष्टि नहीं हुई। मैं फ़ोटो, PDF, परीक्षा टूल और सेटिंग में मदद कर सकता हूँ।',
    'FormFit par ye verify nahi hua. Main photo, PDF, exam tools aur settings mein help kar sakta hoon.'), '/contact'), unresolved: true });
  if (!q || risky(message) || unsupported.test(q) ||
      /merge sort|split string|file recovery|automatically email|weather|crop a video|\b(?:sql|javascript|css|algorithm|html|coding|nodejs)\b/.test(q)) return failed();
  const article = Object.keys(pages).find(p=>pages[p].article && [pages[p].title.en,pages[p].title.hi].some(s=>q.endsWith(normalize(s))))
  if(article)return result(pages[article].text[lang],article)
  if(/(?:document\s+scan(?:ner)?|\bscanner\b|scan\s+(?:a\s+|my\s+|the\s+)?(?:document|page|paper)|scan(?:ned)?\b[^.]*\b(?:to|into)\s+pdf\b|pdf\s+from\s+(?:a\s+|my\s+)?scan(?:ned)?\b|camera\s+(?:to\s+pdf|scan)|दस्तावेज़?\s*स्कैन)/.test(q)&&!/\bocr\b|optical character|editable text|scanned\s+(?:pdf|document|file)|scan(?:ned)?\s+pdf|text\s+(?:nikal|extract)|\b(?:extract|read|edit)\s+(?:the\s+)?text\b/.test(q))return result(toolAnswer('/document-scanner',lang,pick),'/document-scanner')
  const requested = q.replace(/^how to use /,'').trim()
  const named = Object.keys(pages).find(p=>pages[p].slug && [pages[p].title.en,pages[p].title.hi].some(s=>normalize(s)===requested))
  if(named)return result(toolAnswer(named,lang,pick),named)
  if(/install formfit|get app|download app/.test(q))return result(pages['/download'].text[lang],'/download')
  const cached = (key, mix, ...links) => result(mode==='mix' && mix ? mix : faq[key].text[lang], '/faq', ...links);
  const prior = normalize(previous);
  if (exam.test(prior) && !exam.test(q) && /^(?:and |what about |for |और )?20\d\d\b/.test(q))
    return { ...examAnswer(prior+' '+q,path,pick,lang), mode };
  const topic = follow.test(q) ? resolveTool(prior) : null;
  const current = pages[path]?.slug ? path : topic;
  const context = current && (follow.test(q) || /यह pdf टूल|कौन से image/.test(q));
  const wrong = /unavailable|not supported|coming soon/.test(q);
  if (/chatbot|chat history|clear chat|assistant.*(privacy|message|data)|चैट/.test(q))
    return result(pick('Use Clear chat or reload to remove the conversation from this tab. Questions may reach Vercel and, when enabled, Google Gemini. Do not enter private details.',
      'चैट साफ़ करें या पेज फिर लोड करें। सवाल Vercel और सेवा चालू होने पर Google Gemini तक जा सकते हैं। निजी जानकारी न दें।',
      'Clear chat dabayein ya reload karein. Requests Vercel aur enabled hone par Gemini tak ja sakti hain. Private details na bhejein.'),'/privacy');
  if (/cookie|कुकी/.test(q)) return result(pick('Open Cookie Settings in the footer. Choose your preferences and save, or reject optional storage. Basic tools still work.',
    'फ़ुटर में कुकी सेटिंग खोलें। विकल्प चुनकर सहेजें या वैकल्पिक स्टोरेज अस्वीकार करें। टूल फिर भी काम करेंगे।',
    'Footer mein Cookie Settings kholein. Preferences choose karke save karein ya optional storage reject karein.'),'/cookie-policy');
  if (/dark mode|light mode|theme|डार्क|थीम|light or dark/.test(q)) return result(pick('Select the moon in the header or footer for dark mode. Select the sun to return to light mode. Saving the choice needs preference consent.',
    'डार्क मोड के लिए ऊपर या नीचे चाँद चुनें। लाइट मोड के लिए सूरज चुनें। पसंद याद रखने के लिए अनुमति दें।',
    'Dark mode ke liye header ya footer mein moon dabayein. Light mode ke liye sun dabayein.'),'/','/cookie-policy');
  if (/language|switch.*hindi|भाषा|हिंदी में बदल/.test(q)) return result(pick('Choose English or हिन्दी in the header, mobile menu or footer. Preference consent allows FormFit to remember it.',
    'ऊपर, मोबाइल मेन्यू या फ़ुटर में English या हिन्दी चुनें। अनुमति देने पर पसंद याद रहती है।',
    'Header, mobile menu ya footer se English ya हिन्दी choose karein.'),'/');
  if (/contact|support team|email formfit|report (a )?(bug|problem)|संपर्क|ईमेल/.test(q))
    return result(pick('Open Contact. Enter your name, email and a description of at least 10 characters. Subject is optional. If sending is unavailable, use the email address shown there. Leave out IDs and documents.',
      'संपर्क पेज पर नाम, ईमेल और कम से कम 10 अक्षरों का संदेश भरें। विषय वैकल्पिक है। सेवा उपलब्ध न हो तो दिए गए पते पर ईमेल करें।',
      'Contact page par name, email aur 10 ya zyada characters ka message likhein. Subject optional hai. Issue ho to listed email use karein.'),'/contact');
  if (/personal (data|information)|collect|privacy policy|गोपनीयता|निजी जानकारी/.test(q))
    return result(pick('Tools process files locally. Hosting receives your IP. Contact details go through Vercel and Resend. Chat questions can go to Vercel and, when enabled, Gemini. Never include private IDs.',
      'फ़ाइलें डिवाइस पर प्रोसेस होती हैं। होस्ट को IP मिलता है। संपर्क विवरण Vercel और Resend को और चैट सवाल Vercel व चालू होने पर Gemini को मिल सकते हैं।',
      'Files local process hoti hain. Host ko IP, contact par Vercel aur Resend ko details aur chat par Vercel aur enabled Gemini ko sawaal mil sakte hain.'),'/privacy');
  if (/stored on my device|browser storage|local storage/.test(q)) return cached('stored-data',null,'/cookie-policy');
  if (safety.test(q)) return result(pick(
    'Supported image and PDF operations run in your browser using local processing; file contents are not uploaded to FormFit. Keep a copy of the original and avoid entering private details in chat.',
    'समर्थित इमेज और PDF कार्य आपके ब्राउज़र में स्थानीय प्रोसेसिंग से चलते हैं; फ़ाइल की सामग्री FormFit पर अपलोड नहीं होती। मूल फ़ाइल की प्रति रखें और चैट में निजी जानकारी न लिखें।',
    'Supported image aur PDF kaam aapke browser mein local processing se chalte hain; file contents FormFit par upload nahi hote. Original file ki copy rakhein aur chat mein private details na likhein.'),'/privacy');
  if (dataHandling.test(q) && !problem.test(q.replace('work',''))) return result(pick(
    'Supported image and PDF operations run in your browser using local processing. The tool engine reads the file on your device and creates the output there; it does not send file contents to FormFit. FormFit does not store your files.',
    'समर्थित इमेज और PDF कार्य आपके ब्राउज़र में स्थानीय प्रोसेसिंग से चलते हैं। टूल इंजन फ़ाइल को आपके डिवाइस पर पढ़ता है और वहीं आउटपुट बनाता है; यह फ़ाइल की सामग्री FormFit को नहीं भेजता। FormFit आपकी फ़ाइलें संग्रहीत नहीं करता।',
    'Photo aur PDF processing aapke browser mein local hoti hai. Tools files ko server par upload nahi karte; file contents FormFit ko nahi bheje jaate.'),'/faq','/privacy');
  if (/offline|ऑफ़लाइन/.test(q)) return cached('offline','Page aur kuch features load karne ke liye internet zaroori hai.');
  if (/\bfree\b|cost|pricing|charges|मुफ़्त|मुफ्त|फ्री/.test(q)) return cached('free','Haan, available browser tools free hain. Account ki zaroorat nahi hai.');
  if (/register|registration|account|sign in|login|लॉगिन|खाता|रजिस्टर/.test(q)) return cached('account','Nahi, tools use karne ke liye account nahi chahiye.');
  if (/government website|official government|सरकारी वेबसाइट/.test(q)) return cached('official','FormFit independent hai, government website nahi hai.');
  if (/terms|disclaimer|retention|editorial|नियम और शर्तें|अस्वीकरण/.test(q)) {
    const route = /disclaimer|अस्वीकरण/.test(q) ? '/disclaimer' : /retention/.test(q) ? '/data-retention' : /editorial/.test(q) ? '/editorial-policy' : '/terms';
    return result(pages[route].text[lang],route);
  }
  if (/what (is|can|does) formfit|overview|available tools|which tools are available today|formfit kya|formfit क्या|क्या कर सकता/.test(q) && !exam.test(q))
    return result(pick(pages['/about'].text.en,pages['/about'].text.hi,'FormFit se photo resize, KB compression, signature aur PDF ka kaam browser mein kar sakte hain.'),'/all-tools','/about');
  if (/blurry|blurred|artifacts|pixelated|धुंधल|धुँधल|blur\b/.test(q)) return result(pick('Start from the original. Crop unnecessary borders, use less compression if allowed and compare at 100%. Repeated JPG saves can lose detail.',
    'मूल फ़ोटो से शुरू करें। खाली किनारे काटें, अनुमति हो तो कंप्रेशन घटाएँ और 100% पर जाँचें। बार-बार JPG सहेजने से बारीकी घटती है।',
    'Original se start karein. Extra border crop karein, compression kam karein aur 100% par check karein.'),'/articles/jpeg-artifacts','/image-compressor');
  if (/download|डाउनलोड/.test(q) && problem.test(q)) return { ...result(pick('Wait for processing to finish and check for an error. Retry with a smaller file. For split PDFs, try one output instead of the ZIP. If it still fails, copy the tool name and error into Contact.',
    'प्रोसेसिंग पूरी होने दें और त्रुटि देखें। छोटी फ़ाइल से फिर कोशिश करें। अलग की गई PDF के लिए ZIP की जगह एक फ़ाइल डाउनलोड करें। समस्या रहे तो संपर्क करें।',
    'Processing complete hone dein aur error check karein. Smaller file try karein. Split PDF mein ZIP ki jagah ek output download karein.'),current || (/pdf/.test(q)?'/pdf-tools':'/all-tools'),'/contact'), unresolved:true };
  if (/upload|open|conversion|convert|अपलोड|खुल/.test(q) && problem.test(q) && !/background/.test(q)) {
    const pdf = /pdf/.test(q) || pages[current]?.category === 'pdf';
    const limit = pdf ? limits.pdfMB+' MB / '+limits.pages+' '+pick('pages','पेज','pages') : limits.imageMB+' MB / '+limits.pixels+' MP';
    return result(pick('Check the original format and try opening the file locally. Encrypted PDFs are unsupported. Try a smaller, undamaged copy. Common safety limits vary by tool, up to ',
      'मूल फ़ॉर्मेट जाँचें और फ़ाइल डिवाइस पर खोलकर देखें। एन्क्रिप्टेड PDF समर्थित नहीं हैं। छोटी सही कॉपी आज़माएँ। सामान्य ऊपरी सीमा ',
      'Original format check karein aur file device par kholein. Encrypted PDF supported nahi hai. Smaller copy try karein. Common limit ')+limit+'.',current || (pdf?'/pdf-tools':'/image-tools'),'/contact');
  }
  if (/still (too |larger|big)|too large|impossible|target.*(fail|reach)|बड़ी|ज़्यादा|zyada|make (it|this) smaller/.test(q)) {
    if (/pdf/.test(q) || pages[current]?.category==='pdf') return result(pick(
      'PDF Compressor rewrites the document structure without downsampling images. Some PDFs shrink a little and some do not change. If the output is not smaller, the tool tells you and you can keep the original.',
      'PDF कंप्रेसर इमेज डाउनसैंपल किए बिना दस्तावेज़ की संरचना फिर से लिखता है। कुछ PDF थोड़ी छोटी होती हैं और कुछ नहीं बदलतीं। आउटपुट छोटा न हो तो टूल बता देता है और आप मूल फ़ाइल रख सकते हैं।',
      'PDF Compressor document structure rewrite karta hai, images downsample nahi karta. Kuch PDFs thodi choti hoti hain aur kuch nahi badalti. Output chhota na ho to tool bata deta hai aur aap original rakh sakte hain.'),'/pdf-compressor','/faq');
    return cached('impossible-target','Dimensions kam karein ya allowed ho to JPG choose karein. Har KB target possible nahi hota.','/compress-image-to-kb');
  }
  const reading = /articles?|guides?|blog|लेख|गाइड/.test(q);
  if (reading && /^(where|show|find|articles|blog|guides|लेख)/.test(q) && !/about| on | for |jpeg|pdf|ssc|rrb|heic|dpi/.test(q))
    return result(pick('Open Articles and search by topic or choose a category.','लेख खोलें और विषय खोजें या श्रेणी चुनें।','Articles kholein aur topic search karein.'),'/articles');
  if (!reading && (exam.test(q) || /आधिकारिक नियम/.test(q) || (pages[path]?.exam && /photo|notice|verify|requirement|official|नियम|सूचना/.test(q)) || (exam.test(prior) && follow.test(q)))) {
    if (/exam photo|application photo|आवेदन.*photo|परीक्षा.*photo/.test(q) && !pages[path]?.exam && !/ssc|rrb|jee|ibps|neet|cuet|up police|upsc|railway/.test(q))
      return result(toolAnswer('/exam-photo-signature',lang,pick),'/exam-photo-signature','/exam-tools');
    return { ...examAnswer(exam.test(q)?q:prior+' '+q,path,pick,lang), mode };
  }
  if (/pdf tools|pdf tasks/.test(q)) return cached('which-pdf-tools',null,'/pdf-tools');
  if (/image tools/.test(q)) return result(pages['/image-tools'].text[lang],'/image-tools');
  if (!current && /image formats|photo formats|image फ़ॉर्मेट/.test(q))
    return result(toolAnswer('/universal-image-converter',lang,pick,true),'/universal-image-converter','/image-tools');
  if (/background remover/.test(q)) return result(toolAnswer('/background-remover',lang,pick)+'\n'+pages['/white-background'].text[lang],'/background-remover','/white-background');
  if(/video|audio|वीडियो/.test(q)&&!/pdf|deepfake|generate/.test(q)){
    const action = [['compress|reduce|कंप्रेस','video-compressor'],['trim|cut|काट','video-trimmer'],['rotate|घुमा','rotate-video'],['resize','video-resizer'],['gif','video-to-gif'],['frame','video-frame'],['mute|remove audio','mute-video'],['extract audio','extract-audio'],['convert','video-converter']].find(([pattern])=>new RegExp(pattern).test(q))
    if(action)return result(toolAnswer('/'+action[1],lang,pick),'/'+action[1])
    return result(pages['/video-tools'].text[lang],'/video-tools')
  }
  if (/video|audio|gif to pdf|translate.*pdf|chatgpt|build.*website|code for|deepfake/.test(q)) return failed();
  const hits = search(q,path);
  const best = hits[0];
  const explain = /how|steps|use|कैसे|kaise|formats?|limit|which|does|what|कौन|काम|इस/.test(q);
  const matchedTool = hits.find(h=>h.type==='tool' && h.matched >= 2 && h.score >= 10);
  if (reading || (pages[path]?.article && follow.test(q))) {
    const guide = hits.find(h=>h.type==='article' && h.matched>=2)?.path || (pages[path]?.article && path);
    if (guide) return result(pages[guide].text[lang],guide,'/articles');
    return result(pages['/articles'].text[lang],'/articles');
  }
  const direct = resolveTool(q);
  const route = direct || (context && explain && !wrong ? current : matchedTool?.path);
  if (route && pages[route]?.slug) {
    const text = toolAnswer(route,lang,pick,/formats?|inputs?|limits?|फ़ॉर्मेट|प्रारूप/.test(q) && !/kb/.test(q));
    const answer = result(text,route);
    if (pages[route].status === 'available' && !exam.test(q) && (q.split(' ').length >= 10 || /why|compare|versus|explain|क्यों/.test(q))) {
      answer.evidence = hits.filter(h=>h.type==='passage' && h.matched>=2 && pages[h.path].article && pages[h.path].article!=='exam')
        .slice(0,2).map(h=>({path:h.path,text:h.item.text[lang].slice(0,650)}));
    }
    return answer;
  }
  if (best && best.matched >= 2 && best.score>12 && (domain.test(q) || best.matched>=3)) {
    if (best.type==='faq') return result(best.item.text[lang],'/faq');
    if (best.type==='passage' || best.type==='article') return result(best.item.text[lang],best.path);
  }
  if (/^(hi|hello|hey|namaste|नमस्ते|help)$/.test(q)) return result(pick('How can I help with FormFit tools or guides?','FormFit के टूल या गाइड में क्या मदद चाहिए?','FormFit tools ya guides mein kya help chahiye?'),'/all-tools');
  return failed();
}
