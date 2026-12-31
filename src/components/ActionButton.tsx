'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { supabaseBrowser } from '@/lib/supabaseBrowser';

type Action =
  | { kind: 'approve' | 'reject' | 'delete'; reviewId: number }
  | { kind: 'close'; reportId: number };

/** One button for each thing that can be done to a review or report. */
export function ActionButton({ action, label, plain = false }: { action: Action; label: string; plain?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async () => {
    let note: string | null = null;
    if (action.kind === 'reject') {
      note = window.prompt('Why is it rejected? The author will see this.');
      if (!note) return;
    }
    if (action.kind === 'delete' && !window.confirm('Delete this review for good?')) return;
    setBusy(true);
    setError('');
    const supabase = supabaseBrowser();
    const { data, error: failed } = action.kind === 'close'
      ? await supabase.from('reports').update({ status: 'closed' }).eq('id', action.reportId).select('id')
      : action.kind === 'delete'
        ? await supabase.from('reviews').delete().eq('id', action.reviewId).select('id')
        : await supabase.from('reviews')
          .update({ status: action.kind === 'approve' ? 'approved' : 'rejected', moderation_note: note })
          .eq('id', action.reviewId).select('id');
    setBusy(false);
    if (failed || !data?.length) setError('That did not work. Reload the page and try again.');
    else router.refresh();
  };

  return (
    <span>
      <button type="button" onClick={run} disabled={busy} className={plain ? 'btn-plain' : 'btn'}>{label}</button>
      {error && <span role="alert" className="ml-3 text-alert">{error}</span>}
    </span>
  );
}
