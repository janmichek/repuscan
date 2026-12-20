import {
  shortAddress,
  txExplorerUrl,
  useDocumentTitle,
  type AgentDetail,
  type ChainInfo,
  type Feedback,
} from '../../../shared/lib/explorer';
import { ChainIcon, EntityHead } from '../../../shared/ui';

type Props = {
  name: string;
  chain: ChainInfo;
  agent: AgentDetail;
  row: Feedback;
  txHash?: string | undefined;
};

export function FeedbackDetailHeader({ name, chain, agent, row, txHash }: Props) {
  const heading = row.index !== undefined ? `Feedback #${row.index}` : 'Feedback detail';
  useDocumentTitle(`${heading} · ${name} · ${chain.name}`);

  return (
    <EntityHead
      title={heading}
      subtitle={
        <>
          <ChainIcon chainId={chain.chainId} name={chain.name} size={13} /> {chain.chainId}:
          {agent.tokenId.toString()}
        </>
      }
      meta={row.revoked ? <span className="chip">revoked</span> : null}
      actions={
        txHash ? (
          <a
            href={txExplorerUrl(chain, txHash)}
            target="_blank"
            rel="noopener noreferrer"
            className="mono"
          >
            {shortAddress(txHash)} ↗
          </a>
        ) : undefined
      }
    />
  );
}
