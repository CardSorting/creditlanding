'use client';

import { useRouter } from 'next/navigation';
import { LandingStep } from '../components/avatarforge/LandingStep';
import { PageLayout } from '../components/PageLayout';

export default function AvatarForgeLanding() {
  const router = useRouter();

  const handleStart = () => {
    router.push('/avatarforge/create');
  };

  return (
    <PageLayout>
      <LandingStep onStart={handleStart} />
    </PageLayout>
  );
}

