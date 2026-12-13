import type { NetworkEnv } from '../../../shared/lib/explorer';
import { ChainIcon, type SelectOption } from '../../../shared/ui';

export type ScopeGroup = { value: NetworkEnv; label: string; options: SelectOption[] };

type Props = {
  groups: ScopeGroup[];
  env: NetworkEnv;
  selected: string;
  onPick: (nextEnv: NetworkEnv, value: string) => void;
};

/** The grouped mainnet/testnet list behind the header scope trigger. */
export function ScopeOptions({ groups, env, selected, onPick }: Props) {
  return (
    <div className="select-viewport">
      {groups.map((group) => (
        <div className="scope-group" key={group.value} role="group" aria-label={group.label}>
          <div className="select-group-label" aria-hidden="true">
            {group.label}
          </div>
          {group.options.map((option) => {
            const checked = group.value === env && option.value === selected;

            return (
              <button
                key={`${group.value}:${option.value}`}
                type="button"
                className="select-item"
                role="option"
                aria-selected={checked}
                onClick={() => onPick(group.value, option.value)}
              >
                <span className="select-option">
                  {option.chainId !== undefined ? (
                    <ChainIcon chainId={option.chainId} name={option.label} size={15} />
                  ) : null}
                  {option.label}
                </span>
                <span className="select-check" aria-hidden="true">
                  {checked ? '✓' : ''}
                </span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
