import { agentScanUrl, type ChainInfo } from '../../../lib/explorer';
import type { ScanScore } from '../../../lib/explorer/data/scan';
import type { Feedback } from '../../../lib/explorer/data/types';
import { BrandLoader } from '../BrandLoader';
import { CompareDetails } from './CompareDetails';
import { CompareSummary } from './CompareSummary';

type Props = {
  chain: ChainInfo;
  tokenId: bigint;
  feedback: Feedback[];
  raw: number | null;
  trusted: number | null;
  scan?: ScanScore | null | undefined;
  loading: boolean;
  error?: string | undefined;
};

function loadingState() {
  return <BrandLoader label="Asking 8004scan" />;
}

export function CompareTab({
  chain,
  tokenId,
  feedback,
  raw,
  trusted,
  scan,
  loading,
  error,
}: Props) {
  if (loading) return loadingState();

  if (error) return <p className="notice">8004scan could not be reached: {error}</p>;

  if (!scan) {
    return (
      <p className="muted">
        8004scan has not scored this agent.{' '}
        <a href={agentScanUrl(chain, tokenId)} target="_blank" rel="noopener noreferrer">
          Open it there ↗
        </a>
      </p>
    );
  }

  return (
    <>
      <CompareSummary scan={scan} feedback={feedback} raw={raw} trusted={trusted} />
      <CompareDetails chain={chain} tokenId={tokenId} feedback={feedback} raw={raw} scan={scan} />
    </>
  );
}
