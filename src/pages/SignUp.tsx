import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  validateEmail,
  validatePassword,
  validateUsername,
  validateFullName,
  validatePasswordMatch,
} from '../utils/validation';
import { PasswordInput } from '../components/PasswordInput';

export default function SignUp() {
  const { signUp, isAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [emailError, setEmailError] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [fullNameError, setFullNameError] = useState('');
  const [passwordMatchError, setPasswordMatchError] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const emailInputRef = useRef<HTMLInputElement>(null);

  const passwordStrength = validatePassword(password);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuth) {
      const from = (location.state as any)?.from?.pathname || '/';
      navigate(from, { replace: true });
    }
  }, [isAuth, navigate, location]);

  // Focus email input on mount
  useEffect(() => {
    emailInputRef.current?.focus();
  }, []);

  // Real-time validation
  useEffect(() => {
    if (email) {
      const validation = validateEmail(email);
      setEmailError(validation.valid ? '' : validation.message || '');
    } else {
      setEmailError('');
    }
  }, [email]);

  useEffect(() => {
    if (username) {
      const validation = validateUsername(username);
      setUsernameError(validation.valid ? '' : validation.message || '');
    } else {
      setUsernameError('');
    }
  }, [username]);

  useEffect(() => {
    if (fullName) {
      const validation = validateFullName(fullName);
      setFullNameError(validation.valid ? '' : validation.message || '');
    } else {
      setFullNameError('');
    }
  }, [fullName]);

  useEffect(() => {
    if (confirmPassword) {
      const validation = validatePasswordMatch(password, confirmPassword);
      setPasswordMatchError(validation.valid ? '' : validation.message || '');
    } else {
      setPasswordMatchError('');
    }
  }, [password, confirmPassword]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validate all fields
    const emailValidation = validateEmail(email);
    const usernameValidation = validateUsername(username);
    const fullNameValidation = validateFullName(fullName);
    const passwordValidation = validatePassword(password);
    const passwordMatchValidation = validatePasswordMatch(password, confirmPassword);

    if (!emailValidation.valid) {
      setEmailError(emailValidation.message || '');
      emailInputRef.current?.focus();
      return;
    }

    if (!usernameValidation.valid) {
      setUsernameError(usernameValidation.message || '');
      return;
    }

    if (!fullNameValidation.valid) {
      setFullNameError(fullNameValidation.message || '');
      return;
    }

    if (passwordValidation.score < 2) {
      setError('Please choose a stronger password');
      return;
    }

    if (!passwordMatchValidation.valid) {
      setPasswordMatchError(passwordMatchValidation.message || '');
      return;
    }

    // Check for any validation errors
    if (emailError || usernameError || fullNameError || passwordMatchError) {
      return;
    }

    setLoading(true);

    try {
      await signUp(email, password, username, fullName);
      // Redirect to the page user came from, or home
      const from = (location.state as any)?.from?.pathname || '/';
      navigate(from, { replace: true });
    } catch (err: any) {
      // Handle specific error types
      const errorMessage = err.message || 'Failed to sign up. Please try again.';
      
      // Check for rate limiting
      if (errorMessage.toLowerCase().includes('rate limit') || 
          errorMessage.toLowerCase().includes('too many')) {
        setError('Too many sign-up attempts. Please wait a moment and try again.');
      } else if (errorMessage.toLowerCase().includes('email') && 
                 errorMessage.toLowerCase().includes('already')) {
        setError('An account with this email already exists. Please sign in instead.');
      } else if (errorMessage.toLowerCase().includes('username') && 
                 errorMessage.toLowerCase().includes('taken')) {
        setError('This username is already taken. Please choose another.');
        setUsernameError('Username is already taken');
      } else if (errorMessage.toLowerCase().includes('network') || 
                 errorMessage.toLowerCase().includes('fetch')) {
        setError('Network error. Please check your connection and try again.');
      } else {
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-bg">
      <div className="w-full max-w-sm">
        {/* Auth Card */}
        <div className="bg-surface/50 border border-border/50 rounded-lg p-8 shadow-sm">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <Link to="/" className="text-xl font-semibold text-text">
              GALX
            </Link>
          </div>

          {/* Header */}
          <div className="text-center mb-6">
            <h1 className="text-2xl font-semibold text-text mb-1">Create an account</h1>
            <p className="text-sm text-muted">Get started with GALX</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-md bg-red-500/10 border border-red-500/30 text-red-400 text-sm" role="alert">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="signup-email" className="block text-sm font-normal text-text mb-1.5">
                Email address
              </label>
              <input
                ref={emailInputRef}
                id="signup-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => {
                  if (email) {
                    const validation = validateEmail(email);
                    if (!validation.valid) {
                      setEmailError(validation.message || '');
                    }
                  }
                }}
                required
                placeholder="name@example.com"
                disabled={loading}
                autoComplete="email"
                aria-invalid={!!emailError}
                aria-describedby={emailError ? 'signup-email-error' : undefined}
                className={`w-full px-3 py-2 rounded-md bg-bg border text-text placeholder:text-muted/60 focus:outline-none focus:ring-1 focus:ring-accent transition-all text-sm ${
                  emailError 
                    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' 
                    : 'border-border focus:border-accent'
                }`}
              />
              {emailError && (
                <div id="signup-email-error" className="mt-1 text-red-400 text-xs" role="alert">
                  {emailError}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="signup-fullname" className="block text-sm font-normal text-text mb-1.5">
                Full name
              </label>
              <input
                id="signup-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                onBlur={() => {
                  if (fullName) {
                    const validation = validateFullName(fullName);
                    if (!validation.valid) {
                      setFullNameError(validation.message || '');
                    }
                  }
                }}
                required
                placeholder="John Doe"
                disabled={loading}
                autoComplete="name"
                aria-invalid={!!fullNameError}
                aria-describedby={fullNameError ? 'signup-fullname-error' : undefined}
                className={`w-full px-3 py-2 rounded-md bg-bg border text-text placeholder:text-muted/60 focus:outline-none focus:ring-1 focus:ring-accent transition-all text-sm ${
                  fullNameError 
                    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' 
                    : 'border-border focus:border-accent'
                }`}
              />
              {fullNameError && (
                <div id="signup-fullname-error" className="mt-1 text-red-400 text-xs" role="alert">
                  {fullNameError}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="signup-username" className="block text-sm font-normal text-text mb-1.5">
                Username
              </label>
              <input
                id="signup-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase())}
                onBlur={() => {
                  if (username) {
                    const validation = validateUsername(username);
                    if (!validation.valid) {
                      setUsernameError(validation.message || '');
                    }
                  }
                }}
                required
                placeholder="username"
                pattern="[a-zA-Z0-9_]+"
                disabled={loading}
                autoComplete="username"
                aria-invalid={!!usernameError}
                aria-describedby={usernameError ? 'signup-username-error' : undefined}
                className={`w-full px-3 py-2 rounded-md bg-bg border text-text placeholder:text-muted/60 focus:outline-none focus:ring-1 focus:ring-accent transition-all text-sm ${
                  usernameError 
                    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' 
                    : 'border-border focus:border-accent'
                }`}
              />
              {usernameError ? (
                <div id="signup-username-error" className="mt-1 text-red-400 text-xs" role="alert">
                  {usernameError}
                </div>
              ) : (
                <p className="mt-1 text-xs text-muted">3-20 characters, letters, numbers, and underscores only</p>
              )}
            </div>

            <PasswordInput
              id="signup-password"
              label="Password"
              value={password}
              onChange={setPassword}
              placeholder="At least 8 characters"
              required
              disabled={loading}
              autoComplete="new-password"
              showStrength={true}
              strength={passwordStrength}
            />

            <PasswordInput
              id="signup-confirm-password"
              label="Confirm password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              placeholder="Confirm your password"
              required
              disabled={loading}
              autoComplete="new-password"
              error={passwordMatchError}
            />

            <button
              type="submit"
              className="w-full px-4 py-2 rounded-md bg-accent text-bg font-medium hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
              disabled={loading || !!emailError || !!usernameError || !!fullNameError || !!passwordMatchError || passwordStrength.score < 2}
              aria-busy={loading}
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating account...
                </>
              ) : (
                'Create account'
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-6 text-center text-sm">
            <span className="text-muted">Already have an account? </span>
            <Link to="/signin" className="text-accent hover:underline transition-colors">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

