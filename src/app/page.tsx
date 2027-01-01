import Link from 'next/link';
import { ReviewItem } from '@/components/ReviewItem';
import { Rank } from '@/components/Wall';
import { REVIEW_COLUMNS, type PublicReview } from '@/lib/reviews';
import { supabaseServer } from '@/lib/supabaseServer';
import { plural } from '@/lib/utils';
import { largestFines } from '@/lib/walls';

export default async function HomePage() {
  const supabase = await supabaseServer();
  const [reviews, records, fines] = await Promise.all([
    supabase.from('reviews').select(`${REVIEW_COLUMNS}, company:companies(id, name)`)
      .eq('status', 'approved').order('created_at', { ascending: false }).limit(3),
    supabase.from('public_records').select('id', { count: 'exact', head: true }),
    largestFines(supabase, 'bc', 5),
  ]);
  const latest = (reviews.data ?? []) as unknown as (PublicReview & { company: { id: number; name: string } })[];

  return (
    <>
      <section className="rise py-8 text-center sm:py-14">
        <h1 className="text-5xl font-extrabold sm:text-7xl lg:text-8xl">
          <span className="gradient-text block pb-2">Rate My Employer</span>
          <span className="mt-2 block text-2xl font-bold text-ink-soft sm:text-4xl">Share your work experience</span>
        </h1>
        <div className="glass mx-auto mt-10 max-w-2xl p-5 text-left sm:p-8">
          <form action="/companies" className="flex flex-wrap gap-3">
            <label htmlFor="q" className="sr-only">Company name</label>
            <input id="q" name="q" type="search" required placeholder="Company name" className="field min-h-[52px] min-w-[12rem] flex-1 text-lg" />
            <button className="btn min-h-[52px]">Search</button>
          </form>
          <p className="mt-4">
            Search reviews from people who worked there, and {records.count ? plural(records.count, 'penalty', 'penalties') : 'penalties'} published by government.
          </p>
        </div>
      </section>

      <div className="grid gap-12 lg:grid-cols-2">
        <section>
          <h2 className="mb-4">Wall of Shame: largest fines in BC</h2>
          <ol className="space-y-3">
            {fines.map((record, index) => (
              <li key={record.id} className="card flex items-center gap-4 p-4">
                <Rank place={index + 1} wall="shame" />
                <div className="min-w-0">
                  <Link href={`/records?q=${encodeURIComponent(record.employer_name)}`} className="break-words font-bold hover:underline">{record.employer_name}</Link>
                  <p className="hint">{record.address}</p>
                  <p>{record.penalty}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-4"><Link href="/shame" className="link">See the Wall of Shame</Link></p>
        </section>
        <section>
          <h2 className="mb-4">Latest reviews</h2>
          {latest.length ? (
            <div className="rows">{latest.map((review) => <ReviewItem key={review.id} review={review} company={review.company} />)}</div>
          ) : (
            <div className="card p-6">
              <p className="text-lg font-semibold">There are no reviews here yet</p>
              <p className="mt-1">Yours would be the first. Your name is never shown.</p>
              <Link href="/companies" className="btn mt-4">Review an employer</Link>
            </div>
          )}
          <p className="mt-4"><Link href="/fame" className="link">See the Wall of Fame</Link></p>
        </section>
      </div>
    </>
  );
}
