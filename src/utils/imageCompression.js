export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

export const MAX_IMAGE_SIZE_MB = 10;
export const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;
export const MAX_COMPLAINT_IMAGES = 5;

export function validateImageFile(file) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return `"${file.name}" is not a supported format. Please use JPG, JPEG, PNG, or WEBP.`;
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `"${file.name}" exceeds the ${MAX_IMAGE_SIZE_MB} MB size limit.`;
  }

  return null;
}

export async function compressImage(file, maxDimension = 1600, quality = 0.82) {
  const imageBitmap = await createImageBitmap(file);
  const { width, height } = imageBitmap;

  let targetWidth = width;
  let targetHeight = height;

  if (width > maxDimension || height > maxDimension) {
    if (width >= height) {
      targetWidth = maxDimension;
      targetHeight = Math.round((height / width) * maxDimension);
    } else {
      targetHeight = maxDimension;
      targetWidth = Math.round((width / height) * maxDimension);
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  ctx.drawImage(imageBitmap, 0, 0, targetWidth, targetHeight);
  imageBitmap.close();

  const outputType = file.type === "image/png" ? "image/webp" : file.type;

  const blob = await new Promise((resolve) => {
    canvas.toBlob((result) => resolve(result), outputType, quality);
  });

  if (!blob || blob.size >= file.size) {
    return file;
  }

  const ext = outputType === "image/webp" ? "webp" : "jpg";
  const baseName = file.name.replace(/\.[^/.]+$/, "");
  return new File([blob], `${baseName}.${ext}`, { type: outputType });
}