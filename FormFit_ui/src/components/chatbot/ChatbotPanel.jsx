import { useEffect, useRef, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Bot, Check, Copy, ExternalLink, LoaderCircle, Minus, SendHorizontal, Square, Trash2, X } from 'lucide-react';
import { ask, pageFor } from '../../services/chatService';
import { pages, risky } from '../../../shared/chatbot/search';
import { suggestions, strings } from './copy';

function Message({ item, copy, close }) {
  const [copied, setCopied] = useState('');
  const user = item.role==='user';
  async function copyText() {
    try { await navigator.clipboard.writeText(item.text); setCopied(copy.copied); }
    catch { setCopied(copy.manual); }
  }
  return <div className={user?'ml-8 flex flex-col items-end':'mr-3'}>
    <div className={'whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ' +
      (user?'rounded-br-sm bg-ff-button text-ff-button-ink':'rounded-bl-sm border border-ff-border bg-ff-card')}>
      {item.text}
      {item.links?.filter(l=>l.path!=='/contact'||!item.unresolved).map(link =>
        link.path.startsWith('/') ?
          <Link key={link.path} to={link.path} onClick={close} className="mt-1 block py-1 font-semibold text-ff-link underline underline-offset-4">{link.label}</Link> :
          <a key={link.path} target="_blank" rel="noreferrer" href={link.path} className="mt-1 block py-1 font-semibold text-ff-link underline">
            {link.label} <ExternalLink className="inline" size={14} aria-hidden="true" />
          </a>)}
      {item.unresolved && <Link className="mt-2 block font-semibold text-ff-link underline" to="/contact" onClick={close}>{copy.contact}</Link>}
    </div>
    <div className="flex items-center gap-2 text-xs text-ff-muted">
      <time dateTime={new Date(item.time).toISOString()}>{new Date(item.time).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</time>
      {!user && <button type="button" title={copy.copy} aria-label={copy.copy} className="ff-chat-action" onClick={copyText}>
        {copied===copy.copied?<Check size={16}/>:<Copy size={15}/>}
      </button>}
      {copied && <span role="status">{copied}</span>}
    </div>
  </div>;
}

export default function ChatbotPanel({ open, close, pathname, lang }) {
  const dialog = useRef(null), log = useRef(null), input = useRef(null), active = useRef(null);
  const [messages,setMessages] = useState([]);
  const [draft,setDraft] = useState('');
  const [busy,setBusy] = useState(false);
  const [failure,setFailure] = useState(null);
  const copy = strings[lang];
  const path = pageFor(pathname);
  const location = useLocation();

  function cancel() {
    active.current?.abort();
    active.current=null;
    setBusy(false);
  }
  function clear() {
    cancel(); setMessages([]); setDraft(''); setFailure(null);
    input.current?.focus();
  }
  function dismiss() {
    if (active.current) {
      cancel();
      setDraft(messages.at(-1)?.text || '');
      setMessages(prev=>prev.slice(0,-1));
    }
    close();
  }
  useEffect(()=>()=>active.current?.abort(),[]);
  useEffect(()=>{
    const node=dialog.current;
    if (!open) {node.close();return;}
    node.showModal();
    const viewport=window.visualViewport;
    const resize=()=>{
      node.style.setProperty('--chat-height',(viewport?.height || innerHeight)+'px');
      node.style.setProperty('--chat-top',(viewport?.offsetTop || 0)+'px');
      if (log.current) log.current.scrollTop=log.current.scrollHeight;
    };
    resize();
    if (innerWidth>600) input.current.focus({preventScroll:true});
    viewport?.addEventListener('resize',resize);
    viewport?.addEventListener('scroll',resize);
    return ()=>{
      viewport?.removeEventListener('resize',resize);
      viewport?.removeEventListener('scroll',resize);
      node.close();
    };
  },[open]);
  useEffect(()=>{
    if (open) log.current.scrollTop=log.current.scrollHeight;
  },[open,messages,busy,failure,location.key]);

  async function submit(value, retry=false) {
    const text=value.trim();
    if (!text || text.length>1000 || active.current) return;
    const controller=new AbortController();
    active.current=controller;
    const prior=retry?messages.slice(0,failure.before):messages;
    const history=prior.slice(-10).filter(m=>!risky(m.text)).map(({role,text})=>({role,text:text.slice(0,900)}));
    const next=[...prior,{role:'user',text,time:Date.now()}];
    setMessages(next); setBusy(true); setDraft(''); setFailure(null);
    try {
      const answer=await ask({message:text,history,path,language:lang},controller.signal);
      if (controller.signal.aborted) return;
      const updated=[...next,{...answer,role:'assistant',time:Date.now()}].slice(-60);
      setMessages(updated);
    } catch {
      if (!controller.signal.aborted) setFailure({text,before:prior.length});
    } finally {
      if (active.current===controller) {
        active.current=null;
        setBusy(false);
        if (innerWidth>600) input.current?.focus({preventScroll:true});
      }
    }
  }

  return <dialog className="ff-chat-panel" ref={dialog} aria-labelledby="ff-assistant-title"
    onCancel={event=>{event.preventDefault();dismiss();}}>
    <div className="flex shrink-0 items-center gap-1 border-b border-ff-border px-2 py-2 sm:px-3">
      <span className="mr-1 grid size-9 shrink-0 place-items-center rounded-full bg-ff-button text-ff-button-ink"><Bot size={21} aria-hidden="true"/></span>
      <h2 id="ff-assistant-title" className="mr-auto text-base font-bold leading-5">FormFit Assistant</h2>
      <button className="ff-chat-action" onClick={clear} title={copy.clear} aria-label={copy.clear}><Trash2 size={17}/></button>
      <button className="ff-chat-action" onClick={close} title={copy.minimize} aria-label={copy.minimize}><Minus size={18}/></button>
      <button className="ff-chat-action" onClick={dismiss} title={copy.close} aria-label={copy.close}><X size={19}/></button>
    </div>
    <div role="log" aria-label={copy.log} aria-live="polite" aria-relevant="additions" tabIndex={0} ref={log}
      className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-ff-bg p-4">
      <p className="rounded-2xl rounded-bl-sm border border-ff-border bg-ff-card px-4 py-3 text-sm leading-6">{copy.welcome}</p>
      {!messages.length && <div className="grid justify-items-start gap-2">
        {suggestions(pages[path],path,lang).map(question=>
          <button type="button" key={question} className="min-h-11 rounded-xl border border-ff-outline-border bg-ff-card px-3 py-2 text-left text-sm font-medium text-ff-link hover:bg-ff-hover"
            onClick={()=>submit(question)}>{question}</button>)}
      </div>}
      {messages.map(item=><Message key={item.role+item.time} item={item} copy={copy} close={dismiss}/>)}
      {busy && <div role="status" className="flex items-center gap-2 text-sm text-ff-link">
        <LoaderCircle size={16} className="animate-spin" aria-hidden="true"/>{copy.loading}</div>}
      {failure && <div role="alert" className="text-sm text-ff-error">
        {failure.limited?copy.limit:copy.error}
        <button className="ml-2 min-h-10 font-bold underline" onClick={()=>submit(failure.text,true)}>{copy.retry}</button>
      </div>}
    </div>
    <form className="shrink-0 border-t border-ff-border p-3" onSubmit={e=>{e.preventDefault();submit(draft);}}>
      <div className="flex items-end gap-2">
        <textarea rows={1} maxLength={1000} value={draft} ref={input} aria-label={copy.ask} placeholder={copy.ask}
          className="ff-input min-h-11 flex-1 resize-none !text-base" onChange={e=>setDraft(e.target.value)}
          onKeyDown={e=>{if(e.key==='Enter' && !e.shiftKey && !e.nativeEvent.isComposing){e.preventDefault();submit(draft);}}}/>
        {busy ? <button key="stop" type="button" aria-label={copy.stop} className="ff-btn-secondary size-11 !p-0"
          onClick={()=>{cancel();setDraft(messages.at(-1).text);setMessages(messages.slice(0,-1));}}><Square size={16}/></button> :
          <button key="send" type="submit" aria-label={copy.send} disabled={!draft.trim()} className="ff-btn-primary size-11 !p-0"><SendHorizontal size={19}/></button>}
      </div>
      <p className="mt-2 text-xs leading-4 text-ff-heading">{copy.notice} <Link to="/privacy" onClick={dismiss} className="font-semibold text-ff-link underline">{copy.privacy}</Link></p>
    </form>
  </dialog>;
}
