import { KnowledgeBaseArticle, KnowledgeBaseCategory, ArticleSearchResult } from '../types';
import { logger } from '../../../shared/middleware/logger';

/**
 * Mock knowledge base articles
 */
const mockArticles: KnowledgeBaseArticle[] = [
  {
    id: '1',
    title: 'Design specs for flawless decals',
    slug: 'design-specs-flawless-decals',
    description: 'Canvas sizes, bleed, DPI, and safe zones across Visa, Mastercard, and Amex templates.',
    content: `# Design Specs for Flawless Decals

## Canvas Dimensions

All card designs must follow these exact specifications:

- **Standard Size**: 85.6mm x 53.98mm (credit card dimensions)
- **Bleed Area**: Add 3mm on all sides (total: 91.6mm x 59.98mm)
- **Safe Zone**: Keep all important text/elements 3mm inside the card edges

## DPI Requirements

- **Minimum**: 300 DPI for print quality
- **Recommended**: 600 DPI for premium finishes
- **Maximum**: 1200 DPI (larger files will be compressed)

## Color Profiles

- **Required**: sRGB color space
- **Avoid**: CMYK or Pantone colors (will be rejected)
- **File Format**: PNG, JPG, or SVG

## Safe Zones by Issuer

### Visa
- Chip window: 12mm x 9mm (top left)
- Card number: Bottom 15mm
- Logo area: Top right 20mm x 15mm

### Mastercard
- Chip window: 12mm x 9mm (top left)
- Card number: Bottom 15mm
- Logo area: Top right 18mm x 12mm

### American Express
- Chip window: 12mm x 9mm (top left)
- Card number: Bottom 15mm
- Logo area: Top right 22mm x 18mm

## Common Mistakes to Avoid

1. **Mag-stripe conflicts**: Never place designs over the magnetic stripe area
2. **Low resolution**: Always export at 300+ DPI
3. **Wrong color space**: Always use sRGB, never CMYK
4. **Text too close to edges**: Keep text 3mm from all edges

## Validation Checklist

Before submitting your design:
- [ ] Canvas size is exactly 85.6mm x 53.98mm
- [ ] 3mm bleed added on all sides
- [ ] 300+ DPI resolution
- [ ] sRGB color profile
- [ ] No elements in mag-stripe area
- [ ] Text 3mm from edges`,
    category: 'design-quality',
    tags: ['design', 'quality', 'specs', 'templates'],
    author: 'GAL-X Team',
    createdAt: '2024-01-15T00:00:00Z',
    updatedAt: '2024-01-20T00:00:00Z',
    lastModified: '2024-01-20T00:00:00Z',
    viewCount: 1240,
    featured: true,
    published: true,
    readingTime: 5,
    relatedArticles: ['2', '3'],
  },
  {
    id: '2',
    title: 'Shipping timelines and order tracking',
    slug: 'shipping-timelines-order-tracking',
    description: 'Production windows, regional delivery estimates, tracking links, and free reprints for defects.',
    content: `# Shipping Timelines and Order Tracking

## Production Timeline

- **Standard Production**: 1-2 business days
- **Rush Production**: Same day (available for Pro/Studio plans)
- **Quality Control**: Included in production time

## Shipping Estimates by Region

### United States
- **Standard**: 5-7 business days
- **Express**: 2-3 business days
- **Overnight**: Next business day (available)

### Europe & UK
- **Standard**: 6-9 business days
- **Express**: 3-5 business days

### Rest of World
- **Standard**: 10-14 business days
- **Express**: 5-7 business days

## Order Tracking

Once your order ships, you'll receive:
1. **Email notification** with tracking number
2. **SMS updates** (if enabled)
3. **Dashboard updates** in your account

## Tracking Your Order

1. Go to your account dashboard
2. Click "Orders" in the sidebar
3. Find your order and click "Track"
4. You'll see real-time updates from our shipping partners

## Free Reprints

We offer free reprints for:
- **Defects**: Manufacturing errors, misprints, or quality issues
- **Lost Packages**: If tracking shows no movement for 7+ days
- **Damaged in Transit**: Photos required for verification

## Expedited Replacements

For urgent situations:
- Contact support within 24 hours of delivery
- Provide photos/documentation
- Expedited replacement ships within 1 business day

## International Shipping Notes

- **Customs**: All international orders may be subject to customs fees
- **Duties**: Paid by recipient (we'll notify you)
- **Delays**: Customs can add 2-5 business days`,
    category: 'fulfillment',
    tags: ['shipping', 'tracking', 'fulfillment', 'delivery'],
    author: 'GAL-X Team',
    createdAt: '2024-01-10T00:00:00Z',
    updatedAt: '2024-01-18T00:00:00Z',
    lastModified: '2024-01-18T00:00:00Z',
    viewCount: 890,
    featured: true,
    published: true,
    readingTime: 3,
    relatedArticles: ['1', '4'],
  },
  {
    id: '3',
    title: 'Royalties, credits, and payout cadence',
    slug: 'royalties-credits-payout-cadence',
    description: 'How credit balances work, marketplace fees, royalty tiers, and weekly payouts to creators.',
    content: `# Royalties, Credits, and Payout Cadence

## Credit System Overview

Credits are the currency used in the GAL-X marketplace:
- **1 Credit = $0.01 USD** (100 credits = $1.00)
- Credits can be purchased or earned
- Credits are used to purchase designs from the marketplace

## Starting Balance

- **New Accounts**: Start with 250 free credits
- **Daily Claim**: 200 credits per day (24-hour cooldown)
- **Weekly Cap**: Maximum 1,200 credits per week from daily claims

## Marketplace Pricing

- **Minimum Price**: 10 credits per design
- **Maximum Price**: 100,000 credits per design
- **One Active Listing**: Only one active listing per design set

## Royalty Tiers

### Creator Plan (Free)
- **Royalty Rate**: 70%
- **Example**: Sell for 100 credits → You earn 70 credits

### Pro Plan ($29/month)
- **Royalty Rate**: 85%
- **Example**: Sell for 100 credits → You earn 85 credits

### Studio Plan (Custom)
- **Royalty Rate**: 90%
- **Volume Discounts**: Available for high-volume creators

## Payout Schedule

- **Frequency**: Weekly payouts every Monday
- **Processing**: 1-2 business days to process
- **Minimum**: No minimum payout threshold
- **Method**: Credits added to your wallet automatically

## Earning Credits

1. **Sell Designs**: Earn royalties on every sale
2. **Daily Claims**: Claim 200 credits daily
3. **Purchases**: Buy credits directly
4. **Referrals**: Earn credits for referring creators

## Spending Credits

- **Marketplace**: Purchase designs from other creators
- **Remixes**: Buy designs to remix and resell
- **Premium Features**: Unlock advanced tools (Pro/Studio)

## Wallet Management

- **View Balance**: Check your Credits page
- **Transaction History**: See all credits earned/spent
- **Negative Balances**: Blocked (must maintain positive balance)

## Tax Information

- **1099 Forms**: Provided for US creators earning $600+
- **International**: Tax forms vary by country
- **Records**: All transactions are logged for tax purposes`,
    category: 'earnings',
    tags: ['royalties', 'credits', 'payouts', 'earnings', 'marketplace'],
    author: 'GAL-X Team',
    createdAt: '2024-01-12T00:00:00Z',
    updatedAt: '2024-01-19T00:00:00Z',
    lastModified: '2024-01-19T00:00:00Z',
    viewCount: 1560,
    featured: true,
    published: true,
    readingTime: 5,
    relatedArticles: ['1', '2'],
  },
  {
    id: '4',
    title: 'Troubleshooting failed uploads',
    slug: 'troubleshooting-failed-uploads',
    description: 'Common validation errors (size, mag-stripe conflicts, color profiles) and how to fix them fast.',
    content: `# Troubleshooting Failed Uploads

## Common Validation Errors

### File Size Issues

**Error**: "File size exceeds 5MB limit"
**Solution**:
- Compress images before uploading
- Use PNG compression tools
- Reduce DPI if over 1200 (300-600 is optimal)
- Convert to SVG for vector graphics

### Resolution Problems

**Error**: "Resolution below 300 DPI"
**Solution**:
- Export at 300+ DPI from your design tool
- Check actual DPI, not just dimensions
- Use "Export for Print" settings
- Avoid upscaling low-res images

### Color Profile Errors

**Error**: "Invalid color profile (CMYK detected)"
**Solution**:
- Convert to sRGB color space
- Use "Export for Web" settings
- Check color profile in image editor
- Re-export with sRGB profile

### Mag-Stripe Conflicts

**Error**: "Design overlaps magnetic stripe area"
**Solution**:
- Keep designs away from bottom 15mm
- Use our template guides
- Preview before uploading
- Check safe zones in designer

### Canvas Size Mismatch

**Error**: "Canvas size must be 85.6mm x 53.98mm"
**Solution**:
- Use exact dimensions: 85.6mm x 53.98mm
- Add 3mm bleed (91.6mm x 59.98mm total)
- Check units (mm, not pixels)
- Use our template files

## Quick Fix Checklist

1. **File Format**: PNG, JPG, or SVG only
2. **Size**: Under 5MB
3. **Resolution**: 300+ DPI
4. **Color**: sRGB profile
5. **Dimensions**: 85.6mm x 53.98mm
6. **Safe Zones**: No elements in restricted areas

## Still Having Issues?

- **Clear Cache**: Clear browser cache and cookies
- **Try Different Browser**: Chrome/Firefox recommended
- **Check Internet**: Ensure stable connection
- **Contact Support**: We're here to help!

## Prevention Tips

- Use our design templates
- Preview before uploading
- Validate in designer tool
- Test with sample upload first`,
    category: 'support',
    tags: ['troubleshooting', 'uploads', 'validation', 'errors'],
    author: 'GAL-X Team',
    createdAt: '2024-01-14T00:00:00Z',
    updatedAt: '2024-01-17T00:00:00Z',
    lastModified: '2024-01-17T00:00:00Z',
    viewCount: 980,
    featured: false,
    published: true,
    readingTime: 4,
    relatedArticles: ['1', '2'],
  },
  {
    id: '5',
    title: 'Account creation and security setup',
    slug: 'account-creation-security-setup',
    description: 'Account creation, email verification, and optional 2FA setup for secure access.',
    content: `# Account Creation and Security Setup

## Creating Your Account

1. **Sign Up**: Click "Sign Up" on the homepage
2. **Email Verification**: Check your email for verification link
3. **Complete Profile**: Add username and profile details
4. **Start Creating**: Access the designer immediately

## Email Verification

- **Check Spam**: Verification emails sometimes go to spam
- **Resend**: Click "Resend verification" if needed
- **Expires**: Links expire after 24 hours
- **Required**: Must verify before publishing designs

## Two-Factor Authentication (2FA)

### Why Enable 2FA?
- Extra security layer
- Protects your earnings
- Prevents unauthorized access
- Required for Pro/Studio plans

### How to Enable
1. Go to Account Settings
2. Click "Security"
3. Enable "Two-Factor Authentication"
4. Scan QR code with authenticator app
5. Enter verification code

### Recommended Apps
- Google Authenticator
- Authy
- Microsoft Authenticator
- 1Password

## Password Security

- **Strong Passwords**: Use 12+ characters with mix of letters, numbers, symbols
- **Unique Password**: Don't reuse passwords from other sites
- **Password Manager**: Use a password manager for security
- **Regular Updates**: Change password every 90 days

## Account Recovery

If you lose access:
1. Click "Forgot Password"
2. Enter your email
3. Check email for reset link
4. Create new password
5. Contact support if issues persist

## Security Best Practices

- Enable 2FA
- Use strong passwords
- Don't share your account
- Log out on shared devices
- Monitor account activity`,
    category: 'getting-started',
    tags: ['account', 'security', '2FA', 'getting-started'],
    author: 'GAL-X Team',
    createdAt: '2024-01-08T00:00:00Z',
    updatedAt: '2024-01-16T00:00:00Z',
    lastModified: '2024-01-16T00:00:00Z',
    viewCount: 720,
    featured: false,
    published: true,
    readingTime: 3,
    relatedArticles: ['6'],
  },
  {
    id: '6',
    title: 'Using issuer-safe templates',
    slug: 'using-issuer-safe-templates',
    description: 'Use the provided issuer-safe templates (85.6mm x 53.98mm with 3mm bleed) to avoid mag-stripe conflicts.',
    content: `# Using Issuer-Safe Templates

## Template Overview

Our templates ensure your designs work with all major card issuers:
- **Visa**: Full compatibility
- **Mastercard**: Full compatibility
- **American Express**: Full compatibility
- **Discover**: Full compatibility

## Template Dimensions

- **Card Size**: 85.6mm x 53.98mm
- **Bleed**: 3mm on all sides
- **Total Canvas**: 91.6mm x 59.98mm
- **Safe Zone**: 3mm inside all edges

## Downloading Templates

1. Go to Designer
2. Click "Templates" in sidebar
3. Select your preferred template
4. Download or use directly

## Template Features

- **Pre-configured**: Correct dimensions and bleed
- **Safe Zones**: Marked areas to avoid
- **Chip Windows**: Pre-marked chip locations
- **Card Number Areas**: Highlighted zones
- **Logo Areas**: Reserved spaces

## Using Templates

1. **Open Template**: Import into your design tool
2. **Design**: Create within safe zones
3. **Preview**: Check preview before exporting
4. **Export**: Use template export settings
5. **Upload**: Submit to GAL-X

## Mag-Stripe Safety

The magnetic stripe runs along the bottom of the card:
- **Avoid**: Bottom 15mm of card
- **Keep Clear**: No designs in this area
- **Templates**: Automatically exclude this zone

## Best Practices

- Always use our templates
- Keep designs in safe zones
- Preview before uploading
- Test with sample card first
- Follow issuer guidelines`,
    category: 'getting-started',
    tags: ['templates', 'design', 'getting-started', 'compatibility'],
    author: 'GAL-X Team',
    createdAt: '2024-01-09T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
    lastModified: '2024-01-15T00:00:00Z',
    viewCount: 1100,
    featured: false,
    published: true,
    readingTime: 4,
    relatedArticles: ['1', '5'],
  },
];

