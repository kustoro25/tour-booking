'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Button from '@/components/ui/Button';
import { useI18n, useTranslatedMeta } from '@/lib/i18n/client';
import { waLink } from '@/lib/haybali';
import { noirTheme } from '@/lib/utils';

// Tarif referensi tetap dalam USD (per mobil) — sama di semua bahasa.
const RATES: { destination: string; oneWay: string; return: string }[] = [
  { destination: 'Nusa Dua', oneWay: 'USD 25', return: 'USD 45' },
  { destination: 'Jimbaran', oneWay: 'USD 25', return: 'USD 45' },
  { destination: 'Kuta', oneWay: 'USD 20', return: 'USD 35' },
  { destination: 'Seminyak', oneWay: 'USD 25', return: 'USD 45' },
  { destination: 'Sanur', oneWay: 'USD 25', return: 'USD 45' },
  { destination: 'Canggu', oneWay: 'USD 30', return: 'USD 55' },
  { destination: 'Tanah Lot', oneWay: 'USD 35', return: 'USD 65' },
  { destination: 'Ubud', oneWay: 'USD 30', return: 'USD 55' },
  { destination: 'Denpasar', oneWay: 'USD 25', return: 'USD 40' },
  { destination: 'Candi Dasa', oneWay: 'USD 45', return: 'USD 80' },
  { destination: 'Uluwatu', oneWay: 'USD 30', return: 'USD 55' },
];

const FEATURE_ICONS = ['🗣️', '🚐', '💎', '🗺️', '🌍', '🕐'];
const FEATURE_COLORS = [
  'from-gold-300 to-gold-500',
  'from-gold-400 to-gold-600',
  'from-gold-500 to-gold-600',
  'from-gold-300 to-gold-500',
  'from-gold-400 to-gold-600',
  'from-gold-500 to-gold-600',
];

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  dropOff: '',
  pax: '2',
  date: '',
  time: '',
  flight: '',
  message: '',
};

