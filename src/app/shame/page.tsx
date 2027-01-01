import type { Metadata } from 'next';
import Link from 'next/link';
import { RecordItem } from '@/components/RecordItem';
import { Rank, RatedWall } from '@/components/Wall';
import { PUBLIC_RECORD_SOURCES } from '@/lib/publicRecords';
import { supabaseServer } from '@/lib/supabaseServer';
import { largestFines, ratedWall, WALL_MIN_REVIEWS } from '@/lib/walls';

export const metadata: Metadata = {
  title: 'Wall of Shame',
  description: 'The largest government fines against employers, and the employers rated lowest by people who worked there.',
};

export default async function ShamePage() {
  const supabase = await supabaseServer();
  const [fines, companies] = await Promise.all([largestFines(supabase, 10), ratedWall(supabase, 'shame')]);
  return (
    <>
      <header className="glass p-6 sm:p-10">
        <h1 className="bg-gradient-to-r from-red-600 to-purple-600 bg-clip-text pb-1 text-4xl font-extrabold text-transparent dark:from-red-300 dark:to-purple-300 sm:text-6xl">Wall of Shame</h1>
        <p className="mt-3 max-w-prose text-lg">The employers fined most by the government, and the ones rated lowest by people who worked there.</p>
      </header>

      <section className="mt-10">
        <h2>Largest government fines</h2>
        <p className="mt-2 max-w-prose">
          Official decisions by{' '}
          <a href={PUBLIC_RECORD_SOURCES.ircc.url} className="link" target="_blank" rel="noopener noreferrer">the Government of Canada</a>, for breaking temporary foreign worker rules.
        </p>
        <ol className="mt-4 space-y-4">
          {fines.map((record, index) => (
            <li key={record.id} className="card flex flex-col px-5 pt-5 sm:flex-row sm:gap-4 sm:pt-0">
              <div className="sm:pt-5"><Rank place={index + 1} wall="shame" /></div>
              <div className="min-w-0 flex-1"><RecordItem record={record} /></div>
            </li>
          ))}
        </ol>
        <p className="mt-4"><Link href="/records" className="link">See all penalties</Link></p>
      </section>

      <section className="mt-12">
        <h2>Lowest rated by employees</h2>
        <p className="mt-2">2.5 stars or less, from at least {WALL_MIN_REVIEWS} reviews.</p>
        <RatedWall companies={companies} wall="shame" />
      </section>
    </>
  );
}
