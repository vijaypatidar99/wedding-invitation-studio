import { useEffect, useRef, useState } from 'react';
import { type Invitation, translations, welcome, formatDate, formatTime, groupedEvents, eventName, resolveVenue, supportedMapsUrl } from '../shared/model';
import { guestLabels, tracks } from '../shared/guest';
import { paletteFor, paletteTokens } from '../shared/palettes';
import { GaneshaBlessing, StoryBorders, StoryMotif, Diya, CoupleFrame, CeremonyIllustration } from './StoryArtwork';
import { SceneTransition } from './SceneTransition';
import { motionAttributes } from './motion';
import { useScrollStory } from './useScrollStory';

function initial(name:string,language:string){return [...new Intl.Segmenter(language,{granularity:'grapheme'}).segment(name.trim())][0]?.segment ?? '•';}
export function InvitationPage({ invitation:v, thumbnail=false }:{invitation:Invitation;thumbnail?:boolean}) {
  const root=useRef<HTMLElement>(null),audio=useRef<HTMLAudioElement>(null);
  const [enhanced,setEnhanced]=useState(false),[playing,setPlaying]=useState(false),[audioError,setAudioError]=useState(false);
  const t=translations[v.language],g=guestLabels[v.language],hi=v.language==='hi';
  const days=groupedEvents(v.events),track=tracks.find(track=>track.id===(v.musicTrack ?? 'off'));
  const longNames=Math.max(v.brideName.length,v.groomName.length)>32;
  const longFamilies=[v.brideMotherName,v.brideFatherName,v.groomMotherName,v.groomFatherName].some(n=>n.length>28);
  useScrollStory(root,v.template,thumbnail);
  useEffect(()=>{if(!thumbnail)setEnhanced(true);},[thumbnail]);
  useEffect(()=>{
    const player=audio.current;setPlaying(false);setAudioError(false);
    return()=>{if(player){player.pause();player.removeAttribute('src');player.load();}};
  },[v.template,v.paletteId,v.musicTrack]);
  async function toggleMusic(){
    const player=audio.current;
    if(!player || !track || !('src' in track))return;
    if(!player.paused){player.pause();return;}
    setAudioError(false);
    try{if(!player.getAttribute('src'))player.src=track.src;await player.play();}
    catch{setPlaying(false);setAudioError(true);}
  }
  const directions=(url:string)=>url && supportedMapsUrl(url)?<a className="directions" href={url} target="_blank" rel="noopener noreferrer">{t.directions}</a>:null;
  return <article ref={root} className={`invitation story ${v.template}${longNames?' long-names':''}${longFamilies?' long-families':''}${thumbnail?' thumbnail':''}`} style={paletteTokens(paletteFor(v.template,v.paletteId))} lang={v.language} data-template={v.template} data-palette={v.paletteId ?? 'default'} data-enhanced={enhanced}>
    <a className="guest-skip" href="#couple">{g.skip}</a>
    <StoryBorders template={v.template}/>
    <div className="story-tools"><a className="schedule-jump" href="#functions">{g.explore}</a>
      {track && 'src' in track && <div className="music-control"><button type="button" hidden={!enhanced} onClick={toggleMusic} aria-pressed={playing}><span className={`music-mark ${playing?'is-playing':''}`} aria-hidden="true"><i/><i/><i/></span>{playing?g.pause:g.play}</button><audio ref={audio} preload="none" loop onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>{setPlaying(false);setAudioError(true);}}/><span className="audio-error" role="status">{audioError?g.musicError:''}</span></div>}
    </div>
    <main id="invitation-content" className="story-content">
      <section className="story-scene blessing-scene" id="blessing" data-scroll-scene aria-labelledby="blessing-heading">
        <div className="blessing-canopy" {...motionAttributes(v.template,'canopy')}><StoryMotif template={v.template}/></div>
        <div className="blessing-diya" {...motionAttributes(v.template,'diya')} aria-hidden="true"><Diya template={v.template}/></div>
        <div className="blessing-composition"><p className="eyebrow">{hi?'मंगलमय शुभ आरंभ':'An auspicious beginning'}</p><GaneshaBlessing hindi={hi} template={v.template}/><h2 id="blessing-heading">{hi?'शुभ विवाह':'Shubh Vivah'}</h2><p className="blessing-note">{hi?'श्री गणेश के आशीर्वाद से, एक नई कहानी का आरंभ।':'With blessings, a new story begins.'}</p></div>
        <SceneTransition template={v.template} stage={0}/>
      </section>
      <section className="story-scene couple-scene" id="couple" data-scroll-scene aria-labelledby="couple-heading">
        <div className="couple-frame" {...motionAttributes(v.template,'frame')}><CoupleFrame template={v.template}/></div>
        <div className="couple-composition scene-copy" {...motionAttributes(v.template,'copy')}>
          {v.template==='classic-ivory' && <div className="engraved-monogram" aria-hidden="true"><span>{initial(v.brideName,v.language)}</span><i>&</i><span>{initial(v.groomName,v.language)}</span></div>}
          <p className="eyebrow">{hi?'आप सादर आमंत्रित हैं':'You’re Invited'}</p>
          <h1 className="couple" id="couple-heading"><span>{v.brideName || (hi?'वधू का नाम':'Bride’s name')}</span><span className="ampersand">&</span><span>{v.groomName || (hi?'वर का नाम':'Groom’s name')}</span></h1>
          <p className="wedding-date"><time dateTime={v.weddingDate || undefined}>{formatDate(v.weddingDate,v.language)}</time></p>
          <p className="welcome-message">{welcome(v)}</p>
          <p className="welcome-location">{v.venueName}{v.city && ` · ${v.city}`}</p>
          <a className="schedule-jump couple-schedule" href="#functions">{g.explore}</a>
        </div>
        <SceneTransition template={v.template} stage={1}/>
      </section>
      <section className="story-scene family-scene" id="family" data-scroll-scene aria-labelledby="family-heading">
        <header className="family-intro scene-copy" {...motionAttributes(v.template,'copy')}><p className="eyebrow">{g.familyNote}</p><h2 id="family-heading">{g.familyTitle}</h2></header>
        <div className="families">
          <section className="family-lineage"><p className="family-side">{g.bride}</p><h3>{v.brideName || '—'}</h3><span className="family-divider" aria-hidden="true"/><p className="family-label">{t.brideParents}</p><p className="parent-name">{v.brideMotherName || '—'}</p><span className="parent-join">&</span><p className="parent-name">{v.brideFatherName || '—'}</p></section>
          <section className="family-lineage"><p className="family-side">{g.groom}</p><h3>{v.groomName || '—'}</h3><span className="family-divider" aria-hidden="true"/><p className="family-label">{t.groomParents}</p><p className="parent-name">{v.groomMotherName || '—'}</p><span className="parent-join">&</span><p className="parent-name">{v.groomFatherName || '—'}</p></section>
        </div>
        <SceneTransition template={v.template} stage={2}/>
      </section>
      <section className="story-scene programme-scene" id="functions" data-scroll-scene aria-labelledby="programme-heading">
        <header className="schedule-intro scene-copy" {...motionAttributes(v.template,'copy')}><p className="eyebrow">{hi?'मिलकर मनाएँ खुशियाँ':'The days we’ll remember'}</p><h2 id="programme-heading">{t.schedule}</h2><p className="timezone">{t.timezone}</p></header>
        {days.length>1 && <nav className="date-navigator" aria-label={g.dateNav}>{days.map(([date])=><a href={`#day-${date}`} key={date}>{formatDate(date,v.language).replace(/\s*\d{4}$/,'')}</a>)}</nav>}
        {v.events.length>0 ? <div className="celebrations"><div className="days">{days.map(([date,events])=><section className="day" data-scroll-scene id={`day-${date}`} key={date}>
          <header className="day-marker" {...motionAttributes(v.template,'copy')}><h3>{formatDate(date,v.language)}</h3></header>
          <div className="events">{events.map((e,i)=>{
            const venue=resolveVenue(v,e);
            return <article className="event" data-scroll-scene key={e.id ?? `${date}-${i}`}><time className="event-time" dateTime={`${e.localDate}T${e.startTime}+05:30`}>{formatTime(e.startTime,v.language)}</time><div className="event-description"><div className="event-illustration" {...motionAttributes(v.template,'ceremony',i)}><CeremonyIllustration kind={e.kind}/></div><h4>{eventName(e,v.language) || '—'}</h4><p className="event-venue">{venue.venueName || '—'}{venue.city && <span>{venue.city}</span>}</p>{directions(venue.mapsUrl)}</div></article>;
          })}</div>
        </section>)}</div></div>:<p className="empty-schedule">{g.empty}</p>}
        <aside className="main-venue-details"><p className="eyebrow">{g.mainVenue}</p><h3>{v.venueName || '—'}</h3><p>{v.city}</p>{directions(v.mapsUrl)}</aside>
      </section>
      <footer className="story-scene closing-scene" id="closing" data-scroll-scene>
        <div className="closing-copy scene-copy" {...motionAttributes(v.template,'copy')}><p className="eyebrow">{hi?'साथ, एक शुभ शुरुआत':'Together, a new beginning'}</p><h2>{hi?'आपके आगमन की प्रतीक्षा में':'With love, we await you.'}</h2><p>{t.closing}</p><p className="closing-names">{v.brideName} <i>&</i> {v.groomName}</p><p className="closing-date">{formatDate(v.weddingDate,v.language)}</p></div>
        <p className="studio-credit">Wedding Invitation Studio</p>
      </footer>
    </main>
  </article>;
}
