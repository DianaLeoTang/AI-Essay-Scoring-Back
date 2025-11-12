import axios from 'axios';
import { config } from '../config/config';
import logger from '../utils/logger';

export interface AIGradingResult {
  score: number;
  feedback: string;
  criteria_scores?: Record<string, number>;
}

export class AIService {
  async gradeEssay(essayText: string, prompt?: string): Promise<AIGradingResult> {
    try {
      const systemPrompt = `You are an expert essay grader. Evaluate the essay based on:
1. Content and Ideas (0-25 points)
2. Organization and Structure (0-25 points)
3. Language and Style (0-25 points)
4. Grammar and Mechanics (0-25 points)

Provide a total score out of 100 and detailed feedback. Return your response in JSON format:
{
  "score": <number 0-100>,
  "feedback": "<detailed feedback>",
  "criteria_scores": {
    "content": <number 0-25>,
    "organization": <number 0-25>,
    "language": <number 0-25>,
    "grammar": <number 0-25>
  }
}`;

      const userPrompt = prompt 
        ? `Prompt: ${prompt}\n\nEssay:\n${essayText}`
        : `Essay:\n${essayText}`;

      const response = await axios.post(
        `${config.aiService.apiUrl}/chat/completions`,
        {
          model: config.aiService.model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: 0.7,
          response_format: { type: 'json_object' },
        },
        {
          headers: {
            'Authorization': `Bearer ${config.aiService.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const content = response.data.choices[0].message.content;
      const result = JSON.parse(content);

      return {
        score: result.score || 0,
        feedback: result.feedback || '',
        criteria_scores: result.criteria_scores || {},
      };
    } catch (error) {
      logger.error('AI grading failed', { error });
      throw new Error('Failed to grade essay with AI service');
    }
  }

  async generateFeedback(essayText: string, score: number): Promise<string> {
    try {
      const response = await axios.post(
        `${config.aiService.apiUrl}/chat/completions`,
        {
          model: config.aiService.model,
          messages: [
            {
              role: 'system',
              content: 'You are a helpful writing tutor. Provide constructive feedback to help improve the essay.',
            },
            {
              role: 'user',
              content: `Essay (Score: ${score}/100):\n${essayText}\n\nProvide detailed feedback on how to improve this essay.`,
            },
          ],
          temperature: 0.7,
        },
        {
          headers: {
            'Authorization': `Bearer ${config.aiService.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data.choices[0].message.content;
    } catch (error) {
      logger.error('AI feedback generation failed', { error });
      throw new Error('Failed to generate feedback');
    }
  }
}

export default new AIService();

