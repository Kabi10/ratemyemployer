import type { Metadata } from 'next';
import { NewPasswordForm } from '@/components/AuthForms';

export const metadata: Metadata = { title: 'Choose a new password' };

export default function PasswordPage() {
  return (
    <>
      <h1 className="mb-6">Choose a new password</h1>
      <NewPasswordForm />
    </>
  );
}
