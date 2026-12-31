const LONGEST_SIDE = 1000;
/** A data URL is a third longer than its bytes; this is about 200 KB. */
const MAX_LENGTH = 270_000;

/**
 * Makes a photo small enough to keep in the browser, without sending it anywhere. Drawing it
 * again also stands it upright and leaves out where and with what it was taken.
 * Throws when the file is not a photo this browser can open.
 */
export async function shrinkPhoto(file: File): Promise<string> {
  const photo = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    const scale = Math.min(1, LONGEST_SIDE / Math.max(photo.width, photo.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(photo.width * scale));
    canvas.height = Math.max(1, Math.round(photo.height * scale));
    const paper = canvas.getContext("2d");
    if (!paper) throw new Error("this browser cannot draw");
    // JPEG has no transparency, and would show it black.
    paper.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--surface");
    paper.fillRect(0, 0, canvas.width, canvas.height);
    paper.drawImage(photo, 0, 0, canvas.width, canvas.height);
    // Not WebP: Safari would quietly write a PNG, many times larger.
    const write = (quality: number) => canvas.toDataURL("image/jpeg", quality);
    let quality = 0.85;
    let small = write(quality);
    while (small.length > MAX_LENGTH && quality > 0.3) {
      quality -= 0.1;
      small = write(quality);
    }
    return small;
  } finally {
    photo.close();
  }
}
