'use client';

import Script from 'next/script';
import { useEffect, useState } from 'react';
import { campaignOnly, trackedUrl } from '../lib/trackedUrl';
import { CONSENT_EVENT, CONSENT_RESET_EVENT, readConsent } from './CookieConsent';

let started = false;

// gtag.js reads the page address from the address bar, at every page change too, and a page_location set by us does
// not win over that (measured). So the address bar itself loses the parameters the counter may not see. No page of
// the site uses a query parameter.
function cleanAddressBar() {
  const clean = campaignOnly(window.location.href);
  // through window.history, not the prototype: Next keeps its own copy of the address and follows this call
  if (clean !== window.location.href) window.history.replaceState(null, '', clean);
}

// Has to run before gtag.js is there: its own popstate listener then comes after ours, and sees the clean address.
function startGtag(id: string) {
  if (started) return;
  started = true;

  cleanAddressBar();
  window.addEventListener('popstate', cleanAddressBar);

  const w = window as unknown as { dataLayer?: unknown[]; gtag: (...args: unknown[]) => void };
  const dataLayer = (w.dataLayer = w.dataLayer || []);
  w.gtag = function gtag() {
    // gtag.js reads only real `arguments` objects, not arrays
    dataLayer.push(arguments);
  };
  w.gtag('js', new Date());
  // the previous page's address cannot be changed, only what we report of it
  const referrer = trackedUrl(document.referrer);
  w.gtag('config', id, referrer === document.referrer ? {} : { page_referrer: referrer });
}

/**
 * Google Analytics 4 loader, gated by the cookie-consent banner.
 * The gtag script is only injected after the visitor chose "Elfogadom" (consent === 'all');
 * "Csak a szükségesek" or no choice keeps the page free of GA cookies.
 */
export default function GoogleAnalytics({ GA_MEASUREMENT_ID }: { GA_MEASUREMENT_ID: string }) {
  const [allowed, setAllowed] = useState(false);
  // XSS Mitigation: Validate GA_MEASUREMENT_ID format
  const valid = /^G-[a-zA-Z0-9]+$/.test(GA_MEASUREMENT_ID);

  useEffect(() => {
    const sync = () => setAllowed(readConsent() === 'all');
    sync();
    window.addEventListener(CONSENT_EVENT, sync);
    window.addEventListener(CONSENT_RESET_EVENT, sync);
    return () => {
      window.removeEventListener(CONSENT_EVENT, sync);
      window.removeEventListener(CONSENT_RESET_EVENT, sync);
    };
  }, []);

  // not in the first effect: Next starts to follow window.history only after the first render's effects
  useEffect(() => {
    if (allowed && valid) startGtag(GA_MEASUREMENT_ID);
  }, [allowed, valid, GA_MEASUREMENT_ID]);

  if (!valid) {
    console.error('Invalid Google Analytics Measurement ID format.');
    return null;
  }
  if (!allowed) return null;

  return <Script strategy="afterInteractive" src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} />;
}
