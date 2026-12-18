export const OG_IMAGE_PATH = '/images/og-evoluir-e-cuidar.png';

export function resolveOriginFromEnv(
  env: Record<string, string | undefined> = process.env
): string {
  const explicit = env.VITE_SITE_URL?.trim();
  if (explicit) {
    return explicit.replace(/\/+$/, '');
  }

  const vercelProd = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return `https://${vercelProd.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;
  }

  const vercelPreview = env.VERCEL_URL?.trim();
  if (vercelPreview) {
    return `https://${vercelPreview.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;
  }

  const appUrl = env.APP_URL?.trim();
  if (appUrl && !appUrl.includes('MY_APP_URL')) {
    return appUrl.replace(/\/+$/, '');
  }

  return '';
}

function readFirstHeader(
  headers: Record<string, string | string[] | undefined>,
  name: string
): string {
  const raw = headers[name];
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value ? value.split(',')[0].trim() : '';
}

function isLoopbackHost(host: string): boolean {
  const normalized = host.toLowerCase().split(':')[0];
  return (
    normalized === 'localhost' ||
    normalized === '127.0.0.1' ||
    normalized === '0.0.0.0' ||
    normalized === '[::1]'
  );
}

export function resolveOriginFromRequest(
  headers: Record<string, string | string[] | undefined>,
  env: Record<string, string | undefined> = process.env
): string {
  const explicit = env.VITE_SITE_URL?.trim();
  if (explicit) {
    return explicit.replace(/\/+$/, '');
  }

  const forwardedHost = readFirstHeader(headers, 'x-forwarded-host');
  const directHost = readFirstHeader(headers, 'host');
  const host = forwardedHost || directHost;

  if (host && !isLoopbackHost(host)) {
    const forwardedProto = readFirstHeader(headers, 'x-forwarded-proto');
    const proto = forwardedProto || 'https';
    return `${proto}://${host}`.replace(/\/+$/, '');
  }

  const envOrigin = resolveOriginFromEnv(env);
  if (envOrigin) {
    return envOrigin;
  }

  if (host) {
    const forwardedProto = readFirstHeader(headers, 'x-forwarded-proto');
    const proto = forwardedProto || 'http';
    return `${proto}://${host}`.replace(/\/+$/, '');
  }

  return '';
}

export function applyOpenGraphMetaToHtml(html: string, origin: string): string {
  const normalizedOrigin = origin.trim().replace(/\/+$/, '');
  const ogImageUrl = normalizedOrigin
    ? `${normalizedOrigin}${OG_IMAGE_PATH}`
    : OG_IMAGE_PATH;
  const canonicalUrl = normalizedOrigin ? `${normalizedOrigin}/` : '/';

  let updated = html
    .replaceAll('__OG_IMAGE_URL__', ogImageUrl)
    .replaceAll('__CANONICAL_URL__', canonicalUrl);

  if (normalizedOrigin) {
    updated = updated
      .replace(
        /(content|href)=["'](?:https?:\/\/[^"']*)?\/images\/og-evoluir-e-cuidar\.png["']/g,
        `$1="${ogImageUrl}"`
      )
      .replace(
        /"image":\s*"(?:https?:\/\/[^"]*)?\/images\/og-evoluir-e-cuidar\.png"/g,
        `"image": "${ogImageUrl}"`
      )
      .replace(
        /"url":\s*"(?:https?:\/\/[^"/]+\/?|\/)"/g,
        `"url": "${canonicalUrl}"`
      )
      .replace(
        /(<meta\s+property="og:url"\s+content=")([^"]+)(")/g,
        `$1${canonicalUrl}$3`
      )
      .replace(
        /(<link\s+rel="canonical"\s+href=")([^"]+)(")/g,
        `$1${canonicalUrl}$3`
      );
  }

  return updated;
}
