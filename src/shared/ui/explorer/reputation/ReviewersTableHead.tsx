import type { SortDir } from '../../../lib/explorer/hooks/useSort';
import { Hint } from '../Hint';
import { SortHeader } from '../SortHeader';

type Props = { state: (key: string) => SortDir | null; toggle: (key: string) => void };

export function ReviewersTableHead({ state, toggle }: Props) {
  return (
    <thead>
      <tr>
        <SortHeader label="Reviewer" active={state('reviewer')} onSort={() => toggle('reviewer')} />
        <SortHeader
          label="Reviews"
          numeric
          text="Reviews on this agent (revoked in brackets)"
          active={state('reviews')}
          onSort={() => toggle('reviews')}
        />
        <SortHeader
          label="Score share"
          text="Share of the capped wallet weight behind the Filtered score"
          active={state('weight')}
          onSort={() => toggle('weight')}
        />
        <SortHeader
          label="Avg rating"
          numeric
          text="Normalised rating average here, with min–max; telemetry and metrics are excluded"
          active={state('average')}
          onSort={() => toggle('average')}
        />
        <SortHeader
          label="Score impact"
          numeric
          text="Change in the Filtered score if this reviewer's wallet is excluded"
          active={state('without')}
          onSort={() => toggle('without')}
        />
        <th>Flags here</th>
        <Hint text="Its feedback on other agents, as far as the source reaches" plain>
          <th>Other agents</th>
        </Hint>
        <Hint text="Transactions sent, and who first sent it funds" plain>
          <th>Wallet</th>
        </Hint>
      </tr>
    </thead>
  );
}
