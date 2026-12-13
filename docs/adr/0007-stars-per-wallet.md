# ADR 0007: Keep stars per connected wallet in Postgres

## Status

Accepted

## Context

Stars lived in `localStorage`: they survived a reload but belonged to one browser, not to the person. Signing in with a wallet existed only as a gate in front of that local list, so switching devices or clearing site data lost every star, and the API could not show a saved list.

## Decision

`stars` is a Postgres table keyed by `(address, kind, chain_id, id)` with the row's display label and image. `GET /api/stars/{address}` returns a wallet's list; `PUT` and `DELETE` on `/api/stars/{address}/{kind}/{chainId}/{id}` upsert and remove one entry, each answering with the complete list. `shared/schemas.ts` owns the contract and the generated client exposes `fetchStars`, `saveStar` and `deleteStar`.

The browser store (`src/shared/lib/explorer/stars`) is optimistic on click and reconciles with the list the API returns. It reloads when the wallet address changes, migrates the old `repuscan:stars` / `repuscan:bookmarks` entries once, then clears them. Star controls and the header link render only while a wallet is connected; `/starred` asks for a connection.

The address in the path is the only proof of ownership. A star is a preference, not scoring input, so the extra signature round-trip the README promises to avoid was not worth it.

## Consequences

- Stars follow the address across browsers; signing out hides them.
- Anyone who knows an address can read or edit its stars through the API. Acceptable while stars never feed `rep-1.0`; revisit if they ever do.
- A schema change means a new migration, a Zod change in `shared/schemas.ts`, and `bun run api:generate`.
- The table has no foreign key to `agents`: owners and reviewers are addresses, and an agent can be starred before the indexer reaches it.
