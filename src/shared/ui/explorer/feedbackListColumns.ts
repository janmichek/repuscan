import type { ListRow } from './feedbackListTypes';
import type { TableColumn } from './tableColumns';

/** The agent-detail feedback table's columns, including the conditional ones. */
export function feedbackListColumns(hasStats: boolean, hasNotes: boolean): TableColumn<ListRow>[] {
  const columns: TableColumn<ListRow>[] = [
    { key: 'reviewer', label: 'Reviewer', value: (entry) => entry.row.client },
    { key: 'value', label: 'Value', numeric: true, value: (entry) => entry.row.value },
    { key: 'tags', label: 'Tags', value: (entry) => entry.row.tag1 },
  ];

  if (hasNotes) {
    columns.push({
      key: 'text',
      label: 'Text',
      static: true,
      hint: 'The text (or comment) field of the off-chain feedback file',
    });
  }

  if (hasStats) {
    columns.push(
      {
        key: 'weight',
        label: 'Authenticity',
        numeric: true,
        defaultDir: 'asc',
        hint: "Pattern-based authenticity weight, from 0 to 1; it is not the score's unit weight. Equal weights are ordered by the flags in the cell.",
        value: (entry) => entry.stats?.weight,
        tiebreak: (entry) => -(entry.stats?.flags.length ?? 0),
      },
      { key: 'link', label: 'Link', static: true }
    );
  }

  columns.push(
    { key: 'when', label: 'Received', numeric: true, value: (entry) => entry.row.createdAt },
    {
      key: 'replies',
      label: 'Replies',
      numeric: true,
      hint: 'appendResponse entries: agent replies, refunds, spam flags',
      value: (entry) => entry.row.responses?.length,
    }
  );

  return columns;
}
