/** The organiser's own shop, with the creator's code and clean UTM tags. Empty when no shop link is set: then the test checkout opens. */
export function shopLink(base: string | undefined, code: string, ev: string, slug?: string, platform?: string) {
  if (!base) return ''; const u = new URL(base);
  for (const [k, v] of Object.entries({ code, utm_source: (platform ?? 'creator').toLowerCase(), utm_medium: 'creator', utm_campaign: ev, utm_content: slug ?? 'bio', utm_term: code })) u.searchParams.set(k, v);
  return u.toString();
}
