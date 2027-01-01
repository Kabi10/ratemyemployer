import { PUBLIC_RECORD_COLUMNS, type PublicRecord } from './publicRecords';
import type { supabaseServer } from './supabaseServer';

type Client = Awaited<ReturnType<typeof supabaseServer>>;

/** One angry or glowing review is not enough to put a company on a wall. */
export const WALL_MIN_REVIEWS = 3;
const SIZE = 20;

export async function ratedWall(supabase: Client, wall: 'fame' | 'shame') {
  const query = supabase.from('companies').select('id, name, industry, location, average_rating, total_reviews')
    .gte('total_reviews', WALL_MIN_REVIEWS);
  const { data, error } = await (wall === 'fame' ? query.gte('average_rating', 4) : query.lte('average_rating', 2.5))
    .order('average_rating', { ascending: wall === 'shame' })
    .order('total_reviews', { ascending: false }).order('id').limit(SIZE);
  if (error) throw new Error(error.message);
  return data;
}

/** "$429,000 and a 2-year ban" becomes 429000. */
export const fineAmount = (penalty: string | null): number =>
  Number(penalty?.match(/^\$([\d,]+)/)?.[1].replace(/,/g, '') ?? 0);

/**
 * The largest fines in BC, or in the rest of Canada. They are stored as text, so this reads every
 * fine above a floor ($10,000 in BC, $100,000 elsewhere) and sorts them here.
 */
export async function largestFines(supabase: Client, area: 'bc' | 'elsewhere', count: number): Promise<PublicRecord[]> {
  const query = supabase.from('public_records').select(PUBLIC_RECORD_COLUMNS);
  const large = 'penalty.like."$___,___%",penalty.like."$%,___,___%"';
  const { data, error } = await (area === 'bc'
    ? query.like('address', '%, BC').or(`penalty.like."$__,___%",${large}`)
    : query.or('address.is.null,address.not.like."%, BC"').or(large)).limit(1000);
  if (error) throw new Error(error.message);
  return (data as PublicRecord[]).sort((a, b) => fineAmount(b.penalty) - fineAmount(a.penalty) || a.id - b.id).slice(0, count);
}
