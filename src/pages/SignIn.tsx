import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { validateEmail } from '../utils/validation';
import { PasswordInput } from '../components/PasswordInput';

export default function SignIn() {
  const { signIn, isAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const emailInputRef = useRef<HTMLInputElement>(null);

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

  const handleEmailChange = (value: string) => {
    setEmail(value);
    setEmailError('');
    setError('');
    
    if (value && !validateEmail(value).valid) {
      setEmailError(validateEmail(value).message || '');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setEmailError('');

    // Validate email
    const emailValidation = validateEmail(email);
    if (!emailValidation.valid) {
      setEmailError(emailValidation.message || '');
      emailInputRef.current?.focus();
      return;
    }

    if (!password) {
      setError('Password is required');
      return;
    }

    setLoading(true);

    try {
      await signIn(email, password);
      // Store remember me preference
      if (rememberMe) {
        localStorage.setItem('remember_me', 'true');
      } else {
        localStorage.removeItem('remember_me');
      }
      // Redirect to the page user came from, or home
      const from = (location.state as any)?.from?.pathname || '/';
      navigate(from, { replace: true });
    } catch (err: any) {
      // Handle specific error types
      const errorMessage = err.message || 'Failed to sign in. Please try again.';
      
      // Check for rate limiting
      if (errorMessage.toLowerCase().includes('rate limit') || 
          errorMessage.toLowerCase().includes('too many')) {
        setError('Too many sign-in attempts. Please wait a moment and try again.');
      } else if (errorMessage.toLowerCase().includes('invalid') || 
                 errorMessage.toLowerCase().includes('incorrect')) {
        setError('Invalid email or password. Please check your credentials and try again.');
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
            <h1 className="text-2xl font-semibold text-text mb-1">Sign in</h1>
            <p className="text-sm text-muted">to your account</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-md bg-red-500/10 border border-red-500/30 text-red-400 text-sm" role="alert">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-normal text-text mb-1.5">
                Email address
              </label>
              <input
                ref={emailInputRef}
                id="email"
                type="email"
                value={email}
                onChange={(e) => handleEmailChange(e.target.value)}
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
                aria-describedby={emailError ? 'email-error' : undefined}
                className={`w-full px-3 py-2 rounded-md bg-bg border text-text placeholder:text-muted/60 focus:outline-none focus:ring-1 focus:ring-accent transition-all text-sm ${
                  emailError 
                    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' 
                    : 'border-border focus:border-accent'
                }`}
              />
              {emailError && (
                <div id="email-error" className="mt-1 text-red-400 text-xs" role="alert">
                  {emailError}
                </div>
              )}
            </div>

            <PasswordInput
              id="password"
              label="Password"
              value={password}
              onChange={setPassword}
              placeholder="Enter your password"
              required
              disabled={loading}
              autoComplete="current-password"
              error={error && !emailError ? error : undefined}
            />

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={loading}
                  className="w-4 h-4 rounded border-border bg-bg text-accent focus:ring-1 focus:ring-accent cursor-pointer disabled:cursor-not-allowed"
                />
                <span className="text-muted">Remember me</span>
              </label>
              <Link to="/forgot-password" className="text-accent hover:underline transition-colors text-xs">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              className="w-full px-4 py-2 rounded-md bg-accent text-bg font-medium hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
              disabled={loading || !!emailError}
              aria-busy={loading}
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-6 text-center text-sm">
            <span className="text-muted">Don't have an account? </span>
            <Link to="/signup" className="text-accent hover:underline transition-colors">
              Sign up
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

