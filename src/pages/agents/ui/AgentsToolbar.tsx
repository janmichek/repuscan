type Props = {
  envLabel: string;
  network: { id: number; name: string } | undefined;
  networkCount: number;
  indexedCount: number;
};

export function AgentsToolbar({ envLabel, network, networkCount, indexedCount }: Props) {
  return (
    <div className="agents-toolbar">
      <div className="agents-meta">
        <span className="sr-only">
          {envLabel} · {network?.name ?? 'All networks'}
        </span>
        {!network && indexedCount < networkCount ? (
          <span className="agents-count">
            {indexedCount} of {networkCount} indexed
          </span>
        ) : null}
      </div>
    </div>
  );
}
