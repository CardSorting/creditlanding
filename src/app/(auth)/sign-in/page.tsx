import type { Metadata } from 'next';
import SignInPage from '../../../pages/SignInPage';
import { pageMetadata } from '@/lib/metadata';

export const metadata: Metadata = {
  ...pageMetadata.signIn,
};

export default function SignInPageRoute() {
  return <SignInPage />;
}

