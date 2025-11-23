# Research Documentation - Glossary

> **Terminology and key concepts** used throughout the avatar-to-drop system documentation.

---

## 🎯 Core Concepts

### Avatar
A styled image generated from a user's uploaded photo, transformed using an art style (cyberpunk, watercolor, etc.).

**Related Docs:**
- [Avatar System Integration](./technical/AVATAR_SYSTEM_INTEGRATION.md)
- [Style Documentation](./styles/README.md)

### Drop
An NFT-style collection of unique avatar tokens that users can purchase. Each drop contains a limited number of pre-generated tokens with unique trait combinations.

**Related Docs:**
- [Drop Creation User Flow](./user-journey/DROP_CREATION_USER_FLOW.md)
- [Drop Trait Integration Guide](./technical/DROP_TRAIT_INTEGRATION_GUIDE.md)

### Trait
A specific characteristic or feature applied to an avatar (e.g., "Neon Eyes", "Cyberpunk Background", "Tech Armor"). Traits are organized into categories: background, eyes, expressions, clothing, accessories, and special effects.

**Related Docs:**
- [Base Traits](./styles/BASE_TRAITS.md)
- [Automated Drop Trait Generation](./technical/AUTOMATED_DROP_TRAIT_GENERATION.md)

### Trait Combination
A unique set of traits (one from each category) that defines a specific avatar variant. Each token in a drop has a unique trait combination.

**Related Docs:**
- [Automated Drop Trait Generation](./technical/AUTOMATED_DROP_TRAIT_GENERATION.md)
- [Drop Rarity & Curation System](./technical/DROP_RARITY_CURATION_SYSTEM.md)

---

## 🎨 Style System

### Art Style
A visual aesthetic applied to avatars (e.g., cyberpunk, watercolor, pixel art). Each style has its own trait library and visual characteristics.

**Available Styles:**
- Cyberpunk, Watercolor, Pixel Art, Anime, Oil Painting, 3D Render, Pencil Sketch, Pop Art

**Related Docs:**
- [Style Documentation](./styles/README.md)
- [Avatar System Integration](./technical/AVATAR_SYSTEM_INTEGRATION.md)

### Style Factory
A design pattern that provides style-specific trait prompts and generation logic. Each art style has its own factory implementation.

**Related Docs:**
- [Style Factory Pattern](./styles/STYLE_FACTORY_PATTERN.md)
- [Style Factory Implementation](./styles/STYLE_FACTORY_IMPLEMENTATION.md)

### Trait Category
A classification of traits (background, eyes, expressions, clothing, accessories, special effects). Each category contains multiple trait options specific to an art style.

**Related Docs:**
- [Base Traits](./styles/BASE_TRAITS.md)
- Individual style directories

---

## 💰 Economics

### Credit
The internal currency used to purchase drop creation and token generation.

**Costs:**
- Base drop creation: 100 credits
- Per token generation: 5 credits

**Related Docs:**
- [Quick Reference](./QUICK_REFERENCE.md)
- [Drop Creation User Flow](./user-journey/DROP_CREATION_USER_FLOW.md)

### Token
A single item in a drop collection. Each token has a unique trait combination and is pre-generated before the drop goes live.

**Related Docs:**
- [Drop Creation User Flow](./user-journey/DROP_CREATION_USER_FLOW.md)
- [Automated Drop Trait Generation](./technical/AUTOMATED_DROP_TRAIT_GENERATION.md)

---

## 🎲 Rarity System

### Rarity Tier
A classification level indicating how rare a trait combination is:
- **Common** (50-60%): Most common combinations
- **Uncommon** (20-30%): Less common variations
- **Rare** (5-15%): Rare combinations
- **Epic** (1-5%): Very rare combinations
- **Legendary** (<1%): Extremely rare, unique combinations

**Related Docs:**
- [Drop Rarity & Curation System](./technical/DROP_RARITY_CURATION_SYSTEM.md)
- [Quick Reference](./QUICK_REFERENCE.md)

### Rarity Score
A numerical value calculated based on the rarity of individual traits in a combination. Higher scores indicate rarer combinations.

**Related Docs:**
- [Drop Rarity & Curation System](./technical/DROP_RARITY_CURATION_SYSTEM.md)
- [Automated Drop Trait Generation](./technical/AUTOMATED_DROP_TRAIT_GENERATION.md)

### Rarity Distribution
The mathematical curve that determines how many tokens fall into each rarity tier. Ensures proper distribution across common to legendary tiers.

**Related Docs:**
- [Drop Rarity & Curation System](./technical/DROP_RARITY_CURATION_SYSTEM.md)
- [Automated Drop Trait Generation](./technical/AUTOMATED_DROP_TRAIT_GENERATION.md)

---

## 🔧 Technical Terms

### Nano Banana Pro
An AI model (via Replicate API) used to edit styled avatars and apply traits. Takes a base avatar and trait prompts to generate variant avatars.

**Related Docs:**
- [Nano Banana Pro Trait System](./technical/NANO_BANANA_PRO_TRAIT_SYSTEM.md)
- [Automated Drop Trait Generation](./technical/AUTOMATED_DROP_TRAIT_GENERATION.md)

### Trait Prompt
A text description used with Nano Banana Pro to apply a specific trait to an avatar. Style-specific and category-specific.

**Related Docs:**
- [Base Traits](./styles/BASE_TRAITS.md)
- Individual style trait files

### Curation
The process of validating, checking quality, and approving a drop collection before it goes live. Ensures uniqueness, proper rarity distribution, and quality.

**Related Docs:**
- [Drop Rarity & Curation System](./technical/DROP_RARITY_CURATION_SYSTEM.md)
- [Automated Drop Trait Generation](./technical/AUTOMATED_DROP_TRAIT_GENERATION.md)

### Drop Status
The current state of a drop:
- **pending**: Drop created, awaiting generation
- **generating**: Traits and avatars being generated
- **completed**: Generation finished
- **upcoming**: Scheduled for future launch
- **live**: Available for purchase
- **sold-out**: All tokens purchased

**Related Docs:**
- [Drop Trait Integration Guide](./technical/DROP_TRAIT_INTEGRATION_GUIDE.md)
- [Drop Creation User Flow](./user-journey/DROP_CREATION_USER_FLOW.md)

---

## 👤 User Journey Terms

### Upsell
The process of presenting the drop creation option to users after they generate a styled avatar. Triggered by satisfaction signals.

**Related Docs:**
- [Drop Creation User Flow](./user-journey/DROP_CREATION_USER_FLOW.md)
- [User Journey Summary](./user-journey/USER_JOURNEY_SUMMARY.md)

### Satisfaction Signal
User behavior indicators that suggest interest in creating a drop (view time, regenerations, saves, shares).

**Related Docs:**
- [Drop Creation User Flow](./user-journey/DROP_CREATION_USER_FLOW.md)

### Pre-Generated Token
A token that is created before the drop goes live, ensuring each purchase receives a unique, pre-validated avatar.

**Related Docs:**
- [Automated Drop Trait Generation](./technical/AUTOMATED_DROP_TRAIT_GENERATION.md)
- [Drop Trait Integration Guide](./technical/DROP_TRAIT_INTEGRATION_GUIDE.md)

---

## 🔗 Related Documentation

- [Quick Reference](./QUICK_REFERENCE.md) - Metrics and costs
- [User Journey Summary](./user-journey/USER_JOURNEY_SUMMARY.md) - System overview
- [INDEX.md](./INDEX.md) - Complete document index
- [NAVIGATION.md](./NAVIGATION.md) - Navigation guide

---

**Last Updated**: January 2025

