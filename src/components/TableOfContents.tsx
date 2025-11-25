'use client';

import { useEffect, useState } from 'react';
import { Hash } from 'lucide-react';

interface Heading {
  id: string;
  text: string;
  level: number;
}

interface TableOfContentsProps {
  content: string;
  className?: string;
}

/**
 * Auto-generates table of contents from markdown headings
 */
export function TableOfContents({ content, className = '' }: TableOfContentsProps) {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    const lines = content.split('\n');
    const foundHeadings: Heading[] = [];

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('# ')) {
        foundHeadings.push({
          id: slugify(trimmed.substring(2)),
          text: trimmed.substring(2),
          level: 1,
        });
      } else if (trimmed.startsWith('## ')) {
        foundHeadings.push({
          id: slugify(trimmed.substring(3)),
          text: trimmed.substring(3),
          level: 2,
        });
      } else if (trimmed.startsWith('### ')) {
        foundHeadings.push({
          id: slugify(trimmed.substring(4)),
          text: trimmed.substring(4),
          level: 3,
        });
      }
    });

    setHeadings(foundHeadings);
  }, [content]);

  useEffect(() => {
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-20% 0px -70% 0px',
        threshold: 0,
      }
    );

    headings.forEach((heading) => {
      const element = document.getElementById(heading.id);
      if (element) {
        observer.observe(element);
      }
    });

    return () => {
      headings.forEach((heading) => {
        const element = document.getElementById(heading.id);
        if (element) {
          observer.unobserve(element);
        }
      });
    };
  }, [headings]);

  if (headings.length === 0) return null;

  const scrollToHeading = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 100;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  };

  return (
    <nav
      className={`toc ${className}`}
      aria-label="Table of contents"
    >
      <div className="flex items-center gap-2.5 mb-6 pb-4 border-b border-white/10">
        <div className="rounded-lg bg-indigo-500/20 p-1.5 border border-indigo-400/30">
          <Hash className="h-4 w-4 text-indigo-300" />
        </div>
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">Contents</h3>
      </div>
      <ul className="space-y-1.5">
        {headings.map((heading) => (
          <li key={heading.id}>
            <button
              onClick={() => scrollToHeading(heading.id)}
              className={`group w-full text-left text-sm transition-all rounded-lg px-3 py-2 -ml-3 ${
                activeId === heading.id
                  ? 'text-indigo-200 font-semibold bg-indigo-500/20 border-l-2 border-indigo-400'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
              style={{ paddingLeft: `${(heading.level - 1) * 0.75 + 0.75}rem` }}
            >
              <span className="flex items-center gap-2">
                {heading.level === 1 && (
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    activeId === heading.id ? 'bg-indigo-400' : 'bg-slate-500 group-hover:bg-slate-400'
                  } transition-colors`}></span>
                )}
                {heading.text}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

