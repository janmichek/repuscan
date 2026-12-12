-- Enforce the supported chain set below the indexer.
--
-- A legacy worker (or an older deployment) can still be running with the full
-- catalog. Rather than let it re-insert pruned networks, every chain-keyed
-- table rejects rows outside the kept set. The indexer applies mutations and
-- its cursor in one transaction, so a rejected cursor also rolls back the
-- removed chain's agents/feedback.
--
-- Kept: 1 ethereum, 10 optimism, 56 bsc, 137 polygon, 143 monad,
--       5000 mantle, 5003 mantle-sepolia, 8453 base, 84532 base-sepolia,
--       42161 arbitrum, 421614 arbitrum-sepolia, 11155111 sepolia.

-- Take the write lock before deleting so a legacy worker cannot slip a removed
-- chain back in between the DELETE and the CHECK constraint below.
LOCK TABLE feedback_responses, feedbacks, agent_metadata_kv, agent_transfers,
  agent_scores, agents, tag_scales, chain_cursors IN ACCESS EXCLUSIVE MODE;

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

ALTER TABLE chain_cursors ADD CONSTRAINT chain_cursors_chain_id_kept
  CHECK (chain_id IN (1, 10, 56, 137, 143, 5000, 5003, 8453, 84532, 42161, 421614, 11155111));

ALTER TABLE agents ADD CONSTRAINT agents_chain_id_kept
  CHECK (chain_id IN (1, 10, 56, 137, 143, 5000, 5003, 8453, 84532, 42161, 421614, 11155111));

ALTER TABLE agent_transfers ADD CONSTRAINT agent_transfers_chain_id_kept
  CHECK (chain_id IN (1, 10, 56, 137, 143, 5000, 5003, 8453, 84532, 42161, 421614, 11155111));

ALTER TABLE agent_metadata_kv ADD CONSTRAINT agent_metadata_kv_chain_id_kept
  CHECK (chain_id IN (1, 10, 56, 137, 143, 5000, 5003, 8453, 84532, 42161, 421614, 11155111));

ALTER TABLE feedbacks ADD CONSTRAINT feedbacks_chain_id_kept
  CHECK (chain_id IN (1, 10, 56, 137, 143, 5000, 5003, 8453, 84532, 42161, 421614, 11155111));

ALTER TABLE feedback_responses ADD CONSTRAINT feedback_responses_chain_id_kept
  CHECK (chain_id IN (1, 10, 56, 137, 143, 5000, 5003, 8453, 84532, 42161, 421614, 11155111));

ALTER TABLE tag_scales ADD CONSTRAINT tag_scales_chain_id_kept
  CHECK (chain_id IN (1, 10, 56, 137, 143, 5000, 5003, 8453, 84532, 42161, 421614, 11155111));

ALTER TABLE agent_scores ADD CONSTRAINT agent_scores_chain_id_kept
  CHECK (chain_id IN (1, 10, 56, 137, 143, 5000, 5003, 8453, 84532, 42161, 421614, 11155111));
