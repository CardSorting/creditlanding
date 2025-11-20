import { z } from 'zod';

// Testimonial query schema
export const testimonialQuerySchema = z.object({
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  verified: z.enum(['true', 'false']).optional(),
});

// Contact form schema
export const contactFormSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  email: z.string().email('Invalid email address'),
  subject: z.string().max(200).optional(),
  message: z.string().min(10, 'Message must be at least 10 characters').max(5000),
});

