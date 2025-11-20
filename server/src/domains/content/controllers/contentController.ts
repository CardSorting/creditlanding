import { Request, Response } from 'express';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { Testimonial, FAQ, PricingPlan } from '../../../types';

export class ContentController {
  /**
   * GET /api/testimonials
   * Get testimonials
   */
  static getTestimonials = asyncHandler(async (req: Request, res: Response) => {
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

    if (req.query.verified === 'true') {
      filtered = filtered.filter((t) => t.verified);
    }

    if (req.query.limit) {
      const limit = parseInt(req.query.limit as string);
      filtered = filtered.slice(0, limit);
    }

    ApiResponseHelper.success(res, { data: filtered }, 'Testimonials retrieved successfully');
  });

  /**
   * GET /api/faq
   * Get FAQ items
   */
  static getFAQ = asyncHandler(async (_req: Request, res: Response) => {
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

    ApiResponseHelper.success(res, { data: faqs }, 'FAQ retrieved successfully');
  });

  /**
   * GET /api/pricing
   * Get pricing plans
   */
  static getPricing = asyncHandler(async (_req: Request, res: Response) => {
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

    ApiResponseHelper.success(res, { plans }, 'Pricing plans retrieved successfully');
  });
}

