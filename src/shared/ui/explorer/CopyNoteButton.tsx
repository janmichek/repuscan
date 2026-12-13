import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Hint } from './Hint';

const COPIED_MS = 1600;

export function CopyNoteButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), COPIED_MS);
    } catch {
      setCopied(false);
    }
  }

  const tip = copied ? 'Copied' : 'Copy text';

  return (
    <Hint text={tip} plain>
      <button
        type="button"
        className={`note-copy${copied ? ' copied' : ''}`}
        aria-label={copied ? 'Copied feedback text' : 'Copy feedback text'}
        onClick={() => {
          void copy();
        }}
      >
        {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      </button>
    </Hint>
  );
}
