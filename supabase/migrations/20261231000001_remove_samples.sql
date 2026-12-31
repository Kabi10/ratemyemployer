-- The first migration adds three made-up companies. They do not belong on a real site.
delete from public.companies c
where c.website in ('https://acme.example.com', 'https://globex.example.com', 'https://initech.example.com')
  and c.created_by is null
  and not exists (select 1 from public.reviews r where r.company_id = c.id);

-- Unused, and its averages include reviews that no moderator has approved.
drop function if exists public.get_location_statistics();
