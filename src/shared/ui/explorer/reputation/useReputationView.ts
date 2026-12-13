import type { ChainInfo, AgentDetail, RegistrationFile } from '../../../lib/explorer';
import type { TagScale } from '@shared/reputation';
import { useScanScore } from '../../../lib/explorer/hooks/useScanScore';
import { buildReputationView } from './reputationView';

type Args = {
  agent: AgentDetail;
  chain: ChainInfo;
  file: RegistrationFile | null | undefined;
  ownerAgentCount?: number | null | undefined;
  tagScales?: Record<string, TagScale> | undefined;
};

/** The agent's reputation view: one pure model plus the live scan adapter. */
export function useReputationView({ agent, chain, file, ownerAgentCount, tagScales }: Args) {
  const scan = useScanScore(chain.chainId, agent.tokenId);
  const view = buildReputationView({ agent, file, ownerAgentCount, tagScales, scan });

  return { ...view, scan };
}
