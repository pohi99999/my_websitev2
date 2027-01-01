/// <reference types="react/canary" />
'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState, ViewTransition, type ReactNode } from 'react';

// The crossfade from page to page, and only that. React would also start a view transition when a late part of the
// same page arrives, so twice during a normal page load, without anything to see. That is not free: React notes the
// focused field at the start, waits for the browser, and then puts the focus back. Whoever had moved on to the next
// field in the meantime was thrown back and typed into the previous one.
export default function PageCrossfade({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [shown, setShown] = useState(pathname);
  // on purpose after the commit: the commit that brings the new page is the one that fades
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setShown(pathname), [pathname]);
  return <ViewTransition default={pathname === shown ? 'none' : 'auto'}>{children}</ViewTransition>;
}
