import { useEffect, useState } from 'react';
import { BrandLoader } from '../../../shared/ui';

function useLoadingPercent(): number {
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const start = performance.now();

    const timer = window.setInterval(() => {
      const elapsed = performance.now() - start;

      setPercent(Math.min(95, Math.round(95 * (1 - Math.exp(-elapsed / 6000)))));
    }, 100);

    return () => window.clearInterval(timer);
  }, []);

  return percent;
}

export function NetworkLoading() {
  const percent = useLoadingPercent();

  return (
    <div className="network-loading" aria-busy="true" aria-live="polite">
      <BrandLoader label="Loading the latest feedback" />
      <div
        className="loading-percent"
        role="progressbar"
        aria-label="Reading the full feedback history"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        {percent}%
      </div>
    </div>
  );
}
