// One client-IP helper for every rate-limited API route (SECURITY_AUDIT.md #6; it used to be four copies).
//
// On Vercel, x-real-ip is set by Vercel's edge and cannot be forged. Behind Cloudflare it holds one of Cloudflare's
// exit addresses, so one visitor spreads over several keys and strangers share one (measured 2026-11-05 on
// /api/contact). Cloudflare then sends the visitor's address in cf-connecting-ip, which counts (Peter's rule through
// Marveen 6341). But anyone can send that header straight to the *.vercel.app address, so it only counts when
// x-real-ip proves the request came from Cloudflare.

// Cloudflare's published ranges: https://www.cloudflare.com/ips-v4 and https://www.cloudflare.com/ips-v6
// (fetched 2026-12-04). If Cloudflare adds a range, visitors behind it fall back to the x-real-ip key until it is added.
const CLOUDFLARE_V4 = [
  '173.245.48.0/20',
  '103.21.244.0/22',
  '103.22.200.0/22',
  '103.31.4.0/22',
  '141.101.64.0/18',
  '108.162.192.0/18',
  '190.93.240.0/20',
  '188.114.96.0/20',
  '197.234.240.0/22',
  '198.41.128.0/17',
  '162.158.0.0/15',
  '104.16.0.0/13',
  '104.24.0.0/14',
  '172.64.0.0/13',
  '131.0.72.0/22',
];
const CLOUDFLARE_V6 = [
  '2400:cb00::/32',
  '2606:4700::/32',
  '2803:f800::/32',
  '2405:b500::/32',
  '2405:8100::/32',
  '2a06:98c0::/29',
  '2c0f:f248::/32',
];

function v4ToBigInt(ip: string): bigint | null {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;
  let n = BigInt(0);
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p) || Number(p) > 255) return null;
    n = (n << BigInt(8)) + BigInt(Number(p));
  }
  return n;
}

function v6ToBigInt(ip: string): bigint | null {
  if (!/^[0-9a-f:]+$/i.test(ip)) return null;
  const halves = ip.split('::');
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(':') : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const missing = 8 - head.length - tail.length;
  if (halves.length === 1 ? missing !== 0 : missing < 1) return null;
  const groups = [...head, ...Array(halves.length === 2 ? missing : 0).fill('0'), ...tail];
  let n = BigInt(0);
  for (const g of groups) {
    if (!/^[0-9a-f]{1,4}$/i.test(g)) return null;
    n = (n << BigInt(16)) + BigInt(parseInt(g, 16));
  }
  return n;
}

function inRanges(ip: string, ranges: string[], bits: number, parse: (s: string) => bigint | null): boolean {
  const value = parse(ip);
  if (value === null) return false;
  return ranges.some((cidr) => {
    const [base, len] = cidr.split('/');
    const baseValue = parse(base);
    if (baseValue === null) return false;
    const shift = BigInt(bits - Number(len));
    return value >> shift === baseValue >> shift;
  });
}

export function isCloudflareIp(ip: string): boolean {
  const s = ip.trim();
  return s.includes(':')
    ? inRanges(s, CLOUDFLARE_V6, 128, v6ToBigInt)
    : inRanges(s, CLOUDFLARE_V4, 32, v4ToBigInt);
}

export function getClientIp(req: Request): string {
  const realIp = req.headers.get('x-real-ip')?.trim();
  const cfIp = req.headers.get('cf-connecting-ip')?.trim();
  if (realIp && cfIp && isCloudflareIp(realIp)) return cfIp;
  if (realIp) return realIp;

  const forwardedFor = req.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const ips = forwardedFor.split(',');
    const last = ips[ips.length - 1]?.trim();
    if (last) return last;
  }

  return 'unknown';
}
