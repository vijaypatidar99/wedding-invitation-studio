import type { CSSProperties } from 'react';
import type { TemplateId } from './model';

export interface Palette {
  id: string;
  name: string;
  background: string;
  text: string;
  accent: string;
  border: string;
  ornament: string;
  scene: string;
  sceneText: string;
  soft: string;
}
const palette = (id:string,name:string,background:string,text:string,accent:string,scene:string,sceneText:string,soft:string):Palette => ({
  id,name,background,text,accent,border:text+'55',ornament:accent,scene,sceneText,soft,
});
export const palettes: Record<TemplateId, readonly Palette[]> = {
  'royal-marigold': [
    palette('default','Saffron & Gold','#fff4d9','#742b1c','#a75015','#803b23','#ffe5a2','#f3d398'),
    palette('vermilion-ivory','Vermilion & Ivory','#fff8eb','#811f2b','#b04b35','#812634','#ffead1','#f4dfd1'),
    palette('emerald-antique','Emerald & Antique Gold','#f5f1df','#183f32','#786122','#194b3c','#f3dda0','#e6e6cd'),
  ],
  'floral-pastel': [
    palette('default','Blush & Rosewood','#fff9f7','#603e4c','#9a5e73','#edd4db','#5c3446','#f6e4e8'),
    palette('lavender-pearl','Lavender & Pearl','#f7f4fb','#483654','#7b608c','#dcd3e9','#483654','#ebe4f2'),
    palette('peach-olive','Peach & Olive','#fff5e9','#4c5032','#7b7a46','#e7d8bd','#42482c','#f1e6d2'),
  ],
  'classic-ivory': [
    palette('default','Ivory & Champagne','#fcf9ef','#464035','#88714a','#e6dac0','#51412c','#f2ebdd'),
    palette('porcelain-navy','Porcelain & Navy','#f7f7f2','#243953','#566e88','#dce3e9','#243953','#e9edf0'),
    palette('parchment-bordeaux','Parchment & Bordeaux','#f9efdf','#63333c','#905261','#e6cfc4','#63333c','#f0e1d2'),
  ],
  'palace-arch': [
    palette('default','Burgundy & Old Gold','#411c2a','#f7e9d1','#ccaa70','#682c40','#f4dba8','#522738'),
    palette('peacock-brass','Peacock & Brass','#153e43','#f4edda','#d4b575','#22555a','#f4dfb2','#244b4d'),
    palette('indigo-silver','Indigo & Silver','#242941','#f1edf0','#bbc4da','#383c5e','#edf1fa','#303650'),
  ],
  'garden-courtyard': [
    palette('default','Sage & Linen','#f4f6ed','#304a3c','#58725a','#e0e8d1','#304a3c','#e8ecdd'),
    palette('jasmine-moss','Jasmine & Moss','#faf8e9','#3b4a25','#6e7a40','#e3e4be','#3b4a25','#eef0d5'),
    palette('eucalyptus-stone','Eucalyptus & Stone','#eef4f0','#304d4e','#547879','#d6e4de','#304d4e','#e0ebe5'),
  ],
  'midnight-sangeet': [
    palette('default','Midnight & Gold','#171d38','#f4ead6','#d0ae67','#293153','#f4dca3','#252b47'),
    palette('aubergine-copper','Aubergine & Copper','#332137','#fae9de','#dfb18b','#4a2d4b','#f6d3b4','#432b45'),
    palette('forest-moonlight','Forest & Moonlight','#162f2b','#f2edda','#c2c799','#25463f','#e3e7b9','#224039'),
  ],
  'heritage-block-print': [
    palette('default','Terracotta & Cream','#f9ead5','#7c3725','#9d472c','#93432e','#ffe5c4','#eed5b6'),
    palette('indigo-cotton','Indigo & Cotton','#f5f1e5','#2a426c','#4e6590','#304b77','#f6ecd9','#e3e5df'),
    palette('madder-sand','Madder & Sand','#f3e4cf','#762e43','#a14559','#87394d','#fbe3c8','#e9cdbd'),
  ],
  'lotus-sandstone': [
    palette('default','Lotus & Sandstone','#e9dccc','#644249','#93606a','#d1b5a3','#603c45','#f5ece2'),
    palette('rose-quartz','Rose Quartz & Plum','#f6e8e9','#633a54','#94617c','#e2c2cf','#5b354e','#fff4f3'),
    palette('clay-jasmine','Clay & Jasmine','#f4eddd','#5c4939','#8a6948','#ddc9a9','#58432e','#fffaec'),
  ],
  'monsoon-blue': [
    palette('default','Indigo & Rain','#eef3f6','#28466d','#416895','#233e63','#f2f4f2','#dfe8f1'),
    palette('teal-cloud','Teal & Cloud','#edf4f1','#245454','#477d78','#1e4e50','#f1f6ee','#dae9e3'),
    palette('slate-mist','Slate & Mist','#f0f1f5','#3d4963','#657590','#35425b','#f5f3ee','#e0e4ec'),
  ],
  'modern-editorial': [
    palette('default','Paper & Charcoal','#faf9f4','#292c29','#666b5d','#e6e4d9','#292c29','#eeeee7'),
    palette('ink-cobalt','Ink & Cobalt','#f5f7fc','#243b72','#3b5cac','#dfe5f3','#243b72','#e8edf7'),
    palette('linen-oxblood','Linen & Oxblood','#f8efe6','#5f2937','#8c4b55','#e7d5cb','#5f2937','#efe0d6'),
  ],
};
export function paletteFor(template:TemplateId,id='default'):Palette { return palettes[template].find(p=>p.id===id) ?? palettes[template][0]; }
export function allowedPalette(template:TemplateId,id:string) { return palettes[template].some(p=>p.id===id); }
export function paletteTokens(p:Palette):CSSProperties {
  return {'--paper':p.background,'--ink':p.text,'--accent':p.accent,'--line':p.border,'--ornament':p.ornament,'--scene':p.scene,'--scene-ink':p.sceneText,'--soft':p.soft} as CSSProperties;
}
