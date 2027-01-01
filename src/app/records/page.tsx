import type { Metadata } from 'next';
import { Pager } from '@/components/Pager';
import { RecordItem } from '@/components/RecordItem';
import { IN_BC, PROVINCES, PUBLIC_RECORD_COLUMNS, PUBLIC_RECORD_SOURCES, type PublicRecord } from '@/lib/publicRecords';
import { supabaseServer } from '@/lib/supabaseServer';
import { formatDate, pageNumber, plural, searchPattern } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Employers penalized by the government',
  description: 'Search penalties that government has published against employers.',
};
const SIZE = 25;

export default async function RecordsPage(props: { searchParams: Promise<{ q?: string; source?: string; province?: string; page?: string }> }) {
  const searchParams = await props.searchParams;
  const q = (searchParams.q ?? '').trim().slice(0, 80);
  const source = searchParams.source === 'ircc' || searchParams.source === 'bc_esb' ? searchParams.source : undefined;
  const province = Object.hasOwn(PROVINCES, searchParams.province ?? '') ? searchParams.province : undefined;
  const page = pageNumber(searchParams.page);
  const from = (page - 1) * SIZE;
  const supabase = await supabaseServer();

  let query = supabase.from('public_records').select(PUBLIC_RECORD_COLUMNS, { count: 'exact' });
  if (source) query = query.eq('source', source);
  if (province) query = province === 'BC' ? query.or(IN_BC) : query.like('address', `%, ${province}`);
  if (q) query = query.or(`employer_name.ilike."${searchPattern(q).replace(/\\/g, '\\\\')}",legal_name.ilike."${searchPattern(q).replace(/\\/g, '\\\\')}"`);
  const [{ data, count, error }, updated, bc] = await Promise.all([
    query.order('decision_date', { ascending: false, nullsFirst: false }).order('id').range(from, from + SIZE - 1),
    supabase.from('public_records').select('imported_at').order('imported_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('public_records').select('id').eq('source', 'bc_esb').limit(1),
  ]);
  const hasBc = Boolean(bc.data?.length);
  // Asking for a page past the end is an error to the database, but just an empty page here
  if (error && error.code !== 'PGRST103') throw new Error(error.message);
  const records = (data ?? []) as PublicRecord[];

  return (
    <>
      <h1>Employers penalized by the government</h1>
      <p className="mt-3 max-w-prose">
        These are official decisions, not reviews. They come from{' '}
        <a href={PUBLIC_RECORD_SOURCES.ircc.url} className="link" target="_blank" rel="noopener noreferrer">the Government of Canada</a>, for breaking temporary foreign worker rules
        {hasBc && <>, and from <a href={PUBLIC_RECORD_SOURCES.bc_esb.url} className="link" target="_blank" rel="noopener noreferrer">BC Employment Standards</a></>}.
        {updated.data && ` Copied on ${formatDate(updated.data.imported_at)}.`}
      </p>
      <form className="mt-6 flex flex-wrap items-end gap-3">
        <div className="min-w-[12rem] flex-1">
          <label htmlFor="q" className="label">Employer name</label>
          <input id="q" name="q" type="search" defaultValue={q} className="field" />
        </div>
        <div>
          <label htmlFor="province" className="label">Province or territory</label>
          <select id="province" name="province" defaultValue={province ?? ''} className="field">
            <option value="">All of Canada</option>
            {Object.entries(PROVINCES).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
          </select>
        </div>
        {hasBc && <div>
          <label htmlFor="source" className="label">Published by</label>
          <select id="source" name="source" defaultValue={source ?? ''} className="field">
            <option value="">Both</option>
            <option value="ircc">Government of Canada</option>
            <option value="bc_esb">BC Employment Standards</option>
          </select>
        </div>}
        <button className="btn">Search</button>
      </form>
      <p className="mt-6 font-semibold" role="status">{plural(count ?? 0, 'entry', 'entries')}{q && ` with “${q}” in the name`}{province && ` in ${PROVINCES[province]}`}</p>
      {records.length > 0 && <div className="rows mt-2">{records.map((record) => <RecordItem key={record.id} record={record} />)}</div>}
      <Pager path="/records" params={{ q, source, province }} page={page} hasNext={(count ?? 0) > from + SIZE} />
    </>
  );
}
