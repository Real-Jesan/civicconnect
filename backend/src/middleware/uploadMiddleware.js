import multer from "multer";
import { ApiError } from "../utils/apiResponse.js";

const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const storage = multer.memoryStorage();

const imageFileFilter = (req, file, cb) => {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
    return cb(
      new ApiError(
        400,
        "Unsupported file type. Only JPG, JPEG, PNG, and WEBP images are allowed."
      ),
      false
    );
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: MAX_IMAGE_SIZE_BYTES,
    files: 5,
  },
});

export const uploadComplaintImages = upload.array("images", 5);
export const uploadSingleImage = upload.single("image");