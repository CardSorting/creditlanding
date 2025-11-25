'use client';

import { useState, useEffect } from 'react';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { addBookmark, removeBookmark, isBookmarked } from '../utils/knowledgeBase';

interface BookmarkButtonProps {
  article: {
    id: string;
    title: string;
    slug: string;
    category: string;
  };
  className?: string;
  variant?: 'icon' | 'button';
}

export function BookmarkButton({ article, className = '', variant = 'icon' }: BookmarkButtonProps) {
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    setBookmarked(isBookmarked(article.id));
  }, [article.id]);

  const handleToggle = () => {
    if (bookmarked) {
      removeBookmark(article.id);
      setBookmarked(false);
    } else {
      addBookmark(article);
      setBookmarked(true);
    }
  };

  if (variant === 'button') {
    return (
      <button
        onClick={handleToggle}
        className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
          bookmarked
            ? 'bg-amber-500/20 text-amber-200 border-2 border-amber-400/40'
            : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 hover:border-white/20'
        } ${className}`}
        aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark article'}
      >
        {bookmarked ? (
          <>
            <BookmarkCheck className="h-4 w-4" />
            <span>Saved</span>
          </>
        ) : (
          <>
            <Bookmark className="h-4 w-4" />
            <span>Save</span>
          </>
        )}
      </button>
    );
  }

  return (
    <button
      onClick={handleToggle}
      className={`p-2 rounded-lg transition ${
        bookmarked
          ? 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
          : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
      } ${className}`}
      aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark article'}
    >
      {bookmarked ? (
        <BookmarkCheck className="h-5 w-5" />
      ) : (
        <Bookmark className="h-5 w-5" />
      )}
    </button>
  );
}

