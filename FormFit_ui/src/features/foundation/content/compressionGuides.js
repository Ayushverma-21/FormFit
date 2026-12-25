export default [
  {
    "slug": "batch-compression-checklist",
    "category": "compression",
    "icon": "BookOpen",
    "published": "2026-12-25",
    "updated": "2026-12-25",
    "title": {
      "en": "How to check a batch of compressed photos",
      "hi": "कई फ़ोटो एक साथ कंप्रेस करने के बाद जाँच कैसे करें"
    },
    "excerpt": {
      "en": "One landscape may fit easily while a detailed group shot fails. Use a sample, a file list and an exception folder to keep track.",
      "hi": "एक साधारण तस्वीर सीमा में आ सकती है लेकिन समूह की फ़ोटो बड़ी रह सकती है। नमूने और फ़ाइलों की सूची से हर परिणाम जाँचें।"
    },
    "alt": {
      "en": "Three image proofs with independent size bars",
      "hi": "अलग साइज़ पट्टियों के साथ तीन फ़ोटो के नमूने"
    },
    "sections": [
      {
        "heading": {
          "en": "Choose the hardest file first",
          "hi": "सबसे कठिन फ़ाइल से शुरुआत करें"
        },
        "paragraphs": [
          {
            "en": "Sort copies by destination. Keep signatures out of a batch of portraits if the limits differ. Pick a detailed frame with hair, leaves or text and a plain frame. Run both through Bulk Image Compressor at the required maximum. Compare fine edges at actual size before committing the rest.",
            "hi": "फ़ाइलों की प्रतियाँ उनके उपयोग के अनुसार बाँटें। सीमा अलग है तो हस्ताक्षर को फ़ोटो से अलग रखें। बाल, पत्तियाँ या अक्षर वाली एक तस्वीर और एक साधारण तस्वीर चुनें। दोनों को तय अधिकतम सीमा पर बल्क कंप्रेसर में चलाएँ। बाकी फ़ाइलें जोड़ने से पहले मूल आकार पर किनारे देखें।"
          }
        ]
      },
      {
        "heading": {
          "en": "Reconcile the download",
          "hi": "डाउनलोड का मिलान करें"
        },
        "paragraphs": [
          {
            "en": "Give duplicate camera filenames distinct prefixes before adding them. For a folder of twelve inputs, write down twelve expected names. Extract the ZIP to a new folder and match each output to that list. The archive size tells you nothing about an individual upload.",
            "hi": "एक जैसे कैमरा नामों के आगे अलग पहचान जोड़ें। बारह इनपुट हैं तो बारह नाम लिखें। ज़िप को नए फ़ोल्डर में खोलकर हर नाम मिलाएँ। ज़िप का आकार किसी एक फ़ाइल की अपलोड सीमा नहीं बताता।"
          }
        ]
      },
      {
        "heading": {
          "en": "A batch with two files called IMG_0001",
          "hi": "जब दो फ़ाइलों का नाम IMG_0001 हो"
        },
        "paragraphs": [
          {
            "en": "A phone and a camera can both start numbering at one. Before processing, rename the two copies phone-0001.jpg and camera-0001.jpg. After extraction, sort by name and then by size. The first view helps find missing pairs. The second puts unusually tiny files together so you can check for accidental thumbnails.",
            "hi": "फ़ोन और कैमरा दोनों एक से गिनना शुरू कर सकते हैं। पहले प्रतियों को phone-0001.jpg और camera-0001.jpg नाम दें। ज़िप खोलने पर पहले नाम से और फिर साइज़ से क्रम लगाएँ। पहले दृश्य में छूटी फ़ाइलें और दूसरे में गलती से शामिल हुए छोटे थंबनेल पहचानना आसान है।"
          }
        ]
      },
      {
        "heading": {
          "en": "What if one picture is still too large?",
          "hi": "एक तस्वीर अब भी बड़ी हो तो क्या करें?"
        },
        "paragraphs": [
          {
            "en": "Isolate its original and crop surplus background if allowed. Try a smaller pixel width only if the destination permits it. Recheck that file separately, then open the final folder in thumbnail view to spot omissions and accidental duplicates.",
            "hi": "उसकी मूल प्रति लें और अनुमति हो तो अतिरिक्त पृष्ठभूमि काटें। पोर्टल अनुमति दे तभी चौड़ाई घटाएँ। उस फ़ाइल को फिर जाँचें और अंत में फ़ोल्डर के थंबनेल देखकर छूटी या दोहराई तस्वीरें पहचानें।"
          }
        ]
      }
    ],
    "toolSlugs": [
      "bulk-image-compressor",
      "bulk-image-resizer",
      "compress-image-to-kb"
    ]
  },
  {
    "slug": "jpeg-artifacts",
    "category": "compression",
    "icon": "BookOpen",
    "published": "2026-12-25",
    "updated": "2026-12-25",
    "title": {
      "en": "Why small JPEGs develop halos around text",
      "hi": "छोटी JPEG में अक्षरों के चारों ओर धब्बे क्यों बनते हैं"
    },
    "excerpt": {
      "en": "A pale fringe beside a dark letter can survive a resize. Learn to separate compression damage from a blurry scan.",
      "hi": "गहरे अक्षर के पास हल्का घेरा आकार बदलने के बाद भी रह सकता है। कंप्रेशन की खराबी को धुँधले स्कैन से अलग पहचानें।"
    },
    "alt": {
      "en": "Magnified diagonal edge before and after JPEG compression",
      "hi": "JPEG कंप्रेशन से पहले और बाद में किनारे का बड़ा दृश्य"
    },
    "sections": [
      {
        "heading": {
          "en": "Inspect the same letter twice",
          "hi": "एक ही अक्षर दो बार देखें"
        },
        "paragraphs": [
          {
            "en": "Open the original and the export at 100%. Look at a small numeral beside a straight rule. If both are soft, focus or motion is the likely issue. If only the export shows little squares or ripples, the JPEG encoder has discarded detail around a sharp transition.",
            "hi": "मूल और नई फ़ाइल 100% पर खोलें। सीधी रेखा के पास छोटा अंक देखें। दोनों धुँधले हैं तो फ़ोकस या कैमरे की हलचल कारण हो सकती है। सिर्फ़ नई फ़ाइल में चौखाने या लहरें हैं तो JPEG बनाते समय बारीकियाँ घटी हैं।"
          }
        ]
      },
      {
        "heading": {
          "en": "Spend bytes on the useful area",
          "hi": "ज़रूरी हिस्से के लिए जगह बचाएँ"
        },
        "paragraphs": [
          {
            "en": "Crop the desk and blank borders from the original. Export two copies at the same dimensions, one with a more generous byte limit. Compare the holes in 6 and 8. A larger image squeezed into the same budget can look worse than a modest crop.",
            "hi": "मूल फ़ोटो से मेज़ और खाली किनारे हटाएँ। समान आयामों पर दो प्रतियाँ निकालें और एक को अधिक बाइट दें। 6 और 8 के अंदर की जगह देखें। एक ही सीमा में बहुत बड़ी तस्वीर को दबाने से बेहतर छोटा क्रॉप हो सकता है।"
          }
        ]
      },
      {
        "heading": {
          "en": "Tell a display problem from a file problem",
          "hi": "स्क्रीन और फ़ाइल की खराबी अलग करें"
        },
        "paragraphs": [
          {
            "en": "A browser showing a 1200-pixel scan in a 347-pixel preview has to blend neighbouring pixels. A thin rule can disappear there but remain intact in the file. Download the copy, open it in a viewer at actual pixels and scroll to the same line. Change export settings only if that inspection also fails.",
            "hi": "1200 पिक्सेल का स्कैन 347 पिक्सेल के प्रीव्यू में दिखाने के लिए पास के पिक्सेल मिलाने पड़ते हैं। पतली रेखा वहाँ गायब होकर भी फ़ाइल में बच सकती है। डाउनलोड को वास्तविक पिक्सेल पर खोलकर उसी रेखा तक जाएँ। वहाँ भी खराबी हो तभी निर्यात की सेटिंग बदलें।"
          }
        ]
      },
      {
        "heading": {
          "en": "Can sharpening rescue the export?",
          "hi": "क्या शार्पनेस बढ़ाने से अक्षर लौटेंगे?"
        },
        "paragraphs": [
          {
            "en": "Sharpening can accentuate the halo. Return to the source and try PNG for flat text if accepted. When the original itself is unreadable, rescan the page. Keep the version in which every digit is distinct at normal viewing size.",
            "hi": "शार्पनेस से घेरा और उभर सकता है। मूल से फिर शुरू करें और अनुमति हो तो सपाट अक्षरों के लिए PNG आज़माएँ। मूल ही अपठनीय हो तो फिर स्कैन करें। वही प्रति रखें जिसमें सामान्य आकार पर सभी अंक अलग दिखें।"
          }
        ]
      }
    ],
    "toolSlugs": [
      "image-compressor",
      "image-cropper",
      "photo-resizer"
    ]
  }
];
