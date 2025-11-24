import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { validateRequest } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { z } from 'zod';

const contactFormSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  subject: z.string().max(200).optional(),
  message: z.string().min(10).max(5000),
});

/**
 * POST /api/v1/contact
 * Submit contact form
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const body = await request.json();
  const contactData = validateRequest(body, contactFormSchema);

  // In a real implementation, this would:
  // 1. Send an email notification
  // 2. Save to database
  // 3. Trigger webhook if configured

  console.log('Contact form submission', {
    name: contactData.name,
    email: contactData.email,
    subject: contactData.subject,
  });

  return ApiResponseHelper.created(
    { success: true },
    'Thank you for your message. We will get back to you soon!'
  );
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

