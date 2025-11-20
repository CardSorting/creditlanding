interface SearchHighlightProps {
  text: string;
  query: string;
  className?: string;
}

/**
 * Highlights search query terms in text
 */
export function SearchHighlight({ text, query, className = '' }: SearchHighlightProps) {
  if (!query.trim()) {
    return <span className={className}>{text}</span>;
  }

  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .filter((term) => term.length > 0);

  if (terms.length === 0) {
    return <span className={className}>{text}</span>;
  }

  // Create regex pattern that matches any of the search terms
  const pattern = new RegExp(`(${terms.map((term) => escapeRegex(term)).join('|')})`, 'gi');
  const parts: (string | JSX.Element)[] = [];
  let lastIndex = 0;
  let match;

  while ((match = pattern.exec(text)) !== null) {
    // Add text before match
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }

    // Add highlighted match
    parts.push(
      <mark
        key={`highlight-${match.index}`}
        className="bg-indigo-500/30 text-indigo-100 rounded px-1 font-medium"
      >
        {match[0]}
      </mark>
    );

    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return <span className={className}>{parts.length > 0 ? parts : text}</span>;
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

