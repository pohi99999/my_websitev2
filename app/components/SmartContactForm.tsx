'use client';

import React, { useState } from 'react';
import { FORM_STATUSES, FORMS, PAGE_NAMES, trackFormSubmit } from '../lib/analytics';
import { useLanguage } from '../context/LanguageContext';
import { SubmitLabel, useFormReady } from './FormReady';

// The "Projekt Egyeztetés" form on /szolgaltatasok. It sends through the site's own /api/contact (SMTP: the
// same recipient, rate limit and honeypot as the /kapcsolat form; Marveen 5871). Until 11-01 it posted to the
// n8n 'lead-form' webhook, whose workflow scored the lead and kept nothing, while the webhook's instant 200
// showed the visitor a success. Success is shown only when the server says the mail went out.
// /api/contact rejects a message above 6000 characters. The message is the header line (41), the budget line
// (at most 42, with the longest option) and a blank line, three line breaks, then the description: 5800 + 86 =
// 5886, under 6000 with room to spare. The visitor sees what is left from 300 characters before the cap.
const DESCRIPTION_MAX = 5800;
const DESCRIPTION_WARN_FROM = 300;

export function SmartContactForm() {
  const { language } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    project_description: '',
    budget: ''
  });
  const [website, setWebsite] = useState(''); // honeypot, as on /kapcsolat
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const { ready, read } = useFormReady(
    { name: '#name', email: '#email', project_description: '#project_description', budget: '#budget' },
    (typed) => setFormData((prev) => ({ ...prev, ...typed })),
  );
  const descriptionLeft = DESCRIPTION_MAX - formData.project_description.length;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    // from the latest state: an autofill changes several fields before the next render
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const typed = read();
    setStatus('submitting');

    try {
      // the same endpoint as KapcsolatClient (optionally an external backend base)
      const externalApiBase = process.env.NEXT_PUBLIC_API_ENDPOINT?.trim();
      const contactUrl = externalApiBase ? `${externalApiBase.replace(/\/$/, '')}/api/contact` : '/api/contact';
      // /api/contact takes name, email and message: the budget and the description go into the message
      const message = [
        'Projekt Egyeztetés (Szolgáltatások oldal)',
        `Tervezett büdzsé: ${typed.budget || 'nincs megadva'}`,
        '',
        typed.project_description,
      ].join('\n');
      const response = await fetch(contactUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: typed.name, email: typed.email, message, website }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data?.ok) {
        trackFormSubmit({ form: FORMS.SmartContact, status: FORM_STATUSES.ErrorResponse, language, page: PAGE_NAMES.Services });
        setStatus('error');
        return;
      }

      setStatus('success');
      // the API answers ok to a filled honeypot on purpose; that is a bot, not a lead
      if (!website) {
        trackFormSubmit({ form: FORMS.SmartContact, status: FORM_STATUSES.Success, language, page: PAGE_NAMES.Services });
      }
      setFormData({ name: '', email: '', project_description: '', budget: '' });
    } catch (error) {
      console.error('Submission error:', error);
      trackFormSubmit({ form: FORMS.SmartContact, status: FORM_STATUSES.ErrorException, language, page: PAGE_NAMES.Services });
      setStatus('error');
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto p-8 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl">
      {/* no visible title of its own: the section's <h2> "Projekt egyeztetés" on /szolgaltatasok already names
          it (the card's <h3> repeated it word for word); the form keeps its accessible name via aria-label */}
      {status === 'success' ? (
        <div className="p-4 rounded-xl bg-green-500/20 border border-green-500/50 text-green-200">
          <p className="font-semibold text-lg">Köszönjük a megkeresést!</p>
          <p>Munkatársunk (vagy MI asszisztensünk) 1 munkanapon belül felveszi Önnel a kapcsolatot.</p>
        </div>
      ) : (
        <form method="post" onSubmit={handleSubmit} aria-label="Projekt egyeztetés" className="space-y-5">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-1">Név</label>
            <input
              type="text"
              id="name"
              name="name"
              autoComplete="name"
              required
              value={formData.name}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              placeholder="Kovács Péter"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">E-mail cím</label>
            <input
              type="email"
              id="email"
              name="email"
              autoComplete="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              placeholder="peter@ceged.hu"
            />
          </div>

          <div>
            <label htmlFor="project_description" className="block text-sm font-medium text-gray-300 mb-1">Projekt leírása / Igények</label>
            <textarea
              id="project_description"
              name="project_description"
              required
              rows={4}
              maxLength={DESCRIPTION_MAX}
              aria-describedby="project_description_left"
              value={formData.project_description}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              placeholder="Miben segíthetünk? (pl. Weboldal készítés, MI automatizáció...)"
            />
            <div id="project_description_left" aria-live="polite">
              {descriptionLeft <= DESCRIPTION_WARN_FROM && (
                <p className="mt-1 text-xs text-gray-400">Még {descriptionLeft} karakter írható.</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="budget" className="block text-sm font-medium text-gray-300 mb-1">Tervezett büdzsé (nem kötelező)</label>
            <select
              id="budget"
              name="budget"
              value={formData.budget}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all [&>option]:bg-gray-900"
            >
              <option value="">Válasszon...</option>
              <option value="100.000 - 300.000 Ft">100.000 - 300.000 Ft (Alap)</option>
              <option value="300.000 - 1.000.000 Ft">300.000 - 1.000.000 Ft (Komplex)</option>
              <option value="1.000.000 Ft felett">1.000.000 Ft felett (Vállalati)</option>
            </select>
          </div>

          <div className="hidden" aria-hidden="true">
            <label htmlFor="smart-honeypot-website">Website</label>
            <input
              id="smart-honeypot-website"
              name="website"
              type="text"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          {status === 'error' && (
            <p className="text-red-400 text-sm">Hiba történt az elküldés során. Kérjük, próbálja újra.</p>
          )}

          <button
            type="submit"
            disabled={!ready || status === 'submitting'}
            data-wait={ready ? undefined : ''}
            className="w-full py-4 px-6 rounded-xl font-bold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl hover:shadow-purple-500/20"
          >
            {/* this form is Hungarian on every page */}
            <SubmitLabel ready={ready} language="hu">{status === 'submitting' ? 'Küldés folyamatban...' : 'Ajánlatkérés elküldése'}</SubmitLabel>
          </button>
        </form>
      )}
    </div>
  );
}