import { expect, it } from 'vitest';
import { guestRoute, viewHref } from '../src/shared/guest';
import { invitationSchema, exampleInvitation } from '../src/shared/model';
it('keeps old guest URLs and exposes readable direct view routes',()=>{
  expect(guestRoute('/i/riya-and-aman')).toEqual({slug:'riya-and-aman',view:'welcome'});
  expect(guestRoute('/i/riya-and-aman/family')).toEqual({slug:'riya-and-aman',view:'family'});
  expect(guestRoute('/i/riya-and-aman/functions/')).toEqual({slug:'riya-and-aman',view:'functions'});
  expect(guestRoute('/i/riya-and-aman/private')).toBeNull();
  expect(guestRoute('/i/a/family/other')).toBeNull();
  expect(viewHref('/i/riya-and-aman','welcome')).toBe('/i/riya-and-aman');
  expect(viewHref('/i/riya-and-aman','family')).toBe('/i/riya-and-aman/family');
});
it('defaults older payloads to music off and validates the finite track list',()=>{
  const {musicTrack:_,...old}=exampleInvitation();
  expect(invitationSchema.parse(old).musicTrack).toBe('off');
  expect(invitationSchema.parse({...old,musicTrack:'strings'}).musicTrack).toBe('strings');
  expect(invitationSchema.safeParse({...old,musicTrack:'https://untrusted.test/audio.mp3'}).success).toBe(false);
});
