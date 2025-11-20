import { Router, Request, Response } from 'express';
import { creators, gallery } from '../data/mockData';

const router = Router();

// Health check
router.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API info
router.get('/', (_req: Request, res: Response) => {
  res.json({ 
    message: 'Welcome to GAL-X API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      creators: '/api/creators',
      designs: '/api/designs',
      stats: '/api/stats',
      testimonials: '/api/testimonials',
      faq: '/api/faq',
      pricing: '/api/pricing'
    }
  });
});

// Stats endpoint
router.get('/stats', (_req: Request, res: Response) => {
  const totalSales = gallery.reduce((sum, item) => sum + (item.sales || 0), 0);
  const totalRemixes = gallery.reduce((sum, item) => sum + (item.remixes || 0), 0);
  const totalEarnings = gallery.reduce((sum, item) => sum + ((item.price || 0) * (item.sales || 0) * 0.7), 0);
  
  res.json({
    activeCreators: creators.length,
    totalDesigns: gallery.length,
    totalSales,
    totalRemixes,
    totalEarnings: Math.round(totalEarnings),
    satisfactionRate: 98,
    vinylTypes: 12
  });
});

// Creators endpoints
router.get('/creators', (req: Request, res: Response) => {
  const { page = '1', limit = '10', verified, sort, search } = req.query;
  const pageNum = parseInt(page as string);
  const limitNum = parseInt(limit as string);
  
  let filteredCreators = [...creators];
  
  // Filter by verified status
  if (verified === 'true') {
    filteredCreators = filteredCreators.filter(c => c.verified);
  }
  
  // Search filter
  if (search) {
    const searchLower = (search as string).toLowerCase();
    filteredCreators = filteredCreators.filter(c => 
      c.username.toLowerCase().includes(searchLower) ||
      c.fullName.toLowerCase().includes(searchLower) ||
      c.specialty.toLowerCase().includes(searchLower)
    );
  }
  
  // Sort
  if (sort === 'earnings') {
    filteredCreators.sort((a, b) => b.totalEarnings - a.totalEarnings);
  } else if (sort === 'designs') {
    filteredCreators.sort((a, b) => b.totalDesigns - a.totalDesigns);
  } else if (sort === 'sales') {
    filteredCreators.sort((a, b) => b.totalSales - a.totalSales);
  }
  
  // Pagination
  const startIndex = (pageNum - 1) * limitNum;
  const endIndex = startIndex + limitNum;
  const paginatedCreators = filteredCreators.slice(startIndex, endIndex);
  
  res.json({
    data: paginatedCreators,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: filteredCreators.length,
      totalPages: Math.ceil(filteredCreators.length / limitNum),
      hasNext: endIndex < filteredCreators.length,
      hasPrev: pageNum > 1
    }
  });
});

router.get('/creators/top', (req: Request, res: Response) => {
  const { limit = '4' } = req.query;
  const limitNum = parseInt(limit as string);
  
  // Sort by earnings and take top N
  const topCreators = [...creators]
    .sort((a, b) => b.totalEarnings - a.totalEarnings)
    .slice(0, limitNum);
  
  res.json({ data: topCreators });
});

router.get('/creators/:username', (req: Request, res: Response): void => {
  const { username } = req.params;
  const creator = creators.find(c => c.username === username);
  
  if (!creator) {
    res.status(404).json({ error: 'Creator not found' });
    return;
  }
  
  // Get creator's designs
  const creatorDesigns = gallery.filter(d => d.creator === username);
  
  // Calculate stats
  const totalEarnings = creatorDesigns.reduce((sum, d) => 
    sum + ((d.price || 0) * (d.sales || 0) * 0.7), 0
  );
  const averagePrice = creatorDesigns.length > 0
    ? creatorDesigns.reduce((sum, d) => sum + (d.price || 0), 0) / creatorDesigns.length
    : 0;
  
  res.json({
    data: creator,
    designs: creatorDesigns,
    stats: {
      totalDesigns: creatorDesigns.length,
      totalSales: creator.totalSales,
      totalEarnings: Math.round(totalEarnings),
      averagePrice: Math.round(averagePrice * 100) / 100
    }
  });
});

