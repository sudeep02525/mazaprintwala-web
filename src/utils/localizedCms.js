/**
 * Picks a localized CMS string field (`${field}_hi` / `${field}_mr`), falling back to the
 * base field (`obj[field]`) and finally to the provided `fallback` string.
 */
export function pickLocalized(obj, field, locale, fallback = '') {
  if (obj && typeof obj === 'object') {
    const localized =
      locale === 'hi' ? obj[`${field}_hi`] : locale === 'mr' ? obj[`${field}_mr`] : null;
    if (typeof localized === 'string' && localized.trim()) return localized.trim();
    if (typeof obj[field] === 'string' && obj[field].trim()) return obj[field].trim();
  }
  return fallback;
}
