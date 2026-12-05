// ============================================================================
// Helper media testimoni — membedakan URL foto vs video Cloudinary.
// URL video Cloudinary selalu mengandung '/video/upload/'; cek ekstensi
// hanyalah jaring pengaman untuk URL video non-Cloudinary.
// ============================================================================

const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|avi|mkv)(\?.*)?$/i;

export function isVideoUrl(url: string): boolean {
  return url.includes('/video/upload/') || VIDEO_EXT_RE.test(url);
}
