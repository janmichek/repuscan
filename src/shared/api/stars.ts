import { starListSchema, type StarRow } from '@shared/schemas';
import { client, requestFailed } from './http';

/** Stars saved against the connected wallet address, in the order the API returns them. */
export async function fetchStars(address: string): Promise<StarRow[]> {
  const { data, response } = await client.GET('/api/stars/{address}', {
    params: { path: { address } },
  });

  if (!response.ok) throw requestFailed(response);

  return starListSchema.parse(data).items;
}

/** Upserts one star and returns the wallet's complete list. */
export async function saveStar(address: string, star: StarRow): Promise<StarRow[]> {
  const base = { label: star.label };
  const body = star.image === undefined ? base : { ...base, image: star.image };

  const { data, response } = await client.PUT('/api/stars/{address}/{kind}/{chainId}/{id}', {
    params: {
      path: {
        address,
        kind: star.kind,
        chainId: String(star.chainId),
        id: star.id,
      },
    },
    body,
  });

  if (!response.ok) throw requestFailed(response);

  return starListSchema.parse(data).items;
}

/** Removes one star and returns the wallet's complete list. */
export async function deleteStar(
  address: string,
  star: Pick<StarRow, 'kind' | 'chainId' | 'id'>
): Promise<StarRow[]> {
  const { data, response } = await client.DELETE('/api/stars/{address}/{kind}/{chainId}/{id}', {
    params: {
      path: {
        address,
        kind: star.kind,
        chainId: String(star.chainId),
        id: star.id,
      },
    },
  });

  if (!response.ok) throw requestFailed(response);

  return starListSchema.parse(data).items;
}
