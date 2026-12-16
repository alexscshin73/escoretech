const publicOrigins = ['https://escoretech.com.mx', 'https://www.escoretech.com.mx'];

export function allowedInquiryOrigin(request: Request, siteUrl?: string): boolean {
  const origins = new Set([new URL(request.url).origin]);
  if (siteUrl) {
    const configured = new URL(siteUrl).origin;
    origins.add(configured);
    // Both public hosts reach the same origin behind the Worker. Never trust
    // an arbitrary forwarded-host header or allow unrelated www aliases.
    if (publicOrigins.includes(configured)) publicOrigins.forEach(origin => origins.add(origin));
  }
  return origins.has(request.headers.get('origin') || '') && request.headers.get('sec-fetch-site') !== 'cross-site';
}
