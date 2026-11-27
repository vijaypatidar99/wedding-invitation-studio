import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { InvitationPage } from '../src/templates/InvitationPage';
import { exampleInvitation, nameFields, templates } from '../src/shared/model';
it.each(templates)('$name includes all six names, three views and the complete ordered schedule',template=>{
  const v={...exampleInvitation(),template:template.id};
  const html=renderToStaticMarkup(<InvitationPage invitation={v}/>);
  for(const [key] of nameFields) expect(html).toContain(v[key]);
  expect(html).toContain('data-view="welcome"');expect(html).toContain('data-view="family"');expect(html).toContain('data-view="functions"');
  expect(html.indexOf('class="couple"')).toBeLessThan(html.indexOf('Together with our families'));
  expect(html.indexOf('class="families"')).toBeLessThan(html.indexOf('class="celebrations"'));
  expect(html.indexOf('Haldi')).toBeLessThan(html.indexOf('Sangeet'));
  expect(html).toContain('Suraj Courtyard');expect(html).toContain('Gulmohar Palace');
  expect(html).not.toContain('Calendar');expect(html).not.toContain('Wishes');
  expect((html.match(/class="directions"/g)??[]).length).toBe(3);
});
it('escapes custom text and renders Hindi with no schedule when empty',()=>{
  const v=exampleInvitation();v.language='hi';v.brideName='<script>alert(1)</script>';v.welcomeMessage='<img src=x onerror=alert(1)>';v.events=[];
  const html=renderToStaticMarkup(<InvitationPage invitation={v}/>);
  expect(html).toContain('&lt;script&gt;');expect(html).not.toContain('<script>');expect(html).toContain('वधू के माता-पिता');expect(html).not.toContain('class="celebrations"');
});
