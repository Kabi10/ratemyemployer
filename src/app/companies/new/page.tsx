import type { Metadata } from 'next';
import { CompanyForm } from '@/components/CompanyForm';

export const metadata: Metadata = { title: 'Add a company' };

export default async function NewCompanyPage(props: { searchParams: Promise<{ name?: string }> }) {
  const searchParams = await props.searchParams;
  return (
    <>
      <h1 className="mb-2">Add a company</h1>
      <p className="mb-8 max-w-prose">Search the company list first, so its reviews stay in one place.</p>
      <CompanyForm initialName={(searchParams.name ?? '').slice(0, 100)} />
    </>
  );
}
