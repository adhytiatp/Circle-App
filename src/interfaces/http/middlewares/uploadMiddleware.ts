import multer from "multer";

const imageMimeTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (_req, file, callback) => {
    if (!imageMimeTypes.includes(file.mimetype)) {
      callback(new Error("Format file tidak didukung"));
      return;
    }
    callback(null, true);
  },
});

export const uploadThreadImage = upload.single("image");
export const uploadReplyImage = upload.single("image");
export const uploadProfileImages = upload.fields([
  { name: "photo_profile", maxCount: 1 },
  { name: "background_photo", maxCount: 1 },
]);
