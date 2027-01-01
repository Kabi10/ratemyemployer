import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { OtherSites } from '@/components/OtherSites';
import { Pager } from '@/components/Pager';
import { Rating } from '@/components/Rating';
import { RecordItem } from '@/components/RecordItem';
import { ReviewItem } from '@/components/ReviewItem';
import { matchNames, PUBLIC_RECORD_COLUMNS, type PublicRecord } from '@/lib/publicRecords';
import { REVIEW_COLUMNS, type PublicReview } from '@/lib/reviews';
import { supabaseServer } from '@/lib/supabaseServer';
import { pageNumber, plural } from '@/lib/utils';

const SIZE = 20;
interface Props { params: Promise<{ id: string }>; searchParams: Promise<{ page?: string }> }

const getCompany = cache(async (id: string) => {
  if (!/^\d{1,15}$/.test(id)) return null;
  const supabase = await supabaseServer();
  const { data } = await supabase.from('companies')
    .select('id, name, description, industry, location, website, average_rating, total_reviews, recommendation_rate')
    .eq('id', Number(id)).maybeSingle();
  return data;
});

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const company = await getCompany(params.id);
  return company ? { title: company.name, description: `Reviews and official violations for ${company.name}.` } : {};
}

export default async function CompanyPage(props: Props) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const company = await getCompany(params.id);
  if (!company) notFound();
  const supabase = await supabaseServer();
  const page = pageNumber(searchParams.page);
  const from = (page - 1) * SIZE;
  const names = matchNames([company.name]);
  const [reviews, records] = await Promise.all([
    supabase.from('reviews').select(REVIEW_COLUMNS).eq('company_id', company.id).eq('status', 'approved')
      .order('created_at', { ascending: false }).range(from, from + SIZE),
    names.length
      ? supabase.from('public_records').select(PUBLIC_RECORD_COLUMNS).overlaps('match_names', names)
        .order('decision_date', { ascending: false }).limit(50)
      : null,
  ]);
  const list = (reviews.data ?? []) as PublicReview[];
  const official = (records?.data ?? []) as PublicRecord[];
  const website = company.website && /^https?:\/\//i.test(company.website) ? company.website : null;

  return (
    <>
      <h1 className="break-words">{company.name}</h1>
      <p className="mt-2">
        {[company.industry, company.location].filter(Boolean).join(', ')}
        {website && <>{' '}<a href={website} target="_blank" rel="noopener noreferrer nofollow" className="link ml-2">Website</a></>}
      </p>
      {company.description && <p className="mt-3 max-w-prose">{company.description}</p>}

      <div className="glass mt-6 flex flex-wrap items-center gap-x-6 gap-y-4 p-5">
        {company.total_reviews ? (
          <>
            <Rating value={Number(company.average_rating)} size="lg" />
            <p>
              <strong className="text-lg">{Number(company.average_rating).toFixed(1)} out of 5</strong>, from {plural(company.total_reviews, 'review')}.
              {' '}{Math.round(Number(company.recommendation_rate))}% would recommend it.
            </p>
          </>
        ) : <p>No reviews yet. If you worked here, yours would be the first.</p>}
        <Link href={`/companies/${company.id}/review`} className="btn sm:ml-auto">Write a review</Link>
      </div>

      {official.length > 0 && (
        <section className="mt-10">
          <h2>Government penalties under this name</h2>
          <p className="mt-2 max-w-prose">
            Matched by name only, so an entry may belong to a different business with the same name. Compare the city, and check the official source.
          </p>
          <div className="rows mt-4">{official.map((record) => <RecordItem key={record.id} record={record} />)}</div>
        </section>
      )}

      <section className="mt-10">
        <h2>Reviews</h2>
        {list.length ? (
          <div className="rows mt-4">{list.slice(0, SIZE).map((review) => <ReviewItem key={review.id} review={review} />)}</div>
        ) : <p className="mt-3">None published yet.</p>}
        <Pager path={`/companies/${company.id}`} params={{}} page={page} hasNext={list.length > SIZE} />
      </section>
      <OtherSites name={company.name} />
      <p className="mt-10"><Link href={`/report?about=company&id=${company.id}`} className="link">Report a mistake on this page</Link></p>
    </>
  );
}
