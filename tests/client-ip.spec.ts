import { test, expect } from '@playwright/test';
import { getClientIp, isCloudflareIp } from '../app/lib/clientIp';
import { POST as chatPOST } from '../app/api/chat/route';
import { POST as auditPOST } from '../app/api/lead-magnet-audit/route';
import { POST as demoPOST } from '../app/api/instant-responder/demo/route';
import { rateMemory, RATE_MAX } from '../app/api/chat/rate-limiter';

// 2026-12-04, kanban 1e09a125 (2): one helper for the four rate-limited routes. cf-connecting-ip counts only when
// x-real-ip is a Cloudflare address, so a header sent straight to *.vercel.app no longer picks its own key.

const ip = (headers: Record<string, string>) => getClientIp(new Request('http://localhost/x', { headers }));

test.describe('isCloudflareIp', () => {
  test('inside and outside the published ranges, both address families', () => {
    expect(isCloudflareIp('172.64.0.1')).toBe(true);
    expect(isCloudflareIp('172.71.255.255')).toBe(true); // last address of 172.64.0.0/13
    expect(isCloudflareIp('172.72.0.0')).toBe(false); // first address after it
    expect(isCloudflareIp('162.158.10.20')).toBe(true);
    expect(isCloudflareIp('198.51.100.1')).toBe(false);
    expect(isCloudflareIp('2606:4700::1')).toBe(true);
    expect(isCloudflareIp('2a06:98c7:ffff::1')).toBe(true); // inside 2a06:98c0::/29
    expect(isCloudflareIp('2a06:98c8::1')).toBe(false); // just after it
    expect(isCloudflareIp('2001:db8::1')).toBe(false);
  });

  test('malformed input is not Cloudflare', () => {
    for (const s of ['', 'unknown', '172.64.0', '172.64.0.256', '1.2.3.4.5', '2606:4700:::1', 'zz::1']) {
      expect(isCloudflareIp(s), s).toBe(false);
    }
  });
});

test.describe('getClientIp', () => {
  test('behind Cloudflare: the visitor address from cf-connecting-ip', () => {
    expect(ip({ 'x-real-ip': '172.64.0.1', 'cf-connecting-ip': '203.0.113.7' })).toBe('203.0.113.7');
    expect(ip({ 'x-real-ip': '2606:4700::5', 'cf-connecting-ip': '2001:db8::7' })).toBe('2001:db8::7');
  });

  test('not from Cloudflare: a forged cf-connecting-ip is ignored', () => {
    expect(ip({ 'x-real-ip': '198.51.100.1', 'cf-connecting-ip': '203.0.113.7' })).toBe('198.51.100.1');
    expect(ip({ 'cf-connecting-ip': '203.0.113.7' })).toBe('unknown');
  });

  test('the old chain stays: x-real-ip, then the last x-forwarded-for address', () => {
    expect(ip({ 'x-real-ip': ' 198.51.100.1 ' })).toBe('198.51.100.1');
    expect(ip({ 'x-forwarded-for': '198.51.100.9, 198.51.100.3' })).toBe('198.51.100.3');
    expect(ip({ 'x-real-ip': '172.64.0.1', 'cf-connecting-ip': '  ' })).toBe('172.64.0.1');
    expect(ip({})).toBe('unknown');
  });
});

// The three routes that had their own copy now share the limit key: one visitor through several Cloudflare exits
// reaches the limit; before this change each exit address had its own count.
test.describe('the routes count the visitor, not the Cloudflare exit', () => {
  test.beforeEach(() => rateMemory.clear());

  for (const [name, post, url] of [
    ['chat', chatPOST, 'http://localhost/api/chat'],
    ['lead-magnet-audit', auditPOST, 'http://localhost/api/lead-magnet-audit'],
    ['instant-responder/demo', demoPOST, 'http://localhost/api/instant-responder/demo'],
  ] as const) {
    test(name, async () => {
      const send = (exit: number) => (post as (r: Request) => Promise<Response>)(new Request(url, {
        method: 'POST',
        // An empty body fails validation before any outbound call; chat also wants an allowed Origin.
        headers: {
          'content-type': 'application/json',
          origin: 'https://www.pohankaestarsa.com',
          'x-real-ip': `172.64.0.${exit}`,
          'cf-connecting-ip': '203.0.113.50',
        },
        body: '{}',
      }));
      for (let i = 1; i <= RATE_MAX; i++) expect((await send(i)).status, `request ${i}`).not.toBe(429);
      expect((await send(RATE_MAX + 1)).status).toBe(429);
    });
  }
});
