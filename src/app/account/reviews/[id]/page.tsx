import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ReviewForm } from '@/components/ReviewForm';
import type { ReviewInput } from '@/lib/reviews';
import { supabaseServer } from '@/lib/supabaseServer';

export const metadata: Metadata = { title: 'Edit review' };

export default async function EditReviewPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const supabase = await supabaseServer();
  const { data } = await supabase.rpc('my_reviews');
  const review = data?.find((item) => String(item.id) === params.id);
  if (!review) notFound();
  return (
    <>
      <h1>Edit your review of {review.company_name}</h1>
      <p className="mb-8 mt-3">A moderator reads it again before the new version appears.</p>
      <ReviewForm companyId={review.company_id} reviewId={review.id} initial={review as Partial<ReviewInput>} />
    </>
  );
}
