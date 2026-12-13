-- Rows written before the metadata fix hold a JSON string inside the jsonb
-- columns instead of the array or object itself. Unwrap those values so detail
-- reads get real services and raw registration payloads.
--
-- A legacy row can hold text that is not JSON at all (for example 'not json'),
-- or pathological text such as 200k nested brackets that trips the parser's
-- stack limit. Casting it directly aborts the whole migration, and migrations
-- run on deploy. agentRows.ts already tolerates unparseable metadata, so skip a
-- row we cannot parse and leave it for the next write instead of failing the
-- deploy.

-- The body is exactly one cast, so catching OTHERS cannot hide unrelated work:
-- the only thing it can absorb is that cast failing, which is the case this
-- helper exists for. It must be this broad because the failures are not all
-- data_exception: deeply nested text raises 54001 stack depth limit exceeded,
-- which would still abort the deploy. The callers below treat NULL as "not
-- parseable" and leave the row alone.
CREATE FUNCTION pg_temp.repuscan_jsonb_or_null(value jsonb) RETURNS jsonb
LANGUAGE plpgsql AS $$
BEGIN
  RETURN (value #>> '{}')::jsonb;
EXCEPTION WHEN OTHERS THEN
  RETURN NULL;
END;
$$;

UPDATE agents
SET services_json = pg_temp.repuscan_jsonb_or_null(services_json)
WHERE jsonb_typeof(services_json) = 'string'
  AND pg_temp.repuscan_jsonb_or_null(services_json) IS NOT NULL;

UPDATE agents
SET raw_metadata = pg_temp.repuscan_jsonb_or_null(raw_metadata)
WHERE jsonb_typeof(raw_metadata) = 'string'
  AND pg_temp.repuscan_jsonb_or_null(raw_metadata) IS NOT NULL;

-- pg_temp objects die with the session, but drop it here so the schema is
-- exactly what it was before the migration.
DROP FUNCTION pg_temp.repuscan_jsonb_or_null(jsonb);
