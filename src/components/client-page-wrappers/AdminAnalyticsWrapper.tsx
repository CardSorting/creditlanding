'use client';

import dynamic from 'next/dynamic';

const AdminAnalytics = dynamic(() => import('@/components/pages/AdminAnalytics'), {
  ssr: false,
});

export default function AdminAnalyticsWrapper() {
  return <AdminAnalytics />;
}

