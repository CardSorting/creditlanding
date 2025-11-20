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
            <h1>Create your account</h1>
            <p>Join GAL-X and start creating premium vinyl decals. All new accounts start as Creators.</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="signup-email">Email</label>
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
                placeholder="you@example.com"
                disabled={loading}
                autoComplete="email"
                aria-invalid={!!emailError}
                aria-describedby={emailError ? 'signup-email-error' : undefined}
                className={emailError ? 'input-error' : ''}
              />
              {emailError && (
                <div id="signup-email-error" className="form-error" role="alert">
                  {emailError}
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="signup-fullname">Full Name</label>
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
                className={fullNameError ? 'input-error' : ''}
              />
              {fullNameError && (
                <div id="signup-fullname-error" className="form-error" role="alert">
                  {fullNameError}
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="signup-username">Username</label>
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
                className={usernameError ? 'input-error' : ''}
              />
              {usernameError ? (
                <div id="signup-username-error" className="form-error" role="alert">
                  {usernameError}
                </div>
              ) : (
                <small>3-20 characters, letters, numbers, and underscores only</small>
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
              label="Confirm Password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              placeholder="Confirm your password"
              required
              disabled={loading}
              autoComplete="new-password"
              error={passwordMatchError}
            />

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-large"
              disabled={loading || !!emailError || !!usernameError || !!fullNameError || !!passwordMatchError || passwordStrength.score < 2}
              aria-busy={loading}
            >
              {loading ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  Creating account...
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              Already have an account?{' '}
              <Link to="/signin" className="auth-link">
                Sign in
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
              <h3>Start Your Journey</h3>
              <p>Join thousands of creators designing premium vinyl decals. No design experience required.</p>
              <ul className="auth-features">
                <li>✓ Unlimited designs</li>
                <li>✓ 70% royalty rate</li>
                <li>✓ Global shipping</li>
                <li>✓ Zero setup fees</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

