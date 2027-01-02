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
    if (field) typed[key] = field.value;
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
//
// After that React can still be deaf for a short while: it ignores every event from the start of a commit until the
// page is changed, and in a view transition it waits for the browser in between (measured on a slow processor).
// - A missed input: the field shows a text the state does not know, and the next render empties it. So the browser's
//   own events are followed too, and a form sends what `read` gives: the fields as the visitor sees them.
// - A missed submit: the browser sends the form itself, the page loads again and the message is lost. So a submit
//   nobody has handled is stopped here and asked for again until React hears it.
export function useFormReady(selectors: Typed, restore: (typed: Typed) => void): { ready: boolean; read: () => Typed } {
  const ready = useSyncExternalStore(noSubscription, () => true, () => false);
  const read = () => {
    const typed = readFields(selectors);
    restore(typed);
    return typed;
  };
  const takeOver = useEffectEvent(() => {
    read();
  });
  const follow = useEffectEvent((event: Event) => {
    const field = event.target;
    if (!(field instanceof HTMLElement)) return;
    for (const [key, selector] of Object.entries(selectors)) {
      if (field.matches(selector)) restore({ [key]: (field as HTMLInputElement).value });
    }
  });
  const isOurs = useEffectEvent((form: HTMLFormElement) => Object.values(selectors).some((selector) => form.querySelector(selector)));
  useLayoutEffect(() => {
    takeOver();
    let again: ReturnType<typeof setTimeout> | undefined;
    const onInput = (event: Event) => follow(event);
    // on window, so it runs after React's own listener, which calls preventDefault
    const onSubmit = (event: Event) => {
      const form = event.target as HTMLFormElement;
      if (!isOurs(form)) return;
      clearTimeout(again); // one click is one message, however many submits it took
      if (event.defaultPrevented) return;
      event.preventDefault();
      again = setTimeout(() => form.requestSubmit(), 50);
    };
    window.addEventListener('input', onInput);
    window.addEventListener('change', onInput);
    window.addEventListener('submit', onSubmit);
    return () => {
      clearTimeout(again);
      window.removeEventListener('input', onInput);
      window.removeEventListener('change', onInput);
      window.removeEventListener('submit', onSubmit);
    };
  }, []);
  return { ready, read };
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