// Designs endpoints
router.get('/designs', (req: Request, res: Response) => {
  const { 
    page = '1', 
    limit = '10', 
    category, 
    featured, 
    trending, 
    creator, 
    sort,
    search 
  } = req.query;
  
  const pageNum = parseInt(page as string);
  const limitNum = parseInt(limit as string);
  
  let filteredDesigns = [...gallery];
  
  // Filters
  if (category) {
    filteredDesigns = filteredDesigns.filter(d => d.category === category);
  }
  if (featured === 'true') {
    filteredDesigns = filteredDesigns.filter(d => d.featured);
  }
  if (trending === 'true') {
    filteredDesigns = filteredDesigns.filter(d => d.trending);
  }
  if (creator) {
    filteredDesigns = filteredDesigns.filter(d => d.creator === creator);
  }
  if (search) {
    const searchLower = (search as string).toLowerCase();
    filteredDesigns = filteredDesigns.filter(d =>
      d.name.toLowerCase().includes(searchLower) ||
      d.mood.toLowerCase().includes(searchLower) ||
      (d.description && d.description.toLowerCase().includes(searchLower))
    );
  }
  
  // Sort
  if (sort === 'popular') {
    filteredDesigns.sort((a, b) => b.likes - a.likes);
  } else if (sort === 'sales') {
    filteredDesigns.sort((a, b) => (b.sales || 0) - (a.sales || 0));
  } else if (sort === 'price') {
    filteredDesigns.sort((a, b) => (b.price || 0) - (a.price || 0));
  } else if (sort === 'recent') {
    // For now, sort by ID (would be by date in real implementation)
    filteredDesigns.sort((a, b) => parseInt(b.id) - parseInt(a.id));
  }
  
  // Pagination
  const startIndex = (pageNum - 1) * limitNum;
  const endIndex = startIndex + limitNum;
  const paginatedDesigns = filteredDesigns.slice(startIndex, endIndex);
  
  // Calculate stats
  const totalSales = filteredDesigns.reduce((sum, item) => sum + (item.sales || 0), 0);
  const totalRemixes = filteredDesigns.reduce((sum, item) => sum + (item.remixes || 0), 0);
  const totalEarnings = filteredDesigns.reduce((sum, item) => 
    sum + ((item.price || 0) * (item.sales || 0) * 0.7), 0
  );
  
  res.json({
    data: paginatedDesigns,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: filteredDesigns.length,
      totalPages: Math.ceil(filteredDesigns.length / limitNum),
      hasNext: endIndex < filteredDesigns.length,
      hasPrev: pageNum > 1
    },
    stats: {
      totalDesigns: filteredDesigns.length,
      totalSales,
      totalRemixes,
      totalEarnings: Math.round(totalEarnings)
    }
  });
});

router.get('/designs/stats', (_req: Request, res: Response) => {
  const totalSales = gallery.reduce((sum, item) => sum + (item.sales || 0), 0);
  const totalRemixes = gallery.reduce((sum, item) => sum + (item.remixes || 0), 0);
  const totalEarnings = gallery.reduce((sum, item) => 
    sum + ((item.price || 0) * (item.sales || 0) * 0.7), 0
  );
  
  res.json({
    totalDesigns: gallery.length,
    totalSales,
    totalRemixes,
    totalEarnings: Math.round(totalEarnings),
    vinylTypes: 12
  });
});

router.get('/designs/:id', (req: Request, res: Response): void => {
  const { id } = req.params;
  const design = gallery.find(d => d.id === id);
  
  if (!design) {
    res.status(404).json({ error: 'Design not found' });
    return;
  }
  
  // Get related designs (same category or creator)
  const related = gallery
    .filter(d => 
      d.id !== id && 
      (d.category === design.category || d.creator === design.creator)
    )
    .slice(0, 4);
  
  res.json({
    data: design,
    related
  });
});

