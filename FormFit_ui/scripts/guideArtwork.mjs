import { createCanvas, loadImage } from '@napi-rs/canvas';
import { writeFileSync } from 'node:fs';
import { articles } from '../src/features/foundation/content/articlesContent.js';

// Diagram coordinates are in a 960 by 540 artboard. Only local geometry and system type.
const ink = '#142943', paper = '#fffdf5', coral = '#f36b46', sun = '#ffcf64', aqua = '#4ec7b6', sky = '#90cbef', blue = '#365eca';
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const box = (x,y,w,h,c,r=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const dot = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const line = (d,c=ink,w=5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const label = (x,y,t,size=40,c=ink) => `<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-family="Arial, sans-serif" font-weight="700">${t}</text>`;
const at = (x,y,s,body,angle=0) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${body}</g>`;
const outline = (x,y,w,h,c=ink) => line(`M${x} ${y}h${w}v${h}h-${w}Z`,c);
const sheet = (w,h) => box(10,14,w,h,'#12243628',6)+box(0,0,w,h,paper,6);
const rules = (w,n) => repeat(n,i=>box(0,22*i,i%3===2?w*.68:w,8,'#b7c4cc',3));
const photo = box(0,0,320,220,sky)+dot(230,66,38,sun)+
  '<path fill="#367590" d="M0 146L94 57 150 111 179 89 320 180V220H0Z"/><path fill="#fffdf5" d="M62 87L94 57 125 87 98 76 88 85 81 77Z"/><path fill="#205057" d="M0 111Q80 190 205 145L320 97V220H0Z"/><path fill="#66c9b9" d="M0 177H320V220H0Z"/><path fill="#152b47" d="M0 137L100 220H0Z M320 147L167 220H320Z"/>'+
  line('M119 189h76m-66 14h32',paper,4);
const print = sheet(352,258)+at(16,16,1,photo);
const pen = line('M0 102Q130 -45 95 54T42 105Q32 85 99 82T162 49C196 -29 205 6 159 88Q133 135 201 69Q223 41 212 83T264 62Q270 95 350 52M26 132Q169 103 355 102',blue,8);
const portrait = box(0,0,180,220,sky)+dot(90,83,48,ink)+'<path fill="#142943" d="M12 220Q12 142 90 142T168 220Z"/>';
const camera = box(0,0,280,284,ink,24)+at(50,32,1,portrait)+line('M19 72V20h54M208 20h52v52M19 212v52h54M260 212v52h-52',aqua,7)+dot(140,18,7,coral);
const signature = sheet(460,214)+at(49,30,1,pen)+line('M30 181H430','#aebdcc',3);
const arrow = line('M0 0h92M61 -31L92 0 61 31',coral,12);
const page = (t,c=blue) => sheet(225,300)+box(20,22,78,58,c,4)+label(32,64,t,36,paper)+at(20,104,1,rules(182,4))+box(20,206,180,66,'#e1e7eb');
const ruler = w => box(0,0,w,75,sun)+repeat(Math.floor(w/12),i=>box(12*i,0,2,i%5?20:45,ink));
const check = (x,y) => dot(x,y,31,aqua)+line(`M${x-14} ${y}l10 10 20 -22`,ink,7);
const browser = sheet(660,366)+box(0,0,660,51,ink,5)+[coral,sun,aqua].map((c,i)=>dot(30+i*26,25,7,c)).join('');
const square = line('M0 0H300V300H0Z',paper,6)+[[0,0],[0,300],[300,0],[300,300]].map(([x,y])=>box(x-10,y-10,20,20,sun)).join('');
const palettes = { navy:'#172e4b', linen:'#eee9dc', ocean:'#16565b', chalk:'#dbe6e9', plum:'#493556', clay:'#b94530' };
const scenes = {
  'install-and-work-offline':['navy',box(238,80,557,325,sky,20)+box(442,405,146,38,aqua)+box(374,440,280,16,paper)+box(145,155,186,310,ink,30)+box(156,171,164,270,aqua,22)+line('M240 236v120m-49-47 49 47 49-47M526 137v184m-80-80 80 80 80-80',ink,20)],
  'scan-to-pdf':['ocean',at(325,60,1,sheet(310,395)+at(30,64,1,rules(246,12)),5)+line('M248 138V54h84m279 0h84v84M248 396v84h84m279 0h84v-84',sun,14)+box(201,245,538,9,coral)],
  'portrait-edges':['plum',box(194,47,572,446,'url(#check)',20)+at(300,50,2,portrait)+box(480,47,286,446,'#365eca58')+line('M480 30v480',sun,9)+dot(480,270,22,sun)],
  'ocr-proofreading':['linen',at(218,65,1,sheet(415,395)+at(40,52,1,rules(330,13)))+line('M635 301l136 131',ink,52)+dot(559,225,135,ink)+dot(559,225,118,aqua)+label(473,250,'Aa',93)],
  'short-video-export':['navy',repeat(3,i=>at(74+276*i,133,.8,photo))+line('M79 381h792',sky,11)+line('M264 381h404',sun,24)+box(250,340,26,82,coral)+box(660,340,26,82,coral)],

  'compress-image-to-exact-kb': ['navy', at(98,109,1.2,print,-4)+at(431,265,1,arrow)+label(563,280,'50',134,paper)+label(719,278,'KB',52,sun)+box(568,326,260,18,'#617893',9)+box(568,326,211,18,aqua,9)+line('M788 302v65',sun,6)],
  'exam-photo-signature-checklist': ['linen',at(389,48,1,sheet(365,435)+at(40,48,1,rules(260,2))+repeat(3,i=>check(59,142+i*70)+box(112,134+i*70,186,12,ink))+at(62,321,.7,pen),5)+at(165,123,1.25,sheet(212,252)+at(16,16,1,portrait),-8)],
  'merge-split-organize-pdf': ['ocean',repeat(3,i=>at(93+101*i,130-i*26,.93,page('0'+(i+1),[blue,coral,ink][i]),-7+i*5))+at(523,263,.8,arrow)+at(654,104,1.1,page('03',coral)+box(-22,117,260,84,coral,4)+label(43,178,'PDF',55,paper))],
  'pdf-to-jpg-and-images-to-pdf': ['chalk',at(111,79,1.18,page('01')+box(-22,114,240,84,coral)+label(33,175,'PDF',56,paper),-4)+at(415,227,.95,arrow)+at(503,309,.95,arrow,180)+at(580,130,.91,print+label(104,321,'JPG',52),5)],
  'heic-to-jpg-iphone-photos': ['plum',at(184,73,1,box(0,0,253,422,ink,39)+box(12,13,229,393,paper,30)+box(75,25,106,21,ink,12)+at(20,98,.66,photo)+label(55,323,'HEIC',55),-7)+at(470,276,.85,arrow)+at(610,110,.84,print+label(113,343,'JPG',58,paper),9)],
  'browser-local-file-processing': ['ocean',at(150,82,1,browser+at(48,94,.75,print)+line('M377 202v-36a67 67 0 0 1 134 0v36',ink,21)+box(340,185,206,137,sun,14)+dot(443,240,20,ink)+box(435,240,16,44,ink))],
  'batch-compression-checklist': ['chalk',repeat(3,i=>at(81+i*276,108+i*22,.7,print+box(0,301,352,27,'#b4c4d0',8)+box(0,301,[193,320,246][i],27,[blue,coral,blue][i],8)+label(0,403,['32 KB','71 KB','45 KB'][i],50)))],
  'jpeg-artifacts': ['linen',box(100,97,340,340,paper)+box(520,97,340,340,paper)+line('M143 393L397 139',ink,48)+repeat(10,i=>repeat(3,j=>box(537+30*i,382-30*i+(j-1)*30,30,30,j===1?ink:i%2?'#94a8bf':'#c9d5e1')))+box(520,97,340,340,'url(#mesh)')+at(452,271,.6,arrow)],
  'crop-without-stretching': ['navy',at(191,66,1.84,photo)+box(191,66,104,405,'#10213899')+box(595,66,185,405,'#10213899')+at(295,119,1,square)+line('M395 119v300m100 0V119M295 219h300m0 100H295',paper,2)],
  'signature-scan': ['linen',at(119,99,1.55,signature)+outline(161,127,638,284,ink)+line('M127 127h74m-40 -40v80M760 411h80m-41 -40v80',coral,9)],
  'choose-image-format': ['navy',at(66,148,.75,print)+box(360,148,244,193,paper)+at(383,199,.54,pen)+box(634,148,258,193,'url(#check)')+dot(765,245,71,coral)+['JPG','PNG','WebP'].map((t,i)=>label(136+280*i,421,t,49,paper)).join('')],
  'transparent-background': ['chalk',repeat(3,i=>box(65+i*285,134,260,260,['url(#check)',paper,ink][i])+dot(195+i*285,264,99,'#f5754580')+dot(195+i*285,264,64,coral))],
  'passport-print-scale': ['ocean',at(167,47,1,sheet(592,438)+repeat(8,i=>at(44+i%4*129,35+Math.floor(i/4)*189,.63,portrait))+line('M20 201h546M160 12v376M290 12v376M418 12v376',ink,2),-4)+at(337,377,1,ruler(520),6)],
  'ssc-cgl-live-photo': ['chalk',at(94,132,1,camera)+at(450,175,.93,signature)+label(455,133,'3 : 1',57)+line('M450 405h428m0 -13v26M450 392v26',ink)],
  'rrb-ntpc-signature': ['navy',at(182,114,1,sheet(596,323)+outline(32,32,532,259,ink)+at(71,68,1.25,pen))+label(407,88,'35 mm',42,paper)+at(149,343,1,label(0,0,'20 mm',42,paper),-90)+at(338,406,1,ruler(513),4)],
  'ibps-po-two-photos': ['linen',at(165,83,1.1,sheet(216,256)+at(18,18,1,portrait),-5)+at(504,60,1,camera,5)+at(297,333,.79,signature,-3)],
  'application-upload-errors': ['navy',at(150,83,1,browser+['JPG','px','KB'].map((t,i)=>label(62,135+i*89,t,40)+box(187,114+i*89,298,13,'#beccd4',6)+(i<2?check(569,120+i*89):dot(569,297,32,coral)+label(561,313,'!',45,paper))).join(''))],
  'pdf-size-triage': ['clay',at(156,72,1,sheet(322,394)+at(18,21,.89,photo)+at(24,246,1,rules(265,6)),-4)+line('M495 153h105m-105 184h105',paper)+box(607,100,176,105,ink)+box(607,315,61,46,sun)+label(620,169,'JPG',48,paper)+label(690,355,'Aa',46,paper)],
  'scan-pages-in-order': ['chalk',repeat(4,i=>at(70+i*211,i===2?220:153,.76,page('0'+(i+1),i===2?coral:ink),i===2?-22:0))+line('M490 175q32 -114 156 -60l-20 -49m20 49l-54 15',coral,10)],
  'word-pdf-layout': ['linen',at(122,78,1.24,page('W')+at(20,207,1,rules(181,3)))+at(435,275,.9,arrow)+at(562,78,1.24,page('01',coral)+box(19,198,187,89,paper)+at(20,195,1,rules(137,5))+box(95,22,108,58,coral)+label(100,63,'PDF',35,paper))],
  'exif-location-check': ['plum',at(101,131,1.18,print,-6)+at(491,137,1,sheet(357,300)+label(31,72,'EXIF',52)+label(31,145,'GPS',38,blue)+at(31,183,1,rules(278,4)),5)+dot(399,199,60,coral)+'<path fill="#f36b46" d="M345 225L399 305 453 225Z"/>'+dot(399,199,23,paper)],
  'safe-screenshot': ['ocean',at(150,83,1,browser+at(50,87,1,rules(450,3))+box(44,170,560,91,'#ffe2cc')+label(70,236,'!',62,coral)+at(123,198,1,rules(385,2))+outline(32,157,584,115,coral)+box(48,300,322,27,ink,4))],
  'pixels-and-dpi': ['navy',at(185,68,1.83,photo)+box(185,68,586,403,'url(#mesh)')+at(185,394,1,ruler(586))+label(367,357,'600 px',64,paper)],
  'kb-kib-upload-limits': ['linen',label(82,213,'kB',58)+label(82,359,'KiB',58)+box(217,150,625,86,blue,6)+box(217,296,640,86,ink,6)+label(258,212,'100 000',56,paper)+label(258,358,'102 400',56,paper)+line('M842 103v318',coral,6)],
};

for (const {slug} of articles) {
  if(process.argv.length>2&&!process.argv.slice(2).includes(slug))continue
  const [tone, drawing] = scenes[slug];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540" stroke-linejoin="round">
<defs>
<pattern id="mesh" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M0 30V0H30" stroke="#6989a4" stroke-width="2" fill="none"/></pattern>
<pattern id="check" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#fff"/><path fill="#cad4dc" d="M0 0h20v20H0zM20 20h20v20H20z"/></pattern>
</defs>
${box(0,0,960,540,palettes[tone])}<g opacity=".16">${box(0,0,960,540,'url(#mesh)')}</g>
${drawing}
</svg>\n`;
  // Explicit opacity also works in rasterizers without eight-digit colour support.
  const source = svg.replace(/fill="(#[a-f0-9]{6})([a-f0-9]{2})"/g,
    (_, color, alpha) => 'fill="' + color + '" fill-opacity="' + (parseInt(alpha, 16) / 255).toFixed(2) + '"');
  const path = 'public/guides/' + slug;
  writeFileSync(path + '.svg', source);
  const preview = createCanvas(960, 540);
  preview.getContext('2d').drawImage(await loadImage(Buffer.from(source)), 0, 0);
  writeFileSync(path + '.jpg', preview.toBuffer('image/jpeg', 87));
}
