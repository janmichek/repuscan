import type { FeedbackEvent } from '../../lib/explorer';
import type { TableColumn } from './tableColumns';

/** The columns shared by the network and reviewer latest-feedback tables. */
export function latestFeedbackColumns(includeReviewer: boolean): TableColumn<FeedbackEvent>[] {
  const columns: TableColumn<FeedbackEvent>[] = [
    {
      key: 'agent',
      label: 'Agent',
      value: (row) => row.agentName ?? `Agent #${row.tokenId}`,
    },
    { key: 'value', label: 'Value', numeric: true, value: (row) => row.value },
    { key: 'tags', label: 'Tags', static: true },
    { key: 'text', label: 'Text', static: true },
    { key: 'file', label: 'File', static: true },
    { key: 'when', label: 'Received', numeric: true, value: (row) => row.createdAt },
  ];

  if (includeReviewer) {
    columns.splice(1, 0, { key: 'reviewer', label: 'Reviewer', value: (row) => row.client });
  }

  return columns;
}
