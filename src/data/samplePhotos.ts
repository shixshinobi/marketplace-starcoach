import type { SamplePhotoId } from "./photoCredits";

const NAMES: Record<SamplePhotoId, string> = {
  "sample-bowl": "کاسه‌ی سفالی سبز",
  "sample-ring": "انگشتر نقره",
  "sample-embroidery": "سوزن‌دوزی آینه‌دار",
  "sample-jam": "مربای خانگی",
};

/** For a سازنده who only wants to try. No other ساخته has them. */
export const SAMPLE_PHOTOS = (Object.keys(NAMES) as SamplePhotoId[]).map((id) => ({
  id,
  name: NAMES[id],
  photo: `/photos/${id}-480.webp`,
  photoSet: `/photos/${id}-480.webp 480w, /photos/${id}-800.webp 800w`,
}));
