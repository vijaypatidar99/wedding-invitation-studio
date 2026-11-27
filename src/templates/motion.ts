import type { CSSProperties } from 'react';
import type { TemplateId } from '../shared/model';

export type MotionLayer='canopy'|'botanical'|'frame'|'wash'|'bridge'|'ceremony'|'petal'|'copy'|'chakra'|'flame'|'glow'|'diya'|'handoff-background'|'handoff-frame'|'handoff-foreground'|'handoff-next';
export interface Pose{x:number;y:number;rotate:number;scaleX:number;scaleY:number;opacity:number}
export type MotionTrack=readonly [Pose,Pose,Pose,Pose,Pose];
interface Direction{lift:number;sweep:number;turn:number;depth:number;mobile:number}
interface Handoff{sweep:number;lift:number;turn:number;direction:1|-1}
const pose=(x=0,y=0,rotate=0,scale=1,opacity=1,stretchX=1,stretchY=1):Pose=>({x,y,rotate,scaleX:scale*stretchX,scaleY:scale*stretchY,opacity});
const mix=(a:Pose,b:Pose,t:number):Pose=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,rotate:a.rotate+(b.rotate-a.rotate)*t,scaleX:a.scaleX+(b.scaleX-a.scaleX)*t,scaleY:a.scaleY+(b.scaleY-a.scaleY)*t,opacity:a.opacity+(b.opacity-a.opacity)*t});
const composed=(start:Pose,midpoint:Pose,end:Pose):MotionTrack=>[start,mix(start,midpoint,.5),midpoint,mix(midpoint,end,.5),end];

