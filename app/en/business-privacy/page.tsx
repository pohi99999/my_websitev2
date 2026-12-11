import type { Metadata } from 'next';
import type { ReactNode } from 'react';

// The notice the Irish businesses of our outreach letters are pointed to (GDPR Article 14). English only, linked
// from the letter alone: noindex, not in the menu, not in the sitemap. The text is the first part of Aura's draft
// (2026-12-11) without its British parts: we write to Irish businesses only (Péter, 2026-12-11).
// What it says of each provider's transfers is what that provider's own page says (read 2026-12-11).
// Its own static route with no client component, not a case of the [[...slug]] catch-all: see app/en/labor/page.tsx.

const EMAIL = 'info@pohankaestarsa.com';
const PATH = '/en/business-privacy';
const TITLE = 'Privacy notice for businesses we contact';
const DESCRIPTION =
  'What business contact details Pohánka és Társa Kft. holds, where they come from, why we use them, how long we keep them, and how to object.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  robots: { index: false, follow: false },
  alternates: { canonical: PATH, languages: { en: PATH } },
  openGraph: { title: TITLE, description: DESCRIPTION, url: PATH, locale: 'en_GB', type: 'website' },
  twitter: { card: 'summary', title: TITLE, description: DESCRIPTION },
};

const LINK = 'text-[#00e5ff] underline underline-offset-4 break-words';

function Out({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} className={LINK} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

// The address is the only text of its element: Cloudflare rewrites addresses in the HTML (tests/cf-email-hydration).
const Mail = () => (
  <a href={`mailto:${EMAIL}`} className={LINK}>
    {EMAIL}
  </a>
);

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10 space-y-4">
      <h2 className="text-xl font-bold text-white">{title}</h2>
      {children}
    </section>
  );
}

const List = ({ children }: { children: ReactNode }) => <ul className="list-disc space-y-2 pl-5">{children}</ul>;

export default function BusinessPrivacyPage() {
  return (
    // a div, not a second <main>: the layout's #main-content is the page's main landmark
    <div lang="en" className="min-h-screen bg-slate-950 px-6 pb-16 pt-24 text-white">
      <article className="mx-auto max-w-3xl leading-relaxed text-gray-300">
        <h1 className="gradient-text text-3xl font-extrabold [text-wrap:balance] md:text-4xl">{TITLE}</h1>

        <Section title="Who we are">
          <p>
            The controller is Pohánka és Társa Könyvelő Iroda Korlátolt Felelősségű Társaság (short name: Pohánka és Társa Kft.), Berek u.
            38., 8900 Zalaegerszeg, Hungary. Company registration number{' '}
            <span className="whitespace-nowrap">20-09-069482</span>, EU VAT number HU14728864. Privacy contact: Péter Pohánka, <Mail />.
          </p>
        </Section>

        <Section title="What we hold">
          <p>
            The business name, type of business, town and address, e-mail address, telephone number (where listed) and a link to the public
            map entry. We also keep a record of our contact with you: when we wrote, delivery failures, your replies and any objection.
          </p>
        </Section>

        <Section title="Where it comes from">
          <p>
            From publicly accessible sources: OpenStreetMap (<Out href="https://www.openstreetmap.org">openstreetmap.org</Out>, ©
            OpenStreetMap contributors). We also check automatically whether the business already has a website, by trying web addresses
            derived from its name, and whether its e-mail domain can receive mail.
          </p>
        </Section>

        <Section title="Why, and on what legal basis">
          <p>
            To offer our website design service to businesses for which we found no website. The legal basis is our legitimate interest in
            presenting our services to other businesses (Article 6(1)(f) GDPR). We keep a record of objections so that we can respect them
            (Article 6(1)(c)).
          </p>
        </Section>

        <Section title="Who receives it">
          <p>We do not sell or rent your data. We use these service providers:</p>
          <List>
            <li>Google, for sending and receiving e-mail (Gmail);</li>
            <li>Anthropic, whose AI assistant Claude helps us prepare and check the list of businesses and the messages;</li>
            <li>Microsoft (OneDrive) and GitHub, where our working files, including the contact list, are stored;</li>
            <li>Telegram, which we use for internal notifications about this work.</li>
          </List>
          <p>We may also disclose data where the law requires it.</p>
        </Section>

        <Section title="Transfers outside the EEA">
          <p>
            Google, Anthropic, Microsoft and GitHub may process data in the United States. Google states that it complies with the EU-U.S.
            Data Privacy Framework and relies on standard contractual clauses where required; Anthropic states that it relies on adequacy
            decisions or standard contractual clauses; Microsoft states that it complies with the EU-U.S. Data Privacy Framework and uses
            safeguards such as standard contractual clauses; GitHub states that it complies with the EU-U.S. Data Privacy Framework and
            generally relies on standard contractual clauses.
          </p>
          <p>
            Telegram states that it stores the data of users who signed up in the EEA in data centres in the Netherlands, and that it may
            share personal data with its group companies in the British Virgin Islands and Dubai under standard contractual clauses approved by
            the European Commission.
          </p>
          <p>
            Details: <Out href="https://policies.google.com/privacy/frameworks">policies.google.com/privacy/frameworks</Out>,{' '}
            <Out href="https://www.anthropic.com/legal/privacy">anthropic.com/legal/privacy</Out>,{' '}
            <Out href="https://www.microsoft.com/en-us/privacy/privacystatement">microsoft.com/en-us/privacy/privacystatement</Out>,{' '}
            <Out href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">
              GitHub General Privacy Statement
            </Out>{' '}
            and{' '}
            <Out href="https://telegram.org/privacy/eu">telegram.org/privacy/eu</Out>.
          </p>
        </Section>

        <Section title="How long we keep it">
          <List>
            <li>Businesses that do not reply: 12 months from our last message.</li>
            <li>Correspondence with businesses that reply: 2 years from the last contact.</li>
            <li>Objections: we keep the e-mail address on a do-not-contact list for as long as we send marketing messages.</li>
          </List>
        </Section>

        {/* Article 21(4): the right to object is brought to attention clearly and apart from everything else. */}
        <section className="mt-10 rounded-2xl border border-[#00e5ff]/50 bg-[#00e5ff]/10 p-5 sm:p-6" data-testid="right-to-object">
          <h2 className="text-xl font-bold text-white">Your right to object</h2>
          <p className="mt-3 font-medium text-white">
            You can object at any time, free of charge and without giving a reason, to our use of your data for direct marketing. Reply
            &quot;unsubscribe&quot; to our message or write to <Mail />. We will then stop contacting you.
          </p>
        </section>

        <Section title="Your other rights">
          <p>
            You may ask for access to your data, to have it corrected or erased, or to restrict its use. Write to the address above; we answer
            within one month.
          </p>
        </Section>

        <Section title="Complaints">
          <p>
            Please tell us first at <Mail />. You may also complain to a supervisory authority:
          </p>
          <List>
            <li>
              Hungary: Nemzeti Adatvédelmi és Információszabadság Hatóság (NAIH), Falk Miksa utca 9-11., 1055 Budapest,{' '}
              <Out href="https://www.naih.hu">naih.hu</Out>;
            </li>
            <li>
              Ireland: Data Protection Commission, <Out href="https://www.dataprotection.ie">dataprotection.ie</Out>.
            </li>
          </List>
        </Section>

        <Section title="Automated decisions">
          <p>
            We do not take decisions with legal or similarly significant effects about you based solely on automated processing.
          </p>
        </Section>
      </article>
    </div>
  );
}
