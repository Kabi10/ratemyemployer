import type { Metadata } from 'next';
import Link from 'next/link';
import { OtherSites } from '@/components/OtherSites';
import { Pager } from '@/components/Pager';
import { Rating } from '@/components/Rating';
import { normalizeEmployerName } from '@/lib/publicRecords';
import { supabaseServer } from '@/lib/supabaseServer';
import { pageNumber, plural, searchPattern } from '@/lib/utils';

export const metadata: Metadata = { title: 'Companies' };
const SIZE = 25;

interface Props { searchParams: Promise<{ q?: string; sort?: string; page?: string }> }

export default async function CompaniesPage(props: Props) {
  const searchParams = await props.searchParams;
  const q = (searchParams.q ?? '').trim().slice(0, 80);
  const page = pageNumber(searchParams.page);
  const sort = searchParams.sort === 'highest' || searchParams.sort === 'lowest' ? searchParams.sort : undefined;
  const supabase = await supabaseServer();

  let query = supabase.from('companies').select('id, name, industry, location, average_rating, total_reviews');
  if (q) query = query.ilike('name', searchPattern(q));
  if (sort) query = query.gt('total_reviews', 0).order('average_rating', { ascending: sort === 'lowest' });
  else query = query.order('total_reviews', { ascending: false, nullsFirst: false });
  const from = (page - 1) * SIZE;

  const name = normalizeEmployerName(q);
  const [companies, records] = await Promise.all([
    query.order('name').order('id').range(from, from + SIZE),
    name && page === 1
      ? supabase.from('public_records').select('id', { count: 'exact', head: true }).ilike('employer_name', searchPattern(q))
      : null,
  ]);
  if (companies.error) throw new Error(companies.error.message);
  const rows = companies.data.slice(0, SIZE);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1>Companies</h1>
        <Link href="/companies/new" className="btn">Add a company</Link>
      </div>
      <form className="mt-6 flex flex-wrap items-end gap-3">
        <div className="min-w-[12rem] flex-1">
          <label htmlFor="q" className="label">Company name</label>
          <input id="q" name="q" type="search" defaultValue={q} className="field" />
        </div>
        <div>
          <label htmlFor="sort" className="label">Show first</label>
          <select id="sort" name="sort" defaultValue={sort ?? ''} className="field">
            <option value="">Most reviewed</option>
            <option value="highest">Highest rated</option>
            <option value="lowest">Lowest rated</option>
          </select>
        </div>
        <button className="btn">Search</button>
      </form>

      {records?.count ? (
        <p className="notice mt-6">
          <Link href={`/records?q=${encodeURIComponent(q)}`} className="link font-semibold">
            {plural(records.count, 'government penalty', 'government penalties')} for employers with “{q}” in the name
          </Link>
        </p>
      ) : null}

      {rows.length ? (
        <ul className="rows mt-6">
          {rows.map((company) => (
            <li key={company.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4">
              <div>
                <Link href={`/companies/${company.id}`} className="text-lg font-bold hover:underline">{company.name}</Link>
                <p className="hint">{[company.industry, company.location].filter(Boolean).join(', ')}</p>
              </div>
              {company.total_reviews ? (
                <p className="flex items-center gap-3">
                  <Rating value={Number(company.average_rating)} />
                  <span>{Number(company.average_rating).toFixed(1)} from {plural(company.total_reviews, 'review')}</span>
                </p>
              ) : <p className="hint">No reviews yet</p>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 text-lg">
          {q ? <>No company called “{q}” yet. <Link href={`/companies/new?name=${encodeURIComponent(q)}`} className="link">Add it and write the first review</Link>.</>
            : sort ? 'No company has a rating yet.' : 'No companies yet.'}
        </p>
      )}
      {q && page === 1 && <OtherSites name={q} />}
      <Pager path="/companies" params={{ q, sort }} page={page} hasNext={companies.data.length > SIZE} />
    </>
  );
}
