import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function SignIn() {
  const { isAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // Redirect if already authenticated
  useEffect(() => {
    if (isAuth) {
      const from = (location.state as any)?.from?.pathname || '/';
      navigate(from, { replace: true });
    } else {
      // Redirect to Stack Auth handler
      navigate('/handler/sign-in', { replace: true });
    }
  }, [isAuth, navigate, location]);

  return null;
}

