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

