import Link from 'next/link';
import { RecordItem } from '@/components/RecordItem';
import { ReviewItem } from '@/components/ReviewItem';
import { PUBLIC_RECORD_COLUMNS, type PublicRecord } from '@/lib/publicRecords';
import { REVIEW_COLUMNS, type PublicReview } from '@/lib/reviews';
import { supabaseServer } from '@/lib/supabaseServer';
import { plural } from '@/lib/utils';

export default async function HomePage() {
  const supabase = await supabaseServer();
  const [reviews, records] = await Promise.all([
    supabase.from('reviews').select(`${REVIEW_COLUMNS}, company:companies(id, name)`)
      .eq('status', 'approved').order('created_at', { ascending: false }).limit(3),
    supabase.from('public_records').select(PUBLIC_RECORD_COLUMNS, { count: 'exact' })
      .order('decision_date', { ascending: false, nullsFirst: false }).limit(4),
  ]);
  const latest = (reviews.data ?? []) as unknown as (PublicReview & { company: { id: number; name: string } })[];

  return (
    <>
      <section className="pb-12">
        <h1 className="max-w-2xl text-4xl sm:text-5xl">Check an employer before you say yes</h1>
        <p className="mt-4 max-w-prose text-lg">
          Search reviews from people who worked there, and {records.count ? plural(records.count, 'penalty', 'penalties') : 'penalties'} published by the Canadian and BC governments.
        </p>
        <form action="/companies" className="mt-6 flex max-w-xl flex-wrap gap-3">
          <label htmlFor="q" className="sr-only">Company name</label>
          <input id="q" name="q" type="search" required placeholder="Company name" className="field min-w-[12rem] flex-1" />
          <button className="btn-hivis">Search</button>
        </form>
      </section>

      <div className="grid gap-12 lg:grid-cols-2">
        <section>
          <h2 className="mb-3">Latest reviews</h2>
          {latest.length ? (
            <div className="rows">{latest.map((review) => <ReviewItem key={review.id} review={review} company={review.company} />)}</div>
          ) : (
            <p className="border-y border-line py-6">
              There are no reviews here yet. <Link href="/companies/new" className="link">Write the first one</Link>.
            </p>
          )}
        </section>
        <section>
          <h2 className="mb-3">Latest government penalties</h2>
          <div className="rows">{((records.data ?? []) as PublicRecord[]).map((record) => <RecordItem key={record.id} record={record} />)}</div>
          <p className="mt-4"><Link href="/records" className="link">See all penalties</Link></p>
        </section>
      </div>
    </>
  );
}
