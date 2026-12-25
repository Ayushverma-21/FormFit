export default [
  {
    "slug": "passport-print-scale",
    "category": "education",
    "icon": "BookOpen",
    "published": "2026-12-25",
    "updated": "2026-12-25",
    "title": {
      "en": "Print passport photos at the intended size",
      "hi": "पासपोर्ट फ़ोटो सही माप पर प्रिंट करें"
    },
    "excerpt": {
      "en": "A correctly sized digital portrait can still print too small. Trace the change from crop ratio to paper feed.",
      "hi": "सही डिजिटल फ़ोटो भी कागज़ पर छोटी निकल सकती है। क्रॉप से प्रिंटर तक हर माप जाँचें।"
    },
    "alt": {
      "en": "Photo sheet with trim marks and a millimetre scale",
      "hi": "कटाई के निशान और मिलीमीटर पैमाने वाली फ़ोटो शीट"
    },
    "sections": [
      {
        "heading": {
          "en": "Separate framing from paper size",
          "hi": "फ़्रेम और कागज़ का माप अलग रखें"
        },
        "paragraphs": [
          {
            "en": "Check the issuing authority’s current portrait, background and head placement instructions. A passport-style crop alone cannot establish compliance. Match the ratio first. For a practice print of 30 × 40 mm the ratio is 3:4. This is a calibration example, not a passport specification.",
            "hi": "जारीकर्ता के मौजूदा फ़ोटो, पृष्ठभूमि और सिर की स्थिति वाले निर्देश पढ़ें। केवल पासपोर्ट क्रॉप पर्याप्त नहीं है। पहले अनुपात मिलाएँ। अभ्यास में 30 × 40 मिमी का अनुपात 3:4 है। यह प्रिंटर जाँच का उदाहरण है, पासपोर्ट का नियम नहीं।"
          }
        ]
      },
      {
        "heading": {
          "en": "Make one test sheet",
          "hi": "पहले एक परीक्षण शीट बनाएँ"
        },
        "paragraphs": [
          {
            "en": "Choose the sheet matching the paper actually loaded. Place the portrait, export the sheet and print one copy at actual size. Turn off fit-to-page and borderless enlargement. Measure between opposite trim lines with a ruler before cutting.",
            "hi": "प्रिंटर में रखे कागज़ की शीट चुनें। फ़ोटो लगाकर शीट निकालें और वास्तविक आकार पर एक प्रिंट लें। पेज में फिट करने और बॉर्डरलेस विस्तार के विकल्प बंद करें। काटने से पहले विपरीत निशानों के बीच दूरी नापें।"
          }
        ]
      },
      {
        "heading": {
          "en": "Separate scale errors from alignment errors",
          "hi": "स्केल और संरेखण की गलती अलग करें"
        },
        "paragraphs": [
          {
            "en": "Measure the same edge at the top left and bottom right of the sheet. Equal dimensions with a missing outer border suggest a placement or printable-area problem. If width and height change by different percentages, check for a stretched source image and confirm the paper setting before spending more photo paper.",
            "hi": "शीट के ऊपर बाएँ और नीचे दाएँ एक ही भुजा नापें। माप बराबर हो पर किनारा गायब हो तो प्रिंट क्षेत्र या स्थिति जाँचें। चौड़ाई और ऊँचाई अलग प्रतिशत से बदलें तो मूल फ़ोटो का खिंचाव और कागज़ की सेटिंग फिर देखें।"
          }
        ]
      },
      {
        "heading": {
          "en": "Why is every copy a little short?",
          "hi": "हर प्रति थोड़ी छोटी क्यों है?"
        },
        "paragraphs": [
          {
            "en": "A 40 mm edge printed at 38 mm suggests 95% scaling. Check the PDF viewer and printer driver for separate scaling controls. If margins clip the last row, reduce the number of copies and remeasure instead of shrinking the sheet.",
            "hi": "40 मिमी की जगह 38 मिमी मिलना 95% स्केल का संकेत है। PDF व्यूअर और प्रिंटर दोनों के स्केल देखें। अंतिम पंक्ति कटे तो शीट छोटी करने की जगह प्रतियाँ घटाकर फिर नापें।"
          }
        ]
      }
    ],
    "toolSlugs": [
      "passport-photo-maker",
      "passport-photo-print-sheet",
      "photo-resizer"
    ]
  },
  {
    "slug": "pixels-and-dpi",
    "category": "education",
    "icon": "BookOpen",
    "published": "2026-12-25",
    "updated": "2026-12-25",
    "title": {
      "en": "Pixels, inches and DPI: calculate a print size",
      "hi": "पिक्सेल, इंच और DPI से प्रिंट का माप निकालें"
    },
    "excerpt": {
      "en": "A resolution tag can change the suggested print width without adding a single pixel. Use the dimensions to check the arithmetic.",
      "hi": "रिज़ॉल्यूशन टैग एक पिक्सेल जोड़े बिना प्रिंट की सुझाई चौड़ाई बदल सकता है। आयामों से गणना जाँचें।"
    },
    "alt": {
      "en": "A pixel grid measured against a two-inch ruler",
      "hi": "दो इंच के पैमाने पर पिक्सेल का ग्रिड"
    },
    "sections": [
      {
        "heading": {
          "en": "Use the correct unit",
          "hi": "सही इकाई चुनें"
        },
        "paragraphs": [
          {
            "en": "Pixels count samples in the image. Pixels per inch describe how densely you place them on paper. Printer dots per inch describe marks a device can make. Dialogs often label image density as DPI. Before changing a setting, check whether the form asks for pixel dimensions or a physical print.",
            "hi": "पिक्सेल तस्वीर के नमूने गिनते हैं। पिक्सेल प्रति इंच कागज़ पर उनका घनत्व बताता है। प्रिंटर के डॉट प्रति इंच मशीन के निशान बताते हैं। कई ऐप इमेज घनत्व को DPI कहते हैं। पहले देखें कि फ़ॉर्म पिक्सेल माँगता है या प्रिंट का माप।"
          }
        ]
      },
      {
        "heading": {
          "en": "Work backwards from paper",
          "hi": "कागज़ से गणना शुरू करें"
        },
        "paragraphs": [
          {
            "en": "Divide millimetres by 25.4 to get inches, then multiply by the desired pixels per inch. For a 50.8 mm illustration printed at 300 PPI the calculation is 50.8 ÷ 25.4 × 300 = 600 pixels. Calculate the height independently and round at the end.",
            "hi": "मिलीमीटर को 25.4 से भाग देकर इंच निकालें और प्रति इंच पिक्सेल से गुणा करें। 50.8 मिमी चित्र के लिए 300 PPI पर गणना 50.8 ÷ 25.4 × 300 = 600 पिक्सेल है। ऊँचाई अलग निकालें और अंत में पूर्णांक लें।"
          }
        ]
      },
      {
        "heading": {
          "en": "Check both axes before resampling",
          "hi": "रिसैंपल से पहले दोनों भुजाएँ जाँचें"
        },
        "paragraphs": [
          {
            "en": "A 600 × 400 image naturally fills a 3 × 2 inch area at 200 PPI. A square two-inch placement at that density needs only 400 × 400 pixels. Crop the width if the composition permits it. Forcing all 600 pixels into that width while leaving height unchanged makes circles look oval.",
            "hi": "600 × 400 इमेज 200 PPI पर 3 × 2 इंच भरती है। उसी घनत्व पर दो इंच के वर्ग में 400 × 400 पिक्सेल चाहिए। रचना अनुमति दे तो चौड़ाई काटें। ऊँचाई समान रखकर सभी 600 पिक्सेल दबाने से गोले अंडाकार दिखेंगे।"
          }
        ]
      },
      {
        "heading": {
          "en": "Will changing the tag improve detail?",
          "hi": "क्या टैग बदलने से विवरण सुधरेगा?"
        },
        "paragraphs": [
          {
            "en": "A 600 pixel edge spans four inches at 150 PPI or two at 300 PPI. Both use the same samples. If the print looks soft, use a higher resolution original and measure a test print with automatic scaling disabled.",
            "hi": "600 पिक्सेल की भुजा 150 PPI पर चार और 300 PPI पर दो इंच की होगी। दोनों में समान नमूने हैं। प्रिंट धुँधला हो तो अधिक रिज़ॉल्यूशन वाला मूल लें और ऑटो स्केल बंद करके नमूना नापें।"
          }
        ]
      }
    ],
    "toolSlugs": [
      "photo-resizer",
      "image-enlarger",
      "passport-photo-print-sheet"
    ]
  },
  {
    "slug": "kb-kib-upload-limits",
    "category": "education",
    "icon": "BookOpen",
    "published": "2026-12-25",
    "updated": "2026-12-25",
    "title": {
      "en": "Why two file managers disagree about KB",
      "hi": "दो फ़ाइल मैनेजर अलग KB क्यों दिखाते हैं"
    },
    "excerpt": {
      "en": "Rounding and different units explain why a file marked 100 KB can be just over a strict byte limit.",
      "hi": "अलग इकाइयों और पूर्णांकन के कारण 100 KB दिखने वाली फ़ाइल भी तय बाइट सीमा पार कर सकती है।"
    },
    "alt": {
      "en": "Two aligned byte scales ending at 100000 and 102400",
      "hi": "100000 और 102400 पर समाप्त दो बाइट पैमाने"
    },
    "sections": [
      {
        "heading": {
          "en": "Read the raw count",
          "hi": "मूल बाइट संख्या देखें"
        },
        "paragraphs": [
          {
            "en": "Open file properties and find the exact number of bytes. Ignore size on disk, which includes storage allocation. A decimal kilobyte is 1,000 bytes. A binary kibibyte is 1,024 bytes. Some interfaces use the same KB label for both conventions and round the number they show.",
            "hi": "फ़ाइल के गुणों में सही बाइट गिनती देखें। डिस्क पर आकार में आवंटित जगह भी जुड़ती है इसलिए उसे छोड़ें। दशमलव किलोबाइट 1,000 बाइट और बाइनरी किबिबाइट 1,024 बाइट है। कुछ ऐप दोनों को KB लिखकर संख्या गोल कर देते हैं।"
          }
        ]
      },
      {
        "heading": {
          "en": "Test the boundary with an example",
          "hi": "उदाहरण से सीमा समझें"
        },
        "paragraphs": [
          {
            "en": "Consider a 101,000 byte file. Divide by 1,024 and the result is about 98.63 KiB. Divide by 1,000 and it is 101 kB. A portal enforcing a 100,000 byte ceiling would reject that file even though the first display looks safe.",
            "hi": "101,000 बाइट की फ़ाइल को 1,024 से भाग दें तो लगभग 98.63 KiB मिलता है। 1,000 से भाग दें तो 101 kB है। 100,000 बाइट की सीमा पर पहली संख्या ठीक लगने के बावजूद फ़ाइल अस्वीकार होगी।"
          }
        ]
      },
      {
        "heading": {
          "en": "Watch for a minimum as well",
          "hi": "न्यूनतम पर भी ध्यान दें"
        },
        "paragraphs": [
          {
            "en": "For an illustrative 20–100 KB range, the more conservative lower bound is 20 × 1,024 = 20,480 bytes. The conservative upper bound is 100 × 1,000 = 100,000 bytes. Aim inside those bounds when the definition is unclear. A published exact byte range always overrides this example.",
            "hi": "उदाहरण में 20–100 KB की सीमा हो तो सुरक्षित निचला मान 20 × 1,024 = 20,480 बाइट और ऊपरी मान 100 × 1,000 = 100,000 बाइट है। परिभाषा स्पष्ट न हो तो इनके बीच रहें। प्रकाशित वास्तविक बाइट सीमा को हमेशा प्राथमिकता दें।"
          }
        ]
      },
      {
        "heading": {
          "en": "How much room should I leave?",
          "hi": "कितनी गुंजाइश रखें?"
        },
        "paragraphs": [
          {
            "en": "Use the published byte count if provided. Otherwise choose an output slightly below the stricter maximum while respecting any minimum. Reopen the final download to verify the count after conversion. If it still fails, inspect the format and pixel rules before compressing again.",
            "hi": "दी गई बाइट सीमा को प्राथमिकता दें। वरना न्यूनतम का ध्यान रखकर सख़्त अधिकतम से थोड़ा कम चुनें। फ़ॉर्मेट बदलने के बाद डाउनलोड फिर खोलकर गिनती जाँचें। असफल होने पर दोबारा कंप्रेस करने से पहले फ़ॉर्मेट और पिक्सेल जाँचें।"
          }
        ]
      }
    ],
    "toolSlugs": [
      "compress-image-to-kb",
      "image-compressor",
      "pdf-compressor"
    ]
  }
];
