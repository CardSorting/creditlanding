'use client';

import { useMemo, useState } from 'react';
import { Copy, Check } from 'lucide-react';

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
        const codeContent = codeBlock.join('\n');
        elements.push(
          <CodeBlock
            key={`code-${elements.length}`}
            code={codeContent}
            language={codeLanguage}
          />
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
            className="text-3xl font-semibold mt-8 mb-4 text-white"
            style={{ scrollMarginTop: '5rem' }}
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
            className="text-2xl font-semibold mt-6 mb-3 text-white"
            style={{ scrollMarginTop: '5rem' }}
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
            className="text-xl font-semibold mt-4 mb-2 text-white"
            style={{ scrollMarginTop: '5rem' }}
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
 * Inline code component with copy button on hover
 */
function InlineCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const [showCopy, setShowCopy] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  return (
    <code
      className="group relative rounded bg-white/10 px-2 py-1 text-sm text-indigo-300 font-mono inline-block"
      onMouseEnter={() => setShowCopy(true)}
      onMouseLeave={() => {
        setShowCopy(false);
        setCopied(false);
      }}
    >
      {code}
      {showCopy && (
        <button
          onClick={handleCopy}
          className="absolute -top-6 left-1/2 -translate-x-1/2 flex items-center gap-1 px-2 py-1 rounded-md bg-slate-900 text-xs font-medium text-slate-300 hover:text-white transition-all opacity-0 group-hover:opacity-100 pointer-events-auto border border-white/10 shadow-lg backdrop-blur-sm"
          aria-label="Copy code"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" />
              <span className="text-emerald-400">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      )}
    </code>
  );
}

/**
 * Code block component with copy button
 */
function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  return (
    <div className="group relative mb-4 rounded-lg bg-slate-800/60 border border-white/10 overflow-hidden">
      {language && (
        <div className="flex items-center justify-between px-4 py-2 bg-slate-900/60 border-b border-white/10">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            {language}
          </span>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            aria-label="Copy code"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      )}
      <pre className={`${language ? 'p-4' : 'p-4'} overflow-x-auto`}>
        <code className="text-sm text-slate-200 font-mono whitespace-pre">
          {code}
        </code>
      </pre>
      {!language && (
        <button
          onClick={handleCopy}
          className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-900/80 text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-all opacity-0 group-hover:opacity-100 backdrop-blur-sm border border-white/10"
          aria-label="Copy code"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      )}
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
    { regex: /\*\*(.+?)\*\*/g, render: (content: string) => <strong key={`strong-${currentIndex++}`} className="font-semibold text-white">{content}</strong> },
    { regex: /\*(.+?)\*/g, render: (content: string) => <em key={`em-${currentIndex++}`} className="italic">{content}</em> },
    { regex: /`([^`]+)`/g, render: (content: string) => (
      <InlineCode key={`code-${currentIndex++}`} code={content} />
    )},
    { regex: /\[([^\]]+)\]\(([^)]+)\)/g, render: (_match: string, text: string, url: string) => (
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
            if (linkMatch) {
              return (render as (match: string, text: string, url: string) => React.ReactNode)(linkMatch[0], linkMatch[1], linkMatch[2]);
            }
          }
          if (match![0].startsWith('**')) {
            return (render as (content: string) => React.ReactNode)(match![1]);
          }
          if (match![0].startsWith('*') && !match![0].startsWith('**')) {
            return (render as (content: string) => React.ReactNode)(match![1]);
          }
          if (match![0].startsWith('`')) {
            return (render as (content: string) => React.ReactNode)(match![1]);
          }
          return (render as (content: string) => React.ReactNode)(match![1]);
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

