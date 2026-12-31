import Link from 'next/link';

interface Props {
  path: string;
  params: Record<string, string | undefined>;
  page: number;
  hasNext: boolean;
}

export function Pager({ path, params, page, hasNext }: Props) {
  if (page === 1 && !hasNext) return null;
  const href = (to: number) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => value && key !== 'page' && query.set(key, value));
    if (to > 1) query.set('page', String(to));
    return query.size ? `${path}?${query}` : path;
  };
  return (
    <nav aria-label="Pages" className="mt-6 flex items-center gap-4">
      {page > 1 && <Link href={href(page - 1)} className="btn-plain">Previous</Link>}
      <span>Page {page}</span>
      {hasNext && <Link href={href(page + 1)} className="btn-plain">Next</Link>}
    </nav>
  );
}
