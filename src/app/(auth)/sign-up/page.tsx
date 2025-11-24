import type { Metadata } from 'next';
import SignUpPage from '../../../pages/SignUpPage';
import { pageMetadata } from '@/lib/metadata';

export const metadata: Metadata = {
  ...pageMetadata.signUp,
};

export default function SignUpPageRoute() {
  return <SignUpPage />;
}

