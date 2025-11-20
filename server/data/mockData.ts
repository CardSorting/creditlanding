// Mock data matching the frontend structure

export interface Creator {
  username: string;
  fullName: string;
  avatar: string;
  bio: string;
  totalEarnings: number;
  totalDesigns: number;
  totalSales: number;
  joinedDate: string;
  specialty: string;
  verified?: boolean;
}

export interface SkinDesign {
  id: string;
  name: string;
  creator: string;
  creatorAvatar?: string;
  creatorFullName?: string;
  creatorEarnings?: number;
  mood: string;
  colors: string[];
  likes: number;
  sales?: number;
  remixes?: number;
  featured?: boolean;
  trending?: boolean;
  price?: number;
  category?: string;
  description?: string;
}

export const creators: Creator[] = [
  {
    username: "@lina",
    fullName: "Lina Evans",
    avatar: "LE",
    bio: "Award-winning designer specializing in holographic and iridescent finishes. Featured in Design Week 2024.",
    totalEarnings: 124500,
    totalDesigns: 47,
    totalSales: 12400,
    joinedDate: "2023-01",
    specialty: "Premium Holographic",
    verified: true,
  },
  {
    username: "@kae",
    fullName: "Kae Martinez",
    avatar: "KA",
    bio: "Nature-inspired designer creating earthy, organic card designs. 2x Featured Creator of the Month.",
    totalEarnings: 89200,
    totalDesigns: 38,
    totalSales: 8900,
    joinedDate: "2023-03",
    specialty: "Nature & Organic",
    verified: true,
  },
  {
    username: "@dels",
    fullName: "Delia Chen",
    avatar: "DE",
    bio: "Top-selling creator with expertise in iridescent foils and premium finishes. $200K+ in total earnings.",
    totalEarnings: 210300,
    totalDesigns: 62,
    totalSales: 21000,
    joinedDate: "2022-11",
    specialty: "Iridescent Premium",
    verified: true,
  },
  {
    username: "@nara",
    fullName: "Nara Kim",
    avatar: "NA",
    bio: "Liquid and fluid design specialist. Creating mesmerizing depth with gradient techniques.",
    totalEarnings: 289000,
    totalDesigns: 54,
    totalSales: 28900,
    joinedDate: "2022-09",
    specialty: "Liquid Gradients",
    verified: true,
  },
  {
    username: "@astro",
    fullName: "Astro Vega",
    avatar: "AS",
    bio: "Cosmic and stellar design master. Featured in 5 major design publications. $300K+ creator.",
    totalEarnings: 350000,
    totalDesigns: 71,
    totalSales: 35000,
    joinedDate: "2022-06",
    specialty: "Cosmic & Stellar",
    verified: true,
  },
];

export const gallery: SkinDesign[] = [
  {
    id: "001",
    name: "Nebula Alloy",
    creator: "@lina",
    creatorAvatar: "LE",
    creatorFullName: "Lina Evans",
    creatorEarnings: 35960,
    mood: "Holographic Mesh",
    colors: ["#0fffc7", "#5918df"],
    likes: 2340,
    sales: 1240,
    remixes: 89,
    featured: true,
    trending: true,
    price: 29,
    category: "Premium",
    description: "A stunning holographic vinyl decal that shifts between cyan and purple. Premium finish that transforms any card.",
  },
  {
    id: "002",
    name: "Terra Melt",
    creator: "@kae",
    creatorAvatar: "KA",
    creatorFullName: "Kae Martinez",
    creatorEarnings: 21408,
    mood: "Earthy Glaze",
    colors: ["#f97316", "#fde68a"],
    likes: 1980,
    sales: 892,
    remixes: 156,
    trending: true,
    price: 24,
    category: "Nature",
    description: "Warm earth tones with a matte vinyl finish. Inspired by desert sunsets and natural textures. Easy to apply.",
  },
  {
    id: "003",
    name: "Chromatic Drift",
    creator: "@dels",
    creatorAvatar: "DE",
    creatorFullName: "Delia Chen",
    creatorEarnings: 71502,
    mood: "Iridescent Foil",
    colors: ["#67e8f9", "#a855f7"],
    likes: 2802,
    sales: 2103,
    remixes: 234,
    featured: true,
    trending: true,
    price: 34,
    category: "Premium",
    description: "Premium iridescent vinyl decal that shifts from cyan to purple. Precision-cut with holographic finish.",
  },
  {
    id: "004",
    name: "Noir Silk",
    creator: "@maro",
    creatorAvatar: "MA",
    mood: "Matte Black",
    colors: ["#0f172a", "#1e293b"],
    likes: 1470,
    sales: 654,
    remixes: 45,
    price: 19,
    category: "Minimal",
  },
  {
    id: "005",
    name: "Prism Bloom",
    creator: "@ciel",
    creatorAvatar: "CI",
    mood: "Pastel Gradient",
    colors: ["#a5b4fc", "#fbbf24"],
    likes: 2118,
    sales: 1456,
    remixes: 178,
    trending: true,
    price: 27,
    category: "Vibrant",
  },
  {
    id: "006",
    name: "Signal Noise",
    creator: "@beam",
    creatorAvatar: "BE",
    mood: "Glitch Sparks",
    colors: ["#f43f5e", "#22c55e"],
    likes: 1761,
    sales: 987,
    remixes: 123,
    price: 22,
    category: "Tech",
  },
  {
    id: "007",
    name: "Ocean Depth",
    creator: "@nara",
    creatorAvatar: "NA",
    mood: "Liquid Blue",
    colors: ["#06b6d4", "#3b82f6"],
    likes: 3245,
    sales: 2890,
    remixes: 312,
    featured: true,
    trending: true,
    price: 32,
    category: "Premium",
  },
  {
    id: "008",
    name: "Sunset Glow",
    creator: "@zara",
    creatorAvatar: "ZA",
    mood: "Warm Gradient",
    colors: ["#f97316", "#ec4899"],
    likes: 1890,
    sales: 1123,
    remixes: 167,
    trending: true,
    price: 25,
    category: "Vibrant",
  },
  {
    id: "009",
    name: "Neon Pulse",
    creator: "@lex",
    creatorAvatar: "LX",
    mood: "Cyber Electric",
    colors: ["#10b981", "#8b5cf6"],
    likes: 2567,
    sales: 1987,
    remixes: 245,
    price: 28,
    category: "Tech",
  },
  {
    id: "010",
    name: "Frost Bloom",
    creator: "@winter",
    creatorAvatar: "WI",
    mood: "Icy Elegance",
    colors: ["#e0e7ff", "#a78bfa"],
    likes: 1432,
    sales: 756,
    remixes: 98,
    price: 21,
    category: "Minimal",
  },
  {
    id: "011",
    name: "Cosmic Dust",
    creator: "@astro",
    creatorAvatar: "AS",
    mood: "Stellar Mesh",
    colors: ["#6366f1", "#ec4899"],
    likes: 2987,
    sales: 2234,
    remixes: 289,
    featured: true,
    trending: true,
    price: 35,
    category: "Premium",
  },
  {
    id: "012",
    name: "Forest Canopy",
    creator: "@earth",
    creatorAvatar: "EA",
    mood: "Organic Green",
    colors: ["#22c55e", "#84cc16"],
    likes: 1678,
    sales: 923,
    remixes: 134,
    price: 23,
    category: "Nature",
  }
];

