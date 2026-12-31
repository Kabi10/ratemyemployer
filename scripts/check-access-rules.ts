/* Checks the database rules against a local Supabase: npm run test:access
   It creates its own users, company and review, and removes them. */
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local', quiet: true });
const U = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const A = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
const S = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(U)) throw new Error('Run this against a local database only');

/* eslint-disable @typescript-eslint/no-explicit-any */
interface Reply {
  s: number;
  j: any;
}
const f = async (m: string, p: string, t?: string | null, b?: unknown): Promise<Reply> => {
  const r = await fetch(U + p, {
    method: m,
    headers: {
      apikey: t === S ? S : A,
      Authorization: `Bearer ${t || A}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: b ? JSON.stringify(b) : undefined,
  });
  const text = await r.text();
  try {
    return { s: r.status, j: JSON.parse(text) };
  } catch {
    return { s: r.status, j: text };
  }
};
let bad = 0;
const ok = (n: string, c: unknown, x?: unknown) => {
  if (!c) bad++;
  console.log((c ? 'ok   ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x).slice(0, 300)));
};
const sel = 'select=id,status,rating,title';
(async () => {
  const n = Date.now();
  const mk = async (e: string, meta: object, app?: object) => {
    const c = await f('POST', '/auth/v1/admin/users', S, {
      email: e,
      password: 'probe12345',
      email_confirm: true,
      user_metadata: meta,
      app_metadata: app,
    });
    const l = await f('POST', '/auth/v1/token?grant_type=password', null, { email: e, password: 'probe12345' });
    return { id: c.j.id, t: l.j.access_token };
  };
  const a = await mk(`a${n}@example.com`, { role: 'admin' }),
    b = await mk(`b${n}@example.com`, {}),
    m = await mk(`m${n}@example.com`, {}, { role: 'moderator' });
  let r = await f('POST', '/rest/v1/companies?select=id,name', a.t, {
    name: 'Probe Co ' + n,
    industry: 'Technology',
    location: 'Burnaby',
    created_by: a.id,
  });
  ok('add company', r.s === 201, r);
  const co = r.j[0] && r.j[0].id;
  r = await f('POST', '/rest/v1/companies?select=id', a.t, { name: 'x', average_rating: 5, created_by: a.id });
  ok('cannot set a company rating', r.s >= 400, r);
  const rev = {
    company_id: co,
    rating: 2,
    title: 'Honest title',
    pros: 'good people there',
    cons: 'long hours always',
    position: 'Clerk',
    employment_status: 'Full-time',
    is_current_employee: false,
    status: 'approved',
    user_id: b.id,
  };
  r = await f('POST', '/rest/v1/reviews?' + sel, a.t, { ...rev, user_id: undefined });
  ok('review saved as pending', r.s === 201 && r.j[0].status === 'pending', r);
  const id = r.j[0] && r.j[0].id;
  r = await f('POST', '/rest/v1/reviews?' + sel, a.t, rev);
  ok('second review of same company refused', r.s >= 400 && /already reviewed/.test(r.j.message), r);
  r = await f('GET', '/rest/v1/reviews?id=eq.' + id + '&' + sel);
  ok('public cannot see pending', r.s === 200 && r.j.length === 0, r);
  r = await f('PATCH', '/rest/v1/reviews?id=eq.' + id + '&' + sel, a.t, { status: 'approved' });
  ok('author cannot approve', r.j[0] && r.j[0].status === 'pending', r);
  r = await f('PATCH', '/rest/v1/reviews?id=eq.' + id + '&' + sel, b.t, { title: 'hacked' });
  ok('others cannot edit', !(r.j || []).length || r.s >= 400, r);
  r = await f('GET', '/rest/v1/reviews?status=eq.pending&' + sel, m.t);
  ok('moderator sees pending', r.s === 200 && r.j.some((x: any) => x.id === id), r);
  r = await f('GET', '/rest/v1/reviews?status=eq.pending&id=neq.' + id + '&' + sel, a.t);
  ok('fake admin sees nothing extra', r.s === 200 && r.j.length === 0, r);
  r = await f('PATCH', '/rest/v1/reviews?id=eq.' + id + '&' + sel, m.t, { status: 'approved', title: 'changed' });
  ok('moderator approves, text unchanged', r.j[0] && r.j[0].status === 'approved' && r.j[0].title === 'Honest title', r);
  r = await f('GET', '/rest/v1/reviews?id=eq.' + id + '&' + sel);
  ok('public sees approved', r.j.length === 1, r);
  r = await f('GET', '/rest/v1/reviews?id=eq.' + id + '&select=user_id');
  ok('author is hidden from the public', r.s >= 400, r);
  r = await f('GET', '/rest/v1/reviews?select=id&user_id=eq.' + a.id, b.t);
  ok('cannot search by author', r.s >= 400, r);
  r = await f('GET', '/rest/v1/companies?id=eq.' + co + '&select=average_rating,total_reviews');
  ok('company rating updated', r.j[0] && +r.j[0].average_rating === 2 && r.j[0].total_reviews === 1, r);
  r = await f('GET', '/rest/v1/moderation_history?select=action&review_id=eq.' + id, m.t);
  ok('history recorded', r.j.some && r.j.some((x: any) => x.action === 'approve'), r);
  r = await f('GET', '/rest/v1/moderation_history?select=id', a.t);
  ok('history hidden from users', r.s >= 400 || r.j.length === 0, r);
  r = await f('PATCH', '/rest/v1/reviews?id=eq.' + id + '&' + sel, a.t, { title: 'Edited title' });
  ok('edited review goes back to pending', r.j[0] && r.j[0].status === 'pending', r);
  r = await f('GET', '/rest/v1/rpc/my_reviews', a.t);
  ok('author lists own reviews', r.s === 200 && r.j.length === 1 && r.j[0].title === 'Edited title', r);
  r = await f('POST', '/rest/v1/public_records', a.t, {
    source: 'ircc',
    source_key: 'x',
    employer_name: 'x',
    match_names: ['x'],
  });
  ok('users cannot add public records', r.s >= 400, r);
  r = await f('POST', '/rest/v1/rpc/optimize_database_performance', a.t, {});
  ok('maintenance functions blocked', r.s >= 400, r);
  r = await f('DELETE', '/rest/v1/reviews?id=eq.' + id + '&select=id', a.t);
  ok('author deletes own review', r.s === 200 && r.j.length === 1, r);
  r = await f('POST', '/rest/v1/reports', null, { about: 'review', target_id: 1, message: 'Access check report' });
  const anonReturn = r.s;
  const minimal = await fetch(U + '/rest/v1/reports', {
    method: 'POST',
    headers: { apikey: A, Authorization: 'Bearer ' + A, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({ about: 'other', message: 'Access check report' }),
  });
  ok('anyone can send a report, but not read it back', minimal.status === 201 && anonReturn >= 400, [anonReturn, minimal.status]);
  r = await f('GET', '/rest/v1/reports?select=id', a.t);
  ok('users cannot read reports', r.s >= 400 || r.j.length === 0, r);
  r = await f('POST', '/rest/v1/reports', null, { about: 'other', message: 'Access check report', status: 'closed' });
  ok('reporter cannot set the status', r.s >= 400, r);
  r = await f('PATCH', '/rest/v1/reports?message=eq.Access%20check%20report&select=id,status', m.t, { status: 'closed' });
  ok('moderator closes a report', r.s === 200 && r.j.length === 1 && r.j[0].status === 'closed', r);
  await f('DELETE', '/rest/v1/reports?message=eq.Access%20check%20report&select=id', S);
  r = await f('GET', '/rest/v1/reviews?select=moderation_note', b.t);
  ok('moderation notes are hidden', r.s >= 400, r);
  await f('DELETE', '/rest/v1/companies?id=eq.' + co + '&select=id', S);
  for (const u of [a, b, m]) await f('DELETE', '/auth/v1/admin/users/' + u.id, S);
  console.log(bad ? bad + ' FAILED' : 'ALL PASSED');
  process.exitCode = bad ? 1 : 0;
})();
