'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Mail, MessageCircle } from 'lucide-react';
import
{
  CTA_LOCATIONS,
  FORM_STATUSES,
  FORMS,
  PAGE_NAMES,
  trackCtaClick,
  trackFormSubmit,
} from '../lib/analytics';
import { useLanguage } from '../context/LanguageContext';
import { buildQuoteMessage, QUOTE_LIMITS, QUOTE_NEED_LABELS, QUOTE_NEEDS, whatsappHref } from '../lib/quoteRequest';
import { CONFIGURATOR_PREFILL_EVENT, type ConfiguratorPrefill } from '../lib/configuratorUi';
import { SubmitLabel, useFormReady } from './FormReady';
import WebMcpQuoteTool from './WebMcpQuoteTool';

type StatusState = 'idle' | 'sending' | 'success' | 'error';

export default function ContactCapture ()
{
  const { language } = useLanguage();
  const [name, setName] = useState( '' );
  const [email, setEmail] = useState( '' );
  const [challenge, setChallenge] = useState( 'lead' );
  const [business, setBusiness] = useState( '' );
  // set when the hero configurator filled the form: the submit is then reported as "configurator"
  const [fromConfigurator, setFromConfigurator] = useState( false );
  const [status, setStatus] = useState<{ state: StatusState; message: string }>( {
    state: 'idle',
    message: '',
  } );

  const ui = useMemo( () =>
  {
    if ( language === 'en' )
    {
      return {
        badge: 'Free consultation',
        title: 'Request a free, no-obligation consultation or design preview',
        subtitle:
          'Tell us what your business does and what you need, and we will get back to you within 1 working day.',
        name: 'Name',
        email: 'Email',
        challenge: 'What do you need?',
        business: 'What does your business do? (optional)',
        submit: 'Book a free consultation',
        submitPreview: 'Request the design preview',
        sending: 'Sending...',
        success: 'Thank you! We saved your request and will get back to you within 1 working day.',
        error:
          'We could not send your request right now. Please email us directly at info@pohankaestarsa.com.',
        whatsapp: 'Write on WhatsApp',
        options: QUOTE_NEED_LABELS.en,
      };
    }

    if ( language === 'de' )
    {
      return {
        badge: 'Kostenlose Beratung',
        title: 'Fordern Sie eine kostenlose, unverbindliche Beratung oder einen Entwurf an',
        subtitle:
          'Schreiben Sie uns, womit sich Ihr Unternehmen beschäftigt und was Sie brauchen, wir melden uns innerhalb von 1 Arbeitstag.',
        name: 'Name',
        email: 'E-Mail',
        challenge: 'Was brauchen Sie?',
        business: 'Womit beschäftigt sich Ihr Unternehmen? (optional)',
        submit: 'Kostenlose Beratung anfragen',
        submitPreview: 'Entwurf anfordern',
        sending: 'Wird gesendet...',
        success: 'Danke! Ihre Anfrage wurde gespeichert und wir melden uns innerhalb von 1 Arbeitstag.',
        error:
          'Ihre Anfrage konnte gerade nicht gesendet werden. Bitte schreiben Sie direkt an info@pohankaestarsa.com.',
        whatsapp: 'Per WhatsApp schreiben',
        options: QUOTE_NEED_LABELS.de,
      };
    }

    return {
      badge: 'Ingyenes konzultáció',
      title: 'Kérjen ingyenes, kötelezettségmentes konzultációt vagy látványtervet',
      subtitle:
        'Írja meg, mivel foglalkozik a vállalkozása és mire van szüksége, és 1 munkanapon belül jelentkezünk.',
      name: 'Név',
      email: 'E-mail',
      challenge: 'Mire van szüksége?',
      business: 'Mivel foglalkozik a vállalkozása? (nem kötelező)',
      submit: 'Kérek ingyenes konzultációt',
      submitPreview: 'Kérem a látványtervet',
      sending: 'Küldés...',
      success: 'Köszönjük! Elmentettük az érdeklődést, 1 munkanapon belül jelentkezünk.',
      error:
        'Most nem sikerült elküldeni az érdeklődést. Kérjük, írjon közvetlenül: info@pohankaestarsa.com.',
      whatsapp: 'Írok WhatsAppon',
      options: QUOTE_NEED_LABELS.hu,
    };
  }, [language] );

  useEffect( () =>
  {
    const onPrefill = ( event: Event ) =>
    {
      const detail = ( event as CustomEvent<ConfiguratorPrefill> ).detail;
      if ( !detail || !( QUOTE_NEEDS as readonly string[] ).includes( detail.need ) || typeof detail.business !== 'string' ) return;
      setChallenge( detail.need );
      setBusiness( detail.business.slice( 0, QUOTE_LIMITS.businessMax ) );
      setFromConfigurator( true );
    };
    window.addEventListener( CONFIGURATOR_PREFILL_EVENT, onPrefill );
    return () => window.removeEventListener( CONFIGURATOR_PREFILL_EVENT, onPrefill );
  }, [] );

  const formName = fromConfigurator ? FORMS.Configurator : FORMS.ContactHomeQuick;
  const isSending = status.state === 'sending';
  const whatsapp = whatsappHref( language );
  const { ready, read } = useFormReady(
    { name: '#home-contact-name', email: '#home-contact-email', need: '#home-contact-challenge', business: '#home-contact-business' },
    ( typed ) =>
    {
      if ( typed.name !== undefined ) setName( typed.name );
      if ( typed.email !== undefined ) setEmail( typed.email );
      if ( typed.need !== undefined ) setChallenge( typed.need );
      if ( typed.business !== undefined ) setBusiness( typed.business );
    },
  );

  async function handleSubmit ( event: React.FormEvent<HTMLFormElement> )
  {
    event.preventDefault();
    const typed = read();
    setStatus( { state: 'sending', message: ui.sending } );

    const challengeLabel = ui.options[typed.need as keyof typeof ui.options] ?? ui.options.other;
    const message = buildQuoteMessage( language, challengeLabel, typed.business, typed.email );

    try
    {
      const response = await fetch( '/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify( { name: typed.name, email: typed.email, message, website: '' } ),
      } );

      const data = await response.json().catch( () => ( {} ) );
      if ( !response.ok || !data?.ok )
      {
        trackFormSubmit( {
          form: formName,
          status: FORM_STATUSES.ErrorResponse,
          language,
          page: PAGE_NAMES.Home,
        } );
        setStatus( { state: 'error', message: ui.error } );
        return;
      }

      try
      {
        window.localStorage.setItem(
          'home-quick-contact-last',
          JSON.stringify( {
            name: typed.name,
            email: typed.email,
            challenge: challengeLabel,
            submittedAt: new Date().toISOString(),
          } )
        );
      } catch
      {
        // Local persistence is best-effort only.
      }

      setStatus( { state: 'success', message: ui.success } );
      trackFormSubmit( {
        form: formName,
        status: FORM_STATUSES.Success,
        language,
        page: PAGE_NAMES.Home,
      } );
      setName( '' );
      setEmail( '' );
      setChallenge( 'lead' );
      setBusiness( '' );
      setFromConfigurator( false );
    } catch
    {
      setStatus( { state: 'error', message: ui.error } );
      trackFormSubmit( {
        form: formName,
        status: FORM_STATUSES.ErrorException,
        language,
        page: PAGE_NAMES.Home,
      } );
    }
  }

  return (
    <section id="contact" className="relative overflow-hidden bg-surface-1 px-6 py-24" style={{ background: 'rgba(0,0,0,0.82)' }}>
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute left-0 top-20 h-64 w-64 rounded-full bg-[#00e5ff]/10 blur-3xl" />
        <div className="absolute right-0 top-0 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="surface-panel-elevated flex flex-col justify-between p-8 md:p-10">
          <div>
            <div className="hud-badge mb-6 text-xs font-mono">{ui.badge}</div>
            <h2 className="heading-display mb-4 text-4xl font-bold text-white md:text-5xl">{ui.title}</h2>
            <p className="mb-8 text-lg leading-relaxed text-gray-400">{ui.subtitle}</p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
              <Mail className="h-5 w-5 text-[#00e5ff]" />
              <span className="text-sm text-white">info@pohankaestarsa.com</span>
            </div>
            <a
              href={whatsapp}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-[#25D366] px-5 py-4 text-sm font-bold uppercase tracking-[0.18em] text-[#04140b] transition duration-300 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(37,211,102,0.35)]"
              onClick={() =>
                trackCtaClick( {
                  location: CTA_LOCATIONS.HomepageContactWhatsapp,
                  language,
                  target: whatsapp,
                  page: PAGE_NAMES.Home,
                } )
              }
            >
              <MessageCircle className="h-5 w-5" />
              {ui.whatsapp}
            </a>
          </div>
        </div>

        {/* the hero CTA lands here: on phones the intro panel above is ~740 px tall and hid the form */}
        <div id="contact-form" className="surface-panel-premium scroll-mt-24 p-8 md:p-10">
          <form method="post" className="space-y-5" onSubmit={handleSubmit}>
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="home-contact-name" className="mb-2 block text-sm text-gray-300">
                  {ui.name}
                </label>
                <input
                  id="home-contact-name"
                  name="name"
                  type="text"
                  value={name}
                  onChange={( event ) => setName( event.target.value )}
                  autoComplete="name"
                  required
                  className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none transition focus:border-[#00e5ff]/50 focus:shadow-[0_0_0_1px_rgba(0,229,255,0.2)]"
                />
              </div>

              <div>
                <label htmlFor="home-contact-email" className="mb-2 block text-sm text-gray-300">
                  {ui.email}
                </label>
                <input
                  id="home-contact-email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={( event ) => setEmail( event.target.value )}
                  autoComplete="email"
                  required
                  className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none transition focus:border-[#00e5ff]/50 focus:shadow-[0_0_0_1px_rgba(0,229,255,0.2)]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="home-contact-challenge" className="mb-2 block text-sm text-gray-300">
                {ui.challenge}
              </label>
              <select
                id="home-contact-challenge"
                value={challenge}
                onChange={( event ) => setChallenge( event.target.value )}
                className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none transition focus:border-[#00e5ff]/50 focus:shadow-[0_0_0_1px_rgba(0,229,255,0.2)]"
              >
                <option value="lead">{ui.options.lead}</option>
                <option value="accounting">{ui.options.accounting}</option>
                <option value="support">{ui.options.support}</option>
                <option value="other">{ui.options.other}</option>
              </select>
            </div>

            <div>
              <label htmlFor="home-contact-business" className="mb-2 block text-sm text-gray-300">
                {ui.business}
              </label>
              <textarea
                id="home-contact-business"
                name="business"
                rows={3}
                maxLength={1000}
                value={business}
                onChange={( event ) => setBusiness( event.target.value )}
                className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none transition focus:border-[#00e5ff]/50 focus:shadow-[0_0_0_1px_rgba(0,229,255,0.2)]"
              />
            </div>

            {status.state !== 'idle' ? (
              <div
                aria-live={status.state === 'error' ? 'assertive' : 'polite'}
                role={status.state === 'error' ? 'alert' : 'status'}
                className={`rounded-2xl border px-4 py-3 text-sm ${ status.state === 'success'
                  ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200'
                  : status.state === 'error'
                    ? 'border-rose-400/30 bg-rose-400/10 text-rose-200'
                    : 'border-white/10 bg-white/5 text-gray-300'
                  }`}
              >
                {status.message}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={!ready || isSending}
              data-wait={ready ? undefined : ''}
              className="group inline-flex w-full items-center justify-center gap-3 rounded-full border border-[#00e5ff]/40 bg-[#00e5ff]/10 px-7 py-4 text-sm font-bold uppercase tracking-[0.18em] text-[#00e5ff] transition duration-300 hover:scale-[1.02] hover:border-[#00e5ff] hover:bg-[#00e5ff]/15 hover:shadow-[0_0_35px_rgba(0,229,255,0.28)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <SubmitLabel ready={ready} language={language}>{isSending ? ui.sending : fromConfigurator ? ui.submitPreview : ui.submit}</SubmitLabel>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </form>
        </div>
      </div>
      <WebMcpQuoteTool />
    </section>
  );
}
