import { computeFeedbackStats } from '../../../lib/explorer/data/feedbackStats';
import { buildReputationReport } from '../../../lib/explorer/data/reputation/report';
import type { ScanScore } from '../../../lib/explorer/data/scan';
import { buildTrustReport } from '../../../lib/explorer/data/trustReport';
import type { AgentDetail, RegistrationFile } from '../../../lib/explorer/data/types';
import { formatNumber, formatPercent } from '../../../lib/explorer/format';
import type { TagScale } from '@shared/reputation';
import type { Tile } from '../tileTypes';

type Scan = {
  data?: ScanScore | null | undefined;
  error?: string | undefined;
  loading: boolean;
};

type Args = {
  agent: AgentDetail;
  file: RegistrationFile | null | undefined;
  ownerAgentCount: number | null | undefined;
  tagScales: Record<string, TagScale> | undefined;
  scan: Scan;
};

type View = {
  self: string[];
  stats: ReturnType<typeof computeFeedbackStats>;
  report: ReturnType<typeof buildTrustReport>;
  rep: ReturnType<typeof buildReputationReport>;
};

type ReputationView = View & { tiles: Tile[] };

const CONFIDENCE_TONE = {
  low: 'warn',
  medium: undefined,
  high: 'good',
} satisfies Record<string, Tile['tone']>;

const CONFIDENCE_STEPS = {
  low: 1,
  medium: 2,
  high: 3,
} satisfies Record<string, number>;

const LEVEL = {
  high: { word: 'high risk', tone: 'bad', severity: 3 },
  warn: { word: 'needs a look', tone: 'warn', severity: 2 },
  info: { word: 'notes only', tone: undefined, severity: 1 },
  clean: { word: 'no findings', tone: 'good', severity: 0 },
} satisfies Record<string, { word: string; tone: Tile['tone']; severity: number }>;

function intervalText(rep: View['rep']): string {
  if (!rep.interval) return 'too few rating units for an interval';

  return `80% interval ${formatNumber(rep.interval[0])}–${formatNumber(rep.interval[1])}`;
}

function filteredTile(rep: View['rep']): Tile {
  return {
    label: 'Filtered score',
    value: rep.unrated ? 'Unrated' : formatNumber(rep.score),
    hint: rep.unrated ? 'no rating rows' : intervalText(rep),
    title: rep.unrated
      ? 'No review here is a rating. Telemetry, outcomes and quantities are listed, never averaged into a score.'
      : `One vote per wallet, ratings only, neutral prior of ${rep.params.alpha0} wallets. ${rep.confidence} confidence.`,
    docs: 'filtered-score',
    tone: rep.unrated ? 'quiet' : 'main',
    word: rep.unrated,
    meter: rep.unrated ? undefined : { kind: 'gauge', value: rep.score, band: rep.interval },
  };
}

function confidenceTile(rep: View['rep']): Tile {
  const wallets = rep.funnel.wallets === 1 ? 'wallet' : 'wallets';
  const units = rep.funnel.units === 1 ? 'unit' : 'units';

  return {
    label: 'Confidence',
    value: rep.confidence,
    hint: `${rep.funnel.wallets} ${wallets} · ${rep.funnel.units} ${units}`,
    title: `${formatNumber(rep.concentration.neff)} effective voices; the largest wallet holds ${formatPercent(rep.concentration.top1)} of the weight.`,
    docs: 'confidence',
    tone: CONFIDENCE_TONE[rep.confidence],
    word: true,
    meter: { kind: 'steps', filled: CONFIDENCE_STEPS[rep.confidence], total: 3 },
  };
}

function riskTile(stats: View['stats']): Tile {
  const level = LEVEL[stats.level];

  return {
    label: 'Risk',
    value: level.word,
    hint: stats.signals.length
      ? `${stats.signals.length} signal${stats.signals.length === 1 ? '' : 's'}`
      : 'nothing flagged',
    title: 'Worst level among the signals on the Overview tab',
    docs: 'risk-level',
    tone: level.tone,
    word: true,
    meter: { kind: 'severity', level: level.severity, max: 3 },
  };
}

function scanHint(scan: Scan): string {
  if (scan.data) return `8004scan ${formatNumber(scan.data.total)}`;

  return scan.error ? '8004scan unreachable' : '';
}

function rawCount(agent: AgentDetail, view: View): string {
  const onchain = agent.reputation;
  const total = onchain?.count ?? view.stats.coverage.total;

  return `n = ${total}${onchain?.capped ? ' (capped)' : ''}`;
}

function rawHint(agent: AgentDetail, view: View, scan: Scan, rawValue: number | null) {
  const gap = rawValue !== null && view.rep.score !== null ? rawValue - view.rep.score : null;
  const parts = [rawCount(agent, view)];

  if (gap !== null && gap > 0.5) parts.push(`+${formatNumber(gap)} vs filtered`);

  if (view.rep.counts.unknown) parts.push(`${view.rep.counts.unknown} unclassified not scored`);

  const scanText = scanHint(scan);

  if (scanText) parts.push(scanText);

  return parts.join(' · ');
}

function rawTile(agent: AgentDetail, view: View, scan: Scan): Tile {
  const onchain = agent.reputation;
  const rawValue = onchain?.average ?? view.rep.raw;

  return {
    label: 'Raw on-chain',
    value: formatNumber(rawValue),
    hint: rawHint(agent, view, scan, rawValue),
    title:
      "Plain mean of non-revoked rows: the registry's getSummary on RPC networks, or the mean of the rows loaded from an indexer. It mixes ratings with telemetry and quantities, so it is a baseline, not a quality score. Untagged or unknown-tag rows are listed but cannot be classified or scored.",
    docs: 'raw-onchain',
    meter: rawValue === null ? undefined : { kind: 'gauge', value: rawValue },
  };
}

/** The reputation numbers and tile copy, with no fetch and no React state. */
export function buildReputationView({
  agent,
  file,
  ownerAgentCount,
  tagScales,
  scan,
}: Args): ReputationView {
  const self = [agent.owner, agent.agentWallet].filter(
    (address): address is NonNullable<typeof address> => address != null
  );

  const context: Parameters<typeof computeFeedbackStats>[1] = {
    owner: agent.owner,
    agentWallet: agent.agentWallet,
  };

  if (file) context.services = file.services.map((service) => service.endpoint);

  if (ownerAgentCount != null) context.ownerAgents = ownerAgentCount;

  const stats = computeFeedbackStats(agent.feedback, context);
  const report = buildTrustReport(agent.feedback, stats, self);
  const scales = tagScales ? new Map(Object.entries(tagScales)) : undefined;
  const options: Parameters<typeof buildReputationReport>[1] = { self };

  if (scales) options.scales = scales;

  const rep = buildReputationReport(agent.feedback, options);
  const view = { self, stats, report, rep };

  return {
    ...view,
    tiles: [filteredTile(rep), confidenceTile(rep), riskTile(stats), rawTile(agent, view, scan)],
  };
}
