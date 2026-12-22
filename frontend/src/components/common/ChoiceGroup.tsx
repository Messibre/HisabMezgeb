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
 * Pick one. Every choice is a full 48px target, and the chosen one is marked with a
 * check, a thicker edge and bold text, so it never depends on colour alone.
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

  const layoutClass =
    layout === 'row'
      ? 'flex flex-wrap gap-2'
      : layout === 'wrap'
        ? 'flex flex-wrap gap-2'
        : 'grid gap-2';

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
              className={`flex min-h-12 max-w-full items-center gap-1.5 rounded-lg border-[1.5px] px-3 py-2 text-sm transition-colors duration-150 ${
                layout === 'stack' ? 'justify-between text-left' : 'justify-center text-center'
              } ${layout === 'row' ? 'flex-auto' : ''} ${
                isSelected
                  ? 'border-primary bg-primary-container font-semibold text-on-primary-container'
                  : 'border-outline-variant bg-card font-medium text-foreground hover:bg-muted'
              }`}
            >
              {isSelected && layout !== 'stack' && (
                <Check className="h-4 w-4 shrink-0" strokeWidth={3} aria-hidden="true" />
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
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