const mockCategories: KnowledgeBaseCategory[] = [
  {
    id: 'getting-started',
    name: 'Getting Started',
    description: 'Set up your account, secure access, and publish your first drop with confidence.',
    icon: 'rocket',
    color: '#6366f1',
    articleCount: 2,
    order: 1,
  },
  {
    id: 'design-quality',
    name: 'Design & Quality',
    description: 'Everything you need for studio-grade prints and fewer reworks.',
    icon: 'sparkles',
    color: '#8b5cf6',
    articleCount: 2,
    order: 2,
  },
  {
    id: 'earnings',
    name: 'Marketplace & Royalties',
    description: 'Sell, remix, and get paid without managing fulfillment.',
    icon: 'coins',
    color: '#ec4899',
    articleCount: 1,
    order: 3,
  },
  {
    id: 'fulfillment',
    name: 'Shipping & Fulfillment',
    description: 'Production, packaging, and delivery expectations by region.',
    icon: 'truck',
    color: '#f59e0b',
    articleCount: 1,
    order: 4,
  },
  {
    id: 'support',
    name: 'Troubleshooting',
    description: 'Diagnose issues quickly and keep your drops on schedule.',
    icon: 'bug',
    color: '#ef4444',
    articleCount: 1,
    order: 5,
  },
];

