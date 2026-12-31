'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { companySchema, fieldErrors, INDUSTRIES } from '@/lib/reviews';
import { supabaseBrowser } from '@/lib/supabaseBrowser';

export function CompanyForm({ initialName }: { initialName: string }) {
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = companySchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setBusy(true);
    const supabase = supabaseBrowser();
    const { data: session } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from('companies').insert({ ...parsed.data, created_by: session.user?.id }).select('id').single();
    if (error) {
      setBusy(false);
      setErrors({ form: 'The company was not saved. Check your connection and try again.' });
      return;
    }
    router.push(`/companies/${data.id}/review`);
  };

  const input = (name: string, label: string, value = '', hint = '') => (
    <div>
      <label htmlFor={name} className="label">{label}</label>
      <input id={name} name={name} defaultValue={value} maxLength={255} className="field" aria-invalid={Boolean(errors[name])} />
      {hint && <p className="hint mt-1">{hint}</p>}
      {errors[name] && <p className="mt-1 text-alert">{errors[name]}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-6">
      {input('name', 'Company name', initialName)}
      <div>
        <label htmlFor="industry" className="label">Industry</label>
        <select id="industry" name="industry" defaultValue="Other" className="field">
          {INDUSTRIES.map((industry) => <option key={industry}>{industry}</option>)}
        </select>
      </div>
      {input('location', 'City', '', 'For example, Burnaby, BC')}
      {input('website', 'Website (optional)')}
      {errors.form && <p role="alert" className="font-semibold text-alert">{errors.form}</p>}
      <button type="submit" disabled={busy} className="btn">{busy ? 'Saving' : 'Add and write a review'}</button>
    </form>
  );
}
