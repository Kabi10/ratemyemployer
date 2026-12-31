import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ActionButton } from '@/components/ActionButton';
import { ReviewItem } from '@/components/ReviewItem';
import { REVIEW_COLUMNS, type PublicReview } from '@/lib/reviews';
import { currentUser } from '@/lib/supabaseServer';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'Moderate', robots: { index: false } };
const TARGET: Record<string, (id: number) => string> = {
  review: (id) => `/reviews/${id}`,
  company: (id) => `/companies/${id}`,
};

export default async function ModeratePage() {
  const { supabase, isModerator } = await currentUser();
  if (!isModerator) notFound();
  const [pending, reports, published] = await Promise.all([
    supabase.from('reviews').select(`${REVIEW_COLUMNS}, company:companies(id, name)`).eq('status', 'pending').order('created_at').limit(50),
    supabase.from('reports').select('id, about, target_id, message, contact_email, created_at').eq('status', 'open').order('created_at').limit(50),
    supabase.from('reviews').select(`${REVIEW_COLUMNS}, company:companies(id, name)`).eq('status', 'approved').order('created_at', { ascending: false }).limit(20),
  ]);
  type Row = PublicReview & { company: { id: number; name: string } };
  const waiting = (pending.data ?? []) as unknown as Row[];
  const live = (published.data ?? []) as unknown as Row[];
  return (
    <>
      <h1>Moderate</h1>
      <section className="mt-8">
        <h2>Reviews waiting ({waiting.length})</h2>
        <div className="rows mt-3">
          {waiting.map((review) => (
            <div key={review.id} className="pb-6">
              <ReviewItem review={review} company={review.company} full />
              <div className="flex flex-wrap gap-3">
                <ActionButton action={{ kind: 'approve', reviewId: review.id }} label="Publish" />
                <ActionButton action={{ kind: 'reject', reviewId: review.id }} label="Reject" plain />
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-12">
        <h2>Open reports ({reports.data?.length ?? 0})</h2>
        <ul className="rows mt-3">
          {reports.data?.map((report) => (
            <li key={report.id} className="py-5">
              <p className="hint">
                {formatDate(report.created_at)}, about {report.target_id && TARGET[report.about]
                  ? <Link className="link" href={TARGET[report.about](report.target_id)}>{report.about} {report.target_id}</Link>
                  : `${report.about} ${report.target_id ?? ''}`}
                {report.contact_email && `. Reply to ${report.contact_email}`}
              </p>
              <p className="my-3 max-w-prose whitespace-pre-line break-words">{report.message}</p>
              <ActionButton action={{ kind: 'close', reportId: report.id }} label="Mark as handled" plain />
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-12">
        <h2>Latest published</h2>
        <div className="rows mt-3">
          {live.map((review) => (
            <div key={review.id} className="pb-6">
              <ReviewItem review={review} company={review.company} />
              <ActionButton action={{ kind: 'reject', reviewId: review.id }} label="Take down" plain />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
