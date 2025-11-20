interface SectionHeaderProps {
  eyebrow: string;
  title: string | React.ReactNode;
  description?: string;
  className?: string;
}

export function SectionHeader({ eyebrow, title, description, className = "" }: SectionHeaderProps) {
  return (
    <div className={`text-center max-w-[900px] mx-auto mb-20 section-header ${className}`}>
      <span className="text-accent text-[13px] tracking-[0.6px] uppercase inline-flex gap-3 items-center relative font-semibold mb-5 drop-shadow-[0_2px_12px_rgba(124,231,198,0.25)] eyebrow">
        {eyebrow}
      </span>
      <h2 className="text-4xl md:text-5xl font-bold mb-4 text-center section-title">
        {typeof title === 'string' ? title : title}
      </h2>
      {description && (
        <p className="text-lg text-muted max-w-2xl mx-auto mt-5 section-description">
          {description}
        </p>
      )}
    </div>
  );
}

