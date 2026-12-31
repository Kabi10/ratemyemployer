-- Lock down reviews and companies, make moderation work, and add public employer records.

-- Roles ----------------------------------------------------------------------------------
-- Users can edit their own user_metadata, so a role stored there proves nothing.
-- app_metadata can only be set with the service role key.
create or replace function public.is_moderator() returns boolean
language sql stable set search_path = '' as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') in ('admin', 'moderator')
$$;

-- An early migration let signed-in users read the sign-in table
do $$ begin
  revoke select on auth.users from authenticated, anon;
exception when insufficient_privilege or undefined_table then
  raise notice 'Could not change auth.users; check that authenticated cannot read it';
end $$;

-- Reviews --------------------------------------------------------------------------------
do $$
declare p record;
begin
  for p in select policyname, tablename from pg_policies
    where schemaname = 'public' and tablename in ('reviews', 'companies', 'moderation_history', 'error_logs', 'usage_logs')
  loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;

alter table public.reviews enable row level security;
alter table public.companies enable row level security;
alter table public.moderation_history enable row level security;
alter table public.error_logs enable row level security;
alter table public.usage_logs enable row level security;

create policy "Read approved reviews" on public.reviews for select using (status = 'approved');
create policy "Read own reviews" on public.reviews for select to authenticated using (user_id = (select auth.uid()));
create policy "Moderators read all reviews" on public.reviews for select to authenticated using (public.is_moderator());
create policy "Write own reviews" on public.reviews for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Edit own reviews" on public.reviews for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Moderators update reviews" on public.reviews for update to authenticated
  using (public.is_moderator()) with check (public.is_moderator());
create policy "Delete own reviews" on public.reviews for delete to authenticated
  using (user_id = (select auth.uid()) or public.is_moderator());

-- The author, status and moderation fields are set here, whatever the client sends.
create or replace function public.guard_review() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Scripts using the service role or a direct connection are trusted
  if auth.uid() is null then return new; end if;

  if tg_op = 'INSERT' then
    new.user_id := auth.uid();
    new.status := 'pending';
    new.moderated_at := null;
    new.moderated_by := null;
    new.moderation_note := null;
    if exists (
      select 1 from public.reviews r
      where r.company_id = new.company_id and r.user_id = auth.uid()
    ) then
      raise exception 'You have already reviewed this company. You can edit that review from your account.'
        using errcode = 'P0001';
    end if;
    if (select count(*) from public.reviews r
        where r.user_id = auth.uid() and r.created_at > now() - interval '1 day') >= 5 then
      raise exception 'You have reached the limit of 5 reviews a day. Please try again tomorrow.'
        using errcode = 'P0001';
    end if;
    return new;
  end if;

  new.user_id := old.user_id;
  new.created_at := old.created_at;
  if public.is_moderator() and old.user_id is distinct from auth.uid() then
    -- Moderators decide on a review; they do not rewrite it
    new.company_id := old.company_id;
    new.rating := old.rating;
    new.title := old.title;
    new.pros := old.pros;
    new.cons := old.cons;
    new.content := old.content;
    if new.status is distinct from old.status then
      new.moderated_at := now();
      new.moderated_by := auth.uid();
    end if;
  else
    -- An edited review has to be checked again
    new.company_id := old.company_id;
    new.status := 'pending';
    new.moderated_at := null;
    new.moderated_by := null;
    new.moderation_note := null;
  end if;
  return new;
end $$;

drop trigger if exists set_reviewer_id_on_insert on public.reviews;
drop trigger if exists guard_review on public.reviews;
create trigger guard_review before insert or update on public.reviews
  for each row execute function public.guard_review();

-- Reviews are anonymous, so the public API never returns who wrote one.
revoke select on public.reviews from anon, authenticated;
grant select (id, company_id, rating, title, pros, cons, content, position, location, salary, recommend,
  ceo_rating, employment_status, is_current_employee, status, created_at, updated_at)
  on public.reviews to anon, authenticated;

