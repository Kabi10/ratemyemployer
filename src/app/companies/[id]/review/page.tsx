import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ReviewForm } from '@/components/ReviewForm';
import { supabaseServer } from '@/lib/supabaseServer';

export const metadata: Metadata = { title: 'Write a review' };

export default async function WriteReviewPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  if (!/^\d{1,15}$/.test(params.id)) notFound();
  const supabase = await supabaseServer();
  const { data: company } = await supabase.from('companies').select('id, name').eq('id', Number(params.id)).maybeSingle();
  if (!company) notFound();
  return (
    <>
      <h1 className="mb-8">Review {company.name}</h1>
      <ReviewForm companyId={company.id} />
    </>
  );
}
