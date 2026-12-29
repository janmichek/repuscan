import { Link } from '@tanstack/react-router';
import {
  formatDate,
  formatScore,
  formatTimeline,
  shortAddress,
  toDisplayUrl,
} from '../../../shared/lib/explorer';
import type { ChainInfo, Feedback } from '../../../shared/lib/explorer';
import { AddressIdenticon, AgentAvatar, FeedbackNote, Hint } from '../../../shared/ui';
import { evidenceUrl } from '../../../shared/ui';
import { FeedbackRepliesList } from './FeedbackRepliesList';

type Props = {
  slug: string;
  agentId: string;
  agentName: string;
  agentImage?: string | undefined;
  chain: ChainInfo;
  row: Feedback;
};

function tagsRow(row: Feedback) {
  if (!row.tag1 && !row.tag2) return null;

  return (
    <div className="identity-row">
      <dt>Tags</dt>
      <dd>
        {row.tag1 ? <span className="chip">{row.tag1}</span> : null}
        {row.tag2 ? <span className="chip">{row.tag2}</span> : null}
      </dd>
    </div>
  );
}

function endpointRow(endpoint: string | undefined) {
  if (!endpoint) return null;

  const url = toDisplayUrl(endpoint);

  return (
    <div className="identity-row">
      <dt>Endpoint</dt>
      <dd>
        <Hint text={endpoint} plain>
          {url ? (
            <a href={url} target="_blank" rel="noopener noreferrer" className="ellipsis">
              {endpoint}
            </a>
          ) : (
            <span className="ellipsis">{endpoint}</span>
          )}
        </Hint>
      </dd>
    </div>
  );
}

function whenValue(createdAt: number | undefined) {
  if (!createdAt) return <span className="muted">Unknown</span>;

  return (
    <Hint text={formatDate(createdAt)} plain>
      <span>
        {formatDate(createdAt)} · {formatTimeline(createdAt)}
      </span>
    </Hint>
  );
}

export function FeedbackDetailSummary({ slug, agentId, agentName, agentImage, chain, row }: Props) {
  return (
    <section className="panel tab-panel feedback-detail-summary">
      <dl className="identity-list">
        <div className="identity-row">
          <dt>Agent</dt>
          <dd>
            <Link
              to="/agents/$slug/$id"
              params={{ slug, id: agentId }}
              className="address-mark feedback-agent-link"
            >
              <span aria-hidden="true">
                <AgentAvatar
                  image={agentImage}
                  label={agentName}
                  seed={`${chain.chainId}:${agentId}`}
                />
              </span>
              {agentName}
            </Link>
          </dd>
        </div>
        <div className="identity-row">
          <dt>Reviewer</dt>
          <dd>
            <Hint text={row.client} plain>
              <Link
                to="/reviewers/$slug/$address"
                params={{ slug, address: row.client }}
                className="address-mark mono"
              >
                <AddressIdenticon address={row.client} />
                {shortAddress(row.client)}
              </Link>
            </Hint>
          </dd>
        </div>
        <div className="identity-row">
          <dt>Value</dt>
          <dd>
            <b>{formatScore(row.value)}</b>
          </dd>
        </div>
        {tagsRow(row)}
        <div className="identity-row">
          <dt>Received</dt>
          <dd>{whenValue(row.createdAt)}</dd>
        </div>
        {endpointRow(row.endpoint)}
        <div className="identity-row">
          <dt>Feedback file</dt>
          <dd>
            {row.feedbackURI ? (
              <FeedbackNote uri={row.feedbackURI} />
            ) : (
              <span className="muted">none</span>
            )}
            {evidenceUrl(row.feedbackURI) ? (
              <a href={evidenceUrl(row.feedbackURI)} target="_blank" rel="noopener noreferrer">
                {' '}
                · open ↗
              </a>
            ) : null}
          </dd>
        </div>
      </dl>
      {row.responses?.length ? <FeedbackRepliesList chain={chain} replies={row.responses} /> : null}
    </section>
  );
}
