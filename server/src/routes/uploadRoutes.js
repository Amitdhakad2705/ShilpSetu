import express from 'express';
import { upload } from '../middleware/upload.js';
import { protect } from '../middleware/auth.js';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';

const router = express.Router();

router.post(
  '/',
  protect,
  upload.single('image'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No image file uploaded.',
        });
      }

      const folder = req.query.type === 'avatar' ? 'shilpsetu/avatars' : 'shilpsetu/products';

      // If Cloudinary is configured, upload to Cloudinary
      if (isCloudinaryConfigured) {
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder,
        });
        return res.status(200).json({
          success: true,
          url: result.secure_url,
          publicId: result.public_id,
        });
      }

      // Fallback: Local URL
      const localUrl = `/uploads/${req.file.filename}`;
      return res.status(200).json({
        success: true,
        url: localUrl,
        publicId: req.file.filename,
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
