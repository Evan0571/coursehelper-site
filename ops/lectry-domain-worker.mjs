// Keep the established GitHub Pages origin and OAuth issuer available while
// Lectry gets its own hostname. No account, token, storage or billing migration.
const origin = 'https://coursehelper.app';

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.hostname === 'www.lectry.app') {
      url.hostname = 'lectry.app';
      url.protocol = 'https:';
      return Response.redirect(url.href, 308);
    }
    if (!['GET', 'HEAD'].includes(request.method)) {
      return new Response('Method not allowed', {status: 405, headers: {Allow: 'GET, HEAD'}});
    }
    const target = new URL(url.pathname + url.search, origin);
    const response = await fetch(new Request(target, request), {redirect: 'manual'});
    const headers = new Headers(response.headers);
    const location = headers.get('Location');
    if (location) {
      const destination = new URL(location, target);
      if (destination.origin === origin) {
        destination.hostname = 'lectry.app';
        destination.protocol = 'https:';
        headers.set('Location', destination.href);
      }
    }
    return new Response(response.body, {status: response.status, statusText: response.statusText, headers});
  }
};
