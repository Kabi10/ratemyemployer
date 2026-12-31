import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ActionButton } from '@/components/ActionButton';
import { Rating } from '@/components/Rating';
import { currentUser } from '@/lib/supabaseServer';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'My reviews' };
const STATUS: Record<string, string> = {
  pending: 'Waiting for a moderator',
  approved: 'Published',
  rejected: 'Not published',
};

export default async function AccountPage(props: { searchParams: Promise<{ sent?: string }> }) {
  const searchParams = await props.searchParams;
  const { supabase, user } = await currentUser();
  if (!user) redirect('/auth/login?next=/account');
  const { data: reviews, error } = await supabase.rpc('my_reviews');
  if (error) throw new Error(error.message);
  return (
    <>
      <h1>My reviews</h1>
      <p className="hint mt-2">Signed in as {user.email}. Only you can see this page.</p>
      {searchParams.sent && (
        <p role="status" className="mt-6 border-l-8 border-hivis bg-white px-4 py-3 font-semibold">
          Review sent. It will appear once a moderator has read it.
        </p>
      )}
      {reviews.length ? (
        <ul className="rows mt-6">
          {reviews.map((review) => (
            <li key={review.id} className="py-5">
              <Link href={`/companies/${review.company_id}`} className="link font-semibold">{review.company_name}</Link>
              <p className="mt-1 flex flex-wrap items-center gap-3"><Rating value={review.rating} /><strong>{review.title}</strong></p>
              <p className="hint mt-1">{STATUS[review.status] ?? review.status}. Sent {formatDate(review.created_at)}.</p>
              {review.status === 'rejected' && review.moderation_note && <p className="mt-1">Reason: {review.moderation_note}</p>}
              <div className="mt-3 flex flex-wrap gap-3">
                <Link href={`/account/reviews/${review.id}`} className="btn-plain">Edit</Link>
                <ActionButton action={{ kind: 'delete', reviewId: review.id }} label="Delete" plain />
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="mt-6 text-lg">You have not written a review yet. <Link href="/companies" className="link">Find a company</Link>.</p>}
    </>
  );
}
