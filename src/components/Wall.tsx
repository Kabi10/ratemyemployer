import Link from 'next/link';
import { Rating } from './Rating';
import { plural } from '@/lib/utils';
import { WALL_MIN_REVIEWS, type ratedWall } from '@/lib/walls';

const BADGE = {
  fame: 'bg-gradient-to-br from-amber-300 to-amber-500 text-gray-900',
  shame: 'bg-gradient-to-br from-red-600 to-rose-700 text-white',
};

export function Rank({ place, wall }: { place: number; wall: 'fame' | 'shame' }) {
  return (
    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold shadow-md ${BADGE[wall]}`}>
      <span className="sr-only">Number </span>{place}
    </span>
  );
}

export function RatedWall({ companies, wall }: { companies: Awaited<ReturnType<typeof ratedWall>>; wall: 'fame' | 'shame' }) {
  if (!companies.length) {
    return (
      <div className="card mt-4 p-6">
        <p className="text-lg font-semibold">Nobody is here yet</p>
        <p className="mt-1 max-w-prose">A company needs at least {WALL_MIN_REVIEWS} published reviews to appear. Yours could be one of them.</p>
        <Link href="/companies" className="btn mt-4">Review an employer</Link>
      </div>
    );
  }
  return (
    <ol className="mt-4 grid gap-4 md:grid-cols-2">
      {companies.map((company, index) => (
        <li key={company.id} className="card flex gap-4 p-5">
          <Rank place={index + 1} wall={wall} />
          <div className="min-w-0">
            <Link href={`/companies/${company.id}`} className="break-words text-lg font-bold hover:underline">{company.name}</Link>
            <p className="hint">{[company.industry, company.location].filter(Boolean).join(', ')}</p>
            <p className="mt-2 flex flex-wrap items-center gap-x-3">
              <Rating value={Number(company.average_rating)} />
              <span>{Number(company.average_rating).toFixed(1)} from {plural(company.total_reviews ?? 0, 'review')}</span>
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
