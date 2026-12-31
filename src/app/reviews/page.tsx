import type { Metadata } from 'next';
import Link from 'next/link';
import { Pager } from '@/components/Pager';
import { ReviewItem } from '@/components/ReviewItem';
import { REVIEW_COLUMNS, type PublicReview } from '@/lib/reviews';
import { supabaseServer } from '@/lib/supabaseServer';
import { pageNumber } from '@/lib/utils';

export const metadata: Metadata = { title: 'Reviews' };
const SIZE = 20;

export default async function ReviewsPage(props: { searchParams: Promise<{ page?: string }> }) {
  const searchParams = await props.searchParams;
  const page = pageNumber(searchParams.page);
  const from = (page - 1) * SIZE;
  const supabase = await supabaseServer();
  const { data, error } = await supabase.from('reviews').select(`${REVIEW_COLUMNS}, company:companies(id, name)`)
    .eq('status', 'approved').order('created_at', { ascending: false }).range(from, from + SIZE);
  if (error) throw new Error(error.message);
  const reviews = data as unknown as (PublicReview & { company: { id: number; name: string } })[];
  return (
    <>
      <h1>Reviews</h1>
      {reviews.length ? (
        <div className="rows mt-6">
          {reviews.slice(0, SIZE).map((review) => <ReviewItem key={review.id} review={review} company={review.company} />)}
        </div>
      ) : (
        <p className="mt-6 text-lg">
          No reviews to show. <Link href="/companies" className="link">Find a company and write one</Link>.
        </p>
      )}
      <Pager path="/reviews" params={{}} page={page} hasNext={reviews.length > SIZE} />
    </>
  );
}
