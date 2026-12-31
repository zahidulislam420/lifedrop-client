export const AVATAR_SIZE = 256;
export const AVATAR_MAX_INPUT_BYTES = 5 * 1024 * 1024;

interface LoadedImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  dispose: () => void;
}

async function loadImage(file: File): Promise<LoadedImage> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        dispose: () => bitmap.close(),
      };
    } catch {
      // Fall through to the <img> loader for browsers/decoders createImageBitmap can't handle.
    }
  }

  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () =>
        reject(new Error("We couldn't read that image. Try another file."));
      element.src = url;
    });
    return {
      source: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      dispose: () => URL.revokeObjectURL(url),
    };
  } catch (err) {
    URL.revokeObjectURL(url);
    throw err;
  }
}

/**
 * Reads an uploaded image file, centre-crops it to a square and returns a
 * small JPEG data URL (256x256 by default) ready to send to the server.
 */
export async function fileToAvatarDataUrl(
  file: File,
  size = AVATAR_SIZE,
): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Choose an image file (PNG, JPG, WebP or GIF).");
  }
  if (file.size > AVATAR_MAX_INPUT_BYTES) {
    throw new Error("Image must be 5 MB or smaller.");
  }

  const image = await loadImage(file);
  try {
    const side = Math.min(image.width, image.height);
    if (!side) throw new Error("We couldn't read that image. Try another file.");

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Your browser can't process images right now.");

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, size, size);
    context.drawImage(
      image.source,
      (image.width - side) / 2,
      (image.height - side) / 2,
      side,
      side,
      0,
      0,
      size,
      size,
    );

    return canvas.toDataURL("image/jpeg", 0.88);
  } finally {
    image.dispose();
  }
}
