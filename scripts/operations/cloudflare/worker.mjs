const PRIMARY = 'https://origin.escoretech.com.mx';
const BACKUP = 'https://d27e2598.escoretech.pages.dev';

export async function serve(request, fetcher = fetch) {
  const url = new URL(request.url);
  const readOnly = ['GET', 'HEAD'].includes(request.method);
  const dynamic = /^\/(api|admin)(\/|$)/.test(url.pathname);
  const upstream = new URL(url.pathname + url.search, PRIMARY);
  const headers = new Headers(request.headers);
  headers.set('X-Forwarded-Host', url.host);
  headers.set('X-Forwarded-Proto', 'https');
  // Contact may run local translation (45s) plus two mail sends (20s each).
  const timeout = request.method === 'POST' && /^\/api\/contact\/?$/.test(url.pathname) ? 90000 : 15000;
  let response;
  try {
    response = await fetcher(new Request(upstream, {
      method: request.method, headers,
      body: readOnly ? undefined : request.body,
      redirect: 'manual', signal: AbortSignal.timeout(timeout),
      duplex: 'half',
    }));
    if (response.status < 500) return mark(response, 'local', url);
  } catch { /* A failed write must never be retried. */ }
  if (!readOnly || dynamic) {
    return new Response(JSON.stringify({ error: 'Service temporarily unavailable. Please try again later.' }), {
      status: 503, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'Retry-After': '60', 'X-Escoretech-Source': 'unavailable' },
    });
  }
  try {
    const fallback = await fetcher(new Request(new URL(url.pathname + url.search, BACKUP), {
      method: request.method, redirect: 'manual', signal: AbortSignal.timeout(10000),
    }));
    return mark(fallback, 'backup', url);
  } catch {
    return new Response('Service temporarily unavailable.', { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
function mark(response, source, publicUrl) {
  const headers = new Headers(response.headers);
  headers.set('X-Escoretech-Source', source);
  // Do not leave a fallback page cached after the local service recovers.
  headers.set('Cache-Control', 'no-store');
  const location = headers.get('Location');
  if (location) {
    const target = new URL(location, publicUrl);
    if ([PRIMARY, BACKUP].includes(target.origin)) {
      target.protocol = publicUrl.protocol;
      target.host = publicUrl.host;
      headers.set('Location', target.href);
    }
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
const worker = { fetch(request) { return serve(request); } };
export default worker;
