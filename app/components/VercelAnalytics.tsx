'use client';

import { Analytics, type BeforeSendEvent } from '@vercel/analytics/next';
import { trackedUrl } from '../lib/trackedUrl';

// The script sends the full page address unless this hook changes it. It runs for page views and events alike.
const withoutQuery = (event: BeforeSendEvent): BeforeSendEvent => ({ ...event, url: trackedUrl(event.url) });

export default function VercelAnalytics() {
  return <Analytics beforeSend={withoutQuery} />;
}