// Testimonials endpoint
router.get('/testimonials', (req: Request, res: Response) => {
  const testimonials = [
    {
      name: "Lina Evans",
      role: "Top Creator",
      company: "@lina",
      avatar: "LE",
      earnings: "$124K+",
      text: "I've earned over $124K designing vinyl decals. The platform makes it so easy—I just design, and GAL-X handles precision cutting and shipping. My customers love the premium vinyl quality!",
      rating: 5,
      verified: true,
    },
    {
      name: "Delia Chen",
      role: "Premium Designer",
      company: "@dels",
      avatar: "DE",
      earnings: "$210K+",
      text: "As a designer, I love that I'm creating actual physical decals. Every design I sell becomes a premium vinyl skin that transforms someone's card. The creative possibilities are endless—holographic, matte, textured—and I keep 85%!",
      rating: 5,
      verified: true,
    },
    {
      name: "Astro Vega",
      role: "Featured Creator",
      company: "@astro",
      avatar: "AS",
      earnings: "$350K+",
      text: "I've built a full-time business designing vinyl decals. The creative freedom is incredible—I can experiment with holographic foils, matte finishes, and custom patterns. The remix feature lets me build on others' work. Best decision I ever made!",
      rating: 5,
      verified: true,
    }
  ];
  
  const { limit, verified } = req.query;
  let filtered = [...testimonials];
  
  if (verified === 'true') {
    filtered = filtered.filter(t => t.verified);
  }
  
  if (limit) {
    filtered = filtered.slice(0, parseInt(limit as string));
  }
  
  res.json({ data: filtered });
});

// FAQ endpoint
router.get('/faq', (_req: Request, res: Response) => {
  const faqs = [
    {
      id: "1",
      question: "How long does it take to receive my cards?",
      answer: "Standard shipping takes 5-7 business days. Express shipping (2-3 days) is available for an additional fee. International orders typically take 10-14 business days.",
      category: "shipping"
    },
    {
      id: "2",
      question: "What card issuers do you support?",
      answer: "We support all major issuers including Visa, Mastercard, American Express, and Discover. Our system automatically validates designs against each issuer's specifications.",
      category: "compatibility"
    },
    {
      id: "3",
      question: "Can I sell my designs in your marketplace?",
      answer: "Yes! You can publish your designs to our community gallery where other creators can purchase and remix them. You earn royalties on every sale.",
      category: "marketplace"
    },
    {
      id: "4",
      question: "Do I need design experience to use GAL-X?",
      answer: "Not at all! Our intuitive editor includes templates, drag-and-drop tools, and AI-powered suggestions. Many successful creators started with zero design experience.",
      category: "getting-started"
    },
    {
      id: "5",
      question: "What's your return policy?",
      answer: "We offer a 30-day money-back guarantee on all plans. If you're not satisfied, contact us within 30 days for a full refund, no questions asked.",
      category: "billing"
    },
    {
      id: "6",
      question: "How do royalties work?",
      answer: "You set the price for your designs. When someone purchases, you receive your royalty percentage (70-90% depending on your plan) directly to your account. Payments are processed weekly.",
      category: "earnings"
    }
  ];
  
  res.json({ data: faqs });
});

// Pricing endpoint
router.get('/pricing', (_req: Request, res: Response) => {
  const plans = [
    {
      id: "creator",
      name: "Creator",
      price: 0,
      features: [
        "Unlimited designs",
        "Basic templates",
        "70% royalty rate",
        "Community gallery",
        "Email support"
      ],
      royaltyRate: 0.70
    },
    {
      id: "pro",
      name: "Pro",
      price: 29,
      features: [
        "Everything in Creator",
        "Premium templates",
        "85% royalty rate",
        "Advanced effects",
        "Priority support",
        "Custom branding"
      ],
      royaltyRate: 0.85
    },
    {
      id: "studio",
      name: "Studio",
      price: null,
      custom: true,
      features: [
        "Everything in Pro",
        "White-label options",
        "90% royalty rate",
        "API access",
        "Dedicated support",
        "Volume discounts"
      ],
      royaltyRate: 0.90
    }
  ];
  
  res.json({ plans });
});

// Contact endpoint
router.post('/contact', (req: Request, res: Response): void => {
  const { name, email, subject, message } = req.body;
  
  if (!name || !email || !message) {
    res.status(400).json({ 
      error: 'Bad Request',
      message: 'Name, email, and message are required' 
    });
    return;
  }
  
  // In a real implementation, this would send an email or save to database
  console.log('Contact form submission:', { name, email, subject, message });
  
  res.status(201).json({ 
    message: 'Thank you for your message. We will get back to you soon!',
    success: true 
  });
});

export default router;

