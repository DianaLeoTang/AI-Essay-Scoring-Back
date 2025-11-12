import axios from 'axios';
import FormData from 'form-data';
import { config } from '../config/config';
import logger from '../utils/logger';

export class OCRService {
  async extractTextFromImage(imageBuffer: Buffer, mimeType: string): Promise<string> {
    try {
      // If OCR service is configured, use it
      if (config.ocrService.apiKey && config.ocrService.apiUrl) {
        const formData = new FormData();
        formData.append('image', imageBuffer, {
          filename: 'image.jpg',
          contentType: mimeType,
        });

        const response = await axios.post(
          `${config.ocrService.apiUrl}/ocr`,
          formData,
          {
            headers: {
              'Authorization': `Bearer ${config.ocrService.apiKey}`,
              ...formData.getHeaders(),
            },
          }
        );

        return response.data.text || '';
      }

      // Fallback: Return empty string if OCR is not configured
      logger.warn('OCR service not configured, returning empty text');
      return '';
    } catch (error) {
      logger.error('OCR extraction failed', { error });
      throw new Error('Failed to extract text from image');
    }
  }

  async extractTextFromPDF(pdfBuffer: Buffer): Promise<string> {
    try {
      // Similar implementation for PDF
      if (config.ocrService.apiKey && config.ocrService.apiUrl) {
        const formData = new FormData();
        formData.append('pdf', pdfBuffer, {
          filename: 'document.pdf',
          contentType: 'application/pdf',
        });

        const response = await axios.post(
          `${config.ocrService.apiUrl}/ocr/pdf`,
          formData,
          {
            headers: {
              'Authorization': `Bearer ${config.ocrService.apiKey}`,
              ...formData.getHeaders(),
            },
          }
        );

        return response.data.text || '';
      }

      logger.warn('OCR service not configured, returning empty text');
      return '';
    } catch (error) {
      logger.error('PDF text extraction failed', { error });
      throw new Error('Failed to extract text from PDF');
    }
  }
}

export default new OCRService();

