import { test, expect } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { exampleInvitation, templates, nameFields } from '../../src/shared/model';

test('complete browser flow: validation, ten previews, generate, share and private edit',async({page,request,context})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.goto('/');
  await page.keyboard.press('Tab');await expect(page.getByRole('link',{name:'Saath home'})).toBeFocused();
  await page.getByRole('button',{name:'Generate Invitation Link'}).click();
  for(const [key] of nameFields) await expect(page.locator(`#field-${key}`)).toHaveAttribute('aria-invalid','true');
  await page.getByRole('button',{name:'Try Riya & Aman’s example'}).click();
  const frame=page.frameLocator('iframe[title="Full invitation preview"]');
  for(const template of templates){
    await page.getByRole('button',{name:`Preview ${template.name}`,exact:true}).click();
    await expect(frame.locator('.invitation')).toHaveAttribute('data-template',template.id);
    for(const [key] of nameFields) await expect(frame.locator('.invitation')).toContainText(exampleInvitation()[key]);
    await expect(frame.locator('.event')).toHaveCount(3);
  }
  await page.getByRole('button',{name:'Preview Royal Marigold',exact:true}).click();
  const previewText=await frame.locator('.invitation').innerText();
  await page.getByRole('button',{name:'Generate Invitation Link'}).click();
  await expect(page.getByLabel('Guest link',{exact:true})).toBeVisible();
  const guestUrl=await page.getByLabel('Guest link',{exact:true}).inputValue();
  const editUrl=await page.getByLabel('Private edit link',{exact:true}).inputValue();
  const token=new URLSearchParams(new URL(editUrl).hash.slice(1)).get('token')!;
  expect(new URL(guestUrl).origin).toBe('http://127.0.0.1:5173');expect(guestUrl).not.toContain(token);
  await page.getByRole('button',{name:'Copy Link',exact:true}).click();expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe(guestUrl);
  await page.getByRole('button',{name:'Copy Private Edit Link',exact:true}).click();expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe(editUrl);
  const whatsapp=await page.getByRole('link',{name:'Share on WhatsApp'}).getAttribute('href');expect(decodeURIComponent(whatsapp!)).toContain(guestUrl);expect(whatsapp).not.toContain(token);
  const guest=await context.newPage();await guest.goto(guestUrl);expect(await guest.locator('.invitation').innerText()).toBe(previewText);
  expect(await guest.content()).not.toContain(token);expect(await guest.content()).not.toContain('edit_token_hash');
  await guest.getByRole('navigation',{name:'Invitation views'}).getByRole('link',{name:'Functions',exact:true}).click();
  await expect(guest.getByRole('link',{name:'Get Directions'})).toHaveCount(3);
  const haldi=guest.locator('.event').filter({hasText:'Haldi'});await expect(haldi.getByRole('link')).toHaveCount(0);
  const slug=new URL(guestUrl).pathname.split('/').pop();
  for(const authorization of ['', 'Bearer bad-token']){
    const r=await request.get(`/api/invitations/${slug}/editor`,{headers:{Authorization:authorization}});expect(r.status()).toBe(401);
    const w=await request.put(`/api/invitations/${slug}`,{headers:{Authorization:authorization},data:exampleInvitation()});expect(w.status()).toBe(401);
  }
  const duplicate=await request.post('/api/invitations',{data:exampleInvitation()});expect(duplicate.status()).toBe(201);const duplicateData=await duplicate.json();expect(duplicateData.guestUrl).not.toBe(guestUrl);
  const otherToken=new URLSearchParams(new URL(duplicateData.editUrl).hash.slice(1)).get('token');
  expect((await request.get(`/api/invitations/${slug}/editor`,{headers:{Authorization:`Bearer ${otherToken}`}})).status()).toBe(401);
  await page.goto(editUrl);await expect(page.getByLabel('Bride *',{exact:true})).toHaveValue('Riya Sharma');
  const before=await request.get(`/api/invitations/${slug}/editor`,{headers:{Authorization:`Bearer ${token}`}});const beforeData=await before.json();
  await page.locator('#event-1-localDate').fill('2026-12-12');await page.locator('#event-1-startTime').fill('17:00');
  await page.getByLabel('Invitation language').selectOption('hi');
  await page.getByRole('button',{name:'Preview Palace Arch',exact:true}).click();
  await page.getByRole('button',{name:'Save Changes',exact:true}).click();await expect(page.getByLabel('Guest link',{exact:true})).toHaveValue(guestUrl);
  await guest.reload();await expect(guest.locator('.invitation')).toHaveAttribute('data-template','palace-arch');await expect(guest.locator('.welcome-message')).toContainText('सादर आमंत्रित');
  expect(await guest.locator('.event h3').allTextContents()).toEqual(['हल्दी','संगीत','विवाह']);
  await expect(guest.locator('.day').nth(0).locator('.event')).toHaveCount(1);await expect(guest.locator('.day').nth(1).locator('.event')).toHaveCount(2);
  const after=await request.get(`/api/invitations/${slug}/editor`,{headers:{Authorization:`Bearer ${token}`}});const afterData=await after.json();expect(afterData.invitation.events[1].id).toBe(beforeData.invitation.events[1].id);
  const rejected=await request.put(`/api/invitations/${slug}`,{headers:{Authorization:`Bearer ${token}`},data:{...afterData.invitation,brideName:''}});expect(rejected.status()).toBe(400);
  await page.reload();await expect(page.getByLabel('Bride *',{exact:true})).toHaveValue('Riya Sharma');await expect(page.locator('#event-1-startTime')).toHaveValue('17:00');
  await page.getByRole('button',{name:'Remove function 1',exact:true}).click();await page.getByRole('button',{name:'Save Changes',exact:true}).click();await expect(page.getByText('Changes saved. Your guest link is unchanged.')).toBeVisible();
  await guest.reload();await expect(guest.locator('.event')).toHaveCount(2);
  const html=await (await request.get(guestUrl)).text();for(const [key] of nameFields)expect(html).toContain(exampleInvitation()[key]);expect(html).toContain('संगीत');expect(html).not.toContain('Add to Calendar');expect(html).not.toContain('Wedding Wishes');
  writeFileSync('test-results/sample-guest-url.txt',guestUrl+'\n');
  expect(errors).toEqual([]);
});

