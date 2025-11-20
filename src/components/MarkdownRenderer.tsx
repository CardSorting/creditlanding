import { useMemo } from 'react';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

/**
 * Enhanced markdown renderer with proper parsing
 * Supports headings, lists, code blocks, links, and more
 */
export function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  const parsedContent = useMemo(() => {
    const lines = content.split('\n');
    const elements: JSX.Element[] = [];
    let listType: 'ul' | 'ol' | null = null;
    let listItems: JSX.Element[] = [];
    let codeBlock: string[] = [];
    let inCodeBlock = false;
    let codeLanguage = '';

    const flushList = () => {
      if (listItems.length > 0) {
        const ListTag = listType === 'ol' ? 'ol' : 'ul';
        elements.push(
          <ListTag
            key={`list-${elements.length}`}
            className={`mb-4 space-y-2 ${listType === 'ul' ? 'list-disc list-inside' : 'list-decimal list-inside'} text-slate-300`}
          >
            {listItems}
          </ListTag>
        );
        listItems = [];
        listType = null;
      }
    };

    const flushCodeBlock = () => {
      if (codeBlock.length > 0) {
        elements.push(
          <pre
            key={`code-${elements.length}`}
            className="mb-4 rounded-lg bg-slate-800/60 p-4 overflow-x-auto border border-white/10"
          >
            <code className="text-sm text-slate-200 font-mono whitespace-pre">
              {codeBlock.join('\n')}
            </code>
          </pre>
        );
        codeBlock = [];
        inCodeBlock = false;
        codeLanguage = '';
      }
    };

    lines.forEach((line, idx) => {
      // Code blocks
      if (line.startsWith('```')) {
        if (inCodeBlock) {
          flushCodeBlock();
        } else {
          flushList();
          codeLanguage = line.substring(3).trim();
          inCodeBlock = true;
        }
        return;
      }

      if (inCodeBlock) {
        codeBlock.push(line);
        return;
      }

      flushCodeBlock();

      const trimmedLine = line.trim();

      // Headings
      if (trimmedLine.startsWith('# ')) {
        flushList();
        elements.push(
          <h1
            key={`h1-${idx}`}
            id={slugify(trimmedLine.substring(2))}
            className="text-3xl font-semibold mt-8 mb-4 text-white scroll-mt-20"
          >
            {parseInline(trimmedLine.substring(2))}
          </h1>
        );
        return;
      }

      if (trimmedLine.startsWith('## ')) {
        flushList();
        elements.push(
          <h2
            key={`h2-${idx}`}
            id={slugify(trimmedLine.substring(3))}
            className="text-2xl font-semibold mt-6 mb-3 text-white scroll-mt-20"
          >
            {parseInline(trimmedLine.substring(3))}
          </h2>
        );
        return;
      }

      if (trimmedLine.startsWith('### ')) {
        flushList();
        elements.push(
          <h3
            key={`h3-${idx}`}
            id={slugify(trimmedLine.substring(4))}
            className="text-xl font-semibold mt-4 mb-2 text-white scroll-mt-20"
          >
            {parseInline(trimmedLine.substring(4))}
          </h3>
        );
        return;
      }

      // Lists
      if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
        flushList();
        if (!listType) listType = 'ul';
        listItems.push(
          <li key={`li-${idx}`} className="ml-4">
            {parseInline(trimmedLine.substring(2))}
          </li>
        );
        return;
      }

      if (/^\d+\.\s/.test(trimmedLine)) {
        flushList();
        if (!listType) listType = 'ol';
        const match = trimmedLine.match(/^\d+\.\s(.+)$/);
        if (match) {
          listItems.push(
            <li key={`li-${idx}`} className="ml-4">
              {parseInline(match[1])}
            </li>
          );
        }
        return;
      }

      // Empty line
      if (trimmedLine === '') {
        flushList();
        return;
      }

      // Regular paragraph
      flushList();
      elements.push(
        <p key={`p-${idx}`} className="mb-4 text-slate-300 leading-relaxed">
          {parseInline(trimmedLine)}
        </p>
      );
    });

    flushList();
    flushCodeBlock();

    return elements;
  }, [content]);

  return (
    <div className={`markdown-content ${className}`}>
      {parsedContent}
    </div>
  );
}

/**
 * Parse inline markdown (bold, italic, code, links)
 */
function parseInline(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  let currentIndex = 0;

  // Pattern: **bold**, *italic*, `code`, [link](url)
  const patterns = [
    { regex: /\*\*(.+?)\*\*/g, render: (match: string) => <strong key={`strong-${currentIndex++}`} className="font-semibold text-white">{match}</strong> },
    { regex: /\*(.+?)\*/g, render: (match: string) => <em key={`em-${currentIndex++}`} className="italic">{match}</em> },
    { regex: /`([^`]+)`/g, render: (match: string) => (
      <code key={`code-${currentIndex++}`} className="rounded bg-white/10 px-2 py-1 text-sm text-indigo-300 font-mono">
        {match}
      </code>
    )},
    { regex: /\[([^\]]+)\]\(([^)]+)\)/g, render: (match: string, text: string, url: string) => (
      <a
        key={`link-${currentIndex++}`}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-indigo-400 hover:text-indigo-300 underline transition"
      >
        {text}
      </a>
    )},
  ];

  let lastIndex = 0;
  const matches: Array<{ index: number; length: number; render: () => React.ReactNode }> = [];

  patterns.forEach(({ regex, render }) => {
    let match;
    regex.lastIndex = 0;
    while ((match = regex.exec(text)) !== null) {
      matches.push({
        index: match.index,
        length: match[0].length,
        render: () => {
          if (match![0].startsWith('[')) {
            const linkMatch = match![0].match(/\[([^\]]+)\]\(([^)]+)\)/);
            return render(linkMatch![0], linkMatch![1], linkMatch![2]);
          }
          if (match![0].startsWith('**')) {
            return render(match![1]);
          }
          if (match![0].startsWith('*')) {
            return render(match![1]);
          }
          if (match![0].startsWith('`')) {
            return render(match![1]);
          }
          return render(match![1]);
        },
      });
    }
  });

  matches.sort((a, b) => a.index - b.index);

  matches.forEach((match) => {
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }
    parts.push(match.render());
    lastIndex = match.index + match.length;
  });

  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts.length > 0 ? parts : text;
}

/**
 * Convert text to URL-friendly slug
 */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

