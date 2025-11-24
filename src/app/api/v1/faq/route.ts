import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { apiRouteConfig } from '@/lib/api/route-config';
import { FAQ } from '@server/types';

/**
 * GET /api/v1/faq
 * Get FAQ items
 */
export const GET = withErrorHandler(async (_request: NextRequest) => {
  const faqs: FAQ[] = [
    {
      id: '1',
      question: 'How long does it take to receive my cards?',
      answer:
        'Standard shipping takes 5-7 business days. Express shipping (2-3 days) is available for an additional fee. International orders typically take 10-14 business days.',
      category: 'shipping',
    },
    {
      id: '2',
      question: 'What card issuers do you support?',
      answer:
        "We support all major issuers including Visa, Mastercard, American Express, and Discover. Our system automatically validates designs against each issuer's specifications.",
      category: 'compatibility',
    },
    {
      id: '3',
      question: 'Can I sell my designs in your marketplace?',
      answer:
        'Yes! You can publish your designs to our community gallery where other creators can purchase and remix them. You earn royalties on every sale.',
      category: 'marketplace',
    },
    {
      id: '4',
      question: 'Do I need design experience to use GAL-X?',
      answer:
        'Not at all! Our intuitive editor includes templates, drag-and-drop tools, and AI-powered suggestions. Many successful creators started with zero design experience.',
      category: 'getting-started',
    },
    {
      id: '5',
      question: "What's your return policy?",
      answer:
        "We offer a 30-day money-back guarantee on all plans. If you're not satisfied, contact us within 30 days for a full refund, no questions asked.",
      category: 'billing',
    },
    {
      id: '6',
      question: 'How do royalties work?',
      answer:
        'You set the price for your designs. When someone purchases, you receive your royalty percentage (70-90% depending on your plan) directly to your account. Payments are processed weekly.',
      category: 'earnings',
    },
  ];

  return ApiResponseHelper.success({ data: faqs }, 'FAQ retrieved successfully');
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

