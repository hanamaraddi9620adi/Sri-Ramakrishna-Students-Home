export type GallerySubmission = {
  id: string;
  storage_path: string;
  caption: string;
  taken_note: string | null;
  uploader_name: string;
  uploader_email: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

/**
 * Public URL of a file in the gallery bucket. Built by hand rather
 * than through the client so server components can use it without a
 * round trip.
 */
export function galleryPhotoUrl(storagePath: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  return `${base}/storage/v1/object/public/gallery/${storagePath}`;
}
