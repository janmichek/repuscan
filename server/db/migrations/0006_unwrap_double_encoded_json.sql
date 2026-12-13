-- Rows written before the metadata fix hold a JSON string inside the jsonb
-- columns instead of the array or object itself. Unwrap those values so detail
-- reads get real services and raw registration payloads.

UPDATE agents
SET services_json = (services_json #>> '{}')::jsonb
WHERE jsonb_typeof(services_json) = 'string';

UPDATE agents
SET raw_metadata = (raw_metadata #>> '{}')::jsonb
WHERE jsonb_typeof(raw_metadata) = 'string';
