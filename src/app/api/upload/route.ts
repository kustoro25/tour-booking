import { NextResponse } from 'next/server';
import { uploadImage, uploadMedia } from '@/lib/cloudinary';

// Batas realistis di Vercel: body request serverless function maksimal 4,5MB,
// jadi video dibatasi 4MB di sisi klien & server agar error-nya jelas, bukan
// gagal diam-diam di edge.
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 4 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'Tidak ada file yang diupload' },
        { status: 400 }
      );
    }

    // Validate file type — gambar seperti sebelumnya, plus video pendek
    // untuk lampiran testimoni publik.
    const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
    const allowedVideoTypes = ['video/mp4', 'video/webm', 'video/quicktime'];
    const isImage = allowedImageTypes.includes(file.type);
    const isVideo = allowedVideoTypes.includes(file.type);
    if (!isImage && !isVideo) {
      return NextResponse.json(
        { success: false, error: 'Format file tidak didukung. Gunakan JPG, PNG, WebP, GIF, MP4, atau WebM.' },
        { status: 400 }
      );
    }

    // Validate file size (gambar max 10MB, video max 4MB)
    if (isImage && file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { success: false, error: 'Ukuran gambar maksimal 10MB' },
        { status: 400 }
      );
    }
    if (isVideo && file.size > MAX_VIDEO_BYTES) {
      return NextResponse.json(
        { success: false, error: 'Ukuran video maksimal 4MB — potong klip lebih pendek atau kompres dulu.' },
        { status: 400 }
      );
    }

    const folder = (formData.get('folder') as string) || 'tour-booking';
    const url = isVideo ? await uploadMedia(file, folder) : await uploadImage(file, folder);

    return NextResponse.json({ success: true, url, kind: isVideo ? 'video' : 'image' });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengupload gambar' },
      { status: 500 }
    );
  }
}