create or replace function public.my_reviews()
returns table (id bigint, company_id bigint, company_name text, rating smallint, title text, pros text, cons text,
  "position" text, employment_status text, is_current_employee boolean, recommend boolean, status text,
  moderation_note text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select r.id, r.company_id, c.name::text, r.rating, r.title::text, r.pros, r.cons, r.position::text,
    r.employment_status::text, r.is_current_employee, r.recommend, r.status::text, r.moderation_note, r.created_at
  from public.reviews r join public.companies c on c.id = r.company_id
  where r.user_id = auth.uid()
  order by r.created_at desc
$$;
revoke execute on function public.my_reviews() from public, anon;
grant execute on function public.my_reviews() to authenticated;

-- Ratings and moderation history are written by triggers, which need rights the user does not have.
alter function public.trigger_update_company_stats() security definer set search_path = public;
alter function public.recalculate_company_stats(bigint) set search_path = public;
revoke execute on function public.recalculate_company_stats(bigint) from public, anon, authenticated;
alter function public.log_review_moderation() security definer set search_path = public;

create policy "Moderators read history" on public.moderation_history for select to authenticated
  using (public.is_moderator());
create policy "Moderators read errors" on public.error_logs for select to authenticated using (public.is_moderator());
create policy "Moderators read usage" on public.usage_logs for select to authenticated using (public.is_moderator());

-- Maintenance functions ran with full rights for anyone who called them
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as sig from pg_proc p
    where p.pronamespace = 'public'::regnamespace
      and p.proname in ('optimize_database_performance', 'update_table_statistics', 'cleanup_old_usage_logs',
        'get_database_size', 'get_table_sizes', 'validate_schema')
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', f.sig);
  end loop;
end $$;
alter function public.get_comprehensive_analytics() security invoker;

-- Views run with their owner's rights by default, which skips the rules above
alter view if exists public.review_moderation_stats set (security_invoker = true);
alter view if exists public.company_rating_stats set (security_invoker = true);
alter view if exists public.recent_usage_metrics set (security_invoker = true);
revoke all on public.review_moderation_stats from anon, authenticated;

-- Companies ------------------------------------------------------------------------------
create policy "Read companies" on public.companies for select using (true);
create policy "Add companies" on public.companies for insert to authenticated
  with check (created_by = (select auth.uid()));
create policy "Moderators edit companies" on public.companies for update to authenticated
  using (public.is_moderator()) with check (public.is_moderator());
create policy "Moderators delete companies" on public.companies for delete to authenticated
  using (public.is_moderator());

-- Ratings come from approved reviews only
revoke insert, update on public.companies from anon, authenticated;
grant insert (name, description, industry, location, website, logo_url, created_by) on public.companies to authenticated;
grant update (name, description, industry, location, website, logo_url, verified) on public.companies to authenticated;

-- Public records -------------------------------------------------------------------------
create table if not exists public.public_records (
  id bigint generated always as identity primary key,
  source text not null check (source in ('ircc', 'bc_esb')),
  source_key text not null,
  employer_name text not null,
  legal_name text,
  match_names text[] not null,
  address text,
  violations text[] not null default '{}',
  penalty text,
  decision_date date,
  status text,
  imported_at timestamptz not null default now(),
  unique (source, source_key)
);
create index if not exists public_records_match_idx on public.public_records using gin (match_names);
create index if not exists public_records_date_idx on public.public_records (decision_date desc);
alter table public.public_records enable row level security;
create policy "Read public records" on public.public_records for select using (true);
revoke insert, update, delete, truncate on public.public_records from anon, authenticated;
grant select on public.public_records to anon, authenticated;
grant all on public.public_records to service_role;

-- Reports and correction requests --------------------------------------------------------
create table if not exists public.reports (
  id bigint generated always as identity primary key,
  about text not null check (about in ('review', 'company', 'record', 'other')),
  target_id bigint,
  message text not null check (char_length(message) between 10 and 4000),
  contact_email text check (char_length(contact_email) <= 255),
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now()
);
alter table public.reports enable row level security;
create policy "Anyone can report" on public.reports for insert to anon, authenticated with check (status = 'open');
create policy "Moderators read reports" on public.reports for select to authenticated using (public.is_moderator());
create policy "Moderators close reports" on public.reports for update to authenticated
  using (public.is_moderator()) with check (public.is_moderator());
revoke all on public.reports from anon, authenticated;
grant insert (about, target_id, message, contact_email) on public.reports to anon, authenticated;
grant select, update (status) on public.reports to authenticated;
grant all on public.reports to service_role;

create or replace function public.limit_reports() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.reports where created_at > now() - interval '1 hour') >= 60 then
    raise exception 'Too many reports are coming in. Please try again in an hour.' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists limit_reports on public.reports;
create trigger limit_reports before insert on public.reports for each row execute function public.limit_reports();
