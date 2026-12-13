import { Link } from '@tanstack/react-router';
import { PlugZap } from 'lucide-react';
import {
  addressExplorerUrl,
  formatDate,
  ownerScale,
  registrationCompleteness,
  shortAddress,
  toDisplayUrl,
} from '../../../shared/lib/explorer';
import type { AgentDetail, ChainInfo, RegistrationFile } from '../../../shared/lib/explorer';
import { AddressIdenticon, Disclosure, EmptyState, Hint, OwnerScaleChip } from '../../../shared/ui';
import { EndpointProbe } from './EndpointProbe';

type Props = {
  agent: AgentDetail;
  chain: ChainInfo;
  file: RegistrationFile | null | undefined;
  rawJson?: string | undefined;
  /** Agents the owner holds on this chain; null when the read failed. */
  ownerAgents?: number | null | undefined;
};

export function AgentIdentityTab({ agent, chain, file, rawJson, ownerAgents }: Props) {
  const uriLink =
    agent.agentURI && !/^data:/i.test(agent.agentURI) ? toDisplayUrl(agent.agentURI) : undefined;

  const scale = ownerScale(ownerAgents);
  const registration = registrationCompleteness(file);

  return (
    <>
      <div className="identity-layout">
        <section className="panel identity-panel">
          <header className="identity-head">
            <h3>Identity</h3>
            <span className="section-label">On-chain record</span>
          </header>
          <dl className="identity-list">
            <div className="identity-row">
              <dt>Owner</dt>
              <dd>
                {agent.owner ? (
                  <Hint text={agent.owner} plain>
                    <Link
                      to="/owners/$slug/$address"
                      params={{ slug: chain.slug, address: agent.owner }}
                      className="address-mark mono"
                    >
                      <AddressIdenticon address={agent.owner} />
                      {shortAddress(agent.owner)}
                    </Link>
                  </Hint>
                ) : (
                  <span className="muted">—</span>
                )}
                {scale && scale.bracket !== 'single' ? (
                  <OwnerScaleChip scale={scale} count />
                ) : null}
              </dd>
            </div>
            <div className="identity-row">
              <dt>Agent wallet</dt>
              <dd>
                {agent.agentWallet ? (
                  <Hint text={agent.agentWallet} plain>
                    <a
                      href={addressExplorerUrl(chain, agent.agentWallet)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="address-mark mono"
                    >
                      <AddressIdenticon address={agent.agentWallet} />
                      {shortAddress(agent.agentWallet)}
                    </a>
                  </Hint>
                ) : (
                  <span className="muted">not set</span>
                )}
                {agent.agentWallet &&
                agent.owner &&
                agent.agentWallet.toLowerCase() === agent.owner.toLowerCase() ? (
                  <small className="muted">same as owner</small>
                ) : null}
              </dd>
            </div>
            <div className="identity-row">
              <dt>Agent URI</dt>
              <dd>
                {uriLink ? (
                  <Hint text={agent.agentURI ?? ''} plain>
                    <a
                      href={uriLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mono ellipsis"
                    >
                      {agent.agentURI}
                    </a>
                  </Hint>
                ) : agent.agentURI ? (
                  <Hint text={agent.agentURI} plain>
                    <span className="mono ellipsis">{agent.agentURI}</span>
                  </Hint>
                ) : (
                  <span className="muted">not set</span>
                )}
              </dd>
            </div>
            <div className="identity-row">
              <dt>Registry</dt>
              <dd>
                <Hint text={chain.identity} plain>
                  <a
                    href={addressExplorerUrl(chain, chain.identity)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mono"
                  >
                    {shortAddress(chain.identity)}
                  </a>
                </Hint>
              </dd>
            </div>
            {agent.createdAt ? (
              <div className="identity-row">
                <dt>Registered</dt>
                <dd>{formatDate(agent.createdAt)}</dd>
              </div>
            ) : null}
          </dl>
        </section>

        <section className="panel registration-panel">
          <header className="identity-head">
            <h3>Registration</h3>
            <span className="section-label">Profile quality</span>
          </header>
          {file === undefined ? (
            <p className="muted">Loading registration file…</p>
          ) : (
            <>
              <div className="registration-summary">
                <strong>
                  {registration.passed}
                  <span>/{registration.total}</span>
                </strong>
                <span className="muted">fields usable · profile quality, not a score input</span>
              </div>
              <div className="registration-meter" aria-hidden="true">
                {registration.checks.map((check) => (
                  <span key={check.id} data-ok={check.ok || undefined} />
                ))}
              </div>
              <ul className="registration-checks">
                {registration.checks.map((check) => (
                  <li key={check.id} data-ok={check.ok || undefined}>
                    <span className="registration-dot" aria-hidden="true" />
                    <span className="registration-label">{check.label}</span>
                    <span className="registration-detail">{check.detail}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="panel services-panel">
          <header className="identity-head">
            <h3>Services</h3>
            <span className="section-label">{file?.services.length ?? 0} advertised</span>
          </header>
          {!file?.services.length ? (
            <EmptyState
              compact
              icon={PlugZap}
              title="No services advertised"
              hint="The registration file does not list an endpoint."
            />
          ) : (
            <ul className="service-list">
              {file.services.map((service) => (
                <li className="service-row" key={service.name + service.endpoint}>
                  <span className="chip">{service.name}</span>
                  {toDisplayUrl(service.endpoint) ? (
                    <Hint text={service.endpoint} plain>
                      <a
                        href={toDisplayUrl(service.endpoint)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="service-url ellipsis"
                      >
                        {service.endpoint}
                      </a>
                    </Hint>
                  ) : (
                    <Hint text={service.endpoint} plain>
                      <span className="service-url ellipsis">{service.endpoint}</span>
                    </Hint>
                  )}
                  <span className="service-action">
                    {service.version ? <span className="chip">v{service.version}</span> : null}
                    {/^https?:\/\//i.test(service.endpoint) ? (
                      <EndpointProbe url={service.endpoint} />
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {rawJson ? (
        <Disclosure label="Raw registration file">
          <pre>{rawJson}</pre>
        </Disclosure>
      ) : null}
    </>
  );
}
