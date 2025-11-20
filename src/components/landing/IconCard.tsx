import { ReactNode } from "react";

interface IconCardProps {
  icon: ReactNode;
  title: string;
  description: string;
  className?: string;
  number?: string;
}

export function IconCard({ icon, title, description, className = "", number }: IconCardProps) {
  return (
    <div className={`value-card ${className}`}>
      {number && (
        <div className="absolute top-5 right-5 text-sm font-bold text-accent-3 opacity-40 tracking-[1px]">
          {number}
        </div>
      )}
      <div className="value-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

