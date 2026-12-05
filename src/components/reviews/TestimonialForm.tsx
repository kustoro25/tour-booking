'use client';

// ============================================================================
// TestimonialForm — siapa pun boleh menulis testimoni langsung di website
// (dipasang di beranda dan halaman /testimonials). Kiriman masuk berstatus
// PENDING; hanya admin yang menyetujui (tampil), menyembunyikan, atau
// menghapusnya lewat panel Admin → Reviews.
// Lampiran foto/video diupload lewat /api/upload (Cloudinary) seperti form
// review lama, tapi yang ditampilkan di layar HANYA preview lokal (blob) —
// URL Cloudinary tidak pernah diperlihatkan ke pengisi form.
// ============================================================================

import { useEffect, useRef, useState } from 'react';
import Button from '@/components/ui/Button';
import { useI18n } from '@/lib/i18n/client';

const MAX_MEDIA = 4;

interface MediaItem {
  url: string; // URL Cloudinary — dikirim ke API, tidak dirender apa adanya
  preview: string; // blob URL lokal — yang tampil di layar
  isVideo: boolean;
}

export default function TestimonialForm() {
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // Ref memegang SEMUA blob URL yang pernah dibuat agar bisa dibersihkan
  // saat unmount (state di closure effect awal selalu kosong).
  const previewsRef = useRef<string[]>([]);

  // Semua blob URL dibersihkan saat komponen lepas
  useEffect(() => {
    return () => {
      previewsRef.current.forEach((u) => URL.revokeObjectURL(u));
      previewsRef.current = [];
    };
  }, []);

  const handleMediaSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const remaining = Math.max(0, MAX_MEDIA - media.length);
    if (remaining === 0) {
      setError(t('testimonialForm.mediaTooMany'));
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setError('');
    setUploading(true);
    try {
      for (const file of Array.from(files).slice(0, remaining)) {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('folder', 'tour-booking/review-photos');
        const res = await fetch('/api/upload', { method: 'POST', body: fd });
        const data = await res.json();
        if (!data.success || !data.url) throw new Error(data.error || t('testimonialForm.mediaUploadFailed'));
        // Preview dibuat di luar updater setState agar tidak dipanggil dua kali
        // (StrictMode) — yang tampil di layar hanya blob lokal, bukan URL asli.
        const preview = URL.createObjectURL(file);
        previewsRef.current.push(preview);
        const isVideo = data.kind === 'video' || file.type.startsWith('video/');
        setMedia((prev) =>
          prev.length >= MAX_MEDIA ? prev : [...prev, { url: data.url, preview, isVideo }]
        );
      }
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : t('testimonialForm.mediaUploadFailed'));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeMedia = (index: number) => {
    setMedia((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const resetForm = () => {
    media.forEach((m) => URL.revokeObjectURL(m.preview));
    setMedia([]);
    setName('');
    setRating(5);
    setText('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name,
          rating,
          reviewText: text,
          photos: media.map((m) => m.url),
        }),
      });
      const result = await res.json();
      if (result.success) {
        resetForm();
        setSuccess(true);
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
        {/* Lampiran foto/video — preview lokal saja, URL Cloudinary tidak ditampilkan */}
        <div>
          <span className="block text-sm font-medium text-mist mb-1.5">{t('testimonialForm.mediaLabel')}</span>
          {media.length > 0 && (
            <div className="flex flex-wrap gap-3 mb-3">
              {media.map((m, i) => (
                <div key={m.preview} className="relative w-20 h-20">
                  {m.isVideo ? (
                    <video
                      src={m.preview}
                      muted
                      playsInline
                      preload="metadata"
                      className="w-20 h-20 object-cover rounded-lg border border-ink-600 bg-ink-900"
                      onContextMenu={(e) => e.preventDefault()}
                    />
                  ) : (
                    <img
                      src={m.preview}
                      alt=""
                      className="w-20 h-20 object-cover rounded-lg border border-ink-600"
                      onContextMenu={(e) => e.preventDefault()}
                    />
                  )}
                  {m.isVideo && (
                    <span className="absolute bottom-1 left-1 text-[10px] bg-black/70 text-gold-200 rounded px-1.5 py-0.5 pointer-events-none">
                      ▶ video
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeMedia(i)}
                    aria-label={t('testimonialForm.mediaRemove')}
                    className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 text-white text-xs flex items-center justify-center hover:bg-red-600 transition-colors"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm,video/quicktime"
            multiple
            onChange={handleMediaSelect}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading || media.length >= MAX_MEDIA}
            className="px-4 py-2 border border-ink-600 rounded-lg text-sm text-mist hover:border-gold-400 hover:text-gold-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {uploading
              ? t('testimonialForm.mediaUploading')
              : media.length >= MAX_MEDIA
                ? `✓ ${MAX_MEDIA}/${MAX_MEDIA}`
                : `+ ${t('testimonialForm.mediaHint')}`}
          </button>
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
