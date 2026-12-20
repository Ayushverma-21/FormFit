import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { GlobalFonts } from '@napi-rs/canvas';

// Each Node test process needs a font even on runners without system fonts.
const boldSans = fileURLToPath(import.meta.resolve('pdfjs-dist/standard_fonts/LiberationSans-Bold.ttf'));
assert.ok(GlobalFonts.registerFromPath(boldSans, 'Arial'), 'Failed to register watermark font');
