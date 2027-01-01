'use client';

import React, { useEffectEvent, useLayoutEffect, useSyncExternalStore } from 'react';

const LOADING: Record<string, string> = {
  hu: 'Betöltés…',
  en: 'Loading…',
  de: 'Lädt…',
};

type Typed = Record<string, string>;

const noSubscription = () => () => {};

function readFields(selectors: Typed): Typed {
  const typed: Typed = {};
  for (const [key, selector] of Object.entries(selectors)) {
    const field = document.querySelector<HTMLInputElement>(selector);
    if (field?.value) typed[key] = field.value;
  }
  return typed;
}

// False in the server HTML and until React runs on the page, true after that. A form sent before that is the
// browser's own submit: the message is lost and a GET puts the name and the e-mail address into the page address.
// So every form keeps its submit button disabled until it is ready, and has method="post" as a second lock.
//
// React does not know what the visitor typed or chose while the page was loading, and empties the fields it controls
// at the next render. `selectors` (key -> field) says what to read, `restore` puts it into the form's state. This has
// to be a layout effect: it reads the page and sets the state in one step, so no keystroke falls in between.
export function useFormReady(selectors: Typed, restore: (typed: Typed) => void): boolean {
  const ready = useSyncExternalStore(noSubscription, () => true, () => false);
  const takeOver = useEffectEvent(() => {
    const typed = readFields(selectors);
    if (Object.keys(typed).length > 0) restore(typed);
  });
  useLayoutEffect(() => takeOver(), []);
  return ready;
}

// The text of a submit button. If the page is still loading after a second, it says so in place of the label
// (globals.css, button[data-wait]), so a page that loads fast never flickers. The text lies over the label and takes
// no room: the button has its final size from the start. Keep it short, it has to fit the shortest button.
export function SubmitLabel({ ready, language, children }: { ready: boolean; language: string; children: React.ReactNode }) {
  if (ready) return <>{children}</>;
  return (
    <span className="relative">
      <span className="form-wait-label">{children}</span>
      <span className="form-wait-loading absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap">
        {LOADING[language] ?? LOADING.hu}
      </span>
    </span>
  );
}
