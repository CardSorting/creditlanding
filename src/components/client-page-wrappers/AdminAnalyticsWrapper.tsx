'use client';

import dynamic from 'next/dynamic';

const AdminAnalytics = dynamic(() => import('../../pages/AdminAnalytics'), {
  ssr: false,
});

export default function AdminAnalyticsWrapper() {
  return <AdminAnalytics />;
}

