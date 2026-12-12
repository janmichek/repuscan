import { Link } from '@tanstack/react-router';
import {
  findChainBySlug,
  formatDate,
  shortAddress,
  type ScanAgentDetail,
} from '../../../shared/lib/explorer';
import { AddressIdenticon, Hint } from '../../../shared/ui';

type Props = {
  agent: ScanAgentDetail;
  /** Route slug of the network; links the owner to its detail when the chain is configured here. */
  slug?: string | undefined;
  /** 8004scan host for the agent's environment, the fallback owner detail. */
  scanBaseUrl: string;
};

export function ScanIdentityPanel({ agent, slug, scanBaseUrl }: Props) {
  const chain = slug ? findChainBySlug(slug) : undefined;
  const owner = agent.owner;

  return (
    <section className="panel">
      <h3>Identity</h3>
      <dl>
        <dt>Owner</dt>
        <dd>
          {owner ? (
            <Hint text={owner} plain>
              {chain ? (
                <Link
                  to="/owners/$slug/$address"
                  params={{ slug: chain.slug, address: owner }}
                  className="address-mark mono"
                >
                  <AddressIdenticon address={owner} /> {shortAddress(owner)}
                </Link>
              ) : (
                <a
                  href={`${scanBaseUrl}/users/${owner}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="address-mark mono"
                >
                  <AddressIdenticon address={owner} /> {shortAddress(owner)}
                </a>
              )}
            </Hint>
          ) : (
            <span className="muted">—</span>
          )}
        </dd>
        <dt>Agent wallet</dt>
        <dd>
          {agent.agentWallet ? (
            <Hint text={agent.agentWallet} plain>
              <span className="address-mark mono">
                <AddressIdenticon address={agent.agentWallet} /> {shortAddress(agent.agentWallet)}
              </span>
            </Hint>
          ) : (
            <span className="muted">not set</span>
          )}
        </dd>
        {agent.createdAt ? (
          <>
            <dt>Registered</dt>
            <dd>{formatDate(agent.createdAt)}</dd>
          </>
        ) : null}
        {agent.supportedTrust.length ? (
          <>
            <dt>Trust models</dt>
            <dd>
              {agent.supportedTrust.map((trust) => (
                <span key={trust} className="chip">
                  {trust}
                </span>
              ))}
            </dd>
          </>
        ) : null}
      </dl>
    </section>
  );
}
