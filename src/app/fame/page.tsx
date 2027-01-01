import type { Metadata } from 'next';
import { RatedWall } from '@/components/Wall';
import { supabaseServer } from '@/lib/supabaseServer';
import { ratedWall, WALL_MIN_REVIEWS } from '@/lib/walls';

export const metadata: Metadata = { title: 'Wall of Fame', description: 'The employers rated highest by people who worked there.' };

export default async function FamePage() {
  const companies = await ratedWall(await supabaseServer(), 'fame');
  return (
    <>
      <header className="glass p-6 sm:p-10">
        <h1 className="gradient-text pb-1 text-4xl font-extrabold sm:text-6xl">Wall of Fame</h1>
        <p className="mt-3 max-w-prose text-lg">
          The employers rated highest by people who worked there: 4 stars or more, from at least {WALL_MIN_REVIEWS} reviews.
        </p>
      </header>
      <RatedWall companies={companies} wall="fame" />
    </>
  );
}
