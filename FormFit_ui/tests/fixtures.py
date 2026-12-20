"""Create only generated media. Requires Pillow and PyMuPDF in a QA environment."""
from pathlib import Path
from secrets import token_urlsafe
from PIL import Image, ImageDraw, TiffImagePlugin
import pymupdf

out = Path(__file__).resolve().parents[1] / 'test-results' / 'fixtures'
out.mkdir(parents=True, exist_ok=True)
image = Image.new('RGB', (1920, 1080), '#1549b0')
draw = ImageDraw.Draw(image)
draw.rectangle((960, 0, 1919, 539), fill='#d51b38')
draw.rectangle((0, 540, 959, 1079), fill='#27a045')
draw.rectangle((960, 540, 1919, 1079), fill='#ffe487')
for x in range(0, 1920, 48):
    draw.line((x, 300, 1920-x, 750), fill='white', width=2)
image.save(out / 'landscape.jpg', quality=94)
try:
    from pillow_heif import register_heif_opener
except ImportError:
    print('HEIC generation unavailable. Install pillow-heif in the QA environment.')
else:
    register_heif_opener()
    image.resize((320, 180)).save(out / 'sample.heic', format='HEIF')
for name, size in [('portrait.jpeg', (350,450)), ('square.png', (400,400)),
                   ('small.jpg',(32,20)), ('tiny.png',(1,1)), ('large.jpg',(4096,3072)),
                   ('pattern.webp',(320,180)), ('pattern.avif',(320,180))]:
    image.resize(size).save(out / name)
exif = Image.Exif()
exif[274] = 6
fraction = TiffImagePlugin.IFDRational
exif[34853] = {1:'N', 2:(fraction(0),)*3, 3:'E', 4:(fraction(0),)*3}
image.resize((120,80)).save(out / 'oriented.jpg', exif=exif)
# Cartoon silhouettes with known foreground and background pixels.
for variant in ['plain','pair','complex','low','large']:
    scene = Image.new('RGB',(320,400),'#16814b')
    pen = ImageDraw.Draw(scene)
    if variant == 'complex':
        for x in range(0,320,16):
            pen.rectangle((x,0,x+15,399),fill=['#153153','#e98821','#518c27','#891538'][x//16%4])
    for cx in ([82,238] if variant=='pair' else [160]):
        pen.ellipse((cx-57,43,cx+57,194),fill='#211b25')
        pen.rectangle((cx-55,121,cx+55,260),fill='#211b25')
        pen.line((cx-56,142,cx-68,276),fill='#211b25',width=2)
        pen.ellipse((cx-44,84,cx+44,200),fill='#ecad80')
        pen.ellipse((cx-20,117,cx-16,122),fill='#211b25')
        pen.rectangle((cx-64,246,cx+64,399),fill='#ffffff')
        pen.rectangle((cx+8,246,cx+64,399),fill='#171733')
        pen.ellipse((cx-24,290,cx-16,298),fill='#16814b')
    if variant=='plain':
        scene.save(out/'subject.jpeg',quality=96,subsampling=0)
    if variant=='low':
        scene=scene.resize((32,40))
    if variant=='large':
        scene=scene.resize((1600,2000))
    scene.save(out/('subject-'+variant+'.png'))
for color, bg in [('blue', (0,0,0,0)), ('black','white')]:
    signature = Image.new('RGBA', (360,120), bg)
    ImageDraw.Draw(signature).line([(16,88),(67,29),(144,76),(241,35),(336,68)], fill=color, width=4)
    signature.save(out / f'{color}.png')
(out / 'empty.png').write_bytes(b'')
(out / 'broken.jpg').write_bytes(bytes.fromhex('ffd8ff'))
(out / 'wrong.jpg').write_bytes((out / 'square.png').read_bytes())
(out / 'unsupported.txt').write_text('Synthetic QA fixture')
(out / 'broken.pdf').write_bytes(b'%PDF-1.7\ninvalid')
(out / 'shape.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" width="60" height="40"><rect width="60" height="40" fill="#2468ab"/></svg>')
for kind, count in [('single',1),('mixed',3),('scan',2),('locked',1),('fields',1),('large',201)]:
    with pymupdf.open() as pdf:
        for i in range(count):
            page = pdf.new_page(width=240 if i%2 else 160, height=160 if i%2 else 240)
            if kind == 'scan':
                page.insert_image(page.rect, filename=str(out/'landscape.jpg'))
            else:
                page.insert_text((12,24), f'Synthetic page {i+1}')
            if kind == 'fields':
                widget = pymupdf.Widget()
                widget.field_name = 'Example'
                widget.field_type = pymupdf.PDF_WIDGET_TYPE_TEXT
                widget.rect = pymupdf.Rect(12,48,130,80)
                page.add_widget(widget)
        opts = dict(encryption=pymupdf.PDF_ENCRYPT_AES_256, owner_pw=token_urlsafe(18), user_pw=token_urlsafe(18)) if kind == 'locked' else {}
        pdf.save(out / f'{kind}.pdf', **opts)
print('Generated synthetic images and documents in', out)
