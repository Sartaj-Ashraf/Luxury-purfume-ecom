import { Router } from 'express';
import { uploadSingle } from '../middleware/upload';
import { logger } from '../config/logger';

const router = Router();

// @desc    Upload single image
// @route   POST /api/upload
// @access  Private
router.post('/', uploadSingle, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    // Cloudinary upload is handled by the middleware
    // The file is available in req.file with secure_url
    res.status(200).json({
      success: true,
      url: (req.file as any).secure_url,
      filename: (req.file as any).filename
    });
  } catch (error: any) {
    logger.error('Upload error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to upload image'
    });
  }
});

export default router;
