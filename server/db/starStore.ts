import { z } from 'zod';
import { starSchema, type StarRow } from '../../shared/schemas';
import type { Sql } from './client';

/** The address-keyed part of a star. */
export type StarInput = {
  kind: StarRow['kind'];
  chainId: number;
  id: string;
  label: string;
  image?: string | undefined;
};

export type StarStore = {
  listStars(address: string): Promise<StarRow[]>;
  putStar(address: string, star: StarInput): Promise<StarRow[]>;
  removeStar(address: string, key: Pick<StarInput, 'kind' | 'chainId' | 'id'>): Promise<StarRow[]>;
};

const LIST = `SELECT kind, chain_id, id, label, image
FROM stars
WHERE address = $1
ORDER BY created_at DESC, kind ASC, chain_id ASC, id ASC`;

const UPSERT = `INSERT INTO stars (address, kind, chain_id, id, label, image)
VALUES ($1, $2, $3, $4, $5, $6)
ON CONFLICT (address, kind, chain_id, id)
DO UPDATE SET label = EXCLUDED.label, image = EXCLUDED.image`;

const DELETE = `DELETE FROM stars WHERE address = $1 AND kind = $2 AND chain_id = $3 AND id = $4`;

const rowSchema = z.object({
  kind: starSchema.shape.kind,
  chain_id: z.coerce.number().int().positive(),
  id: z.string(),
  label: z.string(),
  image: z.string().nullable().optional(),
});

function normalizeAddress(address: string): string {
  return address.toLowerCase();
}

function normalizeId(kind: StarRow['kind'], id: string): string {
  const trimmed = id.trim();

  return kind === 'agent' ? trimmed : trimmed.toLowerCase();
}

function toStar(row: z.infer<typeof rowSchema>): StarRow {
  const star: StarRow = {
    kind: row.kind,
    chainId: row.chain_id,
    id: row.id,
    label: row.label,
  };

  if (row.image) star.image = row.image;

  return starSchema.parse(star);
}

function parseRows(rows: object[]): StarRow[] {
  return rows.map((row) => toStar(rowSchema.parse(row)));
}

export function createStarStore(db: Sql): StarStore {
  return {
    async listStars(address: string): Promise<StarRow[]> {
      return parseRows(await db.query(LIST, [normalizeAddress(address)]));
    },
    async putStar(address: string, star: StarInput): Promise<StarRow[]> {
      const key = normalizeAddress(address);

      return db.transaction(async (tx) => {
        await tx.query(UPSERT, [
          key,
          star.kind,
          star.chainId,
          normalizeId(star.kind, star.id),
          star.label,
          star.image ?? null,
        ]);

        return parseRows(await tx.query(LIST, [key]));
      });
    },
    async removeStar(
      address: string,
      star: Pick<StarInput, 'kind' | 'chainId' | 'id'>
    ): Promise<StarRow[]> {
      const key = normalizeAddress(address);

      return db.transaction(async (tx) => {
        await tx.query(DELETE, [key, star.kind, star.chainId, normalizeId(star.kind, star.id)]);

        return parseRows(await tx.query(LIST, [key]));
      });
    },
  };
}
