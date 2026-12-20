// Keep PDF.js fallback fonts and their licenses local, including offline development.
import { cp } from 'node:fs/promises';
await cp('node_modules/pdfjs-dist/standard_fonts', 'public/pdf-standard-fonts', { recursive: true });
