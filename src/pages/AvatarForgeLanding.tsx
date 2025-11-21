import { useNavigate } from 'react-router-dom';
import { LandingStep } from '../components/avatarforge/LandingStep';

export default function AvatarForgeLanding() {
  const navigate = useNavigate();

  const handleStart = () => {
    navigate('/avatarforge/create');
  };

  return <LandingStep onStart={handleStart} />;
}

