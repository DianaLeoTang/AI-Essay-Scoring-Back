import { query } from '../config/database';
import { Essay, GradingResult, GradingRequest, GradingResponse } from '../types';
import aiService from './ai.service';
import ocrService from './ocr.service';
import logger from '../utils/logger';

export class GradingService {
  async createEssay(userId: number, content: string, imageUrl?: string, prompt?: string): Promise<Essay> {
    try {
      const result = await query(
        `INSERT INTO essays (user_id, content, image_url, prompt, created_at)
         VALUES ($1, $2, $3, $4, NOW())
         RETURNING *`,
        [userId, content, imageUrl || null, prompt || null]
      );
      return result.rows[0];
    } catch (error) {
      logger.error('Error creating essay', { userId, error });
      throw error;
    }
  }

  async processEssay(userId: number, request: GradingRequest): Promise<GradingResponse> {
    try {
      let essayText = request.essay;

      // If image is provided, extract text using OCR
      if (request.image) {
        const imageBuffer = request.image.buffer;
        const extractedText = await ocrService.extractTextFromImage(
          imageBuffer,
          request.image.mimetype
        );
        if (extractedText) {
          essayText = extractedText;
        }
      }

      // Grade essay using AI
      const aiResult = await aiService.gradeEssay(essayText, request.prompt);

      // Save essay
      const essay = await this.createEssay(
        userId,
        essayText,
        request.image ? `uploads/${request.image.filename}` : undefined,
        request.prompt
      );

      // Save grading result
      const gradingResult = await this.createGradingResult(
        essay.id,
        aiResult.score,
        aiResult.feedback,
        aiResult.criteria_scores
      );

      return {
        id: gradingResult.id,
        score: gradingResult.score,
        feedback: gradingResult.feedback,
        criteria_scores: gradingResult.criteria_scores,
      };
    } catch (error) {
      logger.error('Error processing essay', { userId, error });
      throw error;
    }
  }

  async createGradingResult(
    essayId: number,
    score: number,
    feedback: string,
    criteriaScores?: Record<string, number>
  ): Promise<GradingResult> {
    try {
      const result = await query(
        `INSERT INTO grading_results (essay_id, score, feedback, criteria_scores, created_at)
         VALUES ($1, $2, $3, $4, NOW())
         RETURNING *`,
        [essayId, score, feedback, criteriaScores ? JSON.stringify(criteriaScores) : null]
      );
      return {
        ...result.rows[0],
        criteria_scores: result.rows[0].criteria_scores 
          ? JSON.parse(result.rows[0].criteria_scores)
          : undefined,
      };
    } catch (error) {
      logger.error('Error creating grading result', { essayId, error });
      throw error;
    }
  }

  async getGradingResult(id: number, userId: number): Promise<GradingResult | null> {
    try {
      const result = await query(
        `SELECT gr.* FROM grading_results gr
         INNER JOIN essays e ON gr.essay_id = e.id
         WHERE gr.id = $1 AND e.user_id = $2`,
        [id, userId]
      );
      
      if (result.rows.length === 0) {
        return null;
      }

      return {
        ...result.rows[0],
        criteria_scores: result.rows[0].criteria_scores
          ? JSON.parse(result.rows[0].criteria_scores)
          : undefined,
      };
    } catch (error) {
      logger.error('Error getting grading result', { id, userId, error });
      throw error;
    }
  }

  async getUserEssays(userId: number, limit: number = 10, offset: number = 0): Promise<Essay[]> {
    try {
      const result = await query(
        `SELECT * FROM essays WHERE user_id = $1
         ORDER BY created_at DESC
         LIMIT $2 OFFSET $3`,
        [userId, limit, offset]
      );
      return result.rows;
    } catch (error) {
      logger.error('Error getting user essays', { userId, error });
      throw error;
    }
  }
}

export default new GradingService();

