import { forwardRef, useImperativeHandle, useLayoutEffect, useRef, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { groupThousands } from '@/lib/money';

export interface AmountInputProps {
  /** Plain number text without separators, e.g. "2500.50". */
  value: string;
  onChange: (value: string) => void;
  currency?: string;
  label?: string;
  helperText?: string;
  error?: string;
  placeholder?: string;
  id?: string;
  /** The field that gets the focus when its sheet opens. */
  isFirstField?: boolean;
  className?: string;
}

/**
 * The amount is one large, centred figure with the currency right beside it, and it
 * shows thousands separators while typing. The whole box focuses the field.
 */
export const AmountInput = forwardRef<HTMLInputElement, AmountInputProps>(
  (
    {
      value,
      onChange,
      currency,
      label,
      helperText,
      error,
      placeholder = '0',
      id = 'amount',
      isFirstField = false,
      className = '',
    },
    ref
  ) => {
    const { t } = useTranslation();
    const currencyLabel = currency || t('common.currency');
    const fieldLabel = label || t('common.amount');
    const inputRef = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

    const shown = groupThousands(value);
    // Digits left of the caret, so an added comma does not move it.
    const justFocused = useRef(false);
    const caret = useRef<number | null>(null);

    useLayoutEffect(() => {
      const input = inputRef.current;
      if (!input) return;
      if (caret.current === null) {
        // Filled in for him while he is here: typing replaces it.
        if (document.activeElement === input) input.select();
        return;
      }
      let position = 0;
      for (let seen = 0; position < shown.length && seen < caret.current; position++) {
        if (shown[position] !== ',') seen++;
      }
      input.setSelectionRange(position, position);
      caret.current = null;
    }, [shown]);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
      const typed = e.target.value;
      // A pasted "ብር 1,500" is 1500.
      const raw = typed.replace(/[^\d.]/g, '');
      if (typed !== '' && raw === '') return;
      // Up to 8 digits and 2 decimals.
      if (raw !== '' && !/^\d{0,8}(\.\d{0,2})?$/.test(raw)) return;
      const end = e.target.selectionStart ?? typed.length;
      caret.current = typed.slice(0, end).replace(/[^\d.]/g, '').length;
      onChange(raw);
    };

    const text = shown || placeholder;
    // Shrinks long amounts so they always fit in the box; cqw is the width of the row.
    const fit = `min(2.75rem, ${(100 / (text.length * 0.62 + currencyLabel.length * 0.45 + 0.6)).toFixed(1)}cqw)`;

    return (
      <div className={className}>
        <label
          htmlFor={id}
          className={`block cursor-text rounded-xl border-[1.5px] bg-card px-4 pb-4 pt-3 text-center transition-colors duration-150 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30 ${
            error ? 'border-destructive' : 'border-input'
          }`}
        >
          <span className="block text-sm font-semibold text-muted-foreground">{fieldLabel}</span>
          <span className="@container mt-1 block">
            <span
              className="money-figures inline-flex max-w-full items-baseline justify-center gap-[0.25em] font-bold leading-tight text-foreground"
              style={{ fontSize: fit }}
            >
              <span
                aria-hidden="true"
                className="shrink-0 text-[0.5em] font-semibold text-muted-foreground"
              >
                {currencyLabel}
              </span>
              <span className="inline-grid min-w-0">
                <span
                  aria-hidden="true"
                  className="invisible col-start-1 row-start-1 whitespace-pre px-[0.06em]"
                >
                  {text}
                </span>
                <input
                  ref={inputRef}
                  id={id}
                  type="text"
                  size={1}
                  inputMode="decimal"
                  autoComplete="off"
                  value={shown}
                  data-first-field={isFirstField || undefined}
                  onChange={handleChange}
                  // The first tap selects the whole amount, so a new one replaces it instead of
                  // landing between the old digits. The next tap places the caret.
                  onFocus={(e) => {
                    e.target.select();
                    justFocused.current = true;
                  }}
                  onMouseUp={(e) => {
                    if (justFocused.current) e.preventDefault();
                    justFocused.current = false;
                  }}
                  placeholder={placeholder}
                  aria-invalid={!!error}
                  aria-describedby={error ? `${id}-error` : helperText ? `${id}-helper` : undefined}
                  className="col-start-1 row-start-1 w-0 min-w-full border-none bg-transparent p-0 text-center font-bold tracking-[inherit] text-foreground placeholder:text-input focus:outline-none"
                />
              </span>
            </span>
          </span>
        </label>

        {error ? (
          <p
            id={`${id}-error`}
            role="alert"
            className="mt-2 text-sm font-semibold text-destructive"
          >
            {error}
          </p>
        ) : helperText ? (
          <p id={`${id}-helper`} className="mt-2 text-sm text-muted-foreground">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  }
);

AmountInput.displayName = 'AmountInput';

export default AmountInput;
