import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { apiRouteConfig } from '@/lib/api/route-config';
import { PricingPlan } from '../../../../../../server/src/types';

/**
 * GET /api/v1/pricing
 * Get pricing plans
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const plans: PricingPlan[] = [
    {
      id: 'creator',
      name: 'Creator',
      price: 0,
      features: [
        'Unlimited designs',
        'Basic templates',
        '70% royalty rate',
        'Community gallery',
        'Email support',
      ],
      royaltyRate: 0.7,
    },
    {
      id: 'pro',
      name: 'Pro',
      price: 29,
      features: [
        'Everything in Creator',
        'Premium templates',
        '85% royalty rate',
        'Advanced effects',
        'Priority support',
        'Custom branding',
      ],
      royaltyRate: 0.85,
    },
    {
      id: 'studio',
      name: 'Studio',
      price: null,
      custom: true,
      features: [
        'Everything in Pro',
        'White-label options',
        '90% royalty rate',
        'API access',
        'Dedicated support',
        'Volume discounts',
      ],
      royaltyRate: 0.9,
    },
  ];

  return ApiResponseHelper.success({ plans }, 'Pricing plans retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

