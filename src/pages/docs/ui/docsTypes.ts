import { METRIC_GROUPS } from '../../../shared/lib/explorer';

export type GuideGroup = (typeof METRIC_GROUPS)[number];

/** One guide entry; `rule`, `where` and `caveat` are optional per metric. */
export type GuideMetric = {
  readonly id: string;
  readonly name: string;
  readonly summary: string;
  readonly rule?: string;
  readonly where?: string;
  readonly caveat?: string;
};
