import { test, expect } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { exampleInvitation, templates, nameFields } from '../../src/shared/model';

const base='http://127.0.0.1:5173';
test('direct views, Back/Forward, keyboard access and uninterrupted optional music',async({page,request})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  const v=exampleInvitation();v.musicTrack='strings';
  const created=await request.post('/api/invitations',{data:v});expect(created.status()).toBe(201);const data=await created.json();
  const audioRequests:string[]=[];page.on('request',r=>{if(r.url().endsWith('.wav'))audioRequests.push(r.url());});
  await page.setViewportSize({width:390,height:844});await page.goto(data.guestUrl);
  await expect(page.locator('.invitation')).toHaveAttribute('data-enhanced','true');
  expect(audioRequests).toEqual([]);
  await expect(page.locator('audio')).not.toHaveAttribute('src',/./);
  // Text is already visible while the decorative opening animation is running.
  await expect(page.locator('.welcome-view .couple')).toBeVisible();await expect(page.locator('.welcome-view .wedding-date')).toBeVisible();await expect(page.locator('.welcome-view .welcome-message')).toBeVisible();
  await page.getByRole('button',{name:'Play Music',exact:true}).click();
  await expect.poll(()=>page.locator('audio').evaluate(a=>(a as HTMLAudioElement).currentTime)).toBeGreaterThan(.3);
  const before=await page.locator('audio').evaluate(a=>(a as HTMLAudioElement).currentTime);
  await page.getByRole('link',{name:'Explore the celebrations',exact:true}).click();
  await expect(page).toHaveURL(data.guestUrl+'/functions');
  await expect(page.locator('[data-view="functions"] h1')).toBeFocused();
  await expect(page.getByRole('button',{name:'Pause Music',exact:true})).toBeVisible();
  await expect.poll(()=>page.locator('audio').evaluate(a=>(a as HTMLAudioElement).currentTime)).toBeGreaterThan(before);
  const nav=page.getByRole('navigation',{name:'Invitation views'});
  await nav.getByRole('link',{name:'Family',exact:true}).click();await expect(page).toHaveURL(data.guestUrl+'/family');
  for(const [key] of nameFields)await expect(page.locator('.family-view')).toContainText(v[key]);
  await page.goBack();await expect(page.locator('[data-view="functions"]')).toBeVisible();
  await page.goForward();await expect(page.locator('[data-view="family"]')).toBeVisible();
  expect(await page.locator('audio').evaluate(a=>(a as HTMLAudioElement).paused)).toBe(false);
  await page.getByRole('button',{name:'Pause Music',exact:true}).click();expect(await page.locator('audio').evaluate(a=>(a as HTMLAudioElement).paused)).toBe(true);
  await page.reload();await expect(page.locator('[data-view="family"]')).toBeVisible();
  await expect(page.getByRole('button',{name:'Play Music',exact:true})).toBeVisible();
  await page.goto(data.guestUrl+'/functions');await page.reload();await expect(page.locator('.event')).toHaveCount(3);
  await page.getByRole('navigation',{name:'Wedding days'}).getByRole('link').last().click();await expect(page).toHaveURL(/#day-2026-12-12$/);
  const dayTop=await page.locator('#day-2026-12-12').evaluate(e=>e.getBoundingClientRect().top);expect(dayTop).toBeGreaterThanOrEqual(110);
  await nav.getByRole('link',{name:'Welcome',exact:true}).focus();await page.keyboard.press('Enter');await expect(page).toHaveURL(data.guestUrl);await expect(page.locator('.couple')).toBeFocused();
  // Couple can change music through the same private editor, preserving the URL.
  await page.goto(data.editUrl);await page.getByLabel('Optional invitation music').selectOption('flute');
  const preview=page.frameLocator('iframe[title="Full invitation preview"]');
  await preview.getByRole('button',{name:'Play Music',exact:true}).click();await expect(preview.getByRole('button',{name:'Pause Music',exact:true})).toBeVisible();
  const oldPreviewAudio=await preview.locator('audio').elementHandle();
  await page.getByRole('button',{name:'Preview Floral Pastel',exact:true}).click();
  expect(await oldPreviewAudio!.evaluate(a=>(a as HTMLAudioElement).paused)).toBe(true);
  await expect(preview.getByRole('button',{name:'Play Music',exact:true})).toBeVisible();
  await preview.getByRole('navigation',{name:'Invitation views'}).getByRole('link',{name:'Family',exact:true}).click();await expect(preview.locator('.family-view')).toBeVisible();
  await page.getByRole('button',{name:'Save Changes',exact:true}).click();await expect(page.getByLabel('Guest link',{exact:true})).toHaveValue(data.guestUrl);
  const familyPreview=await preview.locator('.family-view').innerText();
  const guest=await page.context().newPage();await guest.setViewportSize({width:390,height:844});await guest.goto(data.guestUrl+'/family');await expect(guest.locator('.invitation')).toHaveAttribute('data-enhanced','true');expect(await guest.locator('.family-view').innerText()).toBe(familyPreview);
  await page.getByRole('button',{name:'1. Your details',exact:true}).click();await page.getByLabel('Optional invitation music').selectOption('off');await page.getByRole('button',{name:'Save Changes',exact:true}).click();await expect(page.getByText('Changes saved. Your guest link is unchanged.')).toBeVisible();
  await guest.reload();await expect(guest.locator('audio')).toHaveCount(0);await expect(guest.getByRole('button',{name:'Play Music',exact:true})).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('no JavaScript and reduced motion preserve every view and all navigation',async({browser,request})=>{
  const v=exampleInvitation();v.language='hi';v.musicTrack='strings';
  const r=await request.post('/api/invitations',{data:v});const data=await r.json();
  const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});const page=await context.newPage();
  await page.goto(data.guestUrl);await expect(page.locator('.welcome-view .couple')).toBeVisible();
  await page.getByRole('link',{name:'विवाह समारोह देखें',exact:true}).click();await expect(page).toHaveURL(data.guestUrl+'/functions');await expect(page.locator('.event')).toHaveCount(3);await expect(page.locator('.day').last()).toBeVisible();
  await page.getByRole('navigation',{name:'निमंत्रण के भाग'}).getByRole('link',{name:'परिवार',exact:true}).click();await expect(page.locator('.parent-name')).toHaveCount(4);await expect(page.locator('.family-panel').last()).toBeVisible();
  await expect(page.getByRole('button',{name:'संगीत चलाएँ'})).toHaveCount(0);await context.close();
  const reduced=await browser.newContext({reducedMotion:'reduce',viewport:{width:390,height:844}});const quiet=await reduced.newPage();await quiet.goto(data.guestUrl+'/functions');
  await expect(quiet.locator('.invitation')).toHaveAttribute('data-enhanced','true');
  expect(await quiet.locator('.day').last().evaluate(e=>getComputedStyle(e).opacity)).toBe('1');
  const animations=await quiet.locator('.invitation *').evaluateAll(es=>es.filter(e=>getComputedStyle(e).animationName!=='none').map(e=>e.className));expect(animations).toEqual([]);
  await reduced.close();
});

test('capture all ten mobile welcomes with one realistic wedding for design review',async({page,request})=>{
  mkdirSync('docs/review/mobile',{recursive:true});
  const links:Record<string,string>={};
  await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});
  for(const template of templates){
    const v=exampleInvitation();v.template=template.id;
    const r=await request.post('/api/invitations',{data:v});expect(r.status()).toBe(201);const data=await r.json();links[template.id]=data.guestUrl;
    await page.goto(data.guestUrl);await expect(page.locator('.invitation')).toHaveAttribute('data-enhanced','true');
    await expect(page.locator('.couple')).toBeVisible();
    await page.screenshot({path:`docs/review/mobile/${template.id}.png`,fullPage:true});
  }
  writeFileSync('docs/review/sample-links.json',JSON.stringify(links,null,2)+'\n');
});
