import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { Check } from 'lucide-react';

export interface Choice<T extends string> {
  value: T;
  label: string;
  /** Second line, for example what a file type is good for. */
  hint?: string;
  /** Set when the label is written in another language than the page. */
  lang?: string;
}

export interface ChoiceGroupProps<T extends string> {
  choices: readonly Choice<T>[];
  /** Empty string means nothing chosen yet. */
  value: T | '';
  onChange: (value: T) => void;
  /** Visible name of the group. Use `ariaLabel` when the page already shows one. */
  label?: ReactNode;
  ariaLabel?: string;
  error?: string;
  /** `row` fills the width, `wrap` lets long words flow, `stack` is one per line. */
  layout?: 'row' | 'wrap' | 'stack';
  className?: string;
}

/**
 * Pick one. Every choice is a full 48px target, and the chosen one carries a check on
 * its corner, so it never depends on colour alone and choosing moves nothing.
 * Arrow keys move the choice, like native radio buttons.
 */
export default function ChoiceGroup<T extends string>({
  choices,
  value,
  onChange,
  label,
  ariaLabel,
  error,
  layout = 'row',
  className = '',
}: ChoiceGroupProps<T>) {
  const id = useId();
  const groupRef = useRef<HTMLDivElement>(null);
  const selectedIndex = choices.findIndex((c) => c.value === value);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? -1
          : 0;
    if (!step) return;
    e.preventDefault();
    const next = (index + step + choices.length) % choices.length;
    onChange(choices[next].value);
    groupRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  };

  const layoutClass = layout === 'stack' ? 'grid gap-2' : 'flex flex-wrap gap-2';

  return (
    <div className={`min-w-0 ${className}`}>
      {label && (
        <span id={`${id}-label`} className="mb-2 block text-sm font-semibold text-foreground">
          {label}
        </span>
      )}
      <div
        ref={groupRef}
        role="radiogroup"
        aria-label={ariaLabel}
        aria-labelledby={label ? `${id}-label` : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={layoutClass}
      >
        {choices.map((choice, i) => {
          const isSelected = i === selectedIndex;
          return (
            <button
              key={choice.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              lang={choice.lang}
              tabIndex={isSelected || (selectedIndex === -1 && i === 0) ? 0 : -1}
              onClick={() => onChange(choice.value)}
              onKeyDown={(e) => handleKeyDown(e, i)}
              className={`relative flex min-h-12 max-w-full items-center gap-3 rounded-lg border-[1.5px] px-3 py-2 text-sm font-semibold transition-colors duration-150 ${
                layout === 'stack' ? 'justify-between text-left' : 'justify-center text-center'
              } ${layout === 'row' ? 'flex-auto' : ''} ${
                isSelected
                  ? 'border-primary bg-primary-container text-on-primary-container'
                  : 'border-outline-variant bg-card text-foreground hover:bg-muted'
              }`}
            >
              {isSelected && layout !== 'stack' && (
                <span
                  aria-hidden="true"
                  className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground"
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
              )}
              <span className="min-w-0">
                {choice.label}
                {choice.hint && (
                  <span className="block text-xs font-normal text-muted-foreground">
                    {choice.hint}
                  </span>
                )}
              </span>
              {layout === 'stack' && (
                <span
                  aria-hidden="true"
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-[1.5px] ${
                    isSelected
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-input'
                  }`}
                >
                  {isSelected && <Check className="h-4 w-4" strokeWidth={3} />}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm font-semibold text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
