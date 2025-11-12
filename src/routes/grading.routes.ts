import { Router } from 'express';
import multer from 'multer';
import { config } from '../config/config';
import { authMiddleware } from '../middlewares/auth.middleware';
import gradingController from '../controllers/grading.controller';

const router = Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: config.upload.maxFileSize,
  },
  fileFilter: (req, file, cb) => {
    if (config.upload.allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  },
});

// All grading routes require authentication
router.use(authMiddleware);

router.post('/submit', upload.single('image'), gradingController.submitEssay.bind(gradingController));
router.get('/result/:id', gradingController.getResult.bind(gradingController));
router.get('/essays', gradingController.getUserEssays.bind(gradingController));

export default router;

