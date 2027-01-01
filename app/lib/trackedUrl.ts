// What the visitor counters may see of an address: the page's path and the campaign marks (utm_...). A query can carry
// anything, also a name or an e-mail address: a form sent before the scripts arrived did just that.

// The address without the other parameters; the #part stays.
export function campaignOnly(href: string): string {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return '';
  }
  url.search = new URLSearchParams([...url.searchParams].filter(([key]) => key.startsWith('utm_'))).toString();
  return url.href;
}

export function trackedUrl(href: string): string {
  return campaignOnly(href).split('#')[0];
}
