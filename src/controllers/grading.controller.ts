import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import gradingService from '../services/grading.service';
import { config } from '../config/config';
import logger from '../utils/logger';

export class GradingController {
  async submitEssay(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;
      const essay = req.body.essay || '';
      const prompt = req.body.prompt;
      const image = req.file;

      if (!essay && !image) {
        res.status(400).json({ error: 'Essay text or image is required' });
        return;
      }

      const result = await gradingService.processEssay(userId, {
        essay,
        image,
        prompt,
      });

      res.status(201).json(result);
    } catch (error: any) {
      logger.error('Essay submission error', { error });
      res.status(500).json({ error: 'Failed to process essay' });
    }
  }

  async getResult(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;
      const id = parseInt(req.params.id, 10);

      if (isNaN(id)) {
        res.status(400).json({ error: 'Invalid result ID' });
        return;
      }

      const result = await gradingService.getGradingResult(id, userId);

      if (!result) {
        res.status(404).json({ error: 'Grading result not found' });
        return;
      }

      res.status(200).json(result);
    } catch (error: any) {
      logger.error('Get result error', { error });
      res.status(500).json({ error: 'Failed to get grading result' });
    }
  }

  async getUserEssays(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;
      const limit = parseInt(req.query.limit as string) || 10;
      const offset = parseInt(req.query.offset as string) || 0;

      const essays = await gradingService.getUserEssays(userId, limit, offset);

      res.status(200).json({ essays, limit, offset });
    } catch (error: any) {
      logger.error('Get user essays error', { error });
      res.status(500).json({ error: 'Failed to get essays' });
    }
  }
}

export default new GradingController();

