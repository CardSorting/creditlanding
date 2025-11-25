'use client';

import { useState, useEffect } from 'react';
import { ThumbsUp, ThumbsDown, MessageSquare, Check } from 'lucide-react';
import { submitFeedback, getArticleFeedback, ArticleFeedback } from '../utils/knowledgeBase';

interface ArticleFeedbackProps {
  articleId: string;
  className?: string;
}

export function ArticleFeedbackComponent({ articleId, className = '' }: ArticleFeedbackProps) {
  const [feedback, setFeedback] = useState<ArticleFeedback | null>(null);
  const [showComment, setShowComment] = useState(false);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const existingFeedback = getArticleFeedback(articleId);
    if (existingFeedback) {
      setFeedback(existingFeedback);
      setSubmitted(true);
    }
  }, [articleId]);

  const handleFeedback = (helpful: boolean) => {
    if (submitted && feedback?.helpful === helpful) {
      // Allow changing feedback
      const newFeedback = { ...feedback, helpful };
      setFeedback(newFeedback);
      submitFeedback(articleId, helpful, comment || undefined);
    } else {
      setFeedback({ articleId, helpful, timestamp: new Date().toISOString() });
      submitFeedback(articleId, helpful);
      setSubmitted(true);
      if (helpful === false) {
        setShowComment(true);
      }
    }
  };

  const handleSubmitComment = () => {
    if (feedback) {
      submitFeedback(articleId, feedback.helpful, comment);
      setShowComment(false);
    }
  };

  if (submitted && feedback?.helpful !== false) {
    return (
      <div className={`rounded-xl border-2 border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 p-6 ${className}`}>
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-emerald-500/20 p-2 border border-emerald-400/30">
            <Check className="h-5 w-5 text-emerald-300" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Thank you for your feedback!</p>
            <p className="text-xs text-slate-400 mt-0.5">Your input helps us improve our articles.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-xl border border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02] p-6 ${className}`}>
      <div className="flex items-center gap-2 mb-4">
        <MessageSquare className="h-4 w-4 text-slate-400" />
        <h3 className="text-sm font-semibold text-white">Was this article helpful?</h3>
      </div>
      
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={() => handleFeedback(true)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
            feedback?.helpful === true
              ? 'bg-emerald-500/20 text-emerald-200 border-2 border-emerald-400/40'
              : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 hover:border-white/20'
          }`}
        >
          <ThumbsUp className="h-4 w-4" />
          <span className="text-sm font-medium">Yes</span>
        </button>
        
        <button
          onClick={() => handleFeedback(false)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
            feedback?.helpful === false
              ? 'bg-red-500/20 text-red-200 border-2 border-red-400/40'
              : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 hover:border-white/20'
          }`}
        >
          <ThumbsDown className="h-4 w-4" />
          <span className="text-sm font-medium">No</span>
        </button>
      </div>

      {showComment && (
        <div className="mt-4 pt-4 border-t border-white/10">
          <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">
            What can we improve? (Optional)
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell us what we can do better..."
            className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-indigo-400 focus:bg-slate-900/60 focus:outline-none focus:ring-2 focus:ring-indigo-400/40 transition resize-none"
            rows={3}
          />
          <div className="flex items-center justify-end gap-2 mt-3">
            <button
              onClick={() => {
                setShowComment(false);
                setComment('');
              }}
              className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmitComment}
              className="px-4 py-2 rounded-lg bg-indigo-500/20 text-indigo-200 text-sm font-semibold ring-1 ring-indigo-400/30 hover:bg-indigo-500/30 transition"
            >
              Submit
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

