import type { Metadata } from 'next';
import { SignInForm } from '@/components/AuthForms';
import { safePath } from '@/lib/utils';

export const metadata: Metadata = { title: 'Sign in' };

export default async function LoginPage(props: { searchParams: Promise<{ next?: string; mode?: string; expired?: string }> }) {
  const searchParams = await props.searchParams;
  return (
    <SignInForm
      next={safePath(searchParams.next)}
      initialMode={searchParams.mode === 'signup' ? 'signup' : 'signin'}
      notice={searchParams.expired ? 'That link has expired or was already used. Sign in, or ask for a new one.' : undefined}
    />
  );
}
