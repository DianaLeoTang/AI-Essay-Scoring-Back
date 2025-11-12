import { Router } from 'express';
import authRoutes from './auth.routes';
import gradingRoutes from './grading.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/grading', gradingRoutes);

export default router;

