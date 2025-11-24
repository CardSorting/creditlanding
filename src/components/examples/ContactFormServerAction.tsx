/**
 * Example: Contact Form using Next.js Server Actions
 * 
 * This demonstrates how to use Server Actions for form submissions
 * instead of client-side API calls.
 * 
 * @see src/lib/server-actions.ts for the server action implementation
 */

'use client';

import { useState, useTransition } from 'react';
import { submitContactForm } from '@/lib/server-actions';

export function ContactFormServerAction() {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ success: boolean; message?: string; error?: string } | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);

    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const response = await submitContactForm(formData);
      setResult(response);

      if (response.success) {
        // Reset form on success
        event.currentTarget.reset();
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-white mb-1">
          Name
        </label>
        <input
          type="text"
          id="name"
          name="name"
          required
          className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-white mb-1">
          Email
        </label>
        <input
          type="email"
          id="email"
          name="email"
          required
          className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label htmlFor="subject" className="block text-sm font-medium text-white mb-1">
          Subject (optional)
        </label>
        <input
          type="text"
          id="subject"
          name="subject"
          className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label htmlFor="message" className="block text-sm font-medium text-white mb-1">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {result && (
        <div
          className={`p-4 rounded-lg ${
            result.success
              ? 'bg-green-900/50 border border-green-700 text-green-100'
              : 'bg-red-900/50 border border-red-700 text-red-100'
          }`}
        >
          {result.success ? result.message : result.error}
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg font-semibold transition-colors text-white"
      >
        {isPending ? 'Submitting...' : 'Submit'}
      </button>
    </form>
  );
}

