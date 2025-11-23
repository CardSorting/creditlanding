# Drop Creation User Flow

## 📋 Document Metadata

| Property | Value |
|----------|-------|
| **Type** | Guide / User Experience |
| **Audience** | Product Managers, Designers, Frontend Developers |
| **Reading Time** | ~20 minutes |
| **Last Updated** | January 2025 |
| **Status** | Complete |
| **Related Docs** | [User Journey Summary](./USER_JOURNEY_SUMMARY.md), [Drop Trait Integration Guide](../technical/DROP_TRAIT_INTEGRATION_GUIDE.md) |

---

## Overview

This document details the complete user-facing flow for creating drops from avatar generation through drop launch, including the upsell process and credit cost calculation.

---

## 📑 Table of Contents

- [Complete User Journey](#complete-user-journey)
  - [Step 1: Avatar Generation](#step-1-avatar-generation)
  - [Step 2: User Review & Satisfaction Detection](#step-2-user-review--satisfaction-detection)
  - [Step 3: Drop Creation Upsell Presentation](#step-3-drop-creation-upsell-presentation)
  - [Step 4: Drop Creation Upsell Page](#step-4-drop-creation-upsell-page)
  - [Step 5: User Purchases Drop Creation](#step-5-user-purchases-drop-creation)
  - [Step 6: System Curates & Automates Production](#step-6-system-curates--automates-production)
  - [Step 7: System Schedules Drop](#step-7-system-schedules-drop)
  - [Step 8: Drop Goes Live](#step-8-drop-goes-live)
  - [Step 9: Purchase & Token Assignment](#step-9-purchase--token-assignment)
- [UI/UX Components](#uiux-components)
  - [Drop Creation Upsell Modal](#drop-creation-upsell-modal)
  - [Drop Creation Page](#drop-creation-page)
  - [Generation Progress Page](#generation-progress-page)
- [Credit Cost Structure](#credit-cost-structure)
  - [Base Costs](#base-costs)
- [Benefits of This Flow](#benefits-of-this-flow)
- [See Also](#see-also)

---

## Complete User Journey

### Step 1: Avatar Generation

**User Action:**
- User uploads image
- User selects art style (cyberpunk, watercolor, etc.)
- System generates styled avatar

**System Response:**
- Displays styled avatar
- Tracks user interaction
- Monitors user satisfaction signals

```typescript
// Avatar generation
const avatar = await avatarService.generateAvatar({
  imageUrl: userUploadedImage,
  styleId: selectedStyle,
});

// Store for potential drop creation
await storeAvatarForDropCreation(userId, avatar);
```

### Step 2: User Review & Satisfaction Detection

**User Action:**
- User views styled avatar
- User may regenerate with different styles
- User shows interest (time on page, multiple views, etc.)

**System Response:**
- Detects user satisfaction signals:
  - Time spent viewing avatar
  - Number of regenerations
  - User interactions (save, share, etc.)
- Triggers drop creation upsell when appropriate

```typescript
// Satisfaction detection
interface SatisfactionSignals {
  viewTime: number;
  regenerationCount: number;
  interactions: string[]; // 'save', 'share', 'download'
  stylePreference: string;
}

function shouldShowDropUpsell(signals: SatisfactionSignals): boolean {
  return (
    signals.viewTime > 10 ||           // Viewed for 10+ seconds
    signals.regenerationCount > 2 ||    // Regenerated 2+ times
    signals.interactions.includes('save') // Saved avatar
  );
}
```

### Step 3: Drop Creation Upsell Presentation

**User Action:**
- System presents "Create a Drop Collection" option
- User sees preview of drop collection concept

**System Response:**
- Shows drop creation upsell modal/page
- Displays benefits:
  - Create unique NFT-style collection
  - Automated trait generation
  - Rarity system
  - Limited edition drops

```typescript
// Upsell component
interface DropUpsellProps {
  avatarUrl: string;
  styleId: string;
  onProceed: () => void;
  onDismiss: () => void;
}

// Example upsell content
const upsellContent = {
  headline: "Turn Your Avatar Into a Collection",
  benefits: [
    "Generate unique trait combinations automatically",
    "Create limited edition NFT-style drops",
    "Set rarity distribution for your collection",
    "Schedule drops for maximum impact",
  ],
  preview: {
    exampleTraits: ["Neon Eyes", "Cyberpunk Background", "Tech Armor"],
    rarityBreakdown: "55% Common, 25% Uncommon, 15% Rare, 4% Epic, 1% Legendary",
  },
};
```

### Step 4: Drop Creation Upsell Page

**User Action:**
- User navigates to drop creation page
- User configures drop settings:
  - Stock limit (1-10,000)
  - Drop start time
  - Collection name
  - Price per token
  - Optional: Custom rarity distribution

**System Response:**
- Displays real-time cost calculation
- Shows credit cost breakdown
- Provides preview of trait generation
- Validates user inputs

```typescript
// Drop creation page component
interface DropCreationPageProps {
  baseAvatarUrl: string;
  styleId: string;
  userId: string;
}

// Cost calculation
interface DropCostBreakdown {
  baseCost: number;           // Base drop creation: 100 credits
  generationCost: number;     // Per token generation: 5 credits
  totalTokens: number;        // Stock limit
  totalCost: number;          // baseCost + (generationCost * totalTokens)
  estimatedTime: number;      // Estimated generation time in minutes
}

function calculateDropCost(stockLimit: number): DropCostBreakdown {
  const BASE_COST = 100;
  const PER_TOKEN_COST = 5;
  const TIME_PER_TOKEN = 0.5; // seconds
  
  return {
    baseCost: BASE_COST,
    generationCost: PER_TOKEN_COST,
    totalTokens: stockLimit,
    totalCost: BASE_COST + (PER_TOKEN_COST * stockLimit),
    estimatedTime: Math.ceil((stockLimit * TIME_PER_TOKEN) / 60), // minutes
  };
}

// Example cost display
const costDisplay = {
  small: { stockLimit: 100, cost: 600, time: "1 minute" },
  medium: { stockLimit: 500, cost: 2600, time: "4 minutes" },
  large: { stockLimit: 1000, cost: 5100, time: "8 minutes" },
  xlarge: { stockLimit: 5000, cost: 25100, time: "42 minutes" },
};
```

### Step 5: User Purchases Drop Creation

**User Action:**
- User reviews cost breakdown
- User confirms drop creation
- User selects payment method (credits or card)

**System Response:**
- Validates user has sufficient credits
- Processes payment
- Creates drop listing
- Queues trait generation

```typescript
// Drop creation with payment
export const createDropWithPayment = async (
  userId: string,
  config: DropCreationConfig
): Promise<DropListing> => {
  // 1. Calculate cost
  const cost = calculateDropCost(config.stockLimit);
  
  // 2. Check user credits
  const userCredits = await getUserCredits(userId);
  if (userCredits < cost.totalCost) {
    throw new InsufficientCreditsError(
      `Insufficient credits. Need ${cost.totalCost}, have ${userCredits}`
    );
  }
  
  // 3. Process payment
  await processPayment({
    userId,
    amount: cost.totalCost,
    type: 'drop_creation',
    method: config.paymentMethod,
  });
  
  // 4. Create drop listing
  const listing = await createDropListing({
    ...config,
    userId,
    creationCost: cost.totalCost,
    status: 'pending_generation',
  });
  
  // 5. Queue trait generation
  await queueTraitGeneration(listing.id, {
    baseAvatarUrl: config.baseAvatarUrl,
    styleId: config.styleId,
    stockLimit: config.stockLimit,
    rarityDistribution: config.rarityDistribution,
  });
  
  // 6. Send confirmation
  await sendDropCreationConfirmation(userId, listing.id);
  
  return listing;
};
```

### Step 6: System Curates & Automates Production

**System Action:**
- Generates trait combinations
- Generates avatars using Nano Banana Pro
- Calculates rarity scores
- Validates uniqueness
- Performs quality checks

**User Experience:**
- User sees generation progress
- User can view generation status
- User receives notification when complete

```typescript
// Generation progress tracking
interface GenerationProgress {
  listingId: string;
  status: 'pending' | 'generating' | 'curating' | 'completed' | 'failed';
  progress: number; // 0-100
  currentStep: string;
  estimatedTimeRemaining: number;
}

// User can check progress
export const getGenerationProgress = async (
  listingId: string
): Promise<GenerationProgress> => {
  return await fetchGenerationStatus(listingId);
};
```

### Step 7: System Schedules Drop

**System Action:**
- Drop passes curation
- Drop is scheduled for start time
- Status set to "upcoming"
- Drop appears in upcoming drops

**User Experience:**
- User sees drop in "My Drops" with "Upcoming" status
- User can share drop preview
- User receives notification when drop goes live

```typescript
// Drop scheduling
await DropScheduler.scheduleDrop(listingId, {
  startTime: config.dropStartTime,
  endTime: config.dropEndTime,
  status: 'upcoming',
});

// User notification
await notifyUser(userId, {
  type: 'drop_scheduled',
  message: `Your drop "${collectionName}" is scheduled for ${startTime}`,
  dropId: listingId,
});
```

### Step 8: Drop Goes Live

**System Action:**
- Scheduled time arrives
- Status automatically changes to "live"
- Drop becomes purchasable
- Drop appears in live drops

**User Experience:**
- User receives notification
- Drop is visible to all users
- Users can purchase tokens

### Step 9: Purchase & Token Assignment

**User Action:**
- User purchases token from drop
- Payment processed

**System Response:**
- Assigns pre-generated token
- User receives unique avatar with traits
- Token added to user's collection

## UI/UX Components

### Drop Creation Upsell Modal

```typescript
// Upsell modal component
<DropCreationUpsellModal
  avatarUrl={generatedAvatar.url}
  styleId={generatedAvatar.styleId}
  onProceed={() => navigate('/drops/create')}
  onDismiss={() => dismiss()}
>
  <UpsellContent>
    <Headline>Turn Your Avatar Into a Collection</Headline>
    <Benefits>
      <Benefit>Generate unique trait combinations</Benefit>
      <Benefit>Create limited edition drops</Benefit>
      <Benefit>Set rarity distribution</Benefit>
      <Benefit>Schedule drops for maximum impact</Benefit>
    </Benefits>
    <Preview>
      <TraitExamples traits={exampleTraits} />
      <RarityBreakdown distribution={rarityDistribution} />
    </Preview>
    <CTA onClick={onProceed}>
      Create Drop Collection
    </CTA>
  </UpsellContent>
</DropCreationUpsellModal>
```

### Drop Creation Page

```typescript
// Drop creation form
<DropCreationForm
  baseAvatarUrl={avatarUrl}
  styleId={styleId}
  onSubmit={handleSubmit}
>
  <FormSection>
    <Label>Collection Name</Label>
    <Input name="collectionName" required />
  </FormSection>
  
  <FormSection>
    <Label>Stock Limit</Label>
    <Input 
      name="stockLimit" 
      type="number" 
      min={1} 
      max={10000}
      onChange={updateCostCalculation}
    />
    <HelperText>
      Number of unique tokens in your collection
    </HelperText>
  </FormSection>
  
  <FormSection>
    <Label>Price Per Token (Credits)</Label>
    <Input name="priceCredits" type="number" required />
  </FormSection>
  
  <FormSection>
    <Label>Drop Start Time</Label>
    <DateTimePicker name="dropStartTime" required />
  </FormSection>
  
  <CostBreakdown>
    <CostItem>
      <Label>Base Creation Cost</Label>
      <Value>{cost.baseCost} credits</Value>
    </CostItem>
    <CostItem>
      <Label>Generation Cost ({stockLimit} tokens)</Label>
      <Value>{cost.generationCost * stockLimit} credits</Value>
    </CostItem>
    <CostItem total>
      <Label>Total Cost</Label>
      <Value>{cost.totalCost} credits</Value>
    </CostItem>
    <CostItem>
      <Label>Estimated Generation Time</Label>
      <Value>{cost.estimatedTime} minutes</Value>
    </CostItem>
  </CostBreakdown>
  
  <PaymentSection>
    <CreditBalance balance={userCredits} />
    <PaymentMethodSelector />
    <SubmitButton 
      disabled={userCredits < cost.totalCost}
      onClick={handlePurchase}
    >
      Create Drop ({cost.totalCost} credits)
    </SubmitButton>
  </PaymentSection>
</DropCreationForm>
```

### Generation Progress Page

```typescript
// Generation progress component
<GenerationProgressPage listingId={listingId}>
  <ProgressHeader>
    <Title>Generating Your Drop Collection</Title>
    <Status status={progress.status} />
  </ProgressHeader>
  
  <ProgressBar value={progress.progress} />
  
  <ProgressSteps>
    <Step completed={progress.progress > 0}>
      Generating trait combinations
    </Step>
    <Step completed={progress.progress > 25}>
      Creating unique avatars
    </Step>
    <Step completed={progress.progress > 75}>
      Calculating rarity scores
    </Step>
    <Step completed={progress.progress > 90}>
      Quality validation
    </Step>
    <Step completed={progress.progress === 100}>
      Drop ready to schedule
    </Step>
  </ProgressSteps>
  
  <EstimatedTime>
    Estimated time remaining: {progress.estimatedTimeRemaining} minutes
  </EstimatedTime>
  
  <Actions>
    <Button onClick={() => navigate('/drops')}>
      View My Drops
    </Button>
  </Actions>
</GenerationProgressPage>
```

## Credit Cost Structure

### Base Costs

```typescript
const DROP_COST_STRUCTURE = {
  baseCreation: 100,        // Base cost to create a drop
  perTokenGeneration: 5,    // Cost per token generation
  curation: 0,              // Included in base cost
  scheduling: 0,            // Included in base cost
};

// Example calculations
const examples = {
  small: {
    stockLimit: 100,
    cost: 100 + (5 * 100) = 600 credits,
    time: "1 minute",
  },
  medium: {
    stockLimit: 500,
    cost: 100 + (5 * 500) = 2,600 credits,
    time: "4 minutes",
  },
  large: {
    stockLimit: 1000,
    cost: 100 + (5 * 1000) = 5,100 credits,
    time: "8 minutes",
  },
  xlarge: {
    stockLimit: 5000,
    cost: 100 + (5 * 5000) = 25,100 credits,
    time: "42 minutes",
  },
};
```

## Benefits of This Flow

1. **Natural Upsell**: Presented at the right moment (after user satisfaction)
2. **Transparent Pricing**: Clear cost breakdown before purchase
3. **User Control**: User configures drop settings
4. **Automated Production**: System handles complex generation
5. **Quality Assurance**: Automated curation ensures quality
6. **Scheduled Launch**: Drops go live automatically

---

## See Also

### Related User Journey Documentation
- [User Journey Summary](./USER_JOURNEY_SUMMARY.md) - Quick overview and journey map
- [Quick Reference](../QUICK_REFERENCE.md) - Credit costs and metrics

### Related Technical Documentation
- [Drop Trait Integration Guide](../technical/DROP_TRAIT_INTEGRATION_GUIDE.md) - Technical implementation details
- [Automated Drop Trait Generation](../technical/AUTOMATED_DROP_TRAIT_GENERATION.md) - Trait generation system
- [Avatar System Integration](../technical/AVATAR_SYSTEM_INTEGRATION.md) - Avatar generation integration

### Navigation Tools
- [Navigation Guide](../NAVIGATION.md) - Find documents by task
- [Document Summaries](../DOCUMENT_SUMMARIES.md) - Quick abstracts
- [Task Checklists](../TASK_CHECKLISTS.md) - Step-by-step task guides

---

## 🔗 Quick Navigation

| Need | Document |
|------|----------|
| **Previous** | [User Journey Summary](./USER_JOURNEY_SUMMARY.md) - Overview |
| **Next** | [Drop Trait Integration Guide](../technical/DROP_TRAIT_INTEGRATION_GUIDE.md) - Technical implementation |
| **Up** | [User Journey Documentation](./README.md) |
| **Index** | [Complete Index](../INDEX.md) |

---

*Last Updated: January 2025*

