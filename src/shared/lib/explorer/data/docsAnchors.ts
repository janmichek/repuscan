import { METRIC_GROUPS } from './metricsGuide';

/** Page-level `id`s inside /docs, outside the metric guide. */
const DOCS_SECTION_ANCHORS = [
  'entities',
  'vocabulary',
  'how',
  'rules',
  'metrics',
  'examples',
  'calibration',
  'api',
  'limits',
  'sources',
  'sybil',
] as const;

export type DocsSectionAnchor = (typeof DOCS_SECTION_ANCHORS)[number];
export type MetricGroupAnchor = (typeof METRIC_GROUPS)[number]['id'];
export type MetricAnchor = (typeof METRIC_GROUPS)[number]['metrics'][number]['id'];

/** Every id a Docs “More” link may land on. Keep the docs page in sync. */
export type DocsAnchor = DocsSectionAnchor | MetricGroupAnchor | MetricAnchor;
