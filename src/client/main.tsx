import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createPortal } from 'react-dom';
import { type Invitation, type WeddingEvent, blankInvitation, exampleInvitation, invitationSchema, templates, nameFields, kinds, translations } from '../shared/model';
import { tracks } from '../shared/guest';
import { palettes, type Palette } from '../shared/palettes';
import { InvitationPage } from '../templates/InvitationPage';
import templateStyles from '../templates/invitation.css?inline';
import '../templates/invitation.css';
import './editor.css';

type Errors = Record<string,string>;
type Result = { guestUrl: string; editUrl: string; slug: string };
function Preview({ invitation, phone }: { invitation: Invitation; phone: boolean }) {
  const [doc, setDoc] = useState<Document | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  return <div className={`preview-viewport ${phone ? 'phone' : ''}`}><iframe ref={frame} title="Full invitation preview" style={{ height:phone?780:860 }}
    srcDoc={`<!doctype html><html><head><meta charset="utf-8"><title>Preview Design</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;padding:0} ${templateStyles}</style></head><body><div id="preview-root"></div></body></html>`}
    onLoad={() => setDoc(frame.current?.contentDocument ?? null)}/>
    {doc && createPortal(<InvitationPage key={`${invitation.template}-${invitation.paletteId}`} invitation={invitation}/>, doc.getElementById('preview-root')!)}
  </div>;
}
function App() {
  const editSlug = location.pathname.match(/^\/edit\/([a-z0-9-]+)$/)?.[1];
  const [token] = useState(() => new URLSearchParams(location.hash.slice(1)).get('token') ?? '');
  const [v,setV] = useState<Invitation>(blankInvitation);
  const [errors,setErrors] = useState<Errors>({});
  const [notice,setNotice] = useState('');
  const [busy,setBusy] = useState(false);
  const [loading,setLoading] = useState(Boolean(editSlug));
  const [authorized,setAuthorized] = useState(!editSlug);
  const [result,setResult] = useState<Result | null>(null);
  const [paletteMemory,setPaletteMemory] = useState<Record<string,string>>({});
  const [phone,setPhone] = useState(true);
  const [section,setSection] = useState<'details'|'designs'>('details');
  const [copied,setCopied] = useState('');
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!editSlug) return;
    const controller = new AbortController();
    fetch(`/api/invitations/${editSlug}/editor`, { headers: { Authorization: `Bearer ${token}` }, signal: controller.signal })
      .then(async r=> { const data = await r.json() as {message:string;invitation:Invitation}; if (!r.ok) throw new Error(data.message); setV(data.invitation);setAuthorized(true); })
      .catch(e=> { if (e.name !== 'AbortError') setNotice(e.message || 'Unable to load the invitation.'); })
      .finally(()=>setLoading(false));
    return ()=>controller.abort();
  },[editSlug, token]);
  const update = <K extends keyof Invitation>(key: K, value: Invitation[K]) => { setV(old=>({...old,[key]:value}));setErrors(old=>{const n={...old};delete n[key];return n;}); };
  function changeEvent(index: number, patch: Partial<WeddingEvent>) {
    setV(old=>({...old, events: old.events.map((e,i)=>i === index ? {...e,...patch} : e)}));
    setErrors(old=>Object.fromEntries(Object.entries(old).filter(([k])=>!k.startsWith(`events.${index}.`))));
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();setNotice('');setCopied('');
    const parsed = invitationSchema.safeParse(v);
    if (!parsed.success) {
      const next = Object.fromEntries(parsed.error.issues.map(i=>[i.path.join('.'),i.message]));
      setErrors(next);setSection('details');setNotice('Please check the highlighted fields. Your details have been kept.');
      requestAnimationFrame(()=>formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    setBusy(true);
    try {
      const r = await fetch(editSlug ? `/api/invitations/${editSlug}` : '/api/invitations', { method: editSlug ? 'PUT' : 'POST', headers: { 'Content-Type':'application/json', ...(editSlug ? {Authorization:`Bearer ${token}`} : {}) }, body:JSON.stringify(parsed.data) });
      const data = await r.json() as Result & {message?:string;errors?:Errors};
      if (!r.ok) { setErrors(data.errors ?? {}); throw new Error(data.message || 'Unable to save. Please try again.'); }
      setResult({ ...data, editUrl: editSlug ? `${location.origin}/edit/${editSlug}#token=${token}` : data.editUrl });
      setNotice(editSlug ? 'Changes saved. Your guest link is unchanged.' : 'Your invitation is ready. Save your private edit link below.');
      if (editSlug) {
        const refreshed = await fetch(`/api/invitations/${editSlug}/editor`, {headers:{Authorization:`Bearer ${token}`}});
        if (refreshed.ok) setV((await refreshed.json() as {invitation:Invitation}).invitation);
      }
      requestAnimationFrame(()=>document.getElementById('sharing')?.scrollIntoView({behavior:'smooth',block:'start'}));
    } catch(e) {setNotice(e instanceof Error ? e.message : 'Unable to save. Please try again.');}
    finally {setBusy(false);}
  }
  async function copy(value: string, label: string) {
    try { await navigator.clipboard.writeText(value);setCopied(`${label} copied.`); }
    catch {setCopied('Clipboard unavailable. Select and copy the link from its field.');}
  }
  function field(key: keyof Invitation, label: string, type = 'text', required = false) {
    const id = `field-${key}`;
    return <div className="field" key={key}><label htmlFor={id}>{label}{required && <span aria-hidden="true"> *</span>}</label>
      <input id={id} type={type} value={String(v[key])} required={required} maxLength={key === 'mapsUrl' ? 2048 : key === 'venueName' ? 200 : type === 'date' ? undefined : 120}
        min={type === 'date' ? '1900-01-01' : undefined} max={type === 'date' ? '2200-12-31' : undefined}
        onChange={e=>update(key,e.target.value as never)} aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `${id}-error` : undefined}/>
      {errors[key] && <p className="field-error" id={`${id}-error`}>{errors[key]}</p>}</div>;
  }
  function eventField(event: WeddingEvent,index: number,key: 'customName'|'localDate'|'startTime'|'venueName'|'city'|'mapsUrl',label: string,type='text',required=false) {
    const path=`events.${index}.${key}`,id=`event-${index}-${key}`;
    return <div className="field"><label htmlFor={id}>{label}{required?' *':''}</label><input id={id} type={type} value={event[key]} required={required}
      maxLength={key==='mapsUrl'?2048:key==='venueName'?200:120} min={type==='date'?'1900-01-01':undefined} max={type==='date'?'2200-12-31':undefined}
      onChange={e=>changeEvent(index,{[key]:e.target.value})} aria-invalid={Boolean(errors[path])} aria-describedby={errors[path]?`${id}-error`:undefined}/>
      {errors[path] && <p className="field-error" id={`${id}-error`}>{errors[path]}</p>}</div>;
  }
  if (loading) return <main className="access-screen"><p>Opening your private invitation editor…</p></main>;
  if (!authorized) return <main className="access-screen"><a className="wordmark" href="/">saath<span>साथ</span></a><h1>Private link required</h1><p role="alert">{notice || 'Open the complete private edit link, including its token.'}</p><a href="/">Create a new invitation</a></main>;
  function selectDesign(template:Invitation['template']) {
    setPaletteMemory(previous=>({...previous,[v.template]:v.paletteId}));
    setV(previous=>({...previous,template,paletteId:template===previous.template?previous.paletteId:paletteMemory[template] ?? 'default'}));
    setErrors({});setSection('designs');
  }
  function selectPalette(palette:Palette) {
    update('paletteId',palette.id);setPaletteMemory(previous=>({...previous,[v.template]:palette.id}));
  }
  const selected=templates.find(t=>t.id===v.template)!;
  return <>
    <header className="app-header"><a href="/" className="wordmark" aria-label="Saath home">saath<span>साथ</span></a><p>A little paper. A lot of love.</p><span className="local-label">Wedding Invitation Studio</span></header>
    <main className="studio">
      <div className="studio-intro"><div><p className="overline">YOUR PEOPLE. YOUR CELEBRATION.</p><h1>Wedding Invitation Studio</h1><p>Create Invitation · Enter your details, preview a design, and choose your colours.</p></div>
        {!editSlug && <button type="button" className="text-button" onClick={()=>{setV(exampleInvitation());setPaletteMemory({});setErrors({});setResult(null);setNotice('Fictional sample loaded. Change any detail to make it yours.');}}>Try Riya & Aman’s example</button>}</div>
      <div className="studio-layout">
        <aside className="editor-panel">
          <nav className="editor-tabs" aria-label="Builder sections"><button type="button" aria-pressed={section==='details'} onClick={()=>setSection('details')}>1. Your details</button><button type="button" aria-pressed={section==='designs'} onClick={()=>setSection('designs')}>2. Your design</button></nav>
          <form ref={formRef} onSubmit={save} noValidate>
            {section==='details' ? <>
              <fieldset><legend>The couple & families</legend><p className="section-note">All six names appear on your invitation. Fields marked * are required.</p><div className="field-grid">{nameFields.map(([key,label])=>field(key,label,'text',true))}</div></fieldset>
              <fieldset><legend>The wedding</legend>{field('weddingDate','Wedding date','date',true)}{field('venueName','Main venue','text',true)}{field('city','City','text',true)}{field('mapsUrl','Google Maps link (optional)','url')}
                <p className="input-hint">Use a Google Maps place, search, or maps.app.goo.gl link.</p>
                <div className="field"><label htmlFor="language">Invitation language</label><select id="language" value={v.language} onChange={e=>update('language',e.target.value as 'en'|'hi')}><option value="en">English</option><option value="hi">हिन्दी · Hindi</option></select></div>
                <div className="field"><label htmlFor="music-track">Optional invitation music</label><select id="music-track" value={v.musicTrack} onChange={e=>update('musicTrack',e.target.value as Invitation['musicTrack'])}>{tracks.map(track=><option key={track.id} value={track.id}>{track.name}</option>)}</select><p className="input-hint">Starts silent. Guests choose when to play. Preview music stops when you switch designs.</p></div>
                <div className="field"><label htmlFor="welcome">Welcome message (optional)</label><textarea id="welcome" value={v.welcomeMessage} maxLength={2000} placeholder={translations[v.language].defaultWelcome} rows={4} onChange={e=>update('welcomeMessage',e.target.value)} aria-invalid={Boolean(errors.welcomeMessage)}/>{errors.welcomeMessage && <p className="field-error">{errors.welcomeMessage}</p>}<p className="input-hint">Leave blank to use the welcome shown above. Names and your own words stay as entered.</p></div>
              </fieldset>
              <fieldset><legend>The celebrations</legend><p className="section-note">Add only the functions you’re hosting. All dates and times are in Asia/Kolkata.</p>
                {v.events.length===0 && <p className="empty-events">A quiet ceremony or a week of celebrations?<br/>Your programme starts here.</p>}
                {v.events.map((event,i)=><section className="event-editor" key={event.id ?? i} aria-label={`Function ${i+1}`}>
                  <div className="event-editor-heading"><h3>Function {i+1}</h3><button type="button" className="text-button remove" onClick={()=>{update('events',v.events.filter((_,index)=>index!==i));setErrors({});}}>Remove<span className="sr-only"> function {i+1}</span></button></div>
                  <div className="field"><label htmlFor={`event-${i}-kind`}>Function *</label><select id={`event-${i}-kind`} value={event.kind} onChange={e=>changeEvent(i,{kind:e.target.value as WeddingEvent['kind']})}>{kinds.map(k=><option key={k} value={k}>{translations.en[k]}</option>)}</select></div>
                  {event.kind==='custom' && eventField(event,i,'customName','Function name','text',true)}
                  <div className="field-grid">{eventField(event,i,'localDate','Date','date',true)}{eventField(event,i,'startTime','Start time','time',true)}</div>
                  <label className="checkbox"><input type="checkbox" checked={event.useMainVenue} onChange={e=>changeEvent(i,{useMainVenue:e.target.checked})}/>Use the main wedding venue</label>
                  {!event.useMainVenue && <>{eventField(event,i,'venueName','Venue','text',true)}{eventField(event,i,'city','City','text',true)}{eventField(event,i,'mapsUrl','Google Maps link (optional)','url')}</>}
                </section>)}
                {errors.events && <p className="field-error">{errors.events}</p>}
                <button type="button" className="secondary add-function" disabled={v.events.length>=50} onClick={()=>update('events',[...v.events,{kind:'haldi',customName:'',localDate:v.weddingDate,startTime:'',useMainVenue:true,venueName:'',city:'',mapsUrl:''}])}>+ Add Function</button>
              </fieldset>
              <button type="button" className="secondary next-design" onClick={()=>{setSection('designs');document.getElementById('design-gallery')?.scrollIntoView({behavior:'smooth',block:'start'});}}>Explore the ten designs</button>
            </> : <div className="design-guidance"><p className="overline">A DESIGN FOR YOUR DAY</p><h2>Ten ways to say<br/>you’re invited.</h2><p>Choose a design from the gallery. Every preview uses your details, your families, and your celebrations.</p><div className="selection-note"><p>YOUR SELECTION</p><h3>{selected.name}</h3><p>{selected.note}</p></div><button type="button" className="text-button" onClick={()=>setSection('details')}>Back to your details</button></div>}
            <div className="save-area"><p className="save-note">{editSlug ? 'Save to update the same invitation and guest link.' : 'Choose a design, then save your invitation to create its guest link.'}</p><button type="submit" className="primary" disabled={busy}>{busy ? 'Saving your invitation…' : editSlug ? 'Save Changes' : 'Generate Invitation Link'}</button><p className="save-note">{editSlug ? 'Keep your private edit link safe.' : 'You’ll receive a separate private link for later edits.'}</p></div>
          </form>
          <p className="status-message" role="status" aria-live="polite">{notice}</p>
          {result && <section className="sharing" id="sharing" aria-label="Invitation links"><h2>{editSlug?'Invitation updated':'Your invitation is ready'}</h2><label htmlFor="guest-link">Guest link</label><input id="guest-link" value={result.guestUrl} readOnly onFocus={e=>e.target.select()}/><div className="share-actions"><a className="secondary" href={result.guestUrl} target="_blank" rel="noopener noreferrer">Open Invitation</a><button type="button" className="secondary" onClick={()=>copy(result.guestUrl,'Guest link')}>Copy Link</button><a className="text-button" href={`https://wa.me/?text=${encodeURIComponent(`You’re invited to our wedding! ${result.guestUrl}`)}`} target="_blank" rel="noopener noreferrer">Share on WhatsApp</a></div><label htmlFor="private-link">Private edit link</label><input id="private-link" value={result.editUrl} readOnly onFocus={e=>e.target.select()}/><p className="input-hint">Anyone with this link can edit. Save it somewhere private; there’s no account recovery.</p><button type="button" className="secondary" onClick={()=>copy(result.editUrl,'Private edit link')}>Copy Private Edit Link</button><a className="text-button open-editor" href={result.editUrl}>Open private editor</a><p role="status">{copied}</p></section>}
        </aside>
        <section className="design-panel" aria-label="Design gallery and preview">
          <div className="gallery-header" id="design-gallery"><div><p className="overline">THE COLLECTION</p><h2>Find your invitation</h2></div><p>10 designs · one shared story</p></div>
          <div className="design-gallery">{templates.map((t,i)=><button type="button" className={`design-choice ${v.template===t.id?'selected':''}`} key={t.id} aria-pressed={v.template===t.id} aria-label={`Preview ${t.name}`} onClick={()=>selectDesign(t.id)}>
            <div className="mini-preview" aria-hidden="true" inert><div className="mini-content"><InvitationPage invitation={{...v,template:t.id,paletteId:t.id===v.template?v.paletteId:paletteMemory[t.id] ?? 'default'}} thumbnail/></div></div><span className="choice-name">{t.name}</span><span className="choice-index">{v.template===t.id?'Selected':'Preview Design'}</span>
          </button>)}</div>
          <div className="preview-toolbar"><div><p className="overline">FULL INVITATION PREVIEW</p><h2>{selected.name}</h2></div><div className="preview-sizes" aria-label="Preview width"><button type="button" aria-pressed={phone} onClick={()=>setPhone(true)}>Phone</button><button type="button" aria-pressed={!phone} onClick={()=>setPhone(false)}>Desktop</button></div></div>
          <section className="palette-picker" aria-labelledby="palette-heading"><div><h3 id="palette-heading">Choose Colours</h3><p>Curated for {selected.name}. Your details stay the same.</p></div><div className="palette-options">{palettes[v.template].map(palette=><button type="button" key={palette.id} className="palette-choice" aria-pressed={v.paletteId===palette.id} onClick={()=>selectPalette(palette)}><span className="palette-swatches" aria-hidden="true">{[palette.background,palette.text,palette.accent,palette.scene].map((colour,index)=><i key={index} style={{backgroundColor:colour}}/>)}</span><span className="palette-label">{palette.name}</span><span className="palette-state">{v.paletteId===palette.id?'Selected':'Choose palette'}</span></button>)}</div>{errors.paletteId && <p className="field-error" role="alert">{errors.paletteId}</p>}</section>
          <p className="preview-scroll-note">Scroll inside the invitation to follow the blessing, your story, and the wedding programme.</p>
          <Preview invitation={v} phone={phone}/>
        </section>
      </div>
    </main><footer className="studio-footer"><span>saath · together, always</span><span>Made for the moments that bring us together.</span></footer>
  </>;
}
createRoot(document.getElementById('root')!).render(<App/>);
