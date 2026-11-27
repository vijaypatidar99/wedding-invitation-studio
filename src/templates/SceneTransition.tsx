import type { TemplateId } from '../shared/model';
import { BotanicalSpray, CoupleFrame, StoryMotif } from './StoryArtwork';
import { motionAttributes } from './motion';

/** One dominant illustration per handoff; the original normal-flow scroll stages remain. */
function Edge({template}:{template:TemplateId}){
 if(template==='floral-pastel'||template==='garden-courtyard')return <BotanicalSpray/>;
 if(template==='palace-arch')return <CoupleFrame template={template}/>;
 if(template==='classic-ivory')return <svg viewBox="0 0 1200 650" fill="none" stroke="currentColor" aria-hidden="true"><path d="M120 540V110h960M132 540V122h948"/><path d="M120 190q65-80 130-80m750 0q80 0 80 80"/></svg>;
 if(template==='modern-editorial')return <svg viewBox="0 0 1200 650" fill="none" stroke="currentColor" aria-hidden="true"><path d="M180 40v510h840" strokeWidth="2"/><path d="M180 550v60m840-60h60"/></svg>;
 if(template==='monsoon-blue')return <svg viewBox="0 0 1200 650" fill="none" stroke="currentColor" aria-hidden="true"><path d="M-80 460C290 130 650 650 1280 220" strokeWidth="1.6"/><path d="M-80 475C290 145 650 665 1280 235" opacity=".35"/></svg>;
 return <StoryMotif template={template}/>;
}
export function SceneTransition({template,stage}:{template:TemplateId;stage:0|1|2}){
 const next=stage===0?'couple':stage===1?'family':'programme';
 // Architectural designs rise; botanical/textile edges traverse the shared paper.
 const architectural=template==='palace-arch'||template==='classic-ivory'||(template==='royal-marigold'&&stage===1);
 return <div className={`story-handoff handoff-${next} handoff-art-${template}`} data-scroll-scene data-handoff={next} aria-hidden="true">
  <div className={`handoff-primary ${architectural?'handoff-frame':'handoff-foreground'}`} {...motionAttributes(template,architectural?'handoff-frame':'handoff-foreground',stage)}>
   {template==='royal-marigold'&&stage===1?<CoupleFrame template={template}/>:<Edge template={template}/>}
  </div>
 </div>;
}
