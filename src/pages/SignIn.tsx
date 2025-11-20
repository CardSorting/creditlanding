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
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-back">
          <Link to="/" className="auth-back-link">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M12.5 15L7.5 10L12.5 5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Back to home
          </Link>
        </div>

        <div className="auth-content">
          <div className="auth-header">
            <Link to="/" className="auth-logo">
              <div className="logo-glyph" aria-hidden="true" />
              <span>GAL-X</span>
            </Link>
            <h1>Welcome back</h1>
            <p>Sign in to your account to continue creating premium vinyl decals.</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email">Email</label>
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
                placeholder="you@example.com"
                disabled={loading}
                autoComplete="email"
                aria-invalid={!!emailError}
                aria-describedby={emailError ? 'email-error' : undefined}
                className={emailError ? 'input-error' : ''}
              />
              {emailError && (
                <div id="email-error" className="form-error" role="alert">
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

            <div className="form-options">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={loading}
                />
                <span>Remember me</span>
              </label>
              <Link to="/forgot-password" className="forgot-password-link">
                Forgot password?
              </Link>
            </div>

            {error && !emailError && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-large"
              disabled={loading || !!emailError}
              aria-busy={loading}
            >
              {loading ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              Don't have an account?{' '}
              <Link to="/signup" className="auth-link">
                Sign up
              </Link>
            </p>
          </div>
        </div>

        <div className="auth-visual">
          <div className="auth-visual-content">
            <div className="auth-card-preview">
              <div className="card-3d">
                <div className="card-glow" />
                <div className="card-chip" />
                <div className="card-details">
                  <div className="card-number">4920 •••• •••• 8291</div>
                  <div className="card-meta">
                    <span>GAL-X</span>
                    <span>EXP 09/28</span>
                  </div>
                </div>
                <div className="card-shine" />
              </div>
            </div>
            <div className="auth-visual-text">
              <h3>Join 12,000+ Creators</h3>
              <p>Design and sell premium vinyl decals for credit cards. Start earning today.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

