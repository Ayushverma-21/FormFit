export const studioTools = [
  {
    slug: 'bulk-image-resizer', icon: 'Layers',
    en: ['Bulk Image Resizer', 'Resize up to 20 images by width or percentage, keep proportions and download a ZIP.'],
    hi: ['बल्क इमेज रिसाइज़र', 'चौड़ाई या प्रतिशत से 20 इमेज तक का आकार बदलें और ZIP डाउनलोड करें।'],
  },
  {
    slug: 'image-enlarger', icon: 'ZoomIn',
    en: ['Image Enlarger', 'Enlarge a photo by up to 400% with smooth browser scaling.'],
    hi: ['इमेज बड़ी करें', 'ब्राउज़र में फ़ोटो का आकार 400% तक बढ़ाएँ।'],
  },
  {
    slug: 'color-picker', icon: 'Pipette',
    en: ['Image Color Picker', 'Sample pixels, copy HEX and RGB values, and compare color contrast.'],
    hi: ['इमेज कलर पिकर', 'पिक्सेल चुनें, HEX और RGB कॉपी करें और रंगों का कंट्रास्ट देखें।'],
  },
  {
    slug: 'collage-maker', icon: 'LayoutDashboard',
    en: ['Collage Maker', 'Combine 2–9 photos in a grid with custom spacing and background.'],
    hi: ['कोलाज मेकर', '2–9 फ़ोटो को अपनी पसंद के अंतर और पृष्ठभूमि के साथ ग्रिड में जोड़ें।'],
  },
  {
    slug: 'meme-generator', icon: 'MessageSquare',
    en: ['Meme Generator', 'Add outlined top and bottom captions to your photo.'],
    hi: ['मीम जनरेटर', 'फ़ोटो के ऊपर और नीचे आउटलाइन वाला टेक्स्ट लगाएँ।'],
  },
  {
    slug: 'svg-converter', icon: 'ArrowRightLeft',
    en: ['SVG Converter', 'Convert simple static SVG shapes and paths to PNG, JPG or WebP.'],
    hi: ['SVG कन्वर्टर', 'सरल स्थिर SVG आकृतियों और पाथ को PNG, JPG या WebP में बदलें।'],
  },
  {
    slug: 'png-to-svg', icon: 'Image',
    en: ['PNG to SVG', 'Turn PNG pixel art into SVG paths at up to 256 pixels per side.'],
    hi: ['PNG से SVG', 'PNG पिक्सेल आर्ट को अधिकतम 256 पिक्सेल प्रति भुजा पर SVG पाथ में बदलें।'],
  },
  {
    slug: 'white-background', icon: 'SlidersHorizontal',
    en: ['White Background', 'Replace a plain background or use an existing transparent cutout. Refine edges with the brush.'],
    hi: ['सफ़ेद पृष्ठभूमि', 'सादी या पारदर्शी पृष्ठभूमि बदलें। किनारे सुधारने के लिए ब्रश इस्तेमाल करें।'],
  },
];

export const studioCopy = lang => Object.fromEntries(studioTools.map(tool => [tool.slug, tool[lang]]));
