# Server Actions Expansion Guide

## Overview

This document outlines opportunities to expand Server Actions usage throughout the application, replacing API route calls where appropriate.

**Current Status**: Infrastructure ready, limited usage
**Goal**: Expand Server Actions for form submissions and mutations

---

## When to Use Server Actions

### ✅ Good Candidates for Server Actions

1. **Form Submissions**
   - Contact forms
   - User profile updates
   - Settings changes
   - Search forms

2. **Mutations (Create, Update, Delete)**
   - Creating designs/avatars
   - Updating listings
   - Deleting resources
   - Status updates

3. **User Actions**
   - Adding to cart
   - Checkout actions
   - Order updates
   - Credit transactions

### ❌ Not Ideal for Server Actions

1. **Complex Queries**
   - Keep using API routes for complex queries
   - Data fetching with filters, pagination, sorting

2. **External Integrations**
   - Third-party API calls
   - Webhook handlers
   - External service integrations

3. **Real-time Data**
   - WebSocket connections
   - Server-Sent Events
   - Real-time updates

---

## Current Server Actions

### ✅ Implemented

1. **Contact Form** (`submitContactForm`)
   - Location: `src/lib/server-actions.ts`
   - Status: ✅ Ready to use
   - Example: `src/components/examples/ContactFormServerAction.tsx`

2. **User Profile Update** (`updateUserProfile`)
   - Location: `src/lib/server-actions.ts`
   - Status: ✅ Ready to use
   - Example: Not yet implemented in UI

---

## Expansion Opportunities

### High Priority

1. **Cart Actions**
   ```typescript
   // Add to cart
   export async function addToCart(formData: FormData) {
     await requireAuthForAction();
     const designId = formData.get('designId') as string;
     const quantity = parseInt(formData.get('quantity') as string) || 1;
     
     // Call API and revalidate cart page
     // ...
   }
   
   // Remove from cart
   export async function removeFromCart(formData: FormData) {
     await requireAuthForAction();
     const itemId = formData.get('itemId') as string;
     // ...
   }
   ```

2. **Checkout Actions**
   ```typescript
   // Create checkout session
   export async function createCheckoutSession(formData: FormData) {
     await requireAuthForAction();
     const addressId = formData.get('addressId') as string;
     // ...
   }
   ```

3. **Design Actions**
   ```typescript
   // Create design
   export async function createDesign(formData: FormData) {
     await requireAuthForAction();
     const prompt = formData.get('prompt') as string;
     const style = formData.get('style') as string;
     // ...
   }
   
   // Delete design
   export async function deleteDesign(formData: FormData) {
     await requireAuthForAction();
     const designId = formData.get('designId') as string;
     // ...
   }
   ```

4. **Listing Actions**
   ```typescript
   // Update listing status
   export async function updateListingStatus(formData: FormData) {
     await requireAuthForAction();
     const listingId = formData.get('listingId') as string;
     const status = formData.get('status') as string;
     // ...
   }
   ```

### Medium Priority

5. **Order Actions**
   ```typescript
   // Cancel order
   export async function cancelOrder(formData: FormData) {
     await requireAuthForAction();
     const orderId = formData.get('orderId') as string;
     // ...
   }
   ```

6. **Address Actions**
   ```typescript
   // Create address
   export async function createAddress(formData: FormData) {
     await requireAuthForAction();
     // ...
   }
   
   // Update address
   export async function updateAddress(formData: FormData) {
     await requireAuthForAction();
     // ...
   }
   
   // Delete address
   export async function deleteAddress(formData: FormData) {
     await requireAuthForAction();
     // ...
   }
   ```

---

## Implementation Pattern

### Server Action Definition

```typescript
'use server';

import { requireAuthForAction } from '@/lib/server-actions';
import { revalidatePath } from 'next/cache';

export async function myServerAction(formData: FormData) {
  // 1. Require authentication if needed
  await requireAuthForAction();
  
  // 2. Extract and validate form data
  const field = formData.get('field') as string;
  if (!field) {
    return { success: false, error: 'Field is required' };
  }
  
  // 3. Call API endpoint
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
    const response = await fetch(`${apiUrl}/api/v1/endpoint`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ field }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to perform action');
    }
    
    // 4. Revalidate relevant paths
    revalidatePath('/relevant-path');
    
    // 5. Return success
    return {
      success: true,
      message: 'Action completed successfully',
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Failed to perform action',
    };
  }
}
```

### Client Component Usage

```typescript
'use client';

import { useTransition } from 'react';
import { myServerAction } from '@/lib/server-actions';

export function MyForm() {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ success: boolean; message?: string; error?: string } | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);

    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const response = await myServerAction(formData);
      setResult(response);

      if (response.success) {
        event.currentTarget.reset();
      }
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <button type="submit" disabled={isPending}>
        {isPending ? 'Submitting...' : 'Submit'}
      </button>
      {result && (
        <div className={result.success ? 'success' : 'error'}>
          {result.message || result.error}
        </div>
      )}
    </form>
  );
}
```

---

## Benefits of Server Actions

1. **Type Safety**
   - Type-safe form submissions
   - Compile-time error checking

2. **Automatic Cookie Handling**
   - Cookies automatically included
   - No manual cookie management

3. **Server-Side Validation**
   - Validation happens on server
   - Better security

4. **Progressive Enhancement**
   - Works without JavaScript
   - Graceful degradation

5. **Better Performance**
   - Reduced client bundle size
   - Server-side execution

6. **Revalidation**
   - Automatic cache revalidation
   - Fresh data after mutations

---

## Migration Strategy

### Phase 1: High-Value Forms
1. Cart actions (add/remove items)
2. Checkout actions
3. Design creation

### Phase 2: User Actions
4. Profile updates
5. Address management
6. Order actions

### Phase 3: Admin Actions
7. Listing management
8. Order management
9. User management

---

## Best Practices

### ✅ Do
- Use Server Actions for form submissions
- Use Server Actions for mutations
- Validate on server side
- Revalidate paths after mutations
- Handle errors gracefully
- Use `useTransition` for pending states

### ❌ Don't
- Use Server Actions for complex queries
- Use Server Actions for real-time data
- Skip server-side validation
- Forget to revalidate paths
- Expose sensitive logic to client

---

## Conclusion

Server Actions infrastructure is ready. The next step is to systematically migrate form submissions and mutations to Server Actions, starting with high-value forms like cart and checkout.

**Current Status**: Infrastructure ready ✅
**Next Steps**: Implement high-priority Server Actions

---

**Last Updated**: 2024
**Next Review**: After Server Actions implementation

