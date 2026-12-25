export default [
  {
    "slug": "pdf-size-triage",
    "category": "pdf",
    "icon": "BookOpen",
    "published": "2026-12-25",
    "updated": "2026-12-25",
    "title": {
      "en": "When PDF compression barely changes the size",
      "hi": "PDF कंप्रेस करने पर साइज़ क्यों नहीं घटता"
    },
    "excerpt": {
      "en": "A large scan and a long text report need different fixes. Find out where the bytes are before rebuilding pages.",
      "hi": "बड़े स्कैन और लंबी टेक्स्ट रिपोर्ट का हल अलग है। पन्ने दोबारा बनाने से पहले जानें कि जगह कहाँ लग रही है।"
    },
    "alt": {
      "en": "PDF page with a large image and small text streams",
      "hi": "बड़ी इमेज और छोटे टेक्स्ट भागों वाला PDF पन्ना"
    },
    "sections": [
      {
        "heading": {
          "en": "Check whether the document is mostly images",
          "hi": "देखें कि अधिकांश पन्ने इमेज हैं या नहीं"
        },
        "paragraphs": [
          {
            "en": "Try selecting a sentence and zoom in on the letters. Jagged letters across an entire page suggest a scan. Selectable text can also be an OCR layer over a large picture, so check the original source files as well. Ten camera photos can dominate a short application.",
            "hi": "वाक्य चुनकर अक्षर बड़े करें। पूरे पन्ने पर दाँतेदार अक्षर स्कैन का संकेत हैं। बड़ी तस्वीर के ऊपर OCR टेक्स्ट भी हो सकता है इसलिए मूल फ़ाइलें देखें। दस कैमरा फ़ोटो छोटे आवेदन का अधिकांश आकार ले सकती हैं।"
          }
        ]
      },
      {
        "heading": {
          "en": "Compare one optimization pass",
          "hi": "एक बार ऑप्टिमाइज़ करके मिलाएँ"
        },
        "paragraphs": [
          {
            "en": "Keep the original, run PDF Compressor and compare both byte counts. FormFit rewrites PDF structure. It may leave embedded images essentially unchanged. If the result grows, discard it. For a self-made photo packet, trim unused space on the originals and compress one sample before rebuilding with JPG to PDF.",
            "hi": "मूल रखें, PDF कंप्रेसर चलाएँ और दोनों की बाइट मिलाएँ। FormFit PDF की संरचना दोबारा लिखता है। अंदर की तस्वीरें लगभग वैसी रह सकती हैं। आकार बढ़े तो नई प्रति छोड़ दें। अपनी बनाई फ़ोटो फ़ाइलों से खाली जगह काटें और एक नमूना कंप्रेस करके JPG से PDF बनाएँ।"
          }
        ]
      },
      {
        "heading": {
          "en": "Estimate whether rebuilding is worthwhile",
          "hi": "फिर से बनाना उपयोगी होगा या नहीं"
        },
        "paragraphs": [
          {
            "en": "If six source scans occupy about 2 MB each, the pictures alone account for roughly 12 MB before packaging. Try preparing one representative page at a smaller size. Multiply that file’s size by six for a rough planning estimate. The final PDF will differ because pages vary and PDF containers add their own data.",
            "hi": "छह स्कैन लगभग 2 MB प्रति फ़ाइल हों तो जोड़ने से पहले ही करीब 12 MB हैं। एक सामान्य पन्ना छोटे आकार में बनाएँ। अनुमान के लिए उसके साइज़ को छह से गुणा करें। पन्नों में अंतर और PDF की अतिरिक्त जानकारी के कारण असली आकार अलग होगा।"
          }
        ]
      },
      {
        "heading": {
          "en": "Should I turn a report into pictures?",
          "hi": "क्या रिपोर्ट को तस्वीरों में बदलूँ?"
        },
        "paragraphs": [
          {
            "en": "Rendering a text report can lose search and enlarge it. Export again from the authoring software with smaller embedded pictures instead. Avoid rewriting digitally signed originals. For an unsigned copy, verify page count, fine print and any codes before choosing the smaller file.",
            "hi": "टेक्स्ट रिपोर्ट को चित्र बनाने पर खोज खो सकती है और साइज़ बढ़ सकता है। मूल सॉफ़्टवेयर से छोटी तस्वीरों के साथ फिर निर्यात करें। डिजिटल हस्ताक्षर वाली मूल PDF दोबारा न लिखें। बिना हस्ताक्षर वाली प्रति में पन्ने, बारीक अक्षर और कोड जाँचें।"
          }
        ]
      }
    ],
    "toolSlugs": [
      "pdf-compressor",
      "jpg-to-pdf",
      "image-compressor"
    ]
  },
  {
    "slug": "scan-pages-in-order",
    "category": "pdf",
    "icon": "BookOpen",
    "published": "2026-12-25",
    "updated": "2026-12-25",
    "title": {
      "en": "Turn phone scans into a readable PDF packet",
      "hi": "फ़ोन स्कैन से पढ़ने योग्य PDF बनाएँ"
    },
    "excerpt": {
      "en": "Prevent sideways pages, missing backs and oversized margins before a folder of camera shots becomes a single document.",
      "hi": "कैमरे की तस्वीरों को एक दस्तावेज़ बनाने से पहले उलटे पन्ने, छूटे पिछले हिस्से और बड़े किनारे ठीक करें।"
    },
    "alt": {
      "en": "Four page proofs with rotation and page order marks",
      "hi": "घुमाव और क्रम के निशानों वाले चार पन्ने"
    },
    "sections": [
      {
        "heading": {
          "en": "Build a capture list",
          "hi": "स्कैन की सूची बनाएँ"
        },
        "paragraphs": [
          {
            "en": "Lay out the sheets in reading order. Count the backs that contain stamps or notes. Give each side a two-digit prefix, such as 01-front and 02-back, so a filename sort places page 10 after page 09. Check the list against the original pile before putting it away.",
            "hi": "कागज़ पढ़ने के क्रम में रखें। पीछे की मुहर या टिप्पणी वाले पन्ने गिनें। हर तरफ़ के नाम के आगे दो अंक लगाएँ जैसे 01-front और 02-back ताकि 09 के बाद 10 आए। कागज़ हटाने से पहले सूची मिलाएँ।"
          }
        ]
      },
      {
        "heading": {
          "en": "Correct the outlier before combining",
          "hi": "जोड़ने से पहले अलग दिख रहा पन्ना ठीक करें"
        },
        "paragraphs": [
          {
            "en": "Use indirect light and keep the camera square to the sheet. Compare corners for perspective distortion. If one page is sideways, rotate that image before combining. A document-wide rotation would turn all the correct pages too. Use consistent margins without cutting off embossed seals.",
            "hi": "अप्रत्यक्ष रोशनी में कैमरा कागज़ के समानांतर रखें। कोने देखकर तिरछापन जाँचें। एक पन्ना टेढ़ा हो तो जोड़ने से पहले वही फ़ोटो घुमाएँ। पूरी PDF घुमाने से सही पन्ने भी घूमेंगे। मुहर बचाकर समान किनारे रखें।"
          }
        ]
      },
      {
        "heading": {
          "en": "Recover a missing reverse side",
          "hi": "छूटा पिछला हिस्सा जोड़ें"
        },
        "paragraphs": [
          {
            "en": "If the third sheet has a stamped back, insert that scan immediately after its front. Check the first line of the following sheet to confirm the insertion point. When page labels are printed on the originals, record the physical PDF page number separately to avoid moving a cover by mistake.",
            "hi": "तीसरे कागज़ के पीछे मुहर हो तो उसका स्कैन आगे वाले पन्ने के तुरंत बाद रखें। अगली शीट की पहली पंक्ति से क्रम जाँचें। मूल पर पन्ने छपे हों तो PDF के वास्तविक पन्ने अलग गिनें ताकि कवर गलती से न हटे।"
          }
        ]
      },
      {
        "heading": {
          "en": "Is a thumbnail review enough?",
          "hi": "क्या थंबनेल देखना काफ़ी है?"
        },
        "paragraphs": [
          {
            "en": "Thumbnails reveal order but hide glare. Open the exported packet, read the smallest date on each page and compare the total with your list. A washed-out number calls for a new photograph. Darkening pure white glare cannot reconstruct the ink beneath it.",
            "hi": "थंबनेल से क्रम दिखता है लेकिन चमक छिप सकती है। अंतिम फ़ाइल में हर पन्ने की सबसे छोटी तारीख पढ़ें और कुल संख्या मिलाएँ। अंक चमक में गायब हो तो फिर फ़ोटो लें। सफ़ेद चमक गहरी करने से नीचे की स्याही वापस नहीं आती।"
          }
        ]
      }
    ],
    "toolSlugs": [
      "rotate-pdf",
      "organize-pdf",
      "jpg-to-pdf"
    ]
  },
  {
    "slug": "word-pdf-layout",
    "category": "pdf",
    "icon": "BookOpen",
    "published": "2026-12-25",
    "updated": "2026-12-25",
    "title": {
      "en": "Check a Word document after PDF conversion",
      "hi": "Word से PDF बनाने के बाद लेआउट जाँचें"
    },
    "excerpt": {
      "en": "A new line break can move a signature to another page. Compare the export against a small set of layout landmarks.",
      "hi": "एक पंक्ति बदलने पर हस्ताक्षर दूसरे पन्ने पर पहुँच सकता है। कुछ चिन्हों से मूल और नई फ़ाइल का मिलान करें।"
    },
    "alt": {
      "en": "Text lines reflowing between a DOCX and PDF page",
      "hi": "DOCX और PDF में अलग पंक्तियों पर जाता टेक्स्ट"
    },
    "sections": [
      {
        "heading": {
          "en": "Mark fragile parts of the original",
          "hi": "मूल के संवेदनशील हिस्से पहचानें"
        },
        "paragraphs": [
          {
            "en": "Open the DOCX in its authoring application. Note the page count, last line on each page, longest table row and any non-Latin text. A two-page résumé with a single line near the bottom is an excellent stress case because even a small font change can create a third page.",
            "hi": "DOCX मूल ऐप में खोलें। पन्नों की संख्या, आखिरी पंक्तियाँ, सबसे लंबी तालिका पंक्ति और हिंदी अक्षर दर्ज करें। नीचे तक भरा दो पन्नों का बायोडाटा अच्छा उदाहरण है क्योंकि फ़ॉन्ट का छोटा बदलाव भी तीसरा पन्ना जोड़ सकता है।"
          }
        ]
      },
      {
        "heading": {
          "en": "Compare at two scales",
          "hi": "दो आकार पर जाँचें"
        },
        "paragraphs": [
          {
            "en": "Convert a copy. At page view compare the outline, page breaks and empty space. Zoom in to check punctuation, currency signs and joined letters. Browser conversion can substitute fonts or simplify complex objects. A matching page count alone cannot establish fidelity.",
            "hi": "एक प्रति बदलें। पूरे पन्ने पर रूपरेखा, पेज ब्रेक और खाली जगह देखें। बड़ा करके विराम चिह्न, मुद्रा और संयुक्त अक्षर जाँचें। ब्राउज़र में फ़ॉन्ट बदल सकता है या जटिल वस्तुएँ सरल हो सकती हैं। केवल पन्ने गिनना पर्याप्त नहीं।"
          }
        ]
      },
      {
        "heading": {
          "en": "Decide when to use the original editor",
          "hi": "मूल एडिटर कब चुनें"
        },
        "paragraphs": [
          {
            "en": "FormFit’s DOCX route is designed for a simplified A4 rendering of text, headings and lists. A brochure that relies on floating pictures, text boxes or exact column widths should go through its original editor. For a plain letter, check the date, address block and sign-off before treating the converted file as final.",
            "hi": "FormFit का DOCX टूल टेक्स्ट, शीर्षक और सूचियों को सरल A4 में बनाता है। स्वतंत्र चित्र, टेक्स्ट बॉक्स या सटीक कॉलम वाले ब्रोशर के लिए मूल एडिटर चुनें। साधारण पत्र में तारीख, पता और अंतिम अभिवादन जाँचकर ही प्रति तय करें।"
          }
        ]
      },
      {
        "heading": {
          "en": "How do I keep an exact layout?",
          "hi": "मूल लेआउट कैसे बचाएँ?"
        },
        "paragraphs": [
          {
            "en": "If columns overlap or glyphs disappear, export a PDF directly from the original editor with the right fonts installed. Avoid converting back and forth as a repair method. Keep the editable master and send the PDF only after checking the final page.",
            "hi": "कॉलम मिलें या अक्षर गायब हों तो सही फ़ॉन्ट के साथ मूल एडिटर से PDF निकालें। सुधार के लिए बार-बार फ़ॉर्मेट न बदलें। संपादन योग्य मूल रखें और अंतिम पन्ना जाँचकर PDF भेजें।"
          }
        ]
      }
    ],
    "toolSlugs": [
      "word-to-pdf",
      "pdf-to-word",
      "pdf-page-counter"
    ]
  }
];
