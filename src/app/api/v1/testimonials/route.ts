import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { Testimonial } from '../../../../../../server/src/types';

/**
 * GET /api/v1/testimonials
 * Get testimonials
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const queryParams = parseQueryParams(request);
  
  const testimonials: Testimonial[] = [
    {
      name: 'Lina Evans',
      role: 'Top Creator',
      company: '@lina',
      avatar: 'LE',
      earnings: '$124K+',
      text: "I've earned over $124K designing vinyl decals. The platform makes it so easy—I just design, and GAL-X handles precision cutting and shipping. My customers love the premium vinyl quality!",
      rating: 5,
      verified: true,
    },
    {
      name: 'Delia Chen',
      role: 'Premium Designer',
      company: '@dels',
      avatar: 'DE',
      earnings: '$210K+',
      text: "As a designer, I love that I'm creating actual physical decals. Every design I sell becomes a premium vinyl skin that transforms someone's card. The creative possibilities are endless—holographic, matte, textured—and I keep 85%!",
      rating: 5,
      verified: true,
    },
    {
      name: 'Astro Vega',
      role: 'Featured Creator',
      company: '@astro',
      avatar: 'AS',
      earnings: '$350K+',
      text: "I've built a full-time business designing vinyl decals. The creative freedom is incredible—I can experiment with holographic foils, matte finishes, and custom patterns. The remix feature lets me build on others' work. Best decision I ever made!",
      rating: 5,
      verified: true,
    },
  ];

  let filtered = [...testimonials];

  if (queryParams.verified === 'true') {
    filtered = filtered.filter((t) => t.verified);
  }

  if (queryParams.limit) {
    const limit = parseInt(queryParams.limit as string, 10);
    filtered = filtered.slice(0, limit);
  }

  return ApiResponseHelper.success({ data: filtered }, 'Testimonials retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

