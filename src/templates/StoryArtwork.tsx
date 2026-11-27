import type { TemplateId, WeddingEvent } from '../shared/model';
import { motionAttributes, type MotionLayer } from './motion';
import { Ornament } from './Ornament';

/** Original illustrations for the continuous invitation. No reference imagery is bundled. */
export function GaneshaBlessing({hindi=false,template}:{hindi?:boolean;template:TemplateId}) {
  return <div className="ganesha-blessing">
    <div className="ganesha-stage"><div className="blessing-chakra" {...motionAttributes(template,'chakra')} aria-hidden="true"><Chakra/></div>
    <svg className="ganesha-illustration" viewBox="0 0 260 270" fill="none" role="img" aria-label={hindi?'श्री गणेश का आशीर्वाद':'Lord Ganesha blessing'} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="130" cy="145" rx="76" ry="101" fill="var(--story-paper)" stroke="none"/>

      <path className="ganesha-silhouette" d="M91 80l11-25 12 8 16-29 16 29 12-8 11 25M91 82h78M101 91q-21 16-17 46q4 22 26 31M159 91q21 16 17 46q-4 20-16 24"/>
      <path d="M87 102Q40 60 42 115q0 53 46 34M173 102q47-42 45 13q0 53-46 34M109 124q6-5 12 0m18 0q6-5 12 0M127 108v12m6-16v16M132 132q-14 38 4 49q21 10 22-6q0-11-12-10"/>
      <path d="M98 172q-34 10-39 55M162 172q34 10 39 55M98 191q-12 28 4 38h57q14-9 3-32M89 233q-45 14-55 0q-5-12 21-16M171 233q45 14 55 0q5-12-21-16M64 188l-9-10m0 0v-16q2-7 6 0v10m-6 6-8-9m8 9 8-2M197 187q0-15 8-16q12 0 10 16M110 247h40M120 99h20m-17 5h14"/>
      <path d="M68 257q62-15 124 0" strokeWidth="1"/>
    </svg></div>
    <p className="blessing-title" lang="sa">॥ श्री गणेशाय नमः ॥</p>
    <p className="sanskrit-mantra" lang="sa">वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।<br/>निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥</p>
  </div>;
}
function Flower({x,y,size=1,turn=0}:{x:number;y:number;size?:number;turn?:number}) {
  return <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
    {[0,60,120,180,240,300].map(a=><path key={a} d="M0 0C-28-15-22-48 0-52C22-48 28-15 0 0Z" transform={`rotate(${a})`} fill="var(--soft)" stroke="currentColor" strokeWidth="1.1"/>)}<circle r="8" fill="var(--ornament)"/>
  </g>;
}
export function BotanicalSpray({mirror=false}:{mirror?:boolean}) {
  return <svg className={`botanical-spray ${mirror?'spray-mirrored':''}`} viewBox="0 0 300 700" fill="none" aria-hidden="true">
    <path d="M20 700C190 540 70 430 145 280S150 105 260 0M110 505Q16 440 15 350M130 375Q270 310 275 170M152 250Q48 185 72 90" stroke="currentColor" strokeWidth="2"/>
    {[120,220,330,440,540,620].map((y,i)=><g key={y} transform={`translate(${100+Math.sin(y/90)*35} ${y}) rotate(${i%2?-35:28})`}><path d="M0 0Q-67-18-48-70Q-9-53 0 0M0 0Q66-28 46-81Q10-62 0 0" fill="currentColor" opacity=".24"/><path d="M0 0L-48-70M0 0L46-81" stroke="currentColor"/></g>)}
    <Flower x={145} y={180} size={.6}/><Flower x={85} y={400} size={.8} turn={25}/><Flower x={220} y={300} size={.52} turn={12}/><Flower x={50} y={615} size={.85}/>
  </svg>;
}
export function CourtyardHorizon() {
  return <svg className="courtyard-horizon" viewBox="0 0 1200 340" fill="none" stroke="currentColor" aria-hidden="true">
    <path d="M0 275h1200M0 291h1200M0 315h1200M150 275V141Q150 105 205 90Q260 105 260 141v134M940 275V141Q940 105 995 90Q1050 105 1050 141v134M150 150h110m680 0h110M205 90V70m790 20V70" strokeWidth="1.3"/>
    {[170,225,960,1015].map(x=><path key={x} d={`M${x} 275V155m-7 0h14m-14 105h14`}/>)}
    <path d="M380 275V145Q380 70 600 15Q820 70 820 145v130M403 275V152Q403 90 600 38Q797 90 797 152v123M450 275V175q150-185 300 0v100M450 275h300M430 285h340M410 295h380" strokeWidth="1.2"/>
    <path d="M0 310q180-18 350 0t350 0t350 0t350 0M0 332q180-18 350 0t350 0t350 0t350 0" opacity=".55"/>
    {[80,1120].map(x=><g key={x}><path d={`M${x} 275V165M${x-25} 275h50l-8 30h-34Z`}/>{[-45,0,45].map(a=><path key={a} d={`M${x} 180q-75-25-43-90q43 20 43 90q75-25 43-90q-43 20-43 90Z`} transform={`rotate(${a} ${x} 180)`} fill="var(--soft)" opacity=".8"/>)}</g>)}
  </svg>;
}
export function StoryMotif({template,className='',motion,variant=0}:{template:TemplateId;className?:string;motion?:MotionLayer;variant?:number}) {
  const kind=template==='royal-marigold'?'garland':template==='heritage-block-print'?'textile':template==='lotus-sandstone'?'lotus':template==='palace-arch'?'palace':template==='garden-courtyard'?'garden':template==='midnight-sangeet'?'filigree':'botanical';
  if(template==='monsoon-blue'||template==='classic-ivory'||template==='modern-editorial')return <div className={`story-motif ${className}`} {...(motion?motionAttributes(template,motion,variant):{})} aria-hidden="true"><svg viewBox="0 0 1000 240" fill="none" stroke="currentColor">{template==='monsoon-blue'?<><path d="M-40 170C230 10 580 270 1040 60"/><path d="M-40 182C230 22 580 282 1040 72" opacity=".4"/></>:template==='classic-ivory'?<><path d="M80 140h340m160 0h340M470 140l30-12 30 12-30 12Z"/><path d="M120 149h280m200 0h280" opacity=".45"/></>:<path d="M180 20v160h640" strokeWidth="2"/>}</svg></div>;
  return <div className={`story-motif ${className}`} {...(motion?motionAttributes(template,motion,variant):{})} aria-hidden="true"><Ornament kind={kind}/></div>;
}
export function StoryBorders({template}:{template:TemplateId}) {
  return <div className={`story-borders borders-${template}`} aria-hidden="true"><span className="story-rail rail-left"/><span className="story-rail rail-right"/>
    <svg className="story-current" viewBox="0 0 1200 1800" preserveAspectRatio="none" fill="none" stroke="currentColor">{[0,1,2].map(i=><path key={i} d={`M${120+i*18} 0C${350+i*18} 300 ${15+i*18} 470 ${180+i*18} 730S${140+i*18} 1200 ${220+i*18} 1500S${100+i*18} 1700 ${130+i*18} 1800`}/>)}<path d="M1080 0c-200 300 120 470-45 730s40 470-40 770 120 200 90 300"/></svg>
  </div>;
}


