'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent, type ReactNode } from 'react';
import { EMPLOYMENT_TYPES, fieldErrors, reviewSchema, type ReviewInput } from '@/lib/reviews';
import { supabaseBrowser } from '@/lib/supabaseBrowser';

interface Props {
  companyId: number;
  /** Set when editing a review that was already sent */
  reviewId?: number;
  initial?: Partial<ReviewInput>;
}

function Field({ name, label, error, children }: { name: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="label">{label}</label>
      {children}
      {error && <p id={`${name}-error`} className="mt-1 text-alert">{error}</p>}
    </div>
  );
}

export function ReviewForm({ companyId, reviewId, initial = {} }: Props) {
  const router = useRouter();
  const [rating, setRating] = useState(initial.rating ?? 0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const parsed = reviewSchema.safeParse({
      ...Object.fromEntries(form),
      rating,
      is_current_employee: form.get('is_current_employee') === 'yes',
      recommend: form.get('recommend') === 'yes',
    });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setBusy(true);
    const reviews = supabaseBrowser().from('reviews');
    const { error } = reviewId
      ? await reviews.update(parsed.data).eq('id', reviewId)
      : await reviews.insert({ ...parsed.data, company_id: companyId });
    if (error) {
      setBusy(false);
      setErrors({ form: error.code === 'P0001' ? error.message : 'Your review was not saved. Check your connection and try again.' });
      return;
    }
    router.push('/account?sent=1');
    router.refresh();
  };

  const describe = (name: string) => (errors[name] ? { 'aria-invalid': true, 'aria-describedby': `${name}-error` } : {});

  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-6">
      <fieldset>
        <legend className="label">Your rating</legend>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((value) => (
            <label
              key={value}
              className={`relative flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl border border-ink-soft text-lg font-bold has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-link ${value <= rating ? 'bg-amber-400 text-gray-900' : 'bg-surface/90'}`}
            >
              <input type="radio" name="rating" value={value} checked={rating === value} onChange={() => setRating(value)} className="absolute inset-0 cursor-pointer opacity-0" />
              {value}
            </label>
          ))}
        </div>
        <p className="hint mt-1">1 is terrible, 5 is excellent</p>
        {errors.rating && <p className="mt-1 text-alert">{errors.rating}</p>}
      </fieldset>

      <Field name="title" label="Title" error={errors.title}>
        <input id="title" name="title" defaultValue={initial.title} maxLength={100} className="field" {...describe('title')} />
      </Field>
      <Field name="position" label="Your job title" error={errors.position}>
        <input id="position" name="position" defaultValue={initial.position} maxLength={100} className="field" {...describe('position')} />
      </Field>
      <Field name="employment_status" label="Type of work" error={errors.employment_status}>
        <select id="employment_status" name="employment_status" defaultValue={initial.employment_status ?? 'Full-time'} className="field">
          {EMPLOYMENT_TYPES.map((type) => <option key={type}>{type}</option>)}
        </select>
      </Field>
      <Field name="pros" label="What was good?" error={errors.pros}>
        <textarea id="pros" name="pros" rows={4} defaultValue={initial.pros} maxLength={2000} className="field" {...describe('pros')} />
      </Field>
      <Field name="cons" label="What was bad?" error={errors.cons}>
        <textarea id="cons" name="cons" rows={4} defaultValue={initial.cons} maxLength={2000} className="field" {...describe('cons')} />
      </Field>

      <div className="space-y-2">
        <label className="flex min-h-[44px] items-center gap-3">
          <input type="checkbox" name="is_current_employee" value="yes" defaultChecked={initial.is_current_employee} className="h-5 w-5" />
          I work there now
        </label>
        <label className="flex min-h-[44px] items-center gap-3">
          <input type="checkbox" name="recommend" value="yes" defaultChecked={initial.recommend ?? false} className="h-5 w-5" />
          I would recommend working there
        </label>
      </div>

      <p className="hint">
        Your name and email are never shown. Describe what happened to you, and do not name individual people.
        A moderator reads every review before it appears.
      </p>
      {errors.form && <p role="alert" className="font-semibold text-alert">{errors.form}</p>}
      <button type="submit" disabled={busy} className="btn">
        {busy ? 'Sending' : reviewId ? 'Save changes' : 'Send review'}
      </button>
    </form>
  );
}
