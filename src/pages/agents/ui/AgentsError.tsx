import { ErrorState } from '../../../shared/ui';

type Props = {
  error: string;
  onRetry: () => void;
};

export function AgentsError({ error, onRetry }: Props) {
  return (
    <ErrorState message={`Could not load agents: ${error}`} onRetry={onRetry} titleLevel={2} />
  );
}
