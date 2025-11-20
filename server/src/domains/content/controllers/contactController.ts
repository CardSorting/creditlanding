import { Request, Response } from 'express';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import logger from '../../../shared/utils/logger';
import { ContactFormData } from '../../../types';

export class ContactController {
  /**
   * POST /api/contact
   * Submit contact form
   */
  static submitContact = asyncHandler(async (req: Request, res: Response) => {
    const contactData: ContactFormData = req.body;

    // In a real implementation, this would:
    // 1. Send an email notification
    // 2. Save to database
    // 3. Trigger webhook if configured

    logger.info('Contact form submission', {
      name: contactData.name,
      email: contactData.email,
      subject: contactData.subject,
      requestId: req.id,
    });

    ApiResponseHelper.created(
      res,
      { success: true },
      'Thank you for your message. We will get back to you soon!'
    );
  });
}

