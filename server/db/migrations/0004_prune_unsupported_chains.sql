-- Prune every network outside the supported catalog.
--
-- The explorer now tracks exactly these chain ids:
--   1 (ethereum), 10 (optimism), 56 (bsc), 137 (polygon), 143 (monad),
--   5000 (mantle), 5003 (mantle-sepolia), 8453 (base), 84532 (base-sepolia),
--   42161 (arbitrum), 421614 (arbitrum-sepolia), 11155111 (sepolia).
--
-- Indexer rows are keyed by chain, so dropping the rest is a plain filter.
-- agent_scores also cascades from agents; deleting it first keeps this
-- migration independent of the foreign-key action.

DELETE FROM feedback_responses
WHERE chain_id NOT IN (1, 10, 56, 137, 143, 5000, 5003, 8453, 84532, 42161, 421614, 11155111);

DELETE FROM feedbacks
WHERE chain_id NOT IN (1, 10, 56, 137, 143, 5000, 5003, 8453, 84532, 42161, 421614, 11155111);

DELETE FROM agent_metadata_kv
WHERE chain_id NOT IN (1, 10, 56, 137, 143, 5000, 5003, 8453, 84532, 42161, 421614, 11155111);

DELETE FROM agent_transfers
WHERE chain_id NOT IN (1, 10, 56, 137, 143, 5000, 5003, 8453, 84532, 42161, 421614, 11155111);

DELETE FROM agent_scores
WHERE chain_id NOT IN (1, 10, 56, 137, 143, 5000, 5003, 8453, 84532, 42161, 421614, 11155111);

DELETE FROM agents
WHERE chain_id NOT IN (1, 10, 56, 137, 143, 5000, 5003, 8453, 84532, 42161, 421614, 11155111);

DELETE FROM tag_scales
WHERE chain_id NOT IN (1, 10, 56, 137, 143, 5000, 5003, 8453, 84532, 42161, 421614, 11155111);

DELETE FROM chain_cursors
WHERE chain_id NOT IN (1, 10, 56, 137, 143, 5000, 5003, 8453, 84532, 42161, 421614, 11155111);
