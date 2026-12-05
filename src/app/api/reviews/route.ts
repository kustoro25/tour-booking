import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { rateLimit } from '@/lib/rate-limit';

// Testimoni publik (form di beranda & halaman Testimonials) — boleh melampirkan
// foto/video hasil upload Cloudinary via /api/upload, status PENDING sampai
// admin menyetujui. Rate limit lebih ketat daripada link token karena endpoint
// ini terbuka untuk semua pengunjung.
const PUBLIC_REVIEW_LIMIT = { maxRequests: 3, windowMs: 60 * 60 * 1000 };
const MAX_REVIEW_TEXT_LENGTH = 1000;
const MAX_REVIEW_PHOTOS = 4;

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      || request.headers.get('x-real-ip')
      || 'unknown';
    const { success: allowed, resetAt } = rateLimit(`review-public:${ip}`, PUBLIC_REVIEW_LIMIT);
    if (!allowed) {
      const retryAfter = Math.ceil((resetAt - Date.now()) / 1000);
      return NextResponse.json(
        { success: false, error: `Terlalu banyak kiriman. Coba lagi dalam ${retryAfter} detik.` },
        { status: 429, headers: { 'Retry-After': String(retryAfter) } }
      );
    }

    const body = await request.json();
    const { customerName, rating, reviewText, photos } = body;

    if (typeof customerName !== 'string' || customerName.trim().length < 2 || customerName.trim().length > 60) {
      return NextResponse.json({ success: false, error: 'Nama wajib diisi (2-60 karakter)' }, { status: 400 });
    }

    if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ success: false, error: 'Rating harus angka bulat antara 1-5' }, { status: 400 });
    }

    if (typeof reviewText !== 'string' || reviewText.trim().length < 10) {
      return NextResponse.json({ success: false, error: 'Testimoni minimal 10 karakter' }, { status: 400 });
    }

    if (reviewText.length > MAX_REVIEW_TEXT_LENGTH) {
      return NextResponse.json({ success: false, error: `Testimoni maksimal ${MAX_REVIEW_TEXT_LENGTH} karakter` }, { status: 400 });
    }

    // Lampiran foto/video (opsional): harus URL Cloudinary milik akun sendiri
    // — bukan sembarang URL — agar tidak dipakai menyisipkan tautan jahat.
    let photosJson = '[]';
    if (photos !== undefined && photos !== null) {
      if (!Array.isArray(photos) || photos.length > MAX_REVIEW_PHOTOS) {
        return NextResponse.json({ success: false, error: `Lampiran maksimal ${MAX_REVIEW_PHOTOS} file` }, { status: 400 });
      }
      const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
      const valid = photos.every(
        (p) => typeof p === 'string' && p.startsWith(`https://res.cloudinary.com/${cloudName}/`)
      );
      if (!valid) {
        return NextResponse.json({ success: false, error: 'Lampiran tidak valid' }, { status: 400 });
      }
      photosJson = JSON.stringify(photos);
    }

    const review = await prisma.review.create({
      data: {
        customerName: customerName.trim(),
        rating,
        reviewText: reviewText.trim(),
        photos: photosJson,
        status: 'PENDING', // Needs admin approval
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Terima kasih! Testimoni Anda telah dikirim dan menunggu persetujuan admin.',
      data: { id: review.id },
    }, { status: 201 });
  } catch (error) {
    console.error('Submit public review error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const rating = searchParams.get('rating');
    const tourId = searchParams.get('tourId');

    const where: Record<string, unknown> = { status: 'APPROVED' };
    if (rating) {
      // Hanya terapkan filter bila rating valid (1-5); abaikan nilai kacau
      // seperti "abc" agar Prisma tidak menerima NaN.
      const parsed = parseInt(rating, 10);
      if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 5) {
        where.rating = parsed;
      }
    }
    if (tourId) where.tourId = tourId;

    const reviews = await prisma.review.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: {
        order: { select: { customerName: true } },
        tour: { select: { name: true, slug: true } },
      },
    });

    return NextResponse.json({ success: true, data: reviews });
  } catch (error) {
    console.error('Get reviews error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
