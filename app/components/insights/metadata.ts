export const siteOrigin = (process.env.NEXT_PUBLIC_SITE_URL || 'https://escoretech.com.mx').replace(/\/$/,'');
export function absoluteUrl(path: string) { return new URL(path,siteOrigin).toString(); }
