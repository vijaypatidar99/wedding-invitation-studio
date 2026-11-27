import { useEffect, type RefObject } from 'react';
import type { TemplateId } from '../shared/model';
import { motionTrack, sampleTrack, scaledTrack, type MotionLayer } from './motion';

/** CSS and fallback share a linear cover timeline and the same five sampled poses. */
export function useScrollStory(root:RefObject<HTMLElement|null>,template:TemplateId,thumbnail:boolean){
  useEffect(()=>{
    const node=root.current,win=node?.ownerDocument.defaultView;
    if(!node || !win || thumbnail)return;
    const reduced=win.matchMedia('(prefers-reduced-motion: reduce)');
    const css=(win as Window & {CSS?:{supports(property:string,value:string):boolean}}).CSS;
    const native=Boolean(css?.supports('animation-timeline','view()') && css?.supports('view-timeline-name','--scene') && css?.supports('animation-range','cover 0% cover 100%') && css?.supports('animation-duration','auto'));
    let frame=0,disposed=false;
    const port=(()=>{
      for(let parent=node.parentElement;parent && parent!==node.ownerDocument.documentElement;parent=parent.parentElement){
        if(/auto|scroll|overlay/.test(win.getComputedStyle(parent).overflowY) && parent.scrollHeight>parent.clientHeight)return parent;
      }
      return null;
    })();
    const target:Window|HTMLElement=port ?? win;
    const layers=()=>[...node.querySelectorAll<HTMLElement>('[data-motion-layer]')];
    function clear(){for(const layer of layers()){layer.style.removeProperty('transform');layer.style.removeProperty('opacity');}}
    function draw(){
      frame=0;if(disposed)return;
      if(reduced.matches){node.dataset.motionEngine='reduced';clear();return;}
      if(native){node.dataset.motionEngine='css';clear();return;}
      node.dataset.motionEngine='fallback';
      const viewport=port?port.clientHeight:win.innerHeight;
      const top=port?port.getBoundingClientRect().top+port.clientTop:0;
      const mobile=(port?port.clientWidth:win.innerWidth)<=560;
      const progress=new Map<Element,number>();
      for(const layer of layers()){
        const scene=layer.closest<HTMLElement>('[data-scroll-scene]');if(!scene)continue;
        if(!progress.has(scene)){
          const bounds=scene.getBoundingClientRect();
          // Equivalent to CSS view timeline's `cover 0%` through `cover 100%`.
          progress.set(scene,Math.max(0,Math.min(1,(top+viewport-bounds.top)/(viewport+bounds.height))));
        }
        const track=scaledTrack(template,motionTrack(template,layer.dataset.motionLayer as MotionLayer,Number(layer.dataset.motionVariant ?? 0)),mobile);
        const pose=sampleTrack(track,progress.get(scene)!);
        layer.style.transform=`translate3d(${pose.x}px,${pose.y}px,0) rotate(${pose.rotate}deg) scale(${pose.scaleX},${pose.scaleY})`;
        layer.style.opacity=String(pose.opacity);
      }
    }
    const schedule=()=>{if(!disposed && !frame)frame=win.requestAnimationFrame(draw);};
    // No perpetual RAF, easing catch-up, timers, or animation state to keep moving at rest.
    if(!native)target.addEventListener('scroll',schedule,{passive:true});
    win.addEventListener('resize',schedule);reduced.addEventListener('change',schedule);
    const resize=typeof ResizeObserver!=='undefined'?new ResizeObserver(schedule):null;
    resize?.observe(node);if(port)resize?.observe(port);
    const changes=typeof MutationObserver!=='undefined'?new MutationObserver(schedule):null;
    changes?.observe(node,{childList:true,subtree:true});
    node.ownerDocument.fonts?.ready.then(schedule);
    schedule();
    return()=>{disposed=true;target.removeEventListener('scroll',schedule);win.removeEventListener('resize',schedule);reduced.removeEventListener('change',schedule);resize?.disconnect();changes?.disconnect();if(frame)win.cancelAnimationFrame(frame);clear();delete node.dataset.motionEngine;};
  },[root,template,thumbnail]);
}