export default function AirportTransferClient({ waNumber }: { waNumber: string }) {
  const { t, list } = useI18n();
  useTranslatedMeta(t('meta.airportTransfer'), t('meta.airportTransferDesc'));

  const [form, setForm] = useState(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [lastWaUrl, setLastWaUrl] = useState('');
  // min tanggal dihitung setelah mount agar tidak ada mismatch hidrasi server/klien.
  const [todayLocal, setTodayLocal] = useState('');

  useEffect(() => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    setTodayLocal(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
  }, []);

  const features = list('airportTransfer.features') as { title: string; desc: string }[];
  const remarks = list('airportTransfer.remarks') as string[];

  const setField = (key: keyof typeof EMPTY_FORM) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = [
      t('airportTransfer.waIntro'),
      '',
      `${t('airportTransfer.fullNameLabel')}: ${form.name}`,
      `${t('airportTransfer.emailLabel')}: ${form.email}`,
      `${t('airportTransfer.phoneLabel')}: ${form.phone}`,
      `${t('airportTransfer.dropOffLabel')}: ${form.dropOff}`,
      `${t('airportTransfer.paxLabel')}: ${form.pax}`,
      `${t('airportTransfer.dateLabel')}: ${form.date}`,
      `${t('airportTransfer.timeLabel')}: ${form.time}`,
      `${t('airportTransfer.flightLabel')}: ${form.flight}`,
    ];
    if (form.message.trim()) {
      lines.push(`${t('airportTransfer.messageLabel')}: ${form.message.trim()}`);
    }
    const url = waLink(lines.join('\n'), waNumber);
    setLastWaUrl(url);
    setSubmitted(true);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const inputCls =
    'w-full px-4 py-3 border border-ink-600 rounded-xl focus:ring-2 focus:ring-gold-400 focus:border-gold-400 transition-shadow text-sm';

  return (
    <div>
      {/* ============ Hero ============ */}
      <section className="relative overflow-hidden border-b border-gold-500/10">
        <Image
          src="/images/haybali/hero-banner-v2.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950/70 via-ink-950/80 to-ink-950" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
          <span className="inline-block text-gold-300 text-sm font-semibold tracking-wide uppercase mb-3">
            {t('airportTransfer.label')}
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-ivory max-w-4xl mx-auto mb-4">
            <span className="gradient-text">{t('airportTransfer.heroTitle')}</span>
          </h1>
          <p className="text-mist-dim max-w-2xl mx-auto mb-8">{t('airportTransfer.heroSubtitle')}</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button href="#booking-form" variant="primary" size="lg">
              {t('airportTransfer.heroCta')}
            </Button>
            <Button
              href={waLink(t('floating.waMessage'), waNumber)}
              target="_blank"
              rel="noopener noreferrer"
              variant="outline"
              size="lg"
            >
              {t('airportTransfer.heroWaCta')}
            </Button>
          </div>
        </div>
      </section>

      {/* ============ Feature badges ============ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {features.map((feature, i) => (
            <div
              key={feature.title}
              className="bg-ink-850 rounded-xl shadow-card p-5 border border-ink-700 hover-lift flex items-start gap-4"
            >
              <div
                className={`w-11 h-11 rounded-xl bg-gradient-to-br ${noirTheme(FEATURE_COLORS[i % FEATURE_COLORS.length])} flex items-center justify-center text-xl shadow-md flex-shrink-0`}
              >
                <span>{FEATURE_ICONS[i % FEATURE_ICONS.length]}</span>
              </div>
              <div>
                <h3 className="font-semibold text-ivory text-sm mb-0.5">{feature.title}</h3>
                <p className="text-sm text-mist-dim">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ============ Why choose ============ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-ivory mb-4">{t('airportTransfer.whyTitle')}</h2>
            <blockquote className="border-l-4 border-gold-400 pl-4 text-mist italic bg-ink-850/60 rounded-r-xl py-3 pr-4 mb-5">
              “{t('airportTransfer.whyQuote')}”
            </blockquote>
            <p className="text-mist-dim leading-relaxed">{t('airportTransfer.whyText')}</p>
          </div>
          <div className="relative rounded-2xl overflow-hidden border border-ink-700 shadow-elevated aspect-[4/3]">
            <Image
              src="/images/haybali/alphard-hev.jpg"
              alt={t('airportTransfer.whyTitle')}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* ============ Tarif per destinasi ============ */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-2xl sm:text-3xl font-bold text-ivory text-center mb-8">{t('airportTransfer.ratesTitle')}</h2>
        <div className="bg-ink-850 rounded-xl shadow-card border border-ink-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-ink-800 text-gold-300 uppercase tracking-wide text-xs sm:text-sm">
                  <th className="text-left px-5 py-3.5 font-semibold">{t('airportTransfer.thDest')}</th>
                  <th className="text-right px-5 py-3.5 font-semibold">{t('airportTransfer.thOneWay')}</th>
                  <th className="text-right px-5 py-3.5 font-semibold">{t('airportTransfer.thReturn')}</th>
                </tr>
              </thead>
              <tbody>
                {RATES.map((row, i) => (
                  <tr key={row.destination} className={i % 2 === 0 ? 'bg-ink-850' : 'bg-ink-800/50'}>
                    <td className="px-5 py-3 text-ivory font-medium">{row.destination}</td>
                    <td className="px-5 py-3 text-right text-mist">{row.oneWay}</td>
                    <td className="px-5 py-3 text-right text-mist">{row.return}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-4 border-t border-ink-700 bg-gold-400/5">
            <p className="text-sm text-gold-300">{t('airportTransfer.note')}</p>
          </div>
        </div>

        <div className="mt-6 bg-ink-850 rounded-xl shadow-card p-5 sm:p-6 border border-ink-700">
          <h3 className="font-semibold text-ivory mb-3">{t('airportTransfer.remarksTitle')}</h3>
          <ul className="space-y-2">
            {remarks.map((remark) => (
              <li key={remark} className="flex items-start gap-2.5 text-sm text-mist-dim">
                <span className="text-gold-400 mt-0.5">•</span>
                <span>{remark}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ============ Booking form ============ */}
      <section id="booking-form" className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 scroll-mt-24">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-ivory mb-2">{t('airportTransfer.formTitle')}</h2>
          <p className="text-mist-dim text-sm max-w-xl mx-auto">{t('airportTransfer.formSubtitle')}</p>
        </div>

        <div className="bg-ink-850 rounded-xl shadow-card p-5 sm:p-8 border border-ink-700">
          {submitted ? (
            <div className="text-center py-10">
              <div className="w-20 h-20 bg-green-500/15 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-4xl">✅</span>
              </div>
              <h3 className="text-xl font-bold text-ivory mb-2">{t('airportTransfer.successTitle')}</h3>
              <p className="text-mist-dim max-w-md mx-auto mb-6">{t('airportTransfer.successDesc')}</p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button href={lastWaUrl} target="_blank" rel="noopener noreferrer" variant="accent">
                  {t('airportTransfer.reopen')}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setForm(EMPTY_FORM);
                    setSubmitted(false);
                  }}
                >
                  {t('common.retry')}
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-mist mb-1.5">{t('airportTransfer.fullNameLabel')}</label>
                  <input type="text" required value={form.name} onChange={setField('name')} className={inputCls} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-mist mb-1.5">{t('airportTransfer.emailLabel')}</label>
                  <input type="email" required value={form.email} onChange={setField('email')} className={inputCls} placeholder={t('airportTransfer.emailPlaceholder')} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-mist mb-1.5">{t('airportTransfer.phoneLabel')}</label>
                  <input type="tel" required value={form.phone} onChange={setField('phone')} className={inputCls} placeholder={t('airportTransfer.phonePlaceholder')} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-mist mb-1.5">{t('airportTransfer.dropOffLabel')}</label>
                  <select required value={form.dropOff} onChange={setField('dropOff')} className={inputCls}>
                    <option value="" disabled>{t('airportTransfer.dropOffPlaceholder')}</option>
                    {RATES.map((row) => (
                      <option key={row.destination} value={row.destination}>
                        {row.destination} — {row.oneWay} / {row.return}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-mist mb-1.5">{t('airportTransfer.paxLabel')}</label>
                  <input type="number" required min={1} max={10} value={form.pax} onChange={setField('pax')} className={inputCls} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-mist mb-1.5">{t('airportTransfer.flightLabel')}</label>
                  <input type="text" required value={form.flight} onChange={setField('flight')} className={inputCls} placeholder={t('airportTransfer.flightPlaceholder')} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-mist mb-1.5">{t('airportTransfer.dateLabel')}</label>
                  <input type="date" required min={todayLocal || undefined} value={form.date} onChange={setField('date')} className={inputCls} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-mist mb-1.5">{t('airportTransfer.timeLabel')}</label>
                  <input type="time" required value={form.time} onChange={setField('time')} className={inputCls} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-mist mb-1.5">{t('airportTransfer.messageLabel')}</label>
                <textarea
                  rows={4}
                  value={form.message}
                  onChange={setField('message')}
                  className={`${inputCls} resize-none`}
                  placeholder={t('airportTransfer.messagePlaceholder')}
                />
              </div>
              <Button type="submit" variant="primary" size="lg" fullWidth>
                {t('airportTransfer.submit')}
              </Button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
