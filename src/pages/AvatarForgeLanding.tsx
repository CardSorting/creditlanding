import { useNavigate } from 'react-router-dom';
import { LandingStep } from '../components/avatarforge/LandingStep';
import { PageLayout } from '../components/PageLayout';

export default function AvatarForgeLanding() {
  const navigate = useNavigate();

  const handleStart = () => {
    navigate('/avatarforge/create');
  };

  return (
    <PageLayout>
      <LandingStep onStart={handleStart} />
    </PageLayout>
  );
}