/** Illustration distances only: the existing scroll timeline and interpolation are unchanged. */
export const motionDirections:Record<TemplateId,Direction>={
 'royal-marigold':{lift:320,sweep:110,turn:9,depth:.14,mobile:.75},
 'floral-pastel':{lift:270,sweep:240,turn:17,depth:.12,mobile:.72},
 'classic-ivory':{lift:190,sweep:150,turn:7,depth:.09,mobile:.78},
 'palace-arch':{lift:370,sweep:140,turn:8,depth:.24,mobile:.7},
 'garden-courtyard':{lift:290,sweep:220,turn:14,depth:.16,mobile:.72},
 'midnight-sangeet':{lift:330,sweep:160,turn:9,depth:.21,mobile:.72},
 'heritage-block-print':{lift:260,sweep:300,turn:12,depth:.13,mobile:.74},
 'lotus-sandstone':{lift:280,sweep:190,turn:18,depth:.2,mobile:.74},
 'monsoon-blue':{lift:310,sweep:270,turn:14,depth:.23,mobile:.7},
 'modern-editorial':{lift:240,sweep:350,turn:5,depth:.14,mobile:.72},
};
const handoff=(sweep:number,lift:number,turn:number,direction:1|-1):Handoff=>({sweep,lift,turn,direction});
/** Blessing→couple, couple→family, family→programme: three individually composed handoffs. */
export const transitionDirections:Record<TemplateId,readonly [Handoff,Handoff,Handoff]>={
 'royal-marigold':[handoff(340,330,14,1),handoff(430,220,-12,-1),handoff(320,360,10,1)],
 'floral-pastel':[handoff(420,230,24,-1),handoff(480,210,-26,1),handoff(380,310,19,-1)],
 'classic-ivory':[handoff(260,230,8,1),handoff(340,180,-10,-1),handoff(300,260,6,1)],
 'palace-arch':[handoff(350,380,7,1),handoff(410,270,-11,-1),handoff(330,390,8,1)],
 'garden-courtyard':[handoff(370,310,-20,-1),handoff(440,220,22,1),handoff(390,350,-16,-1)],
 'midnight-sangeet':[handoff(310,350,12,1),handoff(390,260,-14,-1),handoff(340,320,10,1)],
 'heritage-block-print':[handoff(450,240,13,-1),handoff(520,180,-16,1),handoff(410,330,9,-1)],
 'lotus-sandstone':[handoff(350,290,26,1),handoff(420,220,-24,-1),handoff(330,340,18,1)],
 'monsoon-blue':[handoff(400,300,-19,-1),handoff(490,240,21,1),handoff(430,350,-16,-1)],
 'modern-editorial':[handoff(490,220,5,1),handoff(540,190,-6,-1),handoff(460,280,4,1)],
};
export function motionTrack(template:TemplateId,layer:MotionLayer,variant=0):MotionTrack{
 const side=variant%2?-1:1;
 if(layer.startsWith('handoff-')){
  const h=transitionDirections[template][Math.min(2,Math.max(0,variant))],x=h.sweep*h.direction;
  switch(layer){
   case 'handoff-background':return composed(pose(0,18,0,1,.12),pose(0,0,0,1,.16),pose(0,-18,0,1,.12));
   case 'handoff-frame':return composed(pose(0,h.lift*.45,0,1,.35),pose(0,0,0,1,.6),pose(0,-h.lift*.4,0,1,.3));
   case 'handoff-foreground':return composed(pose(x*.45,h.lift*.2,h.turn*.12,1,.65),pose(0,0,0,1,.8),pose(-x*.45,-h.lift*.35,-h.turn*.12,1,.45));
   case 'handoff-next':return composed(pose(0,20,0,1,.1),pose(0,0,0,1,.16),pose(0,-20,0,1,.1));
  }
 }
 switch(layer){
  case 'canopy':return composed(pose(0,18,0,1,.55),pose(0,0,0,1,.55),pose(0,-65,0,1,.4));
  case 'botanical':return composed(pose(side*18,30,side*2,1,.55),pose(0,0,0,1,.65),pose(-side*28,-60,-side*2,1,.4));
  case 'frame':return composed(pose(0,60,0,1,.35),pose(0,0,0,1,.5),pose(0,-60,0,1,.3));
  case 'wash':return composed(pose(0,20,0,1,.08),pose(0,0,0,1,.12),pose(0,-20,0,1,.08));
  case 'bridge':return composed(pose(side*30,40,0,1,.3),pose(0,0,0,1,.45),pose(-side*30,-50,0,1,.25));
  case 'diya':return composed(pose(0,20,-1,1,1),pose(0,0,0,1,1),pose(0,-55,1,1,.85));
  case 'chakra':return composed(pose(0,0,-10,1,.42),pose(0,0,0,1,.5),pose(0,0,14,1,.42));
  case 'glow':return [pose(-3,0,0,1,.1),pose(2,-2,0,1,.16),pose(-2,0,0,1,.13),pose(3,-2,0,1,.18),pose(0,0,0,1,.12)];
  case 'flame':return [pose(0,0,-4,1,1,.98,.98),pose(1,-1,3,1,1,1.01,1.05),pose(-1,0,-3,1,1,.97,1.01),pose(1,-1,4,1,1,1.02,1.07),pose(0,0,-2,1,1,.99,1.02)];
  case 'ceremony':return composed(pose(0,12,0,1,.85),pose(0,0,0,1,1),pose(0,-12,0,1,.85));
  case 'petal':return composed(pose(0,12,0,1,.15),pose(0,0,0,1,.2),pose(0,-12,0,1,.15));
  case 'copy':return composed(pose(0,18),pose(),pose(0,-12));
  default:throw new Error('Unknown motion layer');
 }
}
export function scaledTrack(template:TemplateId,track:MotionTrack,mobile:boolean):MotionTrack{
 if(!mobile)return track;
 const distance=motionDirections[template].mobile;
 return track.map(p=>({...p,x:p.x*distance,y:p.y*distance,rotate:p.rotate*distance,scaleX:1+(p.scaleX-1)*distance,scaleY:1+(p.scaleY-1)*distance})) as unknown as MotionTrack;
}
export function sampleTrack(track:MotionTrack,progress:number):Pose{
 const p=Math.max(0,Math.min(1,progress)),segment=Math.min(3,Math.floor(p*4));
 return mix(track[segment],track[segment+1],p*4-segment);
}
export function motionAttributes(template:TemplateId,layer:MotionLayer,variant=0){
 const track=motionTrack(template,layer,variant),mobile=scaledTrack(template,track,true);
 const style:Record<string,string>={};
 for(const [prefix,values] of [['desktop',track],['mobile',mobile]] as const){values.forEach((p,i)=>{
  style[`--${prefix}-x${i}`]=`${p.x}px`;style[`--${prefix}-y${i}`]=`${p.y}px`;style[`--${prefix}-r${i}`]=`${p.rotate}deg`;
  style[`--${prefix}-u${i}`]=String(p.scaleX);style[`--${prefix}-v${i}`]=String(p.scaleY);style[`--${prefix}-o${i}`]=String(p.opacity);
 });}
 return {'data-motion-layer':layer,'data-motion-variant':variant,style:style as CSSProperties};
}
