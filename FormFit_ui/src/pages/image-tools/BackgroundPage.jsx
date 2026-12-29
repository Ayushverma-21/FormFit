import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Download, RotateCcw } from 'lucide-react';
import FileDropzone from '../../components/common/FileDropzone';
import ToolPageLayout from '../../components/tools/ToolPageLayout';
import { downloadBlob } from '../../utils/imageUtils';
import { readPhoto, cutout, exportPhoto } from '../../utils/background';
import BackgroundPreview from './BackgroundPreview';

const colours = [
  ['#FFFFFF','White','सफ़ेद'], ['#ADD8E6','Light blue','हल्का नीला'],
  ['#0000FF','Blue','नीला'], ['#FF0000','Red','लाल'],
  ['transparent','Transparent','पारदर्शी'], ['custom','Custom','अपना रंग'],
];

export default function BackgroundPage({portrait=false}) {
  const slug=portrait?'background-remover':'white-background'
  const [back,setBack]=useState(null)
  useEffect(()=>()=>{if(back) URL.revokeObjectURL(back.url)},[back])
  const {t,i18n}=useTranslation('foundation');
  const hi=i18n.resolvedLanguage==='hi';
  const say=(a,b)=>hi?b:a;
  const mask=useRef(null), work=useRef(null);
  const [photo,setPhoto]=useState(null);
  const [stage,setStage]=useState('');
  const [error,setError]=useState('');
  const [editable,setEditable]=useState(false);
  const [revision,setRevision]=useState(0);
  const [preset,setPreset]=useState(portrait?'transparent':'#FFFFFF');
  const [custom,setCustom]=useState('#EDE9FE');
  const [format,setFormat]=useState('image/png');
  const [output,setOutput]=useState(null);
  const colour=preset==='picture'?back:preset==='custom'?custom:preset==='transparent'?null:preset;
  const mime=colour===null?'image/png':format;
  const messages={
    reading:say('Checking photo…','फ़ोटो जाँच रहे हैं…'),
    mask:say('Separating the background…','पृष्ठभूमि अलग कर रहे हैं…'),
    model:say('Loading portrait model…','पोर्ट्रेट मॉडल लोड हो रहा है…'),
    inference:say('Finding portrait edges…','किनारे ढूँढ रहे हैं…'),
    encoding:say('Verifying image…','इमेज की जाँच हो रही है…'),
  };

  useEffect(()=>()=>work.current?.abort(),[]);
  useEffect(()=>()=>{ if(photo) URL.revokeObjectURL(photo.url); },[photo]);
  useEffect(()=>()=>{ if(output) URL.revokeObjectURL(output.url); },[output]);

  function reset() {
    work.current?.abort();
    if(mask.current) mask.current.width=mask.current.height=1;
    setPhoto(null); setRevision(0); setOutput(null); setStage(''); setEditable(false);
    setBack(null);setPreset(portrait?'transparent':'#FFFFFF'); setCustom('#EDE9FE'); setFormat('image/png'); setError('');
  }

  async function select(file) {
    reset();
    const controller=new AbortController();
    work.current=controller;
    setStage('reading');
    try {
      const source=await readPhoto(file);
      if(controller.signal.aborted) URL.revokeObjectURL(source.url);
      else setPhoto(source);
    } catch(e) { if(!controller.signal.aborted) setError(e.message); }
    finally { if(!controller.signal.aborted) setStage(''); }
  }

  async function process() {
    if(stage || !photo) return;
    const {signal}=work.current;
    setStage('mask'); setOutput(null); setError(''); setEditable(false); setRevision(0);
    try {
      await cutout(mask.current,{...photo,portrait},signal,setStage);
      if(!signal.aborted) { setEditable(true); setRevision(1); }
    } catch(e) {
      if(!signal.aborted) {
        setError(e.message);
        setEditable(mask.current?.width===photo.width && mask.current?.height===photo.height);
      }
    } finally { if(!signal.aborted) setStage(''); }
  }

  // Edits change the foreground revision. Colour and format only re-encode it.
  useEffect(()=>{
    if(!revision) return;
    let active=true;
    setOutput(null); setStage('encoding'); setError('');
    const timer=setTimeout(async()=>{
      try {
        const result=await exportPhoto(mask.current,colour,mime,revision>1);
        if(active) setOutput({...result,url:URL.createObjectURL(result.blob)});
      } catch(e) { if(active) setError(e.message); }
      finally { if(active) setStage(''); }
    },80);
    return ()=>{ active=false; clearTimeout(timer); };
  },[revision,colour,mime]);

  return <ToolPageLayout title={t(slug+'.0')} description={t(slug+'.1')}
    canonicalPath={'/'+slug} relatedSlugs={['passport-photo-maker','photo-resizer','compress-image-to-kb','exam-photo-signature']}>
    <div className="space-y-4">
      <FileDropzone disabled={!!stage} accept="image/jpeg,image/png,image/webp" onFilesSelected={select}
        title={say('Choose or drop a photo','फ़ोटो चुनें या छोड़ें')} hint="JPG, PNG, WebP" />
      {photo && <>
        <fieldset disabled={!!stage} className="flex flex-wrap items-end gap-3 text-sm font-medium">
          <label>{say('Background','पृष्ठभूमि')}
            <select className="ff-input mt-1" value={preset} onChange={e=>setPreset(e.target.value)}>
              {back&&<option value="picture">Photo</option>}
              {colours.map(([value,en,hindi])=><option key={value} value={value}>{say(en,hindi)}</option>)}
            </select>
          </label>
          <label className="max-w-full">{say('Background image','पृष्ठभूमि फ़ोटो')}<input className="block max-w-full" type="file" accept="image/jpeg,image/png,image/webp" onChange={async e=>{
            const file=e.target.files[0],signal=work.current.signal
            if(!file)return
            setStage('reading')
            try{const pic=await readPhoto(file);if(signal.aborted)URL.revokeObjectURL(pic.url);else{setBack(pic);setPreset('picture')}}
            catch(err){if(!signal.aborted)setError(err.message)}
            finally{if(!signal.aborted)setStage('')}
          }}/></label>
          {preset==='custom' && <label>{say('Custom colour','अपना रंग')}
            <input className="block h-10 w-16" type="color" value={custom} onChange={e=>setCustom(e.target.value)} />
          </label>}
          <label>{say('Output format','आउटपुट फ़ॉर्मेट')}
            <select className="ff-input mt-1" disabled={!colour} value={mime} onChange={e=>setFormat(e.target.value)}>
              <option value="image/png">PNG</option><option value="image/jpeg">JPEG</option>
            </select>
          </label>
        </fieldset>
        <BackgroundPreview source={photo} output={output} mask={mask} editable={editable} busy={!!stage}
          colour={back===colour?null:colour} say={say} invalidate={()=>setOutput(null)} edited={()=>setRevision(v=>Math.max(2,v+1))} />
      </>}
      {stage && <div role="status">{messages[stage]||stage}<progress className="ml-2 w-24" aria-label={messages[stage]||stage} /></div>}
      {error && <p className="break-words text-ff-error" role="alert">{error}</p>}
      <div className="flex flex-wrap gap-3">
        {photo && !editable && <button className="ff-btn-primary" disabled={!!stage} onClick={process}>
          {say('Remove background','पृष्ठभूमि हटाएँ')}</button>}
        {output && !stage && <button className="ff-btn-primary" onClick={()=>downloadBlob(output.blob,output.name)}>
          <Download size={16}/>{say('Download','डाउनलोड')}</button>}
        {(photo || stage || error) && <button className="ff-btn-secondary" onClick={reset}>
          <RotateCcw size={16}/>{stage?say('Cancel','रद्द करें'):say('Reset','रीसेट')}</button>}
      </div>
      {output && <p className="text-sm">{say('Check hair and clothing before downloading. Use PNG for exact colours. Open the saved file in Photo Resizer or Exact KB to prepare your application.', 'डाउनलोड से पहले बाल और कपड़े जाँचें। सही रंग के लिए PNG चुनें। फिर फ़ाइल को फ़ोटो रीसाइज़र या Exact KB में खोलें।')}</p>}
    </div>
  </ToolPageLayout>;
}
