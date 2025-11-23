# Quick Reference Guide

> **Quick lookup** for common information, metrics, and key details about the avatar-to-drop system.

---

## 💰 Credit Costs

| Item | Cost | Notes |
|------|------|-------|
| **Base drop creation** | 100 credits | One-time cost per drop |
| **Per token generation** | 5 credits | Cost per avatar/token generated |
| **Example: 100 tokens** | 600 credits | 100 (base) + 500 (100 × 5) |
| **Example: 1000 tokens** | 5,100 credits | 100 (base) + 5,000 (1000 × 5) |
| **Example: 5000 tokens** | 25,100 credits | 100 (base) + 25,000 (5000 × 5) |

### Credit Cost Formula
```
Total Cost = Base Cost (100) + (Token Count × 5)
```

---

## 📊 Rarity Distribution

| Rarity Tier | Distribution | Description |
|-------------|--------------|-------------|
| **Common** | 50-60% | Most common trait combinations |
| **Uncommon** | 20-30% | Less common variations |
| **Rare** | 5-15% | Rare trait combinations |
| **Epic** | 1-5% | Very rare combinations |
| **Legendary** | <1% | Extremely rare, unique combinations |

### Default Distribution
- Common: 55%
- Uncommon: 25%
- Rare: 15%
- Epic: 4%
- Legendary: 1%

---

## ⏱️ Generation Time Estimates

| Token Count | Estimated Time | Notes |
|-------------|----------------|-------|
| **100 tokens** | ~1 minute | Approximately 0.5 seconds per token |
| **500 tokens** | ~4 minutes | |
| **1000 tokens** | ~8 minutes | |
| **5000 tokens** | ~42 minutes | |

### Generation Speed
- **Per token**: ~0.5 seconds
- **Throughput**: ~120 tokens/minute
- **Bottleneck**: Nano Banana Pro API response time

---

## 🎯 User Journey Phases

| Phase | Description | Key Documents |
|-------|-------------|---------------|
| **1. Avatar Generation** | User uploads image, selects style, receives styled avatar | [Avatar System Integration](./technical/AVATAR_SYSTEM_INTEGRATION.md) |
| **2. User Review** | User views avatar, system detects satisfaction | [Drop Creation User Flow](./user-journey/DROP_CREATION_USER_FLOW.md) |
| **3. Drop Upsell** | System presents drop creation option | [Drop Creation User Flow](./user-journey/DROP_CREATION_USER_FLOW.md) |
| **4. Drop Creation** | User configures drop, sees credit cost, purchases | [Drop Creation User Flow](./user-journey/DROP_CREATION_USER_FLOW.md) |
| **5. Automated Production** | System generates traits, creates avatars, calculates rarity | [Automated Drop Trait Generation](./technical/AUTOMATED_DROP_TRAIT_GENERATION.md) |
| **6. Drop Curation** | System validates, checks quality, approves collection | [Drop Rarity & Curation System](./technical/DROP_RARITY_CURATION_SYSTEM.md) |
| **7. Drop Scheduling** | System schedules drop, sets status to "upcoming" | [Drop Trait Integration Guide](./technical/DROP_TRAIT_INTEGRATION_GUIDE.md) |
| **8. Drop Goes Live** | Scheduled time arrives, status changes to "live" | [Drop Trait Integration Guide](./technical/DROP_TRAIT_INTEGRATION_GUIDE.md) |
| **9. Token Purchase** | User purchases, system assigns pre-generated token | [Drop Trait Integration Guide](./technical/DROP_TRAIT_INTEGRATION_GUIDE.md) |

---

## 🎨 Available Art Styles

| Style | Directory | Characteristics |
|-------|-----------|-----------------|
| **Cyberpunk** | [cyberpunk/](./styles/cyberpunk/) | Sharp, angular, neon, digital |
| **Watercolor** | [watercolor/](./styles/watercolor/) | Soft, flowing, organic, pastel |
| **Pixel Art** | [pixel-art/](./styles/pixel-art/) | Blocky, 8-bit, retro |
| **Anime** | [anime/](./styles/anime/) | Stylized, vibrant, expressive |
| **Oil Painting** | [oil-painting/](./styles/oil-painting/) | Textured, dramatic, classical |
| **3D Render** | [3d-render/](./styles/3d-render/) | Volumetric, soft lighting |
| **Pencil Sketch** | [pencil-sketch/](./styles/pencil-sketch/) | Monochrome, hand-drawn |
| **Pop Art** | [pop-art/](./styles/pop-art/) | Bold, graphic, high contrast |

---

## 📦 Trait Categories

Each art style supports the following trait categories:

| Category | File | Description |
|----------|------|-------------|
| **Background** | `background-traits.md` | Background variations and environments |
| **Eyes** | `eyes-traits.md` | Eye variations, colors, and effects |
| **Expressions** | `expressions-traits.md` | Facial expressions and emotions |
| **Clothing** | `clothing-traits.md` | Outfits, apparel, and garments |
| **Accessories** | `accessories-traits.md` | Jewelry, items, and additional elements |
| **Special Effects** | `special-effects-traits.md` | Auras, glows, particles, and effects |

---

## 🔧 Technical Stack

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Avatar Generation** | Avatar System | Initial styled avatar creation |
| **Trait Generation** | Style Factory Pattern | Trait selection and combination |
| **Avatar Editing** | Nano Banana Pro (Replicate API) | Apply traits to avatars |
| **Rarity Calculation** | Custom Algorithm | Rarity score calculation |
| **Database** | PostgreSQL | Drop and trait storage |
| **API** | Express.js | Backend API endpoints |

---

## 📋 Common Workflows

### Creating a Drop
1. User generates styled avatar
2. System detects satisfaction
3. User sees drop creation upsell
4. User configures drop (stock, price, schedule)
5. System calculates credit cost
6. User purchases drop creation
7. System generates traits and avatars
8. System curates collection
9. Drop goes live
10. Users purchase tokens

### Generating Traits
1. Select art style
2. Load style-specific trait files
3. Generate trait combinations
4. Apply rarity distribution
5. Validate uniqueness
6. Generate avatars via Nano Banana Pro
7. Calculate rarity scores
8. Curate collection

---

## 🔗 Quick Links

| Need | Document |
|------|----------|
| **Complete journey overview** | [User Journey Summary](./user-journey/USER_JOURNEY_SUMMARY.md) |
| **UX flow details** | [Drop Creation User Flow](./user-journey/DROP_CREATION_USER_FLOW.md) |
| **Technical integration** | [Drop Trait Integration Guide](./technical/DROP_TRAIT_INTEGRATION_GUIDE.md) |
| **Trait generation** | [Automated Drop Trait Generation](./technical/AUTOMATED_DROP_TRAIT_GENERATION.md) |
| **Rarity system** | [Drop Rarity & Curation System](./technical/DROP_RARITY_CURATION_SYSTEM.md) |
| **API integration** | [Nano Banana Pro Trait System](./technical/NANO_BANANA_PRO_TRAIT_SYSTEM.md) |
| **Style documentation** | [Style Documentation](./styles/README.md) |
| **Complete index** | [INDEX.md](./INDEX.md) |

---

**Last Updated**: January 2025

