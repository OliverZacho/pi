-- Smart collection counts without reading the emails table.
--
-- The /collections grid took several seconds to open. Measured on prod
-- (2026-11-13): collection_match_totals joined every stored match to
-- captured_emails just to collapse duplicate sends and count brands, which
-- is one row lookup into the big table per match (4,076 for one collection).
-- On a connection that hasn't read those pages yet each lookup costs about
-- half a millisecond, so that single count took 2.5 to 3 seconds. The grid
-- also asked per collection (two requests each), so a page view fanned out
-- into ~19 requests that mostly landed on cold connections.
--
-- 1. collection_matches now carries the two facts the counts need:
--    canonical_id (the email itself, or the send it duplicates) and
--    company_id. A trigger fills them when a match is stored, and another
--    keeps them in step if an email's duplicate_of / company_id changes
--    later. Counting then reads the small matches table only.
--
-- 2. collection_match_totals keeps its signature and results, minus the
--    join.
--
-- 3. collection_card_stats answers the whole grid in one call: count,
--    brand count and newest match ids for every smart collection passed in.

alter table public.collection_matches
  add column if not exists canonical_id uuid,
  add column if not exists company_id uuid;

-- ---------- Fill on write ----------

-- Runs for every stored match, whichever statement inserts it, so the
-- match builder (advance_collection_matches) needs no changes and a later
-- rewrite of it can't forget these columns.
create or replace function public.fill_collection_match_email_facts()
returns trigger
language plpgsql
set search_path = ''
as $fn$
declare
  v_canonical uuid;
  v_company uuid;
begin
  select coalesce(e.duplicate_of, e.id), e.company_id
  into v_canonical, v_company
  from public.captured_emails e
  where e.id = new.email_id;

  new.canonical_id := coalesce(v_canonical, new.email_id);
  new.company_id := v_company;
  return new;
end
$fn$;

drop trigger if exists collection_matches_fill_email_facts on public.collection_matches;
create trigger collection_matches_fill_email_facts
  before insert on public.collection_matches
  for each row
  execute function public.fill_collection_match_email_facts();

-- ---------- Keep in step with later edits ----------

-- Security definer: an edit made by any role must still reach the stored
-- matches (same reasoning as the recheck queue triggers).
create or replace function public.sync_collection_match_email_facts()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  update public.collection_matches m
  set canonical_id = coalesce(new.duplicate_of, new.id),
      company_id = new.company_id
  where m.email_id = new.id;
  return null;
end
$fn$;

drop trigger if exists captured_emails_sync_match_facts on public.captured_emails;
create trigger captured_emails_sync_match_facts
  after update of duplicate_of, company_id
  on public.captured_emails
  for each row
  when (
    old.duplicate_of is distinct from new.duplicate_of
    or old.company_id is distinct from new.company_id
  )
  execute function public.sync_collection_match_email_facts();

revoke all on function public.fill_collection_match_email_facts() from public, anon, authenticated;
revoke all on function public.sync_collection_match_email_facts() from public, anon, authenticated;

-- ---------- Backfill ----------

update public.collection_matches m
set canonical_id = coalesce(e.duplicate_of, e.id),
    company_id = e.company_id
from public.captured_emails e
where e.id = m.email_id
  and m.canonical_id is null;

alter table public.collection_matches
  alter column canonical_id set not null;

-- ---------- Totals for one collection (detail page) ----------

create or replace function public.collection_match_totals(
  p_collection_id uuid,
  p_gte timestamptz default null,
  p_lt timestamptz default null,
  p_lte timestamptz default null
) returns table (emails integer, brands integer)
language sql
stable
set search_path = ''
as $fn$
  select
    count(distinct m.canonical_id)::integer,
    count(distinct m.company_id)::integer
  from public.collection_matches m
  where m.collection_id = p_collection_id
    and (p_gte is null or m.received_at >= p_gte)
    and (p_lt is null or m.received_at < p_lt)
    and (p_lte is null or m.received_at <= p_lte)
$fn$;

-- ---------- Counts + newest matches for many collections (grid) ----------

-- p_collections: [{"id": uuid, "gte"?: timestamptz, "lt"?: timestamptz,
-- "lte"?: timestamptz}, ...]. The bounds are each rule's scope and time
-- window, applied on read like everywhere else.
create or replace function public.collection_card_stats(
  p_collections jsonb,
  p_preview integer default 4
) returns table (
  collection_id uuid,
  emails integer,
  brands integer,
  preview_ids uuid[]
)
language sql
stable
set search_path = ''
as $fn$
  select
    c.id,
    t.emails,
    t.brands,
    coalesce(p.ids, '{}'::uuid[])
  from jsonb_to_recordset(p_collections)
    as c(id uuid, gte timestamptz, lt timestamptz, lte timestamptz)
  cross join lateral (
    select
      count(distinct m.canonical_id)::integer as emails,
      count(distinct m.company_id)::integer as brands
    from public.collection_matches m
    where m.collection_id = c.id
      and (c.gte is null or m.received_at >= c.gte)
      and (c.lt is null or m.received_at < c.lt)
      and (c.lte is null or m.received_at <= c.lte)
  ) t
  cross join lateral (
    select array_agg(x.email_id order by x.received_at desc) as ids
    from (
      select m.email_id, m.received_at
      from public.collection_matches m
      where m.collection_id = c.id
        and (c.gte is null or m.received_at >= c.gte)
        and (c.lt is null or m.received_at < c.lt)
        and (c.lte is null or m.received_at <= c.lte)
      order by m.received_at desc
      limit p_preview
    ) x
  ) p
$fn$;

revoke all on function public.collection_card_stats(jsonb, integer) from public, anon, authenticated;
grant execute on function public.collection_card_stats(jsonb, integer) to service_role;
