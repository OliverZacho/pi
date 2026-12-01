-- explore_facets: read only the scoped brands' emails when a scope is given.
--
-- /following asks for the filter options of the brands a viewer follows.
-- The function's scope test was
--   (restrict_ids is null or company_id = any(restrict_ids))
-- and a SQL function is planned without knowing its argument, so that OR
-- could never use the company index: every call read the whole emails
-- table. Measured on prod (2026-11-13) for a viewer following 8 brands
-- (364 emails): 5,097 pages read and 2 to 4 seconds on a connection that
-- hadn't touched them yet, against 357 pages for the same rows by index.
--
-- The two cases are now separate branches. Each carries a test on the
-- argument alone, which the executor evaluates once and skips the branch
-- that doesn't apply, so the scoped call uses captured_emails_company_id_idx
-- and the unscoped call (Explore, cached for 10 minutes) scans as before.
-- Results are unchanged.

create or replace function public.explore_facets(restrict_ids uuid[] default null)
returns jsonb
language sql
stable
set search_path = public
as $$
  with scoped as (
    select category, segment_category, detected_country, company_id
    from public.captured_emails
    where restrict_ids is null
      and company_id is not null
    union all
    select category, segment_category, detected_country, company_id
    from public.captured_emails
    where restrict_ids is not null
      and company_id = any(restrict_ids)
  ),
  brand_rows as (
    select c.id, c.name, c.markets, c.is_curated
    from public.companies c
    where c.id in (select company_id from scoped)
  )
  select jsonb_build_object(
    'brands', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', b.id,
          'name', b.name,
          'markets', coalesce((
            select jsonb_agg(m)
            from unnest(coalesce(b.markets, '{}')) as m
            where length(m) > 0
          ), '[]'::jsonb),
          'isCurated', coalesce(b.is_curated, false)
        )
        order by lower(b.name)
      )
      from brand_rows b
    ), '[]'::jsonb),
    'markets', coalesce((
      select jsonb_agg(distinct m order by m)
      from (
        select segment_category as m
        from scoped
        where segment_category is not null and length(segment_category) > 0
        union
        select m
        from brand_rows b, unnest(coalesce(b.markets, '{}')) as m
        where length(m) > 0
      ) markets_union
    ), '[]'::jsonb),
    'categories', coalesce((
      select jsonb_agg(distinct category order by category)
      from scoped
      where category is not null and length(category) > 0
    ), '[]'::jsonb),
    'countries', coalesce((
      select jsonb_agg(distinct upper(detected_country) order by upper(detected_country))
      from scoped
      where detected_country ~ '^[A-Za-z]{2}$'
    ), '[]'::jsonb)
  );
$$;
