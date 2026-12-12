const PARSE_ORIGIN = 'https://same-origin.invalid';
const FALLBACK_PATH = '/';

export function safeNextPath(value: string | null): string {
  if (!value || !value.startsWith('/')) {
    return FALLBACK_PATH;
  }
  try {
    const url = new URL(value, PARSE_ORIGIN);
    if (url.origin !== PARSE_ORIGIN || url.pathname.startsWith('//')) {
      return FALLBACK_PATH;
    }
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return FALLBACK_PATH;
  }
}
