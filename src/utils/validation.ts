/**
 * Validation utilities for authentication forms
 */

export interface ValidationResult {
  valid: boolean;
  message?: string;
}

/**
 * Validate email format
 */
export const validateEmail = (email: string): ValidationResult => {
  if (!email) {
    return { valid: false, message: 'Email is required' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, message: 'Please enter a valid email address' };
  }

  return { valid: true };
};

/**
 * Validate password strength
 */
export interface PasswordStrength {
  score: number; // 0-4
  feedback: string[];
  strength: 'weak' | 'fair' | 'good' | 'strong' | 'very-strong';
}

export const validatePassword = (password: string): PasswordStrength => {
  const feedback: string[] = [];
  let score = 0;

  if (password.length === 0) {
    return {
      score: 0,
      feedback: [],
      strength: 'weak',
    };
  }

  // Length checks
  if (password.length >= 8) {
    score += 1;
  } else {
    feedback.push('At least 8 characters');
  }

  if (password.length >= 12) {
    score += 1;
  }

  // Character variety checks
  if (/[a-z]/.test(password)) {
    score += 0.5;
  } else {
    feedback.push('Add lowercase letters');
  }

  if (/[A-Z]/.test(password)) {
    score += 0.5;
  } else {
    feedback.push('Add uppercase letters');
  }

  if (/[0-9]/.test(password)) {
    score += 0.5;
  } else {
    feedback.push('Add numbers');
  }

  if (/[^a-zA-Z0-9]/.test(password)) {
    score += 0.5;
  } else {
    feedback.push('Add special characters');
  }

  // Determine strength level
  const strengthLevels: PasswordStrength['strength'][] = [
    'weak',
    'fair',
    'good',
    'strong',
    'very-strong',
  ];

  const strengthIndex = Math.min(Math.floor(score), 4);
  const strength = strengthLevels[strengthIndex];

  return {
    score: Math.min(score, 4),
    feedback: feedback.length > 0 ? feedback : [],
    strength,
  };
};

/**
 * Validate username
 */
export const validateUsername = (username: string): ValidationResult => {
  if (!username) {
    return { valid: false, message: 'Username is required' };
  }

  if (username.length < 3) {
    return { valid: false, message: 'Username must be at least 3 characters' };
  }

  if (username.length > 20) {
    return { valid: false, message: 'Username must be less than 20 characters' };
  }

  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return {
      valid: false,
      message: 'Username can only contain letters, numbers, and underscores',
    };
  }

  return { valid: true };
};

/**
 * Validate full name
 */
export const validateFullName = (fullName: string): ValidationResult => {
  if (!fullName) {
    return { valid: false, message: 'Full name is required' };
  }

  if (fullName.length < 2) {
    return { valid: false, message: 'Full name must be at least 2 characters' };
  }

  if (fullName.length > 50) {
    return { valid: false, message: 'Full name must be less than 50 characters' };
  }

  if (!/^[a-zA-Z\s'-]+$/.test(fullName)) {
    return {
      valid: false,
      message: 'Full name can only contain letters, spaces, hyphens, and apostrophes',
    };
  }

  return { valid: true };
};

/**
 * Check if passwords match
 */
export const validatePasswordMatch = (
  password: string,
  confirmPassword: string
): ValidationResult => {
  if (!confirmPassword) {
    return { valid: false, message: 'Please confirm your password' };
  }

  if (password !== confirmPassword) {
    return { valid: false, message: 'Passwords do not match' };
  }

  return { valid: true };
};

