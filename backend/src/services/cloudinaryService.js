import cloudinary from "../config/cloudinary.js";

export const uploadImageBuffer = (buffer, folder = "civicfix/complaints") => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.end(buffer);
  });
};

export const deleteCloudinaryImage = async (publicId) => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
  } catch (error) {
    console.error(`Failed to delete Cloudinary image (${publicId}):`, error.message);
  }
};

export const cleanupUploadedImages = async (images = []) => {
  if (!Array.isArray(images) || images.length === 0) return;
  await Promise.all(
    images
      .filter((img) => img && img.publicId)
      .map((img) => deleteCloudinaryImage(img.publicId))
  );
};