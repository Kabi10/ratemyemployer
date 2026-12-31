import Link from 'next/link';
import { Rating } from './Rating';
import { formatDate } from '@/lib/utils';
import type { PublicReview } from '@/lib/reviews';

interface Props {
  review: PublicReview;
  company?: { id: number; name: string } | null;
  full?: boolean;
}

export function ReviewItem({ review, company, full = false }: Props) {
  const work = [review.position, review.employment_status?.toLowerCase()].filter(Boolean).join(', ');
  return (
    <article className="py-6">
      {company && (
        <p className="mb-1">
          <Link href={`/companies/${company.id}`} className="link font-semibold">{company.name}</Link>
        </p>
      )}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Rating value={review.rating} />
        <h3 className="text-lg">
          {full ? review.title : <Link href={`/reviews/${review.id}`} className="hover:underline">{review.title}</Link>}
        </h3>
      </div>
      <p className="hint mt-1">
        {work && `${work}, `}{review.is_current_employee ? 'works there now' : 'used to work there'}. Posted {formatDate(review.created_at)}.
      </p>
      <dl className="mt-3 max-w-prose space-y-3 whitespace-pre-line break-words leading-relaxed">
        {review.pros && <div><dt className="font-semibold">Good</dt><dd>{review.pros}</dd></div>}
        {review.cons && <div><dt className="font-semibold">Bad</dt><dd>{review.cons}</dd></div>}
        {review.content && <div><dt className="sr-only">Details</dt><dd>{review.content}</dd></div>}
      </dl>
      <p className="mt-3 flex flex-wrap gap-x-5 text-sm">
        {review.recommend !== null && (
          <span>{review.recommend ? 'Would recommend working here' : 'Would not recommend working here'}</span>
        )}
        <Link href={`/report?about=review&id=${review.id}`} className="link">Report this review</Link>
      </p>
    </article>
  );
}
