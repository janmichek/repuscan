import { getAddress } from 'viem';
import { networkHealthSchema } from '@shared/schemas';
import type {
  NetworkStats as NetworkHealthStats,
  VolumeBucket,
} from '../lib/explorer/data/networkStats';
import { client, requestFailed } from './http';

/** One chain's whole history, analysed by the index; token ids come back as numbers. */
export type NetworkHealth = NetworkHealthStats & { volume: VolumeBucket[] };

export async function fetchNetworkHealth(chainId: number): Promise<NetworkHealth> {
  const { data, response } = await client.GET('/api/networks/{chainId}/health', {
    params: { path: { chainId: String(chainId) } },
  });

  if (!response.ok) throw requestFailed(response);

  const health = networkHealthSchema.parse(data);

  const stats: NetworkHealthStats = {
    rows: health.rows,
    agents: health.agents,
    reviewers: health.reviewers,
    average: health.average,
    rawAverage: health.rawAverage,
    perfectShare: health.perfectShare,
    revoked: health.revoked,
    ratingValues: health.ratingValues,
    topAgents: health.topAgents.map((agent) => {
      const activity: NetworkHealthStats['topAgents'][number] = {
        tokenId: BigInt(agent.tokenId),
        rows: agent.rows,
        reviewers: agent.reviewers,
        average: agent.average,
      };

      if (agent.agentName) activity.agentName = agent.agentName;

      if (agent.agentImageUrl) activity.agentImageUrl = agent.agentImageUrl;

      if (agent.agentUri) activity.agentUri = agent.agentUri;

      return activity;
    }),
    suspects: health.suspects.map((suspect) => ({
      ...suspect,
      client: getAddress(suspect.client),
    })),
    lookalikes: health.lookalikes.map((group) => ({
      similarity: group.similarity,
      reviewers: group.reviewers.map((reviewer) => getAddress(reviewer)),
      agents: group.agents.map((agent) => {
        const entry: NetworkHealthStats['lookalikes'][number]['agents'][number] = {
          tokenId: BigInt(agent.tokenId),
        };

        if (agent.agentName) entry.agentName = agent.agentName;

        if (agent.agentImageUrl) entry.agentImageUrl = agent.agentImageUrl;

        if (agent.agentUri) entry.agentUri = agent.agentUri;

        return entry;
      }),
    })),
  };

  if (health.from !== undefined) stats.from = health.from;

  if (health.to !== undefined) stats.to = health.to;

  return { ...stats, volume: health.volume };
}
