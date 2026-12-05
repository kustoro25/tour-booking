// Uji e2e form testimoni publik: kirim -> harus 201 & PENDING di DB,
// tidak tampil di halaman publik, lalu bereskan baris tes.
const BASE = 'https://haybalitrans.com';

async function main() {
  const payload = {
    customerName: 'Tes Form Publik',
    rating: 5,
    reviewText: 'Testimoni otomatis untuk pengujian form publik — akan dihapus lagi.',
  };
  const res = await fetch(`${BASE}/api/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  console.log('POST status:', res.status, '| success:', json.success, '| id:', json.data && json.data.id);

  const page = await fetch(`${BASE}/testimonials`);
  const html = await page.text();
  console.log('Tampil di publik (seharusnya false):', html.includes('Testimoni otomatis untuk pengujian'));

  if (json.data && json.data.id) {
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();
    const row = await prisma.review.findUnique({
      where: { id: json.data.id },
      select: { id: true, status: true, customerName: true, orderId: true, tourId: true },
    });
    console.log('Baris DB:', JSON.stringify(row));
    await prisma.review.delete({ where: { id: json.data.id } });
    console.log('Baris tes sudah dihapus (cleanup).');
    await prisma.$disconnect();
  }
}

main().catch((e) => { console.error('FAILED:', e.message); process.exit(1); });
