/**
 * Next.js Server Actions Utilities
 * 
 * Server Actions allow you to run server-side code directly from client components.
 * They're perfect for form submissions, mutations, and server-side operations.
 * 
 * @see https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations
 */

'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';

/**
 * Get authentication status from cookies (server-side)
 */
export async function getServerAuthStatus() {
  const cookieStore = await cookies();
  const hasAuthCookie = cookieStore.has('stack-access-token') || cookieStore.has('stack_refresh_token');
  return hasAuthCookie;
}

/**
 * Require authentication for server actions
 * Throws error if not authenticated
 */
export async function requireAuthForAction() {
  const isAuth = await getServerAuthStatus();
  if (!isAuth) {
    throw new Error('Unauthorized: Authentication required');
  }
}

/**
 * Contact form submission server action
 * Handles contact form submissions with validation and error handling
 */
export async function submitContactForm(formData: FormData) {
  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const subject = formData.get('subject') as string;
  const message = formData.get('message') as string;

  // Validation
  if (!name || !email || !message) {
    return {
      success: false,
      error: 'Name, email, and message are required',
    };
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return {
      success: false,
      error: 'Invalid email address',
    };
  }

  try {
    // Call your API endpoint
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || process.env.VITE_API_URL || 'http://localhost:3000';
    const response = await fetch(`${apiUrl}/api/v1/contact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name,
        email,
        subject: subject || 'Contact Form Submission',
        message,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to submit contact form');
    }

    // Revalidate any relevant paths if needed
    // revalidatePath('/support');

    return {
      success: true,
      message: 'Thank you for your message. We will get back to you soon!',
    };
  } catch (error: any) {
    console.error('Contact form submission error:', error);
    return {
      success: false,
      error: error.message || 'Failed to submit form. Please try again.',
    };
  }
}

/**
 * Update user profile server action
 * Updates user profile information with authentication requirement
 */
export async function updateUserProfile(formData: FormData) {
  // Require authentication
  await requireAuthForAction();

  const username = formData.get('username') as string;
  const fullName = formData.get('fullName') as string;

  // Validation
  if (!username) {
    return {
      success: false,
      error: 'Username is required',
    };
  }

  try {
    // Call your API endpoint
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || process.env.VITE_API_URL || 'http://localhost:3000';
    const response = await fetch(`${apiUrl}/api/v1/user/profile`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        // Cookies are automatically included in server actions
      },
      credentials: 'include', // Include cookies for authentication
      body: JSON.stringify({
        username,
        fullName,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to update profile');
    }

    // Revalidate user-related paths
    revalidatePath('/profile');
    revalidatePath('/');

    return {
      success: true,
      message: 'Profile updated successfully',
    };
  } catch (error: any) {
    console.error('Profile update error:', error);
    return {
      success: false,
      error: error.message || 'Failed to update profile. Please try again.',
    };
  }
}

/**
 * Claim daily credits server action
 * Claims the daily free credits for the authenticated user
 */
export async function claimDailyCredits() {
  await requireAuthForAction();

  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || process.env.VITE_API_URL || 'http://localhost:3000';
    const response = await fetch(`${apiUrl}/api/v1/credits/claim`, {
      method: 'POST',
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Failed to claim credits' }));
      throw new Error(error.error || 'Failed to claim credits');
    }

    const result = await response.json();
    revalidatePath('/credits');
    revalidatePath('/');

    return {
      success: true,
      message: result.message || 'Credits claimed successfully',
      balance: result.data?.balance,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Failed to claim credits. Please try again.',
    };
  }
}

/**
 * Create checkout session server action
 * Creates a new checkout session for purchasing designs
 */
export async function createCheckoutSession(formData: FormData) {
  await requireAuthForAction();

  const designSetId = formData.get('designSetId') as string;
  const quantity = formData.get('quantity') as string;

  if (!designSetId) {
    return {
      success: false,
      error: 'Design set ID is required',
    };
  }

  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || process.env.VITE_API_URL || 'http://localhost:3000';
    const response = await fetch(`${apiUrl}/api/v1/checkout/sessions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        designSetId,
        quantity: quantity ? parseInt(quantity, 10) : 1,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Failed to create checkout session' }));
      throw new Error(error.error || 'Failed to create checkout session');
    }

    const result = await response.json();
    revalidatePath('/checkout');
    revalidatePath('/cart');

    return {
      success: true,
      session: result.data,
      message: 'Checkout session created successfully',
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Failed to create checkout session. Please try again.',
    };
  }
}

/**
 * Cancel order server action
 * Cancels an existing order
 */
export async function cancelOrder(orderId: string) {
  await requireAuthForAction();

  if (!orderId) {
    return {
      success: false,
      error: 'Order ID is required',
    };
  }

  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || process.env.VITE_API_URL || 'http://localhost:3000';
    const response = await fetch(`${apiUrl}/api/v1/orders/${orderId}/cancel`, {
      method: 'POST',
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Failed to cancel order' }));
      throw new Error(error.error || 'Failed to cancel order');
    }

    const result = await response.json();
    revalidatePath('/orders');
    revalidatePath(`/orders/${orderId}`);

    return {
      success: true,
      message: result.message || 'Order cancelled successfully',
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Failed to cancel order. Please try again.',
    };
  }
}

/**
 * Update listing status server action
 * Updates the status of a marketplace listing
 */
export async function updateListingStatus(formData: FormData) {
  await requireAuthForAction();

  const listingId = formData.get('listingId') as string;
  const status = formData.get('status') as string;

  if (!listingId || !status) {
    return {
      success: false,
      error: 'Listing ID and status are required',
    };
  }

  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || process.env.VITE_API_URL || 'http://localhost:3000';
    const response = await fetch(`${apiUrl}/api/v1/creators/listings/${listingId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Failed to update listing' }));
      throw new Error(error.error || 'Failed to update listing');
    }

    const result = await response.json();
    revalidatePath('/marketplace');
    revalidatePath('/seller');

    return {
      success: true,
      message: result.message || 'Listing updated successfully',
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Failed to update listing. Please try again.',
    };
  }
}

/**
 * Delete design server action
 * Deletes a user's design
 */
export async function deleteDesign(designId: string) {
  await requireAuthForAction();

  if (!designId) {
    return {
      success: false,
      error: 'Design ID is required',
    };
  }

  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || process.env.VITE_API_URL || 'http://localhost:3000';
    const response = await fetch(`${apiUrl}/api/v1/designs/my/${designId}`, {
      method: 'DELETE',
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Failed to delete design' }));
      throw new Error(error.error || 'Failed to delete design');
    }

    revalidatePath('/gallery');
    revalidatePath('/designer');

    return {
      success: true,
      message: 'Design deleted successfully',
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Failed to delete design. Please try again.',
    };
  }
}

