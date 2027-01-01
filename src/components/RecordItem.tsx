import Link from 'next/link';
import { PUBLIC_RECORD_SOURCES, type PublicRecord } from '@/lib/publicRecords';
import { formatDate } from '@/lib/utils';

export function RecordItem({ record }: { record: PublicRecord }) {
  const source = PUBLIC_RECORD_SOURCES[record.source];
  return (
    <article className="py-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="text-lg">{record.employer_name}</h3>
        {record.penalty && <p className="font-semibold">{record.penalty}</p>}
      </div>
      <p className="hint">
        {record.legal_name && `Legal name: ${record.legal_name.replace(/\.$/, '')}. `}
        {record.address && `${record.address}. `}
        Decision dated {formatDate(record.decision_date)}.
      </p>
      {record.violations.length > 0 && (
        <ul className="mt-2 max-w-prose list-disc space-y-1 pl-5">
          {record.violations.map((violation) => <li key={violation}>{violation}</li>)}
        </ul>
      )}
      {record.source === 'ircc' && record.status && (
        <p className="mt-2 text-sm">Allowed to hire temporary foreign workers: {record.status}</p>
      )}
      <p className="mt-2 flex flex-wrap gap-x-5 text-sm">
        <a href={source.url} target="_blank" rel="noopener noreferrer" className="link">Check it at {source.short}</a>
        <Link href={`/report?about=record&id=${record.id}`} className="link">Report a mistake</Link>
      </p>
    </article>
  );
}
