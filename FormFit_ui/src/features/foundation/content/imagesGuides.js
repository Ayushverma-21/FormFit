export default [
  {
    "slug": "crop-without-stretching",
    "category": "images",
    "icon": "BookOpen",
    "published": "2026-12-25",
    "updated": "2026-12-25",
    "title": {
      "en": "Crop to a new shape without stretching",
      "hi": "बिना खींचे फ़ोटो को नए अनुपात में काटें"
    },
    "excerpt": {
      "en": "A square profile and a landscape original have different proportions. Decide what to keep before entering the final width.",
      "hi": "चौकोर प्रोफ़ाइल और चौड़ी मूल तस्वीर के अनुपात अलग होते हैं। अंतिम चौड़ाई भरने से पहले तय करें कि क्या बचाना है।"
    },
    "alt": {
      "en": "Square crop handles over a wide mountain scene",
      "hi": "चौड़े पहाड़ी दृश्य पर चौकोर क्रॉप की सीमा"
    },
    "sections": [
      {
        "heading": {
          "en": "Find the largest usable rectangle",
          "hi": "सबसे बड़ा उपयोगी आयत चुनें"
        },
        "paragraphs": [
          {
            "en": "Imagine a 1600 × 900 photo destined for a 600 × 600 tile. Its short edge limits the largest square to 900 × 900. Typing 600 into both resize fields directly would squeeze the wider scene. Rotate the source upright first so the width and height make sense.",
            "hi": "1600 × 900 की फ़ोटो से 600 × 600 की टाइल बनानी है। छोटी भुजा के कारण सबसे बड़ा वर्ग 900 × 900 होगा। सीधे दोनों खानों में 600 भरने से दृश्य दब जाएगा। पहले फ़ोटो सीधी घुमाएँ ताकि चौड़ाई और ऊँचाई सही हों।"
          }
        ]
      },
      {
        "heading": {
          "en": "Frame first, resize second",
          "hi": "पहले फ़्रेम चुनें फिर आकार बदलें"
        },
        "paragraphs": [
          {
            "en": "Open Image Cropper, choose a square and move it across the photograph. Leave breathing room above the subject. Save the crop, open that copy in Photo Resizer and reduce it to 600 × 600. Check a circular object such as a clock for distortion.",
            "hi": "इमेज क्रॉपर में वर्ग चुनें और उसे तस्वीर पर खिसकाएँ। विषय के ऊपर थोड़ी जगह छोड़ें। क्रॉप सहेजकर फ़ोटो रिसाइज़र में 600 × 600 करें। घड़ी जैसी गोल वस्तु देखकर जाँचें कि वह अंडाकार तो नहीं हुई।"
          }
        ]
      },
      {
        "heading": {
          "en": "Adapt the calculation for a vertical card",
          "hi": "लंबे कार्ड के लिए गणना बदलें"
        },
        "paragraphs": [
          {
            "en": "For a 4:5 portrait from that same 1600 × 900 image, the usable width is 900 × 4 ÷ 5 = 720. A centred crop removes 440 pixels on each side. If the subject stands near the left edge, move the 720-pixel window left before saving. Resizing later cannot move that window back.",
            "hi": "उसी 1600 × 900 फ़ोटो से 4:5 पोर्ट्रेट के लिए चौड़ाई 900 × 4 ÷ 5 = 720 होगी। बीच से काटने पर दोनों ओर 440 पिक्सेल हटते हैं। विषय बाईं ओर हो तो सहेजने से पहले 720 पिक्सेल की खिड़की बाएँ खिसकाएँ। बाद में रिसाइज़ करने से कटा हिस्सा नहीं लौटेगा।"
          }
        ]
      },
      {
        "heading": {
          "en": "What if both edges matter?",
          "hi": "दोनों किनारे ज़रूरी हों तो क्या करें?"
        },
        "paragraphs": [
          {
            "en": "A tight square might cut a group in half. Use a wider source or add margins in a layout editor if borders are allowed. A crop permanently drops pixels from the output, so retain the wide master for other placements.",
            "hi": "छोटा वर्ग समूह की तस्वीर काट सकता है। अधिक जगह वाली मूल तस्वीर लें या अनुमति हो तो लेआउट एडिटर से खाली किनारे जोड़ें। क्रॉप की गई प्रति में कटे पिक्सेल वापस नहीं आते। चौड़ी मूल फ़ोटो सँभालकर रखें।"
          }
        ]
      }
    ],
    "toolSlugs": [
      "image-cropper",
      "photo-resizer",
      "rotate-and-flip-image"
    ]
  },
  {
    "slug": "signature-scan",
    "category": "images",
    "icon": "BookOpen",
    "published": "2026-12-25",
    "updated": "2026-12-25",
    "title": {
      "en": "Keep fine pen strokes in a signature scan",
      "hi": "हस्ताक्षर के स्कैन में बारीक रेखाएँ बचाएँ"
    },
    "excerpt": {
      "en": "Gray shadows and clipped flourishes cause different problems. Follow the pen line from paper to the final file.",
      "hi": "धूसर छाया और कटे घुमाव अलग समस्याएँ हैं। कागज़ से अंतिम फ़ाइल तक कलम की रेखा को जाँचें।"
    },
    "alt": {
      "en": "Ink stroke inside a measured signature crop",
      "hi": "मापे हुए हस्ताक्षर फ़्रेम में स्याही की रेखा"
    },
    "sections": [
      {
        "heading": {
          "en": "Start with an evenly lit sheet",
          "hi": "समान रोशनी वाला कागज़ लें"
        },
        "paragraphs": [
          {
            "en": "Use the paper and ink specified by the recipient. Place the sheet flat beside a window, out of direct sun. Hold the camera parallel and move it until its shadow clears the writing. Tap to focus on a thin stroke. A slanted photograph can make one end of a signature look taller.",
            "hi": "प्राप्तकर्ता के बताए कागज़ और स्याही का उपयोग करें। कागज़ खिड़की के पास सीधा रखें और धूप से बचाएँ। कैमरा समानांतर रखें और उसकी छाया हटाएँ। पतली रेखा पर फ़ोकस करें। तिरछी फ़ोटो में एक सिरा ऊँचा दिख सकता है।"
          }
        ]
      },
      {
        "heading": {
          "en": "Check the outside marks",
          "hi": "बाहरी निशान जाँचें"
        },
        "paragraphs": [
          {
            "en": "Find the highest dot and the lowest tail before setting the crop. Leave a small margin around both. Resize proportionally, then compare the first and last strokes in the downloaded file. Excess white space can make the writing tiny even when the canvas dimensions are correct.",
            "hi": "क्रॉप से पहले सबसे ऊँची बिंदी और सबसे नीचे की पूँछ पहचानें। दोनों तरफ़ थोड़ा अंतर रखें। अनुपात बनाए रखकर आकार बदलें और डाउनलोड में पहली व आखिरी रेखा मिलाएँ। बहुत खाली जगह सही आयामों में भी लिखावट छोटी कर देती है।"
          }
        ]
      },
      {
        "heading": {
          "en": "Diagnose the faint end of a stroke",
          "hi": "हल्के सिरे की वजह पहचानें"
        },
        "paragraphs": [
          {
            "en": "Look at the last few millimetres of a long stroke. If it fades gradually on the paper, a heavy threshold can cut the end short. If it vanishes abruptly at the same distance as a dot above the writing, the crop may be clipping the ink. Widen the selection before changing the contrast.",
            "hi": "लंबी रेखा के अंतिम कुछ मिलीमीटर देखें। कागज़ पर स्याही धीरे हल्की होती है तो ज़ोरदार बदलाव सिरा काट सकता है। अगर रेखा और ऊपर की बिंदी एक ही सीमा पर अचानक कटें तो क्रॉप जाँचें। कंट्रास्ट बदलने से पहले चयन चौड़ा करें।"
          }
        ]
      },
      {
        "heading": {
          "en": "Why did a loop disappear?",
          "hi": "घुमाव क्यों गायब हुआ?"
        },
        "paragraphs": [
          {
            "en": "Strong contrast adjustments can erase pale ink. Return to the untouched scan, reduce the adjustment or recapture in better light. Never redraw a missing line digitally. Keep the clearest faithful copy private and delete temporary duplicates from shared devices.",
            "hi": "बहुत अधिक कंट्रास्ट हल्की स्याही मिटा सकता है। मूल स्कैन पर कम बदलाव करें या बेहतर रोशनी में दोबारा लें। लकीर डिजिटल तरीके से न बनाएँ। साफ़ और सही प्रति निजी रखें और साझा डिवाइस से अतिरिक्त प्रतियाँ हटाएँ।"
          }
        ]
      }
    ],
    "toolSlugs": [
      "signature-resizer",
      "image-cropper",
      "photo-adjuster"
    ]
  },
  {
    "slug": "choose-image-format",
    "category": "images",
    "icon": "BookOpen",
    "published": "2026-12-25",
    "updated": "2026-12-25",
    "title": {
      "en": "JPEG, PNG or WebP for the next export?",
      "hi": "अगली फ़ाइल के लिए JPEG, PNG या WebP?"
    },
    "excerpt": {
      "en": "Choose a format by looking at edges, transparency and the receiving software before comparing file sizes.",
      "hi": "साइज़ मिलाने से पहले किनारे, पारदर्शिता और फ़ाइल खोलने वाले सॉफ़्टवेयर को देखकर फ़ॉर्मेट चुनें।"
    },
    "alt": {
      "en": "Photograph, line drawing and transparent tile compared",
      "hi": "फ़ोटो, रेखाचित्र और पारदर्शी टाइल की तुलना"
    },
    "sections": [
      {
        "heading": {
          "en": "Begin with the destination",
          "hi": "पहले उपयोग तय करें"
        },
        "paragraphs": [
          {
            "en": "A website you control can display WebP while a document portal may list only JPG. Read that list first. For a photo with blended tones try JPEG. For a diagram with small labels keep a lossless PNG master. WebP supports both lossy and lossless encoding, so the extension alone cannot tell you its quality.",
            "hi": "अपनी वेबसाइट पर WebP चल सकता है लेकिन किसी पोर्टल पर केवल JPG मान्य हो सकता है। पहले सूची पढ़ें। मिले-जुले रंगों वाली फ़ोटो के लिए JPEG और छोटे लेबल वाले चित्र के लिए मूल PNG रखें। WebP में हानिपूर्ण और हानिरहित दोनों एन्कोडिंग हैं इसलिए नाम से गुणवत्ता तय नहीं होती।"
          }
        ]
      },
      {
        "heading": {
          "en": "Run a fair comparison",
          "hi": "समान परिस्थितियों में तुलना करें"
        },
        "paragraphs": [
          {
            "en": "Export the same crop at identical dimensions from the original each time. Compare a strand of hair, a caption and the background. Record bytes only after checking readability. A screenshot with crisp labels may survive as PNG better than a smaller JPEG.",
            "hi": "हर बार मूल से समान आयामों वाला एक ही क्रॉप निकालें। बाल की लट, छोटे अक्षर और पृष्ठभूमि देखें। पढ़ने योग्य होने के बाद बाइट गिनें। साफ़ लेबल वाले स्क्रीनशॉट में छोटी JPEG की तुलना में PNG बेहतर हो सकती है।"
          }
        ]
      },
      {
        "heading": {
          "en": "Choose a master for mixed content",
          "hi": "मिली-जुली सामग्री के लिए मूल तय करें"
        },
        "paragraphs": [
          {
            "en": "Suppose a small chart includes a photograph and a legend. Compare the smallest coloured numbers first. A JPEG may look fine in the photo region and bleed colour across the numbers. If the chart needs more edits, retain the layered source or a PNG copy and create delivery versions from it.",
            "hi": "मान लें चार्ट में फ़ोटो और रंगों की कुंजी दोनों हैं। पहले सबसे छोटे रंगीन अंक मिलाएँ। JPEG में फ़ोटो सही होकर भी अंकों के आसपास रंग फैल सकता है। आगे संपादन हो तो परतों वाला मूल या PNG रखें और भेजने की प्रतियाँ उसी से निकालें।"
          }
        ]
      },
      {
        "heading": {
          "en": "Does conversion recover detail?",
          "hi": "क्या फ़ॉर्मेट बदलने से बारीकियाँ लौटती हैं?"
        },
        "paragraphs": [
          {
            "en": "Saving a damaged JPEG as PNG preserves existing artifacts. If you need transparent corners, avoid JPEG entirely or deliberately choose a solid background. Open the winning file in the actual destination before discarding alternatives.",
            "hi": "खराब JPEG को PNG बनाने से पुराने धब्बे भी सहेजे जाते हैं। पारदर्शी कोने चाहिए तो JPEG से बचें या ठोस पृष्ठभूमि चुनें। बाकी प्रतियाँ हटाने से पहले चुनी हुई फ़ाइल असली गंतव्य में खोलें।"
          }
        ]
      }
    ],
    "toolSlugs": [
      "universal-image-converter",
      "png-to-jpg",
      "jpg-to-webp"
    ]
  },
  {
    "slug": "transparent-background",
    "category": "images",
    "icon": "BookOpen",
    "published": "2026-12-25",
    "updated": "2026-12-25",
    "title": {
      "en": "Why transparent corners turn black in JPG",
      "hi": "JPG में पारदर्शी कोने काले क्यों दिखते हैं"
    },
    "excerpt": {
      "en": "A checkerboard represents missing background colour. Control what replaces it when the final format has no transparency.",
      "hi": "चौखाने पारदर्शी भाग दिखा सकते हैं। जब अंतिम फ़ॉर्मेट में पारदर्शिता न हो तो उसकी जगह आने वाला रंग तय करें।"
    },
    "alt": {
      "en": "Transparent circle flattened onto white and dark backgrounds",
      "hi": "सफ़ेद और गहरे रंग पर रखा पारदर्शी गोला"
    },
    "sections": [
      {
        "heading": {
          "en": "Test whether the grid is real",
          "hi": "जाँचें कि चौखाने तस्वीर का हिस्सा हैं या नहीं"
        },
        "paragraphs": [
          {
            "en": "Place the PNG over two different backgrounds in an editor. If the squares stay visible on both, someone saved a screenshot of the transparency preview. Get the original artwork. When the background changes but the subject stays fixed, the file contains transparent pixels.",
            "hi": "एडिटर में PNG को दो अलग रंगों पर रखें। दोनों पर चौखाने बने रहें तो किसी ने प्रीव्यू का स्क्रीनशॉट सहेजा है। मूल चित्र लें। यदि पीछे का रंग बदलता है और विषय स्थिर है तो फ़ाइल में पारदर्शी पिक्सेल हैं।"
          }
        ]
      },
      {
        "heading": {
          "en": "Choose the backing colour",
          "hi": "पीछे का रंग चुनें"
        },
        "paragraphs": [
          {
            "en": "For a white document, composite the image over white before exporting JPEG. Inspect curved edges at twice normal size. Partly transparent pixels blend with the backing, which explains why an icon prepared for dark mode can acquire a gray rim on paper.",
            "hi": "सफ़ेद दस्तावेज़ के लिए JPEG बनाने से पहले चित्र को सफ़ेद पर रखें। घुमावदार किनारों को दोगुने आकार पर देखें। आधे पारदर्शी पिक्सेल पीछे के रंग से मिलते हैं इसलिए डार्क मोड का चिह्न कागज़ पर धूसर किनारे वाला दिख सकता है।"
          }
        ]
      },
      {
        "heading": {
          "en": "Predict an edge colour",
          "hi": "किनारे के रंग का अनुमान लगाएँ"
        },
        "paragraphs": [
          {
            "en": "Imagine a partly transparent red edge over white paper. White contributes to the final pixel, so the edge looks pink. Place that same edge over black and it looks dark red. If the white version has already been flattened, exporting it to PNG later preserves the pink pixels. The original transparency is gone.",
            "hi": "सफ़ेद कागज़ पर आधे पारदर्शी लाल किनारे की कल्पना करें। सफ़ेद रंग मिलने से वह गुलाबी दिखेगा। काले पर वही गहरा लाल होगा। सफ़ेद पृष्ठभूमि जुड़ने के बाद PNG बनाने पर गुलाबी पिक्सेल बचेंगे। पुरानी पारदर्शिता वापस नहीं मिलेगी।"
          }
        ]
      },
      {
        "heading": {
          "en": "Can the same file work on both themes?",
          "hi": "क्या एक फ़ाइल दोनों थीम पर चलेगी?"
        },
        "paragraphs": [
          {
            "en": "Keep a transparent PNG for variable surfaces. If a white halo remains on dark backgrounds, it may already be baked into the source. Re-export from the layered original and test on both surfaces before using the icon across a site.",
            "hi": "बदलती पृष्ठभूमि के लिए पारदर्शी PNG रखें। गहरे रंग पर सफ़ेद घेरा बना रहे तो वह मूल में जुड़ा हो सकता है। परतों वाली मूल फ़ाइल से फिर निकालें और वेबसाइट पर लगाने से पहले दोनों रंगों पर जाँचें।"
          }
        ]
      }
    ],
    "toolSlugs": [
      "png-to-jpg",
      "white-background",
      "universal-image-converter"
    ]
  }
];
