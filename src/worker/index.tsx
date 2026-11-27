import { renderToString } from 'react-dom/server';
import { guestRoute } from '../shared/guest';
import { invitationSchema } from '../shared/model';
import { InvitationPage } from '../templates/InvitationPage';
import styles from '../templates/invitation.css?inline';
import { type Env, load, authorized, createInvitation, updateInvitation } from './store';

const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const escapeTitle = (s: string) => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url), path = url.pathname;
    try {
      if (path.startsWith('/api/')) {
        const create = path === '/api/invitations' && request.method === 'POST';
        const match = path.match(/^\/api\/invitations\/([a-z0-9-]+)(\/editor)?$/);
        if (!create && !match) return json({ message: 'Not found.' }, 404);
        if (!create && !((request.method === 'GET' && match?.[2]) || (request.method === 'PUT' && !match?.[2]))) return json({ message: 'Method not allowed.' }, 405);
        // No CORS access, and reject cross-origin browser mutations.
        if (request.method !== 'GET' && request.headers.get('Origin') && request.headers.get('Origin') !== url.origin) return json({ message: 'Invalid request origin.' }, 403);
        const stored = create ? null : await load(env.DB, match![1]);
        if (!create && !stored) return json({ message: 'Invitation not found.' }, 404);
        if (stored && !await authorized(request, stored)) return json({ message: 'This private edit link is missing or invalid.' }, 401);
        if (request.method === 'GET' && stored) return json({ invitation: stored.invitation, slug: stored.slug });
        if (!request.headers.get('Content-Type')?.includes('application/json')) return json({ message: 'Send JSON.' }, 415);
        const raw = await request.text();
        if (new TextEncoder().encode(raw).length > 131072) return json({ message: 'Invitation is too large.' }, 413);
        let body: unknown;
        try { body = JSON.parse(raw); } catch { return json({ message: 'Invalid JSON.' }, 400); }
        const parsed = invitationSchema.safeParse(body);
        if (!parsed.success) return json({ message: 'Please check the highlighted fields.', errors: Object.fromEntries(parsed.error.issues.map(i => [i.path.join('.'), i.message])) }, 400);
        if (create) {
          const { slug, token } = await createInvitation(env.DB, parsed.data);
          return json({ slug, guestUrl: `${url.origin}/i/${slug}`, editUrl: `${url.origin}/edit/${slug}#token=${token}` }, 201);
        }
        if (!await updateInvitation(env.DB, stored!, parsed.data)) return json({ message: 'An event does not belong to this invitation. Reload the private editor.' }, 400);
        return json({ slug: stored!.slug, guestUrl: `${url.origin}/i/${stored!.slug}` });
      }
      if (path.startsWith('/i/')) {
        const route = guestRoute(path);
        if (!route) return new Response('Invitation not found.', { status: 404 });
        const stored = await load(env.DB, route.slug);
        if (!stored) return new Response('Invitation not found.', { status: 404 });
        const v = stored.invitation, basePath = `/i/${route.slug}`;
        // Preserve earlier shared subpaths as native anchors in the continuous story.
        if (route.view !== 'welcome') return Response.redirect(`${url.origin}${basePath}#${route.view}`,302);
        const shell = await env.ASSETS.fetch(new Request(new URL('/guest',url)));
        if (!shell.ok) throw new Error('Guest shell unavailable');
        const content = renderToString(<InvitationPage invitation={v}/>);
        // Public view model only. Escape script delimiters, including user-entered text.
        const boot = JSON.stringify({ invitation:v }).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
        const html = (await shell.text())
          .replace('<html lang="en">',()=>`<html lang="${v.language}">`)
          .replace('<title>Wedding invitation</title>',()=>`<title>${escapeTitle(v.brideName)} &amp; ${escapeTitle(v.groomName)}</title>`)
          .replace('</head>',()=>`<style>${styles}</style></head>`)
          .replace('<!--guest-content-->',()=>content)
          .replace('<!--guest-data-->',()=>`<script id="guest-data" type="application/json">${boot}</script>`);
        const scriptPolicy = import.meta.env.DEV ? "'self' 'unsafe-inline'" : "'self'";
        return new Response(html, { headers: {
          'Content-Type':'text/html; charset=utf-8', 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff',
          'Content-Security-Policy':`default-src 'none'; script-src ${scriptPolicy}; style-src 'self' 'unsafe-inline'; connect-src 'self' ws:; media-src 'self'; img-src 'self' data:; font-src 'self'; base-uri 'none'; frame-ancestors 'self'`,
        } });
      }
      return env.ASSETS.fetch(request);
    } catch {
      // Never log request bodies, authorization headers, hashes, or raw edit links.
      return path.startsWith('/api/') ? json({ message: 'Unable to save or load the invitation. Please try again.' }, 500)
        : new Response(`<h1>${escapeTitle('Invitation unavailable')}</h1><p>Please try again.</p>`, { status: 500, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    }
  },
};