test('all ten redesigned sites: three views, desktop/phone and long English/Hindi names',async({page,request})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const language of ['en','hi'] as const){
    for(const template of templates){
      const v=exampleInvitation();v.template=template.id;v.language=language;
      for(const [key] of nameFields) v[key]=language==='hi' ? ({brideName:'रिया अनन्या शर्मा',groomName:'अमन आदित्य वर्मा',brideMotherName:'श्रीमती सुनीता देवी शर्मा',brideFatherName:'श्री राजेश कुमार शर्मा',groomMotherName:'श्रीमती मीना देवी वर्मा',groomFatherName:'श्री सुरेश चन्द्र वर्मा'}[key]+' एवं परिवार के स्नेह सहित') : v[key]+' Chandrashekhar-Raghavendran';
      v.events.push({...v.events[0],kind:'mehndi',startTime:'14:00'}, {...v.events[0],kind:'custom',customName:language==='hi'?'परिवार के साथ दोपहर का भोजन':'Lunch with our families',startTime:'12:30'});
      const r=await request.post('/api/invitations',{data:v});expect(r.status()).toBe(201);const data=await r.json();
      for(const viewport of [{width:390,height:844},{width:1440,height:1000}]){
        await page.setViewportSize(viewport);
        for(const view of ['welcome','family','functions']){
          await page.goto(data.guestUrl+(view==='welcome'?'':`/${view}`));
          await expect(page.locator('.invitation')).toHaveAttribute('data-enhanced','true');
          await expect(page.locator(`[data-view="${view}"]`)).toBeVisible();
          if(view==='family') for(const [key] of nameFields) await expect(page.locator('.family-view')).toContainText(v[key]);
          if(view==='functions'){
            await expect(page.locator('.event')).toHaveCount(5);
            await expect(page.getByRole('navigation',{name:language==='hi'?'समारोह की तिथियाँ':'Wedding days'})).toBeVisible();
            const dir=page.locator('.event').filter({hasText:language==='hi'?'संगीत':'Sangeet'}).getByRole('link');await expect(dir).toHaveCount(1);
          }
          expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
          const overflows=await page.locator(`[data-view="${view}"] .couple>span,[data-view="${view}"] .family-panel,[data-view="${view}"] .event-description,[data-view="${view}"] .day`).evaluateAll(elements=>elements.filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.className));expect(overflows).toEqual([]);
          await page.screenshot({path:`test-results/designs/${template.id}-${language}-${viewport.width}-${view}.png`,fullPage:true});
        }
      }
    }
  }
  expect(errors).toEqual([]);
});

test('phone editor: custom function, validation, venue inheritance and private shell protection',async({page})=>{
  await page.setViewportSize({width:390,height:844});await page.goto('/');
  await page.getByRole('button',{name:'Try Riya & Aman’s example'}).click();
  await page.getByRole('button',{name:'Add Function',exact:false}).click();
  await page.locator('#event-3-kind').selectOption('custom');
  await page.locator('#event-3-customName').fill('परिवार का मिलन');
  await page.locator('#event-3-startTime').fill('12:30');
  await page.getByLabel('Main venue *',{exact:true}).fill('A new main venue');
  await page.getByLabel('Google Maps link (optional)',{exact:true}).first().fill('https://evil.test/maps');
  await page.getByRole('button',{name:'Generate Invitation Link'}).click();
  await expect(page.getByText('Enter a supported HTTPS Google Maps link.',{exact:true})).toBeVisible();
  await expect(page.locator('#event-3-customName')).toHaveValue('परिवार का मिलन');
  await page.getByLabel('Google Maps link (optional)',{exact:true}).first().fill('');
  const frame=page.frameLocator('iframe[title="Full invitation preview"]');
  await frame.getByRole('link',{name:'Explore the celebrations',exact:true}).click();
  await expect(frame.locator('.event').filter({hasText:'Sangeet'})).toContainText('A new main venue');
  await expect(frame.locator('.event').filter({hasText:'Haldi'})).toContainText('Suraj Courtyard');
  await expect(frame.locator('.directions')).toHaveCount(0);
  await page.getByRole('button',{name:'Generate Invitation Link'}).click();await expect(page.getByLabel('Guest link',{exact:true})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:'test-results/editor-phone.png',fullPage:true,mask:[page.getByLabel('Private edit link',{exact:true})]});
  const editUrl=await page.getByLabel('Private edit link',{exact:true}).inputValue();
  await page.goto(editUrl.split('#')[0]);await expect(page.getByRole('heading',{name:'Private link required'})).toBeVisible();await expect(page.locator('#field-brideName')).toHaveCount(0);
});
