'use client';

// ============================================================================
// TestimonialForm — siapa pun boleh menulis testimoni langsung di website
// (dipasang di beranda dan halaman /testimonials). Kiriman masuk berstatus
// PENDING; hanya admin yang menyetujui (tampil), menyembunyikan, atau
// menghapusnya lewat panel Admin → Reviews.
// ============================================================================

import { useState } from 'react';
import Button from '@/components/ui/Button';
import { useI18n } from '@/lib/i18n/client';

export default function TestimonialForm() {
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerName: name, rating, reviewText: text }),
      });
      const result = await res.json();
      if (result.success) {
        setSuccess(true);
        setName('');
        setRating(5);
        setText('');
      } else {
        setError(result.error || t('testimonialForm.errorGeneric'));
      }
    } catch {
      setError(t('testimonialForm.errorGeneric'));
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    'w-full px-4 py-3 border border-ink-600 rounded-xl focus:ring-2 focus:ring-gold-400 focus:border-gold-400 bg-ink-900 text-sm';

  if (success) {
    return (
      <div className="bg-ink-850 rounded-xl shadow-card p-6 sm:p-8 border border-ink-700 text-center">
        <div className="w-16 h-16 bg-green-500/15 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-3xl">✅</span>
        </div>
        <h3 className="text-lg font-bold text-ivory mb-2">{t('testimonialForm.successTitle')}</h3>
        <p className="text-sm text-mist-dim max-w-md mx-auto mb-5">{t('testimonialForm.successDesc')}</p>
        <Button variant="outline" size="sm" onClick={() => setSuccess(false)}>
          {t('testimonialForm.writeAnother')}
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-ink-850 rounded-xl shadow-card p-5 sm:p-8 border border-ink-700">
      <h3 className="text-lg sm:text-xl font-bold text-ivory mb-1">{t('testimonialForm.title')}</h3>
      <p className="text-sm text-mist-dim mb-6">{t('testimonialForm.desc')}</p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-mist mb-1.5">{t('testimonialForm.nameLabel')}</label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputCls}
              placeholder={t('testimonialForm.namePlaceholder')}
            />
          </div>
          <div>
            <span className="block text-sm font-medium text-mist mb-1.5">{t('testimonialForm.ratingLabel')}</span>
            <div className="flex items-center gap-1 h-[46px]">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`${star}/5`}
                  className={`text-2xl leading-none p-1 transition-transform hover:scale-110 ${
                    star <= rating ? 'text-gold-400' : 'text-ink-600 hover:text-gold-500/60'
                  }`}
                >
                  ★
                </button>
              ))}
              <span className="text-sm text-mist-dim ml-2">{rating}/5</span>
            </div>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-mist mb-1.5">{t('testimonialForm.textLabel')}</label>
          <textarea
            required
            minLength={10}
            maxLength={1000}
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className={`${inputCls} resize-none`}
            placeholder={t('testimonialForm.textPlaceholder')}
          />
          <p className="text-xs text-mist-dim mt-1">{text.length}/1000</p>
        </div>
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
            <p className="text-red-300 text-sm">{error}</p>
          </div>
        )}
        <Button type="submit" variant="primary" isLoading={submitting}>
          {t('testimonialForm.submit')}
        </Button>
      </form>
    </div>
  );
}
