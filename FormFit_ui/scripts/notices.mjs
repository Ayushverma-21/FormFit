import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const { packages } = JSON.parse(readFileSync('package-lock.json', 'utf8'));
const notices = [
  'FormFit third-party notices',
  'GSAP Standard License https://gsap.com/standard-license/',
  'HEIC conversion uses heic2any including libheif and libde265. See their LGPL terms and source:',
  'https://github.com/strukturag/libheif',
  'https://github.com/strukturag/libde265',
  'https://github.com/alexcorvi/heic2any',
];

for (const [dir, pkg] of Object.entries(packages)) {
  if (!dir || pkg.dev || !existsSync(dir)) continue;
  const name = dir.split('node_modules/').pop();
  notices.push('', name + ' ' + pkg.version + ' — ' + (pkg.license || 'See package'));
  for (const file of readdirSync(dir, { withFileTypes: true })) {
    if (file.isFile() && /^(license|licence|notice|copying)(\.|$)/i.test(file.name)) {
      notices.push(readFileSync(dir + '/' + file.name, 'utf8'));
    }
  }
}
writeFileSync('dist/third-party-notices.txt', notices.join('\n'));
