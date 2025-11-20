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
      <div className="flex items-center gap-2 mb-4">
        <Hash className="h-4 w-4 text-indigo-300" />
        <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Contents</h3>
      </div>
      <ul className="space-y-2">
        {headings.map((heading) => (
          <li key={heading.id}>
            <button
              onClick={() => scrollToHeading(heading.id)}
              className={`w-full text-left text-sm transition-colors ${
                activeId === heading.id
                  ? 'text-indigo-300 font-medium'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              style={{ paddingLeft: `${(heading.level - 1) * 1}rem` }}
            >
              {heading.text}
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