export function Diya({template}:{template:TemplateId}){
  return <div className="diya-composition"><div className="diya-warm-glow" {...motionAttributes(template,'glow')} aria-hidden="true"/><svg className="diya-art" viewBox="0 0 240 190" fill="none" stroke="currentColor" aria-hidden="true">
    <ellipse cx="120" cy="139" rx="91" ry="27" fill="var(--soft)" strokeWidth="2"/><path d="M29 139q15 48 91 48t91-48M45 153q75 35 150 0M59 172q61 20 122 0" strokeWidth="1.5"/>
    <g className="diya-flame-layer" {...motionAttributes(template,'flame')}><path className="diya-flame" d="M120 134C77 106 103 63 121 8c-5 46 53 80-1 126Z" fill="var(--ornament)" stroke="none"/><path d="M120 133c-19-23 0-41 3-60c20 29 14 47-3 60Z" fill="var(--paper)" stroke="none"/></g>
    <path d="M112 140h18M45 136q75-25 150 0" strokeWidth="2"/>{[45,70,95,120,145,170,195].map(x=><circle key={x} cx={x} cy={151-Math.abs(120-x)*.12} r="3" fill="currentColor"/>)}
  </svg></div>;
}
export function CoupleFrame({template}:{template:TemplateId}){
  return <svg className="couple-frame-art" viewBox="0 0 1000 1100" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
    {template==='modern-editorial'?<path d="M100 350V100h420M900 750v250H480" strokeWidth="2"/>:
     template==='classic-ivory'?<><path d="M100 320V100h250m550 680v220H650M112 300V112h218m558 688v188H670"/><path d="M100 160q60-60 120-60m680 840q-60 60-120 60"/></>:
     template==='monsoon-blue'?<><path d="M80 980C-20 650 180 320 80 120M920 980C1020 650 820 320 920 120"/><path d="M94 980C-6 650 194 320 94 120" opacity=".35"/></>:
     template==='heritage-block-print'?<>{[0,1].map(side=><g key={side} transform={`translate(${side?900:100} 0)`}><path d="M0 100v900"/>{Array.from({length:9},(_,i)=><path key={i} d={`M0 ${160+i*90}l-14 23 14 23 14-23Z`} fill="var(--soft)"/>)}</g>)}</>:
     template==='floral-pastel'?<path d="M130 960C230 720 20 480 180 180m640 650q85-140 20-330M180 180q50-100 130-70M148 260q-75-80-85-15m90 100q85-100 125-35M840 500q-70-80-110-20"/>:
     template==='lotus-sandstone'?<><path d="M80 980h840M140 995h720M80 980V830m840 150V830"/><path d="M500 130q-95-80 0-140q95 60 0 140M500 130q-140 0-140-100q100 0 140 100m0 0q140 0 140-100q-100 0-140 100"/></>:
     template==='garden-courtyard'?<><path d="M120 1000V340Q120 120 500 90Q880 120 880 340v660"/><path d="M110 660q-80-90-55-180m45 90q85-40 60-100M890 770q80-90 55-180m-45 90q-85-40-60-100"/></>:
     <><path d={template==='palace-arch'?'M110 1000V370q50-110 120-90q40-140 150-120q45-90 120-105q75 15 120 105q110-20 150 120q70-20 120 90v630':'M100 1000V350Q100 150 500 70Q900 150 900 350v650'}/>{template==='midnight-sangeet'?<path d="M180 250q320 140 640 0M500 320v60m-10-10 10 15 10-15"/>:<path d="M90 1000h55m710 0h55M110 390h35m710 0h35"/>}</>}
  </svg>;
}
export function CeremonyIllustration({kind}:{kind:WeddingEvent['kind']}){
  return <svg className={`ceremony-art ceremony-${kind}`} viewBox="0 0 150 170" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {kind==='haldi'?<><path d="M34 105h82q-5 35-41 35t-41-35Z" fill="var(--soft)"/><path d="M40 104q35-42 70 0M75 140v12m-20 0h40"/><path d="M75 89V42m0 30q-40 0-24-30q24 6 24 30m0-11q40 0 24-30q-24 6-24 30"/><circle cx="75" cy="34" r="9" fill="var(--ornament)"/></>:kind==='mehndi'?<><path d="M54 138q-26-26-29-45q0-11 9-4l16 18V51q0-15 9-7v42-50q5-15 12-2v49-54q8-10 12 2v53-38q6-13 12-3v57l10-17q12-11 12 2l-15 48q-8 19-18 27"/><circle cx="73" cy="109" r="15"/><path d="M73 96v26m-13-13h26m-22-9 18 18m-18 0 18-18M54 141h35"/></>:kind==='wedding'?<><path d="M75 25v28m-29 0h58M75 53q-26 8-25 43l-12 18h74L100 96q1-35-25-43Z" fill="var(--soft)"/><path d="M65 115q10 17 20 0M37 128h76M35 145q40-15 80 0"/>{[42,75,108].map(x=><g key={x}><path d={`M${x} 20v25`}/><circle cx={x} cy="49" r="5" fill="var(--ornament)"/></g>)}</>:kind==='sangeet'?<><path d="M75 26v18M53 44h44L107 111H43L53 44Zm-5 77h54M58 44v67m34-67v67"/><path d="M75 108q-20-13 0-44q20 31 0 44Z" fill="var(--ornament)"/><path d="M32 147q8-17 15 0m56 0q8-17 15 0M75 129v22"/></>:<><path d="M75 137V57m0 55q-44-8-36-34q30 0 36 34m0-22q44-8 36-34q-30 0-36 34M48 134h54l-10 21H58Z" fill="var(--soft)"/>{[0,60,120,180,240,300].map(a=><ellipse key={a} rx="8" ry="18" transform={`translate(75 51) rotate(${a}) translate(0 -10)`} fill="var(--soft)"/>)}<circle cx="75" cy="51" r="7" fill="var(--ornament)"/></>}
  </svg>;
}
/** One fine chakra, reserved for the blessing; its diameter never animates. */
export function Chakra(){
  return <svg className="chakra-art" viewBox="0 0 400 400" fill="none" stroke="currentColor" aria-hidden="true">
    <circle cx="200" cy="200" r="172" strokeWidth=".65"/><circle cx="200" cy="200" r="181" strokeWidth=".65"/>
    {Array.from({length:24},(_,i)=><g key={i} transform={`rotate(${i*15} 200 200)`}><path d="M200 30Q218 60 200 92Q182 60 200 30ZM200 92v16" strokeWidth=".8"/><path d="M200 15v8" strokeWidth=".6"/></g>)}
  </svg>;
}
