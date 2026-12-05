'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Button from '../ui/Button';
import LanguageSwitcher from './LanguageSwitcher';
import { useI18n } from '@/lib/i18n/client';

function BrandIcon({ icon, className }: { icon?: string; className?: string }) {
  if (!icon) return <span className="text-ink-950 font-bold text-sm">HB</span>;
  if (icon.startsWith('http') || icon.startsWith('/')) {
    // eslint-disable-next-line @next/next/no-img-element -- ikon brand bisa berupa URL eksternal/path dinamis dari pengaturan
    return <img src={icon} alt="brand" className={`${className} object-cover`} />;
  }
  return <span className="text-ink-950 font-bold text-sm">{icon.substring(0, 2).toUpperCase()}</span>;
}

const navLinks = [
  { href: '/', labelKey: 'nav.home' },
  { href: '/sewa-mobil', labelKey: 'nav.carRental' },
  { href: '/airport-transfer', labelKey: 'nav.airportTransfer' },
  // Anchor ke section galeri foto destinasi di halaman utama.
  { href: '/#destinasi', labelKey: 'nav.destinations' },
  { href: '/testimonials', labelKey: 'nav.testimonials' },
];

/** Menu anchor (mis. /#destinasi) tidak punya segmen path, jadi tidak pernah "aktif". */
function isLinkActive(href: string, pathname: string): boolean {
  if (href.startsWith('/#')) return false;
  return href === '/' ? pathname === '/' : pathname.startsWith(href);
}

export default function Header({ brandName, brandIcon, brandEmblem }: { brandName?: string; brandIcon?: string; brandEmblem?: string }) {
  const pathname = usePathname();
  const { t } = useI18n();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // Logo gambar (upload admin) ditampilkan apa adanya, tanpa tile gradien emas.
  const isLogoImage = !!brandIcon && (brandIcon.startsWith('http') || brandIcon.startsWith('/'));
  // Emblem = logo mark tanpa teks, dipasang berdampingan dengan nama brand (pola umum website profesional).
  const isEmblemImage = !!brandEmblem && (brandEmblem.startsWith('http') || brandEmblem.startsWith('/'));

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Tutup menu mobile otomatis saat pindah halaman (pola penyesuaian state saat render,
  // pengganti useEffect yang direkomendasikan React agar tidak ada setState sinkron di effect)
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setIsMenuOpen(false);
  }

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'glass shadow-elevated'
          : 'bg-ink-950/90 backdrop-blur-md border-b border-gold-500/10'
      }`}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            {isEmblemImage ? (
              // Emblem + nama brand berdampingan, seperti pola logo website profesional.
              <>
                {/* eslint-disable-next-line @next/next/no-img-element -- logo bisa berupa URL eksternal/path dinamis dari pengaturan */}
                <img
                  src={brandEmblem}
                  alt={brandName || 'HAYBALI TRANS'}
                  className="w-[38px] h-auto object-contain group-hover:scale-105 transition-transform duration-300"
                />
                <span className="text-base sm:text-xl font-bold text-ivory">
                  <span className="gradient-text">{brandName || 'HAYBALI TRANS'}</span>
                </span>
              </>
            ) : isLogoImage ? (
              // Logo gambar memuat tulisan brand di dalamnya, jadi teks di samping disembunyikan.
              // eslint-disable-next-line @next/next/no-img-element -- logo bisa berupa URL eksternal/path dinamis dari pengaturan
              <img
                src={brandIcon}
                alt={brandName || 'HAYBALI TRANS'}
                className="h-12 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <>
                <div className="w-9 h-9 bg-gradient-to-br from-gold-200 via-gold-400 to-gold-600 rounded-xl flex items-center justify-center shadow-md shadow-gold-500/30 group-hover:shadow-lg group-hover:shadow-gold-400/50 transition-shadow duration-300">
                  <BrandIcon icon={brandIcon} className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold bg-gradient-to-br from-gold-200 via-gold-400 to-gold-600 shadow-md" />
                </div>
                <span className="text-base sm:text-xl font-bold text-ivory">
                  <span className="gradient-text">{brandName || 'HAYBALI TRANS'}</span>
                </span>
              </>
            )}
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-0.5">
            {navLinks.map((link) => {
              const isActive = isLinkActive(link.href, pathname);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative px-3 py-2 rounded-lg text-sm font-medium transition-colors group ${
                    isActive ? 'text-gold-300' : 'text-mist hover:text-gold-300'
                  }`}
                >
                  {t(link.labelKey)}
                  <span
                    className={`absolute bottom-1 left-3 right-3 h-0.5 bg-gold-400 rounded-full transition-transform origin-left ${
                      isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </Link>
              );
            })}
          </div>

          {/* Desktop CTA + Bahasa */}
          <div className="hidden lg:flex items-center gap-3">
            <LanguageSwitcher />
            <Button href="/contact" variant="outline" size="sm">
              {t('nav.contactUs')}
            </Button>
            <Button href="/sewa-mobil" variant="primary" size="sm">
              {t('nav.bookNow')}
            </Button>
          </div>

          {/* Baris kanan mobile: bahasa + tombol menu */}
          <div className="lg:hidden flex items-center gap-1.5">
            <LanguageSwitcher />
            <button
              type="button"
              className="p-2 rounded-lg text-mist hover:text-gold-300 hover:bg-gold-400/10 transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label={t('nav.toggleMenu')}
              aria-expanded={isMenuOpen}
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {isMenuOpen && (
          <div className="lg:hidden border-t border-ink-700 pb-4 pt-2 space-y-1 animate-fade-in">
            {navLinks.map((link) => {
              const isActive = isLinkActive(link.href, pathname);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`block px-3 py-2.5 rounded-lg text-base font-medium transition-colors ${
                    isActive ? 'text-gold-300 bg-gold-400/10' : 'text-mist hover:text-gold-300 hover:bg-gold-400/10'
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {t(link.labelKey)}
                </Link>
              );
            })}
            <div className="pt-3 flex gap-2">
              <Button href="/contact" variant="outline" size="sm" fullWidth>
                {t('nav.contactUs')}
              </Button>
              <Button href="/sewa-mobil" variant="primary" size="sm" fullWidth>
                {t('nav.booking')}
              </Button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
