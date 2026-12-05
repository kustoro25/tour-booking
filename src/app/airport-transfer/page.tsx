import type { Metadata } from 'next';
import { getWhatsAppNumber } from '@/lib/settings';
import AirportTransferClient from './AirportTransferClient';

export const revalidate = 300;

// Server selalu merender metadata berbahasa Indonesia; versi Inggris diterapkan
// client-side lewat useTranslatedMeta agar halaman publik tetap ISR.
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Antar-Jemput Bandara Bali | HAYBALI TRANS',
    description:
      'Booking antar-jemput bandara Ngurah Rai dengan supir berbahasa Inggris, kendaraan premium, tarif tetap transparan, dan layanan 24 jam.',
  };
}

export default async function AirportTransferPage() {
  const waNumber = await getWhatsAppNumber();
  return <AirportTransferClient waNumber={waNumber} />;
}
