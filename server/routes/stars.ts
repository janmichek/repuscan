import { Hono, type Context } from 'hono';
import { z } from 'zod';
import { starPathSchema, starWriteSchema, type StarList } from '../../shared/schemas';
import type { StarInput, StarStore } from '../db/starStore';

const NO_STORE = 'no-store';

const addressSchema = z.string().regex(/^0x[0-9a-fA-F]{40}$/);

function listed(rows: StarList['items']): StarList {
  return { items: rows };
}

function parsePath(c: Context) {
  return starPathSchema.safeParse({
    address: c.req.param('address'),
    kind: c.req.param('kind'),
    chainId: c.req.param('chainId'),
    id: c.req.param('id'),
  });
}

export function createStarRoutes(store: StarStore): Hono {
  const routes = new Hono();

  routes.get('/stars/:address', async (c) => {
    const address = addressSchema.safeParse(c.req.param('address'));

    if (!address.success) {
      c.header('cache-control', NO_STORE);

      return c.json({ error: 'Invalid star address' }, 400);
    }

    try {
      c.header('cache-control', NO_STORE);

      return c.json(listed(await store.listStars(address.data)));
    } catch (error) {
      console.error('GET /stars failed', error);

      return c.json({ error: 'Stars are unavailable' }, 503);
    }
  });

  routes.put('/stars/:address/:kind/:chainId/:id', async (c) => {
    const path = parsePath(c);

    const body = starWriteSchema.safeParse(await c.req.json().catch(() => null));

    if (!path.success || !body.success) {
      c.header('cache-control', NO_STORE);

      return c.json({ error: 'Invalid star' }, 400);
    }

    try {
      c.header('cache-control', NO_STORE);

      const star: StarInput = {
        kind: path.data.kind,
        chainId: path.data.chainId,
        id: path.data.id,
        label: body.data.label,
      };

      if (body.data.image !== undefined) star.image = body.data.image;

      const rows = await store.putStar(path.data.address, star);

      return c.json(listed(rows));
    } catch (error) {
      console.error('PUT /stars failed', error);

      return c.json({ error: 'Stars are unavailable' }, 503);
    }
  });

  routes.delete('/stars/:address/:kind/:chainId/:id', async (c) => {
    const path = parsePath(c);

    if (!path.success) {
      c.header('cache-control', NO_STORE);

      return c.json({ error: 'Invalid star' }, 400);
    }

    try {
      c.header('cache-control', NO_STORE);

      return c.json(
        listed(
          await store.removeStar(path.data.address, {
            kind: path.data.kind,
            chainId: path.data.chainId,
            id: path.data.id,
          })
        )
      );
    } catch (error) {
      console.error('DELETE /stars failed', error);

      return c.json({ error: 'Stars are unavailable' }, 503);
    }
  });

  return routes;
}
