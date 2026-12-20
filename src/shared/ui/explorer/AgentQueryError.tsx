import { ErrorState } from './ErrorState';

export function AgentQueryError({ error, reload }: { error: string; reload: () => void }) {
  return <ErrorState message={`Could not load agent: ${error}`} onRetry={reload} />;
}
