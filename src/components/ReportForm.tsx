'use client';

import { useState, type FormEvent } from 'react';
import { supabaseBrowser } from '@/lib/supabaseBrowser';

export function ReportForm({ about, targetId }: { about: 'review' | 'company' | 'record' | 'other'; targetId: number | null }) {
  const [state, setState] = useState<'ready' | 'busy' | 'sent'>('ready');
  const [error, setError] = useState('');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const message = String(form.get('message')).trim();
    if (message.length < 10) {
      setError('Tell us a little more, in at least 10 characters.');
      return;
    }
    setError('');
    setState('busy');
    const { error: failed } = await supabaseBrowser().from('reports').insert({
      about, target_id: targetId, message, contact_email: String(form.get('email')).trim() || null,
    });
    if (failed) {
      setState('ready');
      setError(failed.code === 'P0001' ? failed.message : 'Your report was not sent. Check your connection and try again.');
      return;
    }
    setState('sent');
  };

  if (state === 'sent') {
    return <p role="status" className="text-lg font-semibold">Report sent. A moderator will read it.</p>;
  }
  return (
    <form onSubmit={submit} className="max-w-xl space-y-6">
      <div>
        <label htmlFor="message" className="label">What is wrong?</label>
        <textarea id="message" name="message" rows={6} maxLength={4000} required className="field" />
      </div>
      <div>
        <label htmlFor="email" className="label">Your email (optional)</label>
        <input id="email" name="email" type="email" maxLength={255} className="field" />
        <p className="hint mt-1">Only moderators see it, in case they need to ask you something.</p>
      </div>
      {error && <p role="alert" className="font-semibold text-alert">{error}</p>}
      <button type="submit" disabled={state === 'busy'} className="btn">{state === 'busy' ? 'Sending' : 'Send report'}</button>
    </form>
  );
}
