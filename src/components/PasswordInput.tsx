import React, { useState } from 'react';
import { PasswordStrength } from '../utils/validation';

interface PasswordInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  autoComplete?: string;
  showStrength?: boolean;
  strength?: PasswordStrength;
  error?: string;
}

export const PasswordInput: React.FC<PasswordInputProps> = ({
  id,
  label,
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  autoComplete,
  showStrength = false,
  strength,
  error,
}) => {
  const [showPassword, setShowPassword] = useState(false);

  const getStrengthColor = () => {
    if (!strength) return 'transparent';
    switch (strength.strength) {
      case 'weak':
        return '#ef4444';
      case 'fair':
        return '#f59e0b';
      case 'good':
        return '#3b82f6';
      case 'strong':
        return '#10b981';
      case 'very-strong':
        return '#059669';
      default:
        return 'transparent';
    }
  };

  const getStrengthLabel = () => {
    if (!strength) return '';
    switch (strength.strength) {
      case 'weak':
        return 'Weak';
      case 'fair':
        return 'Fair';
      case 'good':
        return 'Good';
      case 'strong':
        return 'Strong';
      case 'very-strong':
        return 'Very Strong';
      default:
        return '';
    }
  };

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-normal text-text mb-1.5">{label}</label>
      <div className="relative">
        <input
          id={id}
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full px-3 py-2 pr-10 rounded-md bg-bg border text-text placeholder:text-muted/60 focus:outline-none focus:ring-1 focus:ring-accent transition-all text-sm ${
            error 
              ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' 
              : 'border-border focus:border-accent'
          }`}
        />
        <button
          type="button"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-text transition-colors focus:outline-none rounded"
          onClick={() => setShowPassword(!showPassword)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          tabIndex={-1}
        >
          {showPassword ? (
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
              <path
                d="M2.5 2.5L17.5 17.5M8.75 8.75C8.336 9.164 8.125 9.75 8.125 10C8.125 10.69 8.685 11.25 9.375 11.25C9.625 11.25 10.211 11.039 10.625 10.625M15.625 15.625C14.25 16.625 12.375 17.5 10 17.5C4.375 17.5 1.25 10 1.25 10C2.125 7.5 3.75 5.625 5.625 4.375L15.625 15.625ZM8.75 8.75L5.625 5.625C4.25 6.625 2.875 8 1.875 10C1.875 10 4.375 17.5 10 17.5C11.375 17.5 12.75 17.125 13.75 16.625L10.625 13.5C10.211 13.914 9.625 14.125 9.375 14.125C8.685 14.125 8.125 13.565 8.125 12.875C8.125 12.625 8.336 12.039 8.75 11.625L8.75 8.75ZM12.5 7.5C13.19 7.5 13.75 8.06 13.75 8.75L15.625 6.875C14.25 5.875 12.375 5 10 5C4.375 5 1.25 12.5 1.25 12.5C2.125 15 3.75 16.875 5.625 18.125L7.5 16.25C6.625 15.75 6.25 15 6.25 14.125C6.25 12.345 7.72 10.875 9.5 10.875C10.375 10.875 11.125 11.25 11.625 12.125L12.5 7.5Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
              <path
                d="M10 3.75C4.375 3.75 1.25 10 1.25 10C1.25 10 4.375 16.25 10 16.25C15.625 16.25 18.75 10 18.75 10C18.75 10 15.625 3.75 10 3.75ZM10 13.75C8.275 13.75 6.875 12.35 6.875 10.625C6.875 8.9 8.275 7.5 10 7.5C11.725 7.5 13.125 8.9 13.125 10.625C13.125 12.35 11.725 13.75 10 13.75Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>
      </div>
      {showStrength && strength && value && (
        <div className="mt-2 space-y-1.5">
          <div className="h-1 w-full bg-surface-strong rounded-full overflow-hidden">
            <div
              className="h-full transition-all duration-300 rounded-full"
              style={{
                width: `${(strength.score / 4) * 100}%`,
                backgroundColor: getStrengthColor(),
              }}
            />
          </div>
          <div className="flex items-center justify-between text-xs">
            <span
              className="font-medium"
              style={{ color: getStrengthColor() }}
            >
              {getStrengthLabel()}
            </span>
            {strength.feedback.length > 0 && (
              <span className="text-muted">
                {strength.feedback[0]}
              </span>
            )}
          </div>
        </div>
      )}
      {error && (
        <div id={`${id}-error`} className="mt-1 text-red-400 text-xs" role="alert">
          {error}
        </div>
      )}
    </div>
  );
};

