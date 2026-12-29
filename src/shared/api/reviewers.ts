import { getAddress } from 'viem';
import type { ReviewerProfile, ReviewerSummary } from '@shared/reviewers';
import { reviewerPageSchema, reviewerProfileSchema } from '@shared/schemas';
import { client, requestFailed } from './http';
import type { operations } from './schema';

export type ReviewerListQuery = NonNullable<operations['listReviewers']['parameters']['query']>;

export type ReviewerProfileQuery = NonNullable<
  operations['getReviewerProfile']['parameters']['query']
>;

export type ReviewerActivity = { day: number; count: number };

export type ReviewerProfileData = {
  profile: ReviewerProfile;
  activity: ReviewerActivity[];
};

export type ReviewerDirectoryPage = {
  items: ReviewerSummary[];
  total: number;
  reviews: number;
  flagged: number;
  hasMore: boolean;
};

export async function fetchReviewers(
  query: ReviewerListQuery = {}
): Promise<ReviewerDirectoryPage> {
  const { data, response } = await client.GET('/api/reviewers', { params: { query } });

  if (!response.ok) throw requestFailed(response);

  const directory = reviewerPageSchema.parse(data);

  return {
    items: directory.items.map((row) => ({
      address: getAddress(row.address),
      rows: row.reviews,
      agents: row.agents,
      ratingAverage: row.ratingAverage,
      labels: row.flags,
      chainIds: row.chainIds,
    })),
    total: directory.total,
    reviews: directory.reviews,
    flagged: directory.flagged,
    hasMore: directory.hasMore,
  };
}

export async function fetchReviewerProfile(
  address: string,
  query: ReviewerProfileQuery = {}
): Promise<ReviewerProfileData> {
  const { data, response } = await client.GET('/api/reviewers/{address}', {
    params: { path: { address }, query },
  });

  if (!response.ok) throw requestFailed(response);

  const parsed = reviewerProfileSchema.parse(data);
  const { address: returned, activity, perAgent, first, last, ...rest } = parsed;

  const profile: ReviewerProfile = {
    ...rest,
    address: getAddress(returned),
    perAgent: perAgent.map((agent) => {
      const share: ReviewerProfile['perAgent'][number] = {
        tokenId: BigInt(agent.tokenId),
        rows: agent.rows,
        average: agent.average,
        ratingAverage: agent.ratingAverage,
        revoked: agent.revoked,
      };

      if (agent.chainId !== undefined) share.chainId = agent.chainId;

      if (agent.agentName) share.agentName = agent.agentName;

      if (agent.agentImageUrl) share.agentImageUrl = agent.agentImageUrl;

      if (agent.agentUri) share.agentUri = agent.agentUri;

      return share;
    }),
  };

  if (first !== undefined) profile.first = first;

  if (last !== undefined) profile.last = last;

  return { profile, activity };
}