export class KnowledgeBaseService {
  /**
   * Get all published articles
   */
  static getAllArticles(category?: string, featured?: boolean): KnowledgeBaseArticle[] {
    let articles = mockArticles.filter((a) => a.published);

    if (category) {
      articles = articles.filter((a) => a.category === category);
    }

    if (featured !== undefined) {
      articles = articles.filter((a) => a.featured === featured);
    }

    return articles.sort((a, b) => {
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }

  /**
   * Get article by ID or slug
   */
  static getArticleById(idOrSlug: string): KnowledgeBaseArticle | null {
    const article = mockArticles.find((a) => a.id === idOrSlug || a.slug === idOrSlug);
    if (!article || !article.published) return null;

    // Increment view count
    article.viewCount++;

    return article;
  }

  /**
   * Get related articles
   */
  static getRelatedArticles(articleId: string, limit: number = 3): KnowledgeBaseArticle[] {
    const article = mockArticles.find((a) => a.id === articleId);
    if (!article) return [];

    const relatedIds = article.relatedArticles || [];
    const related = mockArticles
      .filter((a) => relatedIds.includes(a.id) && a.published && a.id !== articleId)
      .slice(0, limit);

    // If not enough related articles, add articles from same category
    if (related.length < limit) {
      const sameCategory = mockArticles
        .filter(
          (a) =>
            a.category === article.category && a.published && a.id !== articleId && !relatedIds.includes(a.id)
        )
        .slice(0, limit - related.length);
      related.push(...sameCategory);
    }

    return related;
  }

  /**
   * Get all categories
   */
  static getCategories(): KnowledgeBaseCategory[] {
    return mockCategories.sort((a, b) => a.order - b.order);
  }

  /**
   * Get category by ID
   */
  static getCategoryById(id: string): KnowledgeBaseCategory | null {
    return mockCategories.find((c) => c.id === id) || null;
  }

  /**
   * Search articles
   */
  static searchArticles(query: string, limit: number = 20): ArticleSearchResult[] {
    if (!query.trim()) return [];

    const searchTerms = query.toLowerCase().split(/\s+/);
    const results: ArticleSearchResult[] = [];

    for (const article of mockArticles) {
      if (!article.published) continue;

      const searchableText = [
        article.title,
        article.description,
        article.content,
        ...article.tags,
        article.category,
      ]
        .join(' ')
        .toLowerCase();

      let relevance = 0;
      const highlights: string[] = [];

      for (const term of searchTerms) {
        // Title matches are most relevant
        if (article.title.toLowerCase().includes(term)) {
          relevance += 10;
          highlights.push(article.title);
        }

        // Description matches
        if (article.description.toLowerCase().includes(term)) {
          relevance += 5;
          const descMatch = article.description.match(new RegExp(`.{0,50}${term}.{0,50}`, 'i'));
          if (descMatch) highlights.push(descMatch[0]);
        }

        // Content matches
        const contentMatches = article.content.match(new RegExp(`.{0,100}${term}.{0,100}`, 'gi'));
        if (contentMatches) {
          relevance += 2;
          highlights.push(...contentMatches.slice(0, 2));
        }

        // Tag matches
        if (article.tags.some((tag) => tag.toLowerCase().includes(term))) {
          relevance += 3;
        }

        // Category matches
        if (article.category.toLowerCase().includes(term)) {
          relevance += 1;
        }
      }

      if (relevance > 0) {
        results.push({
          article,
          relevance,
          highlights: [...new Set(highlights)].slice(0, 3),
        });
      }
    }

    // Sort by relevance
    results.sort((a, b) => b.relevance - a.relevance);

    return results.slice(0, limit);
  }

  /**
   * Get popular articles (by view count)
   */
  static getPopularArticles(limit: number = 4): KnowledgeBaseArticle[] {
    return mockArticles
      .filter((a) => a.published)
      .sort((a, b) => b.viewCount - a.viewCount)
      .slice(0, limit);
  }
}

