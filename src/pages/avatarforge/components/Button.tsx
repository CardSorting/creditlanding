import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'magical';
  isLoading?: boolean;
  icon?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  isLoading = false, 
  icon,
  className = '',
  disabled,
  size = 'md',
  ...props 
}) => {
  const sizeStyles = {
    sm: "px-4 py-2 text-xs",
    md: "px-6 py-3 text-sm",
    lg: "px-8 py-4 text-base"
  };

  const baseStyles = `inline-flex items-center justify-center font-bold rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden active:scale-95 ${sizeStyles[size]}`;
  
  const variants = {
    primary: `
      bg-gray-900 text-white 
      shadow-lg shadow-gray-900/20
      hover:shadow-xl hover:shadow-gray-900/30
      hover:-translate-y-0.5 
      border border-gray-800
      group
    `,
    secondary: `
      bg-white text-gray-900 
      border border-gray-200 
      shadow-sm hover:shadow-md 
      hover:border-gray-300 
      hover:bg-gray-50
    `,
    outline: `
      bg-transparent text-gray-600 
      border border-gray-300 
      hover:bg-gray-50 
      hover:text-gray-900
    `,
    ghost: `
      bg-transparent text-gray-600
      hover:bg-gray-100
      hover:text-gray-900
      border border-transparent
      shadow-none
    `,
    magical: `
      bg-gray-900 text-white
      shadow-xl shadow-primary-500/30
      border border-transparent
      hover:scale-105
      group
    `
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {(variant === 'primary' || variant === 'magical') && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
          <div className="w-[200%] h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] skew-x-12" />
        </div>
      )}
      
      {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
      {!isLoading && icon && <span className="mr-2 relative z-10 transition-transform group-hover:translate-x-1">{icon}</span>}
      <span className="relative z-10">{children}</span>
    </button>
  );
};

