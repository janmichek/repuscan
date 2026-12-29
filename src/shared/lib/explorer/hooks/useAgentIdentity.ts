import { useRegistrationFile } from './useRegistrationFile';

type Input = {
  name?: string | undefined;
  image?: string | undefined;
  uri?: string | null | undefined;
};

type AgentIdentity = {
  name?: string | undefined;
  image?: string | undefined;
  /** True while an unresolved registration file is still being fetched. */
  pending: boolean;
};

/**
 * Indexed name/image when present, otherwise whatever the agent's registration
 * file holds. Keeps one resolution path for avatars and labels across pages.
 */
export function useAgentIdentity({ name, image, uri }: Input): AgentIdentity {
  const needsFile = Boolean(uri) && (!name || !image);
  const file = useRegistrationFile(needsFile ? uri : undefined);
  const resolvedName = name ?? file?.name;
  const resolvedImage = image ?? file?.image;
  const identity: AgentIdentity = { pending: needsFile && file === undefined };

  if (resolvedName) identity.name = resolvedName;

  if (resolvedImage) identity.image = resolvedImage;

  return identity;
}
