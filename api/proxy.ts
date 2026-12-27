/**
 * Vercel's Node.js function runs in a network that cannot open IPv6 connections,
 * and the always-free GCP database is exposed through an IPv6-only tunnel.
 * The function therefore stays a thin HTTP proxy to the current origin stored in
 * Global Config instead of connecting to the private database host directly.
 */

import { z } from 'zod';

type GlobalConfigConnection = {
  baseUrl: string;
  id: string;
  token: string;
};

const HOP_BY_HOP = ['connection', 'content-length', 'transfer-encoding'] as const;
const RESPONSE_HOP_BY_HOP = [...HOP_BY_HOP, 'content-encoding'] as const;

/** Parses the standard `https://global-config.../<id>?token=<token>` connection string. */
export function parseConnection(connection: string | undefined): GlobalConfigConnection | null {
  if (!connection) return null;

  try {
    const url = new URL(connection);
    const token = url.searchParams.get('token');
    const id = url.pathname.replace(/^\/+/, '');

    if (!token || !id) return null;

    return { baseUrl: url.origin, id, token };
  } catch {
    return null;
  }
}

/** Reads the current API origin from Global Config; null when unset or unavailable. */
export async function readApiOrigin(
  connection: string | undefined = process.env['GLOBAL_CONFIG']
): Promise<string | null> {
  const parsed = parseConnection(connection);

  if (!parsed) return null;

  const response = await fetch(`${parsed.baseUrl}/${parsed.id}/item/apiOrigin`, {
    headers: { authorization: `Bearer ${parsed.token}` },
  });

  if (!response.ok) return null;

  const value = z.string().safeParse(await response.json());

  return value.success && value.data.length > 0 ? value.data : null;
}

/** Forwards one request to the configured API origin, preserving method, body and headers. */
export async function proxyToOrigin(request: Request, origin: string): Promise<Response> {
  const source = new URL(request.url);
  const base = origin.replace(/\/+$/, '');
  const headers = new Headers(request.headers);

  headers.delete('host');

  for (const name of HOP_BY_HOP) headers.delete(name);

  const method = request.method.toUpperCase();
  const body = method === 'GET' || method === 'HEAD' ? undefined : await request.arrayBuffer();
  const init: RequestInit = { method, headers, redirect: 'manual' };

  if (body !== undefined) init.body = body;

  const upstream = await fetch(`${base}${source.pathname}${source.search}`, init);
  const responseHeaders = new Headers(upstream.headers);

  for (const name of RESPONSE_HOP_BY_HOP) responseHeaders.delete(name);

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
}
