"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Award, TrendingUp, X, Bot, FileSearch, PenTool, ExternalLink, Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useRichMediaEnabled } from '../hooks/useRichMediaEnabled';
import { CTA_LOCATIONS, PAGE_NAMES, trackCtaClick } from '../lib/analytics';

const Portfolio = () =>
{
  const [selectedImage, setSelectedImage] = useState<string | null>( null );
  const { language } = useLanguage();
  const richMediaEnabled = useRichMediaEnabled();
  const withLang = ( href: string ) => ( language === 'hu' ? href : href === '/' ? `/${ language }` : `/${ language }${ href }` );

  const ui =
    language === 'en'
      ? {
        title: 'Featured Projects',
        subtitle: 'Where technology meets business efficiency.',
        details: 'Details',
        detailsPricing: 'Details & Pricing',
        servicesTitle: 'Our Services',
        servicesSubtitle: 'Ready-to-use AI solutions, available as subscription services.',
        new: 'NEW',
        webRefsTitle: 'Website References',
        webRefsSubtitle: 'Live websites designed and developed by our team.',
        view: 'View',
        certTitle: 'Certifications & Results',
        certSubtitle: 'We continuously evolve our expertise to deliver the most up-to-date technology.',
        companyRating: 'Top Company Rating',
        turnover: 'Verified previous turnover',
        close: 'Close',
        certLarge: 'Certificate enlarged',
        brunellaCard: 'An AI team that works inside your company. It runs live with us every day.',
      }
      : language === 'de'
        ? {
          title: 'Ausgewählte Projekte',
          subtitle: 'Wo Technologie auf Geschäftseffizienz trifft.',
          details: 'Details',
          detailsPricing: 'Details & Preise',
          servicesTitle: 'Unsere Services',
          servicesSubtitle: 'Schlüsselfertige KI-Lösungen als sofort nutzbare Services.',
          new: 'NEU',
          webRefsTitle: 'Webseiten-Referenzen',
          webRefsSubtitle: 'Live-Webseiten, die wir konzipiert und entwickelt haben.',
          view: 'Ansehen',
          certTitle: 'Zertifizierungen & Ergebnisse',
          certSubtitle: 'Wir entwickeln uns kontinuierlich weiter, um modernste Technologie zu liefern.',
          companyRating: 'Top-Unternehmensbewertung',
          turnover: 'Verifizierter früherer Umsatz',
          close: 'Schließen',
          certLarge: 'Zertifikat vergrößert',
          brunellaCard: 'Ein KI-Team, das in Ihrem Unternehmen arbeitet. Bei uns ist es jeden Tag im Einsatz.',
        }
        : {
          title: 'Kiemelt Projektjeink',
          subtitle: 'Ahol a technológia találkozik az üzleti hatékonysággal.',
          details: 'Részletek',
          detailsPricing: 'Részletek & Árak',
          servicesTitle: 'Szolgáltatásaink',
          servicesSubtitle: 'Kulcsrakész AI megoldások, azonnal elérhető, havidíjas szolgáltatások.',
          new: 'ÚJ',
          webRefsTitle: 'Weboldal Referenciák',
          webRefsSubtitle: 'Élő, működő weboldalak, melyeket mi terveztünk és fejlesztettünk.',
          view: 'Megtekintés',
          certTitle: 'Minősítéseink és Eredményeink',
          certSubtitle: 'Folyamatosan képezzük magunkat és rendszereinket, hogy a legfrissebb technológiát nyújthassuk.',
          companyRating: 'Kiemelt Cégminősítés',
          turnover: 'Igazolt korábbi forgalom',
          close: 'Bezárás',
          certLarge: 'Tanúsítvány nagyítva',
          brunellaCard: 'AI-csapat, ami a cégeden belül dolgozik. Nálunk minden nap élesben fut.',
        };

  // Newest web references (2026-10), localized: the older cards below are Hungarian-only.
  type Lang = 'hu' | 'en' | 'de';
  const newWebRefs: { id: string; img: string; href: string; ownProduct?: boolean; imgLeft?: boolean; title: Record<Lang, string>; alt: Record<Lang, string>; desc: Record<Lang, string>; tags: Record<Lang, string[]> }[] = [
    // 2026-11: the descriptions name only what the live sites show (measured 11-20), no figures or results.
    // HOMLAMED (2026-12-04, Péter 19724/19727, the client agreed): only what homlamed.vercel.app shows in hu/en
    // that day. No prices: the site itself says "Ár: hamarosan" and that the service is under development.
    {
      id: 'homlamed',
      img: '/homlamed.webp',
      // no own domain yet; the root redirects to /hu (measured 2026-12-04)
      href: 'https://homlamed.vercel.app/',
      title: { hu: 'HOMLAMED', en: 'HOMLAMED', de: 'HOMLAMED' },
      alt: { hu: 'A HOMLAMED weboldalának nyitóképe', en: 'Home page of the HOMLAMED website', de: 'Startseite der Website von HOMLAMED' },
      desc: {
        hu: 'Fejlesztés alatt álló platform, amelyen az egészség, a mozgás, a táplálkozás és a jóllét egy helyen követhető. Háromnyelvű weboldal (magyar, angol, francia) csomagokkal; a funkciók a saját adatokkal kipróbálhatók, és az adatok a készüléken maradnak.',
        en: 'A platform under development for following health, fitness, nutrition and well-being in one place. A website in three languages (Hungarian, English, French) with plans; the features can be tried on your own data, and the data stays on your device.',
        de: 'Eine Plattform in Entwicklung, mit der sich Gesundheit, Bewegung, Ernährung und Wohlbefinden an einem Ort verfolgen lassen. Website in drei Sprachen (Ungarisch, Englisch, Französisch) mit Paketen; die Funktionen lassen sich mit eigenen Daten ausprobieren, und die Daten bleiben auf dem Gerät.',
      },
      tags: { hu: [ 'Három nyelv', 'Kipróbálható funkciók', 'Fejlesztés alatt' ], en: [ 'Three languages', 'Features to try', 'In development' ], de: [ 'Drei Sprachen', 'Funktionen zum Ausprobieren', 'In Entwicklung' ] },
    },
    {
      id: 'homlamentor',
      img: '/homolamentor.webp',
      // homolamentor.vercel.app redirects here (measured 2026-11-20)
      href: 'https://homlamentor.com/hu',
      title: { hu: 'HOMLAMENTOR Kft.', en: 'HOMLAMENTOR Kft.', de: 'HOMLAMENTOR Kft.' },
      alt: { hu: 'A HOMLAMENTOR Kft. weboldalának nyitóképe', en: 'Home page of the HOMLAMENTOR Kft. website', de: 'Startseite der Website der HOMLAMENTOR Kft.' },
      desc: {
        hu: 'Tanácsadó cég hatnyelvű weboldala (magyar, angol, német, francia, kínai, orosz): nemzetközi üzleti inkubátor, partnereknek szóló zárt hozzáférésű ingatlan-portál, és baleseti kártérítési tájékoztató rövid kapcsolatfelvételi űrlappal.',
        en: 'Website of a consulting company in six languages (Hungarian, English, German, French, Chinese, Russian): an international business incubator, a closed-access real-estate portal for partners, and accident-compensation information with a short contact form.',
        de: 'Website eines Beratungsunternehmens in sechs Sprachen (Ungarisch, Englisch, Deutsch, Französisch, Chinesisch, Russisch): internationaler Business-Inkubator, ein geschlossenes Immobilienportal für Partner und Informationen zur Unfallentschädigung mit kurzem Kontaktformular.',
      },
      tags: { hu: [ 'Hat nyelv', 'Zárt partneri portál', 'Kapcsolatfelvételi űrlap' ], en: [ 'Six languages', 'Closed partner portal', 'Contact form' ], de: [ 'Sechs Sprachen', 'Geschlossenes Partnerportal', 'Kontaktformular' ] },
    },
    {
      id: 'pontmas',
      img: '/pontmas.webp',
      // the headline sits on the left of the screenshot: a narrow card keeps that side, not the middle
      imgLeft: true,
      href: 'https://pontmas.hu/',
      title: { hu: 'PontMás Alapítvány', en: 'PontMás Foundation', de: 'PontMás Stiftung' },
      // the children's photo in the site's hero is blurred in this screenshot on purpose
      alt: { hu: 'A PontMás Alapítvány weboldalának nyitóképe', en: 'Home page of the PontMás Foundation website', de: 'Startseite der Website der PontMás Stiftung' },
      desc: {
        hu: 'A Vas vármegyei autista gyermekeket és családjaikat segítő alapítvány weboldala: ismeretanyag az autizmusról, kisfilmek, hírek és programok, dokumentumtár, és az adó 1%-ának felajánlása egy kattintással másolható adószámmal. Sötét téma és lágy mód is választható.',
        en: 'Website of a foundation supporting autistic children and their families in Vas County: information about autism, short films, news and programmes, a document library, and the 1% personal income tax donation with a tax number copied in one click. Visitors can switch to a dark theme or a soft mode.',
        de: 'Website einer Stiftung für autistische Kinder und ihre Familien im Komitat Vas: Wissen über Autismus, Kurzfilme, Neuigkeiten und Programme, eine Dokumentensammlung und die Widmung von 1 % der Einkommensteuer mit einer per Klick kopierbaren Steuernummer. Ein dunkles Design und ein sanfter Modus sind wählbar.',
      },
      tags: { hu: [ 'Alapítvány', 'Sötét téma és lágy mód', 'Adó 1%' ], en: [ 'Foundation', 'Dark theme and soft mode', '1% tax donation' ], de: [ 'Stiftung', 'Dunkles Design und sanfter Modus', '1-%-Steuerwidmung' ] },
    },
    {
      id: 'bdklima',
      img: '/bdklima.webp',
      href: 'https://bdklima.hu/',
      title: { hu: 'Bé-Da Klíma', en: 'Bé-Da Klíma', de: 'Bé-Da Klíma' },
      alt: { hu: 'A Bé-Da Klíma weboldalának nyitóképe', en: 'Home page of the Bé-Da Klíma website', de: 'Startseite der Website von Bé-Da Klíma' },
      desc: {
        hu: 'Debreceni klímaszerelő cég weboldala: hat márka katalógusa méretenkénti árakkal, akciós oldal áthúzott rendes árral, referenciagaléria és fotós ajánlatkérés. Az árakat és az akciókat az ügyfél maga szerkeszti, saját felületen, a referenciaképeket telefonról tölti fel, és zárva-jelzést kapcsolhat be minden oldal tetejére.',
        en: 'Website for an air-conditioning installer in Debrecen: a six-brand catalogue with prices by size, an offers page with the struck-through regular price, a reference gallery and quote requests with photos. The client edits prices and offers in their own editor, uploads reference photos from a phone and can switch on a closed notice at the top of every page.',
        de: 'Website eines Klimatechnik-Betriebs in Debrecen: Katalog mit sechs Marken und Preisen je Leistungsgröße, Aktionsseite mit durchgestrichenem Normalpreis, Referenzgalerie und Angebotsanfrage mit Fotos. Preise und Aktionen pflegt der Kunde selbst in einem eigenen Editor, lädt Referenzfotos vom Handy hoch und kann oben auf jeder Seite einen Hinweis „Geschlossen“ einblenden.',
      },
      tags: { hu: [ 'Statikus oldal', 'Ügyfél-szerkesztő', 'Ajánlatkérés fotóval' ], en: [ 'Static site', 'Client editor', 'Quote request with photos' ], de: [ 'Statische Website', 'Kunden-Editor', 'Anfrage mit Fotos' ] },
    },
    {
      id: 'p-szakrajz',
      img: '/p-szakrajz.webp',
      href: 'https://p-szakrajz.vercel.app/',
      ownProduct: true,
      title: { hu: 'P-Szakrajz', en: 'P-Szakrajz', de: 'P-Szakrajz' },
      alt: { hu: 'A P-Szakrajz webalkalmazás projekt-felülete', en: 'Project screen of the P-Szakrajz web app', de: 'Projektansicht der Web-App P-Szakrajz' },
      desc: {
        hu: 'Saját webalkalmazásunk asztalosoknak: kézi vázlatból vagy helyszíni fotóból a Vision AI olvassa ki a méreteket, a program pedig méretarányos szakrajzot, valós idejű 3D modellt és árajánlatot készít belőle.',
        en: 'Our own web app for joiners: Vision AI reads the dimensions from a hand sketch or an on-site photo, and the app turns them into a scaled technical drawing, a real-time 3D model and a quote.',
        de: 'Unsere eigene Web-App für Tischler: Vision AI liest die Maße aus einer Handskizze oder einem Foto vor Ort, und die App erstellt daraus eine maßstabsgetreue technische Zeichnung, ein 3D-Modell in Echtzeit und ein Angebot.',
      },
      tags: { hu: [ 'Next.js', 'Vision AI', '3D (Three.js)' ], en: [ 'Next.js', 'Vision AI', '3D (Three.js)' ], de: [ 'Next.js', 'Vision AI', '3D (Three.js)' ] },
    },
    {
      id: 'hari-attila',
      img: '/hari-attila.webp',
      href: 'https://hari-attila-web.vercel.app/',
      title: { hu: 'Hári Attila', en: 'Hári Attila', de: 'Hári Attila' },
      alt: { hu: 'Hári Attila térkő- és aszfaltozó vállalkozás weboldalának nyitóképe', en: 'Home page of the Hári Attila paving and asphalt website', de: 'Startseite der Website von Hári Attila (Pflaster und Asphalt)' },
      desc: {
        hu: 'Zalai térkő-, aszfalt- és támfalépítő vállalkozás bemutató oldala: hat szolgáltatás, munkafotó-galéria, a munka menete lépésenként, és ajánlatkérő űrlap fotófeltöltéssel.',
        en: 'Showcase site for a paving, asphalt and retaining-wall contractor in Zala County: six services, a project photo gallery, the work process step by step, and a quote form with photo upload.',
        de: 'Präsentationsseite eines Pflaster-, Asphalt- und Stützmauerbetriebs im Komitat Zala: sechs Leistungen, Projektgalerie, der Arbeitsablauf Schritt für Schritt und ein Anfrageformular mit Foto-Upload.',
      },
      tags: { hu: [ 'Statikus oldal', 'Galéria', 'Ajánlatkérő űrlap' ], en: [ 'Static site', 'Gallery', 'Quote form' ], de: [ 'Statische Website', 'Galerie', 'Anfrageformular' ] },
    },
  ];
  const lang: Lang = language === 'en' || language === 'de' ? language : 'hu';
  const ownProductLabel = { hu: 'Saját termék', en: 'Own product', de: 'Eigenes Produkt' }[ lang ];

  const badges = Array.from( { length: 12 }, ( _, i ) => ( {
    id: i + 1,
    src: `/images/google-dev-badge${ i + 1 }.png`,
    alt: `Google Developer Certification ${ i + 1 }`
  } ) );

  return (
    <section id="portfolio" className="py-24 bg-black relative overflow-hidden">
      {/* Background video. Phones get its first frame as a still (34 KB, preloaded by the page): the 4.7 MB video was the phone's
          LCP element (6.8 s, Lumen 5800). The media query on the source keeps phones from downloading it.
          With reduced motion or Save-Data there is no source, so the still stays and nothing is downloaded. */ }
      <video
        className="absolute inset-0 w-full h-full object-cover"
        autoPlay
        loop
        muted
        playsInline
        preload="none"
        poster="/images/portfolio-poster.webp"
        aria-hidden="true"
      >
        { richMediaEnabled && <source src="/portfolio.mp4" type="video/mp4" media="(min-width: 768px)" /> }
      </video>

      {/* Dark overlay */ }
      <div className="absolute inset-0 bg-black/60" aria-hidden="true" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 text-[#00e5ff]">
            { ui.title }
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            { ui.subtitle }
          </p>
        </div>

        {/* Projekt Kártyák */ }
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24">
          {/* 1. BAS */ }
          <div className="group relative bg-black/40 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00e5ff]/50 transition-all duration-300 hover:-translate-y-2">
            <div className="h-48 bg-gradient-to-br from-[#00e5ff]/10 to-black/60 flex items-center justify-center">
              <span className="text-4xl font-bold text-white">BAS</span>
            </div>
            <div className="p-8">
              <h2 className="text-2xl font-bold text-white mb-3">Brunella</h2>
              <p className="text-gray-400 mb-6">{ ui.brunellaCard }</p>
              <Link
                href={ withLang( '/portfolio/brunella-bas' ) }
                onClick={ () => trackCtaClick( { location: CTA_LOCATIONS.PortfolioFeaturedBrunella, language, target: '/portfolio/brunella-bas', page: PAGE_NAMES.Home } ) }
                className="inline-flex items-center text-[#00e5ff] hover:text-white font-medium transition-colors"
              >
                { ui.details } <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* 2. Pohi AI Pro */ }
          <div className="group relative bg-black/40 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00e5ff]/50 transition-all duration-300 hover:-translate-y-2">
            <div className="absolute top-4 right-4 bg-yellow-500/20 text-yellow-400 px-3 py-1 rounded-full text-xs font-bold border border-yellow-500/30 flex items-center">
              <Award className="w-3 h-3 mr-1" /> WINNER
            </div>
            <div className="h-48 bg-gradient-to-br from-[#00e5ff]/10 to-black/60 flex items-center justify-center">
              <span className="text-4xl font-bold text-white">Pohi AI Pro</span>
            </div>
            <div className="p-8">
              <h2 className="text-2xl font-bold text-white mb-3">Pohi AI Pro</h2>
              <p className="text-gray-400 mb-6 text-sm leading-relaxed">
                Egyedi fejlesztésű B2B kereskedési platform: vevői adatbázis, gyártói készlet és fuvarszervezés
                egy helyen, Gemini AI-val és Google Maps logisztikai tervezéssel.
                <br /><br />
                <span className="text-[#00e5ff]/70 font-medium">Fejlesztés alatt:</span> backend integráció,
                valós idejű értesítések, prediktív analitika.
              </p>
              <Link
                href={ withLang( '/portfolio/pohi-ai-pro' ) }
                onClick={ () => trackCtaClick( { location: CTA_LOCATIONS.PortfolioFeaturedPohi, language, target: '/portfolio/pohi-ai-pro', page: PAGE_NAMES.Home } ) }
                className="inline-flex items-center text-[#00e5ff] hover:text-white font-medium transition-colors"
              >
                { ui.details } <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* 3. Üzleti Automatizálás */ }
          <div className="group relative bg-black/40 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00e5ff]/50 transition-all duration-300 hover:-translate-y-2">
            <div className="h-48 bg-gradient-to-br from-[#00e5ff]/10 to-black/60 flex items-center justify-center">
              <TrendingUp className="w-16 h-16 text-[#00e5ff]" />
            </div>
            <div className="p-8">
              <h2 className="text-2xl font-bold text-white mb-3">Üzleti Folyamatok</h2>
              <p className="text-gray-400 mb-6">
                Üzleti folyamatok teljes körű automatizálása a BAS rendszer segítségével.
                A repetitív feladatok kiváltása intelligens ügynökökkel.
              </p>
              {/* no "Details" link: there is no page for this card yet (it pointed to "#") */ }
            </div>
          </div>
        </div>

        {/* === 4 ÚJ ALKALMAZÁS KÁRTYÁK === */ }
        <div className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-[#00e5ff]">
              Új Alkalmazásaink
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Frissen érkező, speciálisan fejlesztett AI-megoldások vállalkozása minden területére.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Könyvelési Automatizálás */ }
            <div className="group relative bg-black/40 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00e5ff]/50 transition-all duration-300 hover:-translate-y-2">
              <div className="absolute top-4 right-4 bg-[#00e5ff]/10 text-[#00e5ff] px-3 py-1 rounded-full text-xs font-bold border border-[#00e5ff]/20">ÚJ</div>
              <div className="p-6 pt-14">
                <div className="p-2 rounded-xl bg-[#00e5ff]/10 w-fit mb-4"><TrendingUp className="w-6 h-6 text-[#00e5ff]" /></div>
                <h3 className="text-lg font-bold text-white mb-2">Könyvelési Automatizálás</h3>
                <p className="text-gray-400 text-sm mb-4 leading-relaxed">Automatikus számla-feldolgozás, bank-egyeztetés és NAV-ellenőrzés valós idejű irányítópulttal.</p>
                <ul className="space-y-1.5 mb-5">
                  { ["OCR alapú számlakezelés", "Bank-egyeztetés & NAV-ellenőrzés", "Anomália detektálás"].map( b => (
                    <li key={ b } className="flex items-center gap-2 text-xs text-gray-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00e5ff] shrink-0" />{ b }
                    </li>
                  ) ) }
                </ul>
              </div>
            </div>
            {/* Nova AI Asszisztens */ }
            <div className="group relative bg-black/40 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00e5ff]/50 transition-all duration-300 hover:-translate-y-2">
              <div className="absolute top-4 right-4 bg-[#00e5ff]/10 text-[#00e5ff] px-3 py-1 rounded-full text-xs font-bold border border-[#00e5ff]/20">ÚJ</div>
              <div className="p-6 pt-14">
                <div className="p-2 rounded-xl bg-[#00e5ff]/10 w-fit mb-4"><Bot className="w-6 h-6 text-[#00e5ff]" /></div>
                <h3 className="text-lg font-bold text-white mb-2">Nova: AI Asszisztens</h3>
                <p className="text-gray-400 text-sm mb-4 leading-relaxed">Vállalkozását megismerő, tanuló napi társ, hangalapú kommunikációval, munkaidőn túl is elérhetően.</p>
                <ul className="space-y-1.5 mb-5">
                  { ["Vállalkozás-specifikus tanulás", "Hangalapú kommunikáció", "Munkaidőn túl is elérhető operatív segítség"].map( b => (
                    <li key={ b } className="flex items-center gap-2 text-xs text-gray-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00e5ff] shrink-0" />{ b }
                    </li>
                  ) ) }
                </ul>
              </div>
            </div>
            {/* P-Sales */ }
            <div className="group relative bg-black/40 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00e5ff]/50 transition-all duration-300 hover:-translate-y-2">
              <div className="absolute top-4 right-4 bg-[#00e5ff]/10 text-[#00e5ff] px-3 py-1 rounded-full text-xs font-bold border border-[#00e5ff]/20">ÚJ</div>
              <div className="p-6 pt-14">
                <div className="p-2 rounded-xl bg-[#00e5ff]/10 w-fit mb-4"><FileSearch className="w-6 h-6 text-[#00e5ff]" /></div>
                <h3 className="text-lg font-bold text-white mb-2">P-Sales: Ingatlan Értékesítő</h3>
                <p className="text-gray-400 text-sm mb-4 leading-relaxed">Dokumentumfelmérés, piackutatás és egyedi értékesítési stratégia ügynöki megoldással.</p>
                <ul className="space-y-1.5 mb-5">
                  { ["Felmérő & kutató ügynök", "Piaci árelemzés & stratégia", "Jóváhagyás utáni végrehajtás"].map( b => (
                    <li key={ b } className="flex items-center gap-2 text-xs text-gray-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00e5ff] shrink-0" />{ b }
                    </li>
                  ) ) }
                </ul>
              </div>
            </div>
            {/* P-Search */ }
            <div className="group relative bg-black/40 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00e5ff]/50 transition-all duration-300 hover:-translate-y-2">
              <div className="absolute top-4 right-4 bg-[#00e5ff]/10 text-[#00e5ff] px-3 py-1 rounded-full text-xs font-bold border border-[#00e5ff]/20">ÚJ</div>
              <div className="p-6 pt-14">
                <div className="p-2 rounded-xl bg-[#00e5ff]/10 w-fit mb-4"><PenTool className="w-6 h-6 text-[#00e5ff]" /></div>
                <h3 className="text-lg font-bold text-white mb-2">P-Search: Pályázat & Hitelkereső</h3>
                <p className="text-gray-400 text-sm mb-4 leading-relaxed">Folyamatos EU/HU pályázat- és hitelfigyelem személyre szabott találatokkal és Kanban követéssel.</p>
                <ul className="space-y-1.5 mb-5">
                  { ["Folyamatos pályázatfigyelem", "Személyre szabott találatok", "Határidő értesítők"].map( b => (
                    <li key={ b } className="flex items-center gap-2 text-xs text-gray-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00e5ff] shrink-0" />{ b }
                    </li>
                  ) ) }
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* === ÚJ SZEKCIÓ: Szolgáltatásaink === */ }
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-[#00e5ff]">
            { ui.servicesTitle }
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            { ui.servicesSubtitle }
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24">
          {/* 4. Web Robotpilóta */ }
          <div className="group relative bg-black/40 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00e5ff]/50 transition-all duration-300 hover:-translate-y-2">
            <div className="absolute top-4 right-4 bg-[#00e5ff]/10 text-[#00e5ff] px-3 py-1 rounded-full text-xs font-bold border border-[#00e5ff]/20">
              { ui.new }
            </div>
            <div className="h-48 bg-gradient-to-br from-[#00e5ff]/10 to-black/60 flex items-center justify-center">
              <Bot className="w-16 h-16 text-[#00e5ff]" />
            </div>
            <div className="p-8">
              <h3 className="text-2xl font-bold text-white mb-3">Web Robotpilóta</h3>
              <p className="text-gray-400 mb-4 text-sm leading-relaxed">
                AI-vezérelt böngésző-automatizálás: adatgyűjtés, űrlapkitöltés és versenytárs-figyelés,
                ütemezett futtatással.
              </p>
              <div className="flex items-center gap-2 mb-6">
                <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">14.990 Ft/hó-tól</span>
                <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Első feladat INGYEN</span>
              </div>
              <Link
                href={ withLang( '/portfolio/web-robotpilota' ) }
                onClick={ () => trackCtaClick( { location: CTA_LOCATIONS.PortfolioServiceRobotpilot, language, target: '/portfolio/web-robotpilota', page: PAGE_NAMES.Home } ) }
                className="inline-flex items-center text-[#00e5ff] hover:text-white font-medium transition-colors"
              >
                { ui.detailsPricing } <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* 5. Pályázat Radar */ }
          <div className="group relative bg-black/40 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00e5ff]/50 transition-all duration-300 hover:-translate-y-2">
            <div className="absolute top-4 right-4 bg-[#00e5ff]/10 text-[#00e5ff] px-3 py-1 rounded-full text-xs font-bold border border-[#00e5ff]/20">
              { ui.new }
            </div>
            <div className="h-48 bg-gradient-to-br from-[#00e5ff]/10 to-black/60 flex items-center justify-center">
              <FileSearch className="w-16 h-16 text-[#00e5ff]" />
            </div>
            <div className="p-8">
              <h3 className="text-2xl font-bold text-white mb-3">Pályázat Radar</h3>
              <p className="text-gray-400 mb-4 text-sm leading-relaxed">
                Automatikusan figyeljük az EU-s és hazai pályázatokat és jogszabály-változásokat,
                heti riporttal e-mailben.
              </p>
              <div className="flex items-center gap-2 mb-6">
                <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">9.990 Ft/hó-tól</span>
                <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">2 hét INGYEN próba</span>
              </div>
              <Link
                href={ withLang( '/portfolio/palyazat-radar' ) }
                onClick={ () => trackCtaClick( { location: CTA_LOCATIONS.PortfolioServiceRadar, language, target: '/portfolio/palyazat-radar', page: PAGE_NAMES.Home } ) }
                className="inline-flex items-center text-[#00e5ff] hover:text-white font-medium transition-colors"
              >
                { ui.detailsPricing } <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* 6. Tartalom Gyártás */ }
          <div className="group relative bg-black/40 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00e5ff]/50 transition-all duration-300 hover:-translate-y-2">
            <div className="absolute top-4 right-4 bg-[#00e5ff]/10 text-[#00e5ff] px-3 py-1 rounded-full text-xs font-bold border border-[#00e5ff]/20">
              { ui.new }
            </div>
            <div className="h-48 bg-gradient-to-br from-[#00e5ff]/10 to-black/60 flex items-center justify-center">
              <PenTool className="w-16 h-16 text-[#00e5ff]" />
            </div>
            <div className="p-8">
              <h3 className="text-2xl font-bold text-white mb-3">AI Tartalom Gyártás</h3>
              <p className="text-gray-400 mb-4 text-sm leading-relaxed">
                Havi social media posztok, blog cikkek és email kampányok: AI-val generálva,
                az Ön iparágára és hangnemére szabva.
              </p>
              <div className="flex items-center gap-2 mb-6">
                <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">9.990 Ft/hó-tól</span>
                <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">5 minta poszt INGYEN</span>
              </div>
              <Link
                href={ withLang( '/portfolio/tartalom-gyartas' ) }
                onClick={ () => trackCtaClick( { location: CTA_LOCATIONS.PortfolioServiceContent, language, target: '/portfolio/tartalom-gyartas', page: PAGE_NAMES.Home } ) }
                className="inline-flex items-center text-[#00e5ff] hover:text-white font-medium transition-colors"
              >
                { ui.detailsPricing } <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* === WEBOLDAL REFERENCIÁK === */ }
        <div className="mb-24">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-[#00e5ff]">
              { ui.webRefsTitle }
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              { ui.webRefsSubtitle }
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Newest references (localized): HOMLAMED, HOMLAMENTOR, PontMás, Bé-Da Klíma, P-Szakrajz, Hári Attila */ }
            { newWebRefs.map( ( ref ) => (
              <div key={ ref.id } className="group relative bg-black/40 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00e5ff]/50 transition-all duration-300 hover:-translate-y-2">
                <div className="relative h-48 overflow-hidden">
                  <Image src={ ref.img } alt={ ref.alt[ lang ] } fill sizes="(max-width: 767px) 100vw, 33vw" className={ ref.imgLeft ? 'object-cover object-left-top' : 'object-cover object-top' } />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-white mb-2">{ ref.title[ lang ] }</h3>
                  <p className="text-gray-400 text-sm mb-4 leading-relaxed">{ ref.desc[ lang ] }</p>
                  <div className="flex flex-wrap items-center gap-2 mb-5">
                    { ref.tags[ lang ].map( ( tag ) => (
                      <span key={ tag } className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">{ tag }</span>
                    ) ) }
                    { ref.ownProduct && (
                      <span className="bg-yellow-500/10 text-yellow-400 text-xs px-2 py-1 rounded border border-yellow-500/20">{ ownProductLabel }</span>
                    ) }
                  </div>
                  <a href={ ref.href } target="_blank" rel="noopener noreferrer" onClick={ () => trackCtaClick( { location: CTA_LOCATIONS.PortfolioReferenceExternal, language, target: ref.href, page: PAGE_NAMES.Home } ) } className="inline-flex items-center text-[#00e5ff] hover:text-white font-medium transition-colors text-sm">
                    { ui.view } <ExternalLink className="ml-2 w-4 h-4" />
                  </a>
                </div>
              </div>
            ) ) }

            {/* Cimbi Weboldal */ }
            <div className="group relative bg-black/40 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00e5ff]/50 transition-all duration-300 hover:-translate-y-2">
              <div className="relative h-48 overflow-hidden">
                <Image src="/cimbi.jpg" alt="Cimbi Weboldal" fill sizes="(max-width: 767px) 100vw, 33vw" className="object-cover object-top" />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-white mb-2">Cimbi Weboldal</h3>
                <p className="text-gray-400 text-sm mb-4 leading-relaxed">
                  Modern, letisztult arculati weboldal: reszponzív dizájn, gyors betöltés és
                  mobilbarát megjelenés az első naptól fogva.
                </p>
                <div className="flex flex-wrap items-center gap-2 mb-5">
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Next.js</span>
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Tailwind CSS</span>
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Reszponzív</span>
                </div>
                <a href="https://czimber-tibor.vercel.app/" target="_blank" rel="noopener noreferrer" onClick={ () => trackCtaClick( { location: CTA_LOCATIONS.PortfolioReferenceExternal, language, target: 'https://czimber-tibor.vercel.app/', page: PAGE_NAMES.Home } ) } className="inline-flex items-center text-[#00e5ff] hover:text-white font-medium transition-colors text-sm">
                  { ui.view } <ExternalLink className="ml-2 w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Ecomud */ }
            <div className="group relative bg-black/40 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00e5ff]/50 transition-all duration-300 hover:-translate-y-2">
              <div className="relative h-48 overflow-hidden">
                <Image src="/edmund.jpg" alt="Ecomud" fill sizes="(max-width: 767px) 100vw, 33vw" className="object-cover object-top" />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-white mb-2">Ecomud</h3>
                <p className="text-gray-400 text-sm mb-4 leading-relaxed">
                  Prémium termék-bemutatkozó oldal: konverzióra optimalizált landing page,
                  képgaléria és integrált kapcsolatfelvételi form.
                </p>
                <div className="flex flex-wrap items-center gap-2 mb-5">
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Next.js</span>
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">SEO optimalizált</span>
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Mobil-first</span>
                </div>
                <a href="https://ecomud-eu.vercel.app/" target="_blank" rel="noopener noreferrer" onClick={ () => trackCtaClick( { location: CTA_LOCATIONS.PortfolioReferenceExternal, language, target: 'https://ecomud-eu.vercel.app/', page: PAGE_NAMES.Home } ) } className="inline-flex items-center text-[#00e5ff] hover:text-white font-medium transition-colors text-sm">
                  { ui.view } <ExternalLink className="ml-2 w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Aronia */ }
            <div className="group relative bg-black/40 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00e5ff]/50 transition-all duration-300 hover:-translate-y-2">
              <div className="relative h-48 overflow-hidden">
                <Image src="/aaronia.jpg" alt="Aronia" fill sizes="(max-width: 767px) 100vw, 33vw" className="object-cover object-top" />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-white mb-2">Aronia</h3>
                <p className="text-gray-400 text-sm mb-4 leading-relaxed">
                  Elegáns termékbemutató oldal természetes termékekhez: vizuális storytelling,
                  igényes UI dizájn és gördülékeny felhasználói élmény.
                </p>
                <div className="flex flex-wrap items-center gap-2 mb-5">
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Next.js</span>
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Animációk</span>
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">UI/UX design</span>
                </div>
                <a href="https://aronia-chi.vercel.app/" target="_blank" rel="noopener noreferrer" onClick={ () => trackCtaClick( { location: CTA_LOCATIONS.PortfolioReferenceExternal, language, target: 'https://aronia-chi.vercel.app/', page: PAGE_NAMES.Home } ) } className="inline-flex items-center text-[#00e5ff] hover:text-white font-medium transition-colors text-sm">
                  { ui.view } <ExternalLink className="ml-2 w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Lumen Limited Series */ }
            <div className="group relative bg-black/40 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00e5ff]/50 transition-all duration-300 hover:-translate-y-2">
              <div className="relative h-48 overflow-hidden">
                <Image src="/lumen.jpg" alt="Lumen Limited Series" fill sizes="(max-width: 767px) 100vw, 33vw" className="object-cover object-top" />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-white mb-2">Lumen Limited Series</h3>
                <p className="text-gray-400 text-sm mb-4 leading-relaxed">
                  Exkluzív borászati bemutatkozó oldal: sorszámozott kollekcióhoz digitális
                  hitelesítéssel, QR-kód alapú nyomonkövetéssel és elegáns vizuális identitással.
                </p>
                <div className="flex flex-wrap items-center gap-2 mb-5">
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Next.js</span>
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Luxury design</span>
                  <span className="bg-yellow-500/10 text-yellow-400 text-xs px-2 py-1 rounded border border-yellow-500/20">QR hitelesítés</span>
                </div>
                <a href="https://www.lumenlimitedseries.com/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-[#00e5ff] hover:text-white font-medium transition-colors text-sm">
                  { ui.view } <ExternalLink className="ml-2 w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Könyvelőiroda Weboldal */ }
            <div className="group relative bg-black/40 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00e5ff]/50 transition-all duration-300 hover:-translate-y-2">
              <div className="relative h-48 overflow-hidden">
                <Image src="/konyveloiroda.jpg" alt="Könyvelőiroda Weboldal" fill sizes="(max-width: 767px) 100vw, 33vw" className="object-cover object-top" />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-white mb-2">Könyvelőiroda Weboldal</h3>
                <p className="text-gray-400 text-sm mb-4 leading-relaxed">
                  Modern, letisztult könyvelőirodai weboldal: bizalomgerjesztő dizájn, átlátható szolgáltatások és
                  egyszerű kapcsolatfelvétel a leendő ügyfelek számára.
                </p>
                <div className="flex flex-wrap items-center gap-2 mb-5">
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Next.js</span>
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Tailwind CSS</span>
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Reszponzív</span>
                </div>
                <a href="https://weboldal-konyveles.vercel.app/" target="_blank" rel="noopener noreferrer" onClick={ () => trackCtaClick( { location: CTA_LOCATIONS.PortfolioReferenceExternal, language, target: 'https://weboldal-konyveles.vercel.app/', page: PAGE_NAMES.Home } ) } className="inline-flex items-center text-[#00e5ff] hover:text-white font-medium transition-colors text-sm">
                  { ui.view } <ExternalLink className="ml-2 w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Hetényi Renáta Kozmetikus */}
            <div className="group relative bg-black/40 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00e5ff]/50 transition-all duration-300 hover:-translate-y-2">
              <div className="relative h-48 overflow-hidden">
                <Image src="/refreni.jpg" alt="Hetényi Renáta Kozmetikus" fill sizes="(max-width: 767px) 100vw, 33vw" className="object-cover object-top" />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-white mb-2">Hetényi Renáta Kozmetikus</h3>
                <p className="text-gray-400 text-sm mb-4 leading-relaxed">
                  Prémium kozmetikai szolgáltató weboldala: elegáns, nőies dizájn, részletes szolgáltatásismertetők
                  és integrált online időpontfoglalási rendszer a zökkenőmentes vendégélményért.
                </p>
                <div className="flex flex-wrap items-center gap-2 mb-5">
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Next.js</span>
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Tailwind CSS</span>
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Időpontfoglaló</span>
                </div>
                <a href="https://hetenyirenata.com/" target="_blank" rel="noopener noreferrer" onClick={ () => trackCtaClick( { location: CTA_LOCATIONS.PortfolioReferenceExternal, language, target: 'https://hetenyirenata.vercel.app/', page: PAGE_NAMES.Home } ) } className="inline-flex items-center text-[#00e5ff] hover:text-white font-medium transition-colors text-sm">
                  { ui.view } <ExternalLink className="ml-2 w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Cars99 */}
            <div className="group relative bg-black/40 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00e5ff]/50 transition-all duration-300 hover:-translate-y-2">
              <div className="relative h-48 overflow-hidden">
                <Image src="/cars99.jpg" alt="Cars99" fill sizes="(max-width: 767px) 100vw, 33vw" className="object-cover object-top" />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-white mb-2">Cars99</h3>
                <p className="text-gray-400 text-sm mb-4 leading-relaxed">
                  Modern, prémium autókereskedés weboldal – letisztult járműkínálat-megjelenítéssel, interaktív szűrőkkel és rendkívül gyors, reszponzív felülettel a zökkenőmentes böngészésért.
                </p>
                <div className="flex flex-wrap items-center gap-2 mb-5">
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Next.js</span>
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Tailwind CSS</span>
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Interaktív</span>
                </div>
                <a href="https://www.cars-sr99.com/" target="_blank" rel="noopener noreferrer" onClick={ () => trackCtaClick( { location: CTA_LOCATIONS.PortfolioReferenceExternal, language, target: 'https://cars-sr99.vercel.app/', page: PAGE_NAMES.Home } ) } className="inline-flex items-center text-[#00e5ff] hover:text-white font-medium transition-colors text-sm">
                  { ui.view } <ExternalLink className="ml-2 w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Némethy Roland */}
            <div className="group relative bg-black/40 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00e5ff]/50 transition-all duration-300 hover:-translate-y-2">
              <div className="relative h-48 overflow-hidden">
                <Image src="/roland.jpg" alt="Némethy Roland" fill sizes="(max-width: 767px) 100vw, 33vw" className="object-cover object-top" />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-white mb-2">Némethy Roland</h3>
                <p className="text-gray-400 text-sm mb-4 leading-relaxed">
                  Professzionális közúti teherszállítási és logisztikai bemutatóoldal – bizalomgerjesztő, letisztult arculattal, átlátható szolgáltatásismertetéssel és azonnali kapcsolatfelvételi lehetőséggel.
                </p>
                <div className="flex flex-wrap items-center gap-2 mb-5">
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Next.js</span>
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Tailwind CSS</span>
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Logisztika</span>
                </div>
                <a href="https://nemethy-roland.vercel.app/" target="_blank" rel="noopener noreferrer" onClick={ () => trackCtaClick( { location: CTA_LOCATIONS.PortfolioReferenceExternal, language, target: 'https://nemethy-roland.vercel.app/', page: PAGE_NAMES.Home } ) } className="inline-flex items-center text-[#00e5ff] hover:text-white font-medium transition-colors text-sm">
                  { ui.view } <ExternalLink className="ml-2 w-4 h-4" />
                </a>
              </div>
            </div>

            {/* P-BAG Csomagmegőrző Platform */}
            <div className="group relative bg-black/40 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00e5ff]/50 transition-all duration-300 hover:-translate-y-2">
              <div className="relative h-48 overflow-hidden">
                <Image src="/p-bag.jpg" alt="P-BAG Csomagmegőrző Platform" fill sizes="(max-width: 767px) 100vw, 33vw" className="object-cover object-top" />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-white mb-2">P-BAG: Csomagmegőrző Platform</h3>
                <p className="text-gray-400 text-sm mb-4 leading-relaxed">
                  Utazóknak szóló csomagmegőrző-foglalási platform: interaktív térkép a legközelebbi partner kávézókhoz
                  és üzletekhez, biztonságos online fizetés és azonnali QR-kódos check-in a csomagleadáshoz.
                </p>
                <div className="flex flex-wrap items-center gap-2 mb-5">
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Next.js</span>
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Interaktív térkép</span>
                  <span className="bg-yellow-500/10 text-yellow-400 text-xs px-2 py-1 rounded border border-yellow-500/20">QR-kódos foglalás</span>
                </div>
                <a href="https://csomagmegorzo-projekt.vercel.app/" target="_blank" rel="noopener noreferrer" onClick={ () => trackCtaClick( { location: CTA_LOCATIONS.PortfolioReferenceExternal, language, target: 'https://csomagmegorzo-projekt.vercel.app/', page: PAGE_NAMES.Home } ) } className="inline-flex items-center text-[#00e5ff] hover:text-white font-medium transition-colors text-sm">
                  { ui.view } <ExternalLink className="ml-2 w-4 h-4" />
                </a>
              </div>
            </div>

            {/* P-Search Mobil */}
            <div className="group relative bg-black/40 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00e5ff]/50 transition-all duration-300 hover:-translate-y-2">
              <div className="relative h-48 overflow-hidden">
                <Image src="/p-search.jpg" alt="P-Search Mobil" fill sizes="(max-width: 767px) 100vw, 33vw" className="object-cover object-top" />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-white mb-2">P-Search: Pályázatkereső App</h3>
                <p className="text-gray-400 text-sm mb-4 leading-relaxed">
                  AI-ügynök alapú mobilalkalmazás KKV-knak: a cégprofilhoz automatikusan illeszti a pályázatokat és
                  kedvezményes hiteleket, majd Copilot módban végigvezet a szükséges dokumentáció összeállításán.
                </p>
                <div className="flex flex-wrap items-center gap-2 mb-5">
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">React Native</span>
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">AI ügynök</span>
                  <span className="bg-[#00e5ff]/10 text-[#00e5ff] text-xs px-2 py-1 rounded border border-[#00e5ff]/20">Automatikus illesztés</span>
                </div>
                <a href="https://p-search-mobil.vercel.app/" target="_blank" rel="noopener noreferrer" onClick={ () => trackCtaClick( { location: CTA_LOCATIONS.PortfolioReferenceExternal, language, target: 'https://p-search-mobil.vercel.app/', page: PAGE_NAMES.Home } ) } className="inline-flex items-center text-[#00e5ff] hover:text-white font-medium transition-colors text-sm">
                  { ui.view } <ExternalLink className="ml-2 w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Eredmények és Tanúsítványok */ }
        <div className="border-t border-white/[0.08] pt-16">
          <h3 className="text-center text-2xl font-bold text-[#00e5ff] mb-4">{ ui.certTitle }</h3>
          <p className="text-center text-gray-400 mb-12 max-w-2xl mx-auto">
            { ui.certSubtitle }
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
            { badges.map( ( badge ) => (
              <div
                key={ badge.id }
                onClick={ () => setSelectedImage( badge.src ) }
                className="cursor-pointer p-4 bg-white/[0.02] rounded-xl hover:bg-[#00e5ff]/5 transition-all duration-300 group flex items-center justify-center h-32 border border-transparent hover:border-[#00e5ff]/20"
              >
                <Image
                  src={ badge.src }
                  alt={ badge.alt }
                  width={ 220 }
                  height={ 140 }
                  sizes="(max-width: 640px) 40vw, (max-width: 1024px) 20vw, 12vw"
                  className="max-h-20 w-auto object-contain opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300"
                />
              </div>
            ) ) }
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl mx-auto">
            <div className="p-6 bg-black/40 backdrop-blur-xl rounded-xl border border-white/[0.08] text-center">
              <div className="text-3xl font-bold text-[#00e5ff] mb-2">A+</div>
              <div className="text-white font-medium">{ ui.companyRating }</div>
            </div>
            <div className="p-6 bg-black/40 backdrop-blur-xl rounded-xl border border-white/[0.08] text-center">
              <div className="text-3xl font-bold text-[#00e5ff] mb-2">3.2 Mrd Ft</div>
              <div className="text-white font-medium">{ ui.turnover }</div>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox */ }
      { selectedImage && (
        <div
          className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={ () => setSelectedImage( null ) }
        >
          <button
            aria-label={ ui.close }
            className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors"
            onClick={ () => setSelectedImage( null ) }
          >
            <X size={ 48 } />
          </button>
          <Image
            src={ selectedImage }
            alt={ ui.certLarge }
            width={ 1600 }
            height={ 1100 }
            sizes="90vw"
            className="max-h-[90vh] max-w-[90vw] object-contain rounded-lg shadow-2xl"
            onClick={ ( e ) => e.stopPropagation() }
          />
        </div>
      ) }
    </section>
  );
};

export default Portfolio;
