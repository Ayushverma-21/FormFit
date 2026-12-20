"""Check emitted files independently of pdf-lib, PDF.js and the JS canvas."""
from pathlib import Path
from zipfile import ZipFile
from json import loads
from PIL import Image, ImageOps
import pymupdf as pdf

root = Path(__file__).resolve().parents[1] / 'test-results'
out = root / 'tool-audit'
a4, a5 = (595.28,841.89), (419.53,595.28)
layouts = {
    'letter': (['portrait.jpeg'],[(792,612)],36,.75),
    'auto': (['landscape.jpg','portrait.jpeg','portrait.jpeg'],[a4[::-1],a4,a4],24,1),
    'original': (['oriented.jpg','blue.png'],[(80,120),(360,120)],0,1),
    'a4': (['large.jpg'],[a4],24,1),
    'a5': (['small.jpg'],[a5[::-1]],24,1),
    'jpg-to-pdf-0': (['oriented.jpg','portrait.jpeg'],[a5,a5],24,1),
    'unicode-0': (['portrait.jpeg'],[a4],24,1),
    'png-to-pdf-0': (['square.png'],[a4],24,1),
}
sequence = {
    'merge-pdf-0':'1231','organize-pdf-0':'312','remove-pdf-pages-0':'13',
    'extract-pdf-pages-0':'21','split-pdf-0':'1','split-pdf-1':'2','split-pdf-2':'3',
    'rotate-pdf-0':'123','pdf-compressor-0':'123','add-page-numbers-0':'123','pdf-watermark-0':'123',
}

def close(actual,expected):
    assert len(actual)==len(expected) and all(abs(a-b)<.1 for a,b in zip(actual,expected)),(key,actual,expected)

def render(page):
    pix=page.get_pixmap()
    img=Image.frombytes('RGB',(pix.width,pix.height),pix.samples)
    assert min(img.convert('L').getextrema())<200,key
    return img

def check_layout(page,name,dims,margin,scale):
    close(tuple(page.rect)[2:],dims)
    source=ImageOps.exif_transpose(Image.open(root/'fixtures'/name)).convert('RGB')
    w,h=source.size
    pw,ph=dims
    k=min((pw-2*margin)/w,(ph-2*margin)/h)*scale
    x,y=(pw-w*k)/2,(ph-h*k)/2
    info,=page.get_image_info()
    close(info['bbox'],(x,y,pw-x,ph-y))
    assert (info['width'],info['height'])==(w,h)
    img=render(page)
    if name=='blue.png':
        assert img.getpixel((0,0))==(255,255,255)
        return
    for u in (.15,.85):
        for v in (.15,.85):
            expected=source.getpixel((int(w*u),int(h*v)))
            pixel=img.getpixel((int(x+w*k*u),int(y+h*k*v)))
            assert max(abs(a-b) for a,b in zip(expected,pixel))<45,(key,pixel,expected)

special=['passport-photo-maker-2','passport-photo-print-sheet-2','word-to-pdf-0']
for key in [*layouts,*sequence,*special]:
    with pdf.open(out/(key+'.pdf')) as doc:
        assert not doc.is_repaired and not doc.needs_pass
        if key in layouts:
            names,sizes,margin,scale=layouts[key]
            assert len(doc)==len(names)
            for page,name,dims in zip(doc,names,sizes):
                check_layout(page,name,dims,margin,scale)
        elif key in sequence:
            assert len(doc)==len(sequence[key])
            for page,num in zip(doc,sequence[key]):
                render(page)
                text=page.get_text().strip()
                assert 'Synthetic page '+num in text,(key,text)
                assert page.rotation==(90 if key=='rotate-pdf-0' else 0)
                dims=(240,160) if num=='2' else (160,240)
                close(tuple(page.rect)[2:],dims[::-1] if page.rotation else dims)
                if key=='pdf-watermark-0': assert 'CONFIDENTIAL' in text
                if key=='add-page-numbers-0': assert text.splitlines()[-1]==num
        else:
            assert len(doc)==1
            close(tuple(doc[0].rect)[2:],a4)
            render(doc[0])
            if key=='word-to-pdf-0': assert 'Fixture paragraph' in doc[0].get_text()
            else: assert doc[0].get_image_info()
print(len(layouts)+len(sequence)+len(special),'PDFs verified')

images=archives=0
for row in loads((out/'flows.json').read_text(encoding='utf8')):
    slug=row['slug']
    if row.get('blocked') and slug=='heic-converter': continue
    assert row.get('ok') and row.get('rejected') and row.get('drop') and row.get('picker'),row
    if slug=='bulk-image-compressor': assert len(row['outputs'])==3
    files=[]
    for index,item in enumerate(row['outputs']):
        path=out/(slug+'-'+str(index)+Path(item['name']).suffix.lower())
        assert path.stat().st_size==item['bytes']>0
        if 'pixels' in item:
            with Image.open(path) as img:
                img.load()
                assert list(img.size)==item['pixels'] and Image.MIME[img.format]==item['type']
                if slug.startswith('pdf-to-'):
                    assert img.size==((360,240) if index==1 else (240,360))
                    assert img.convert('L').getextrema()[0]<200,slug
                images+=1
        if path.suffix=='.zip':
            with ZipFile(path) as archive:
                assert archive.testzip() is None
                assert sorted(archive.read(n) for n in archive.namelist())==sorted(files),slug
                archives+=1
        else: files.append(path.read_bytes())
print(images,'images and',archives,'ZIPs verified')

# White Background outputs from the React download and the six compositing cases.
sample=Image.open(root/'fixtures'/'subject.jpeg').convert('RGB')
for name in ['white-background-0','FFFFFF','ADD8E6','0000FF','FF0000','328ADF','alpha','subject']:
    path=out/(name+('.jpg' if name=='subject' else '.png'))
    with Image.open(path) as image:
        assert image.size==sample.size
        rgba=image.convert('RGBA')
        expected='FFFFFF' if name in ['white-background-0','subject'] else name
        fill=(0,0,0,0) if name=='alpha' else (*bytes.fromhex(expected),255)
        # Entire known background strips. Exclude the intentionally blended edges.
        for box in [(0,0,320,30),(0,0,80,400),(240,0,320,400)]:
            assert rgba.crop(box).getextrema()==tuple((v,v) for v in fill),name
        for point in [(160,143),(142,120),(195,360),(140,360),(95,244),(140,294)]:
            delta=max(abs(a-b) for a,b in zip(rgba.getpixel(point),sample.getpixel(point)))
            assert delta<=(35 if name=='subject' else 0),(name,point,delta)
with pdf.open(out/'prepared.pdf') as doc:
    assert len(doc)==2 and not doc.is_repaired
    for page in doc:
        assert page.get_image_info()[0]['width']==320
        render(page)
print('9 background exports and the 2-page prepared PDF verified')
