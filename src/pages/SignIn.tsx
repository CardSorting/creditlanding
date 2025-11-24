'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';

export default function SignIn() {
  const { isAuth } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  // Redirect if already authenticated
  useEffect(() => {
    if (isAuth) {
      const from = searchParams.get('redirect') || '/';
      router.replace(from);
    } else {
      // Redirect to Stack Auth handler
      router.replace('/handler/sign-in');
    }
  }, [isAuth, router, searchParams]);

  return null;
}

