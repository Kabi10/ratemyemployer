import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ReviewItem } from '@/components/ReviewItem';
import { REVIEW_COLUMNS, type PublicReview } from '@/lib/reviews';
import { supabaseServer } from '@/lib/supabaseServer';

export const metadata: Metadata = { title: 'Review' };

export default async function ReviewPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  if (!/^\d{1,15}$/.test(params.id)) notFound();
  const supabase = await supabaseServer();
  const { data } = await supabase.from('reviews').select(`${REVIEW_COLUMNS}, company:companies(id, name)`)
    .eq('id', Number(params.id)).eq('status', 'approved').maybeSingle();
  if (!data) notFound();
  const review = data as unknown as PublicReview & { company: { id: number; name: string } };
  return (
    <>
      <h1>Review of {review.company.name}</h1>
      <ReviewItem review={review} company={review.company} full />
    </>
  );
}
