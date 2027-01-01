# Rate My Employer

A website where people review places they have worked, anonymously, and check whether the government has penalized an employer.

- **Reviews** are written on the site. A moderator reads each one before it appears. The site never shows who wrote it.
- **Wall of Shame** (`/shame`) lists the largest government fines and the lowest rated employers. **Wall of Fame** (`/fame`) lists the highest rated. A company needs three published reviews to be ranked by rating.
- **Government penalties** are copied from the official list of [employers who broke Canada's temporary foreign worker rules](https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada/employers-non-compliant.html), about 1,600 entries. [BC Employment Standards decisions](https://services.labour.gov.bc.ca/EmployerViolations) are included too (see Permission below).

Reviews are not copied from other review sites. Their terms do not allow it, and nobody could check them.

Built with Next.js, Supabase and Tailwind CSS.

## Run it locally

You need Node.js 20.9 or newer and Docker.

```bash
npm install
npx supabase start          # starts a local database and applies supabase/migrations
cp .env.example .env.local  # paste the keys that the previous command printed
npm run import:records      # copies the federal list
npm run dev                 # http://localhost:3000
```

To make yourself a moderator, sign up, then run this in the SQL editor and sign in again:

```sql
update auth.users
set raw_app_meta_data = raw_app_meta_data || '{"role": "moderator"}'
where email = 'you@example.com';
```

Moderators get a Moderate link in the header.

## Checks

```bash
npm run lint
npm run type-check
npm test
npm run build
npm run test:access   # who may read and change what; needs the local database
```

## Government penalties

Run `npm run import:records` again to update the lists. Entries that are no longer published are removed. If a source returns far fewer entries than before, the script stops and changes nothing. Add `-- --dry-run` to see what it would do.

**Permission.** Canada allows [non-commercial copying](https://www.canada.ca/en/transparency/terms.html) with credit. Ask first if the site will earn money. British Columbia requires [written permission](https://www2.gov.bc.ca/gov/content/home/copyright) for any copying, so its list is imported separately with `-- --only=bc_esb`. The site owner chose to include it; permission has not been requested yet.

Only the town is kept from each address, because some owners work from home. Company pages match penalties by name, so they warn that an entry may belong to another business.

## Put it online

1. Create a Supabase project, then run `npx supabase link` and `npx supabase db push`.
2. In Supabase, under Authentication, set the site URL and allow `https://your-domain/auth/callback`.
3. Set the first two values from `.env.example` in Vercel.
4. Run the import with the project's own keys in `.env.local`.

## License

[MIT](LICENSE)
