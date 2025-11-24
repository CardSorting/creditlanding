'use client';

import ArticleDetail from '../../../../pages/ArticleDetail';

export default function ArticleDetailPage({ params }: { params: { id: string } }) {
  return <ArticleDetail id={params.id} />;
}

