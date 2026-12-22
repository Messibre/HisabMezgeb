import React, { forwardRef } from 'react';

export interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leadingIcon?: React.ReactNode;
  trailingElement?: React.ReactNode;
  hasError?: boolean;
}

/** A field you write in: white box, square corners, clear edge. Never pill shaped like a button. */
const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  ({ leadingIcon, trailingElement, hasError, className = '', ...props }, ref) => {
    return (
      <div className="relative flex w-full items-center">
        {leadingIcon && (
          <div className="pointer-events-none absolute left-4 flex items-center justify-center text-outline">
            {leadingIcon}
          </div>
        )}

        <input
          ref={ref}
          aria-invalid={hasError || undefined}
          className={`min-h-13 w-full min-w-0 rounded-lg border-[1.5px] bg-card px-4 py-2.5 text-base text-foreground transition-colors duration-150 placeholder:text-outline focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-muted ${
            leadingIcon ? 'pl-12' : ''
          } ${trailingElement ? 'pr-14' : ''} ${
            hasError
              ? 'border-destructive focus:border-destructive focus:ring-destructive/30'
              : 'border-input focus:border-primary focus:ring-primary/30'
          } ${className}`}
          {...props}
        />

        {trailingElement && (
          <div className="absolute right-0.5 flex items-center justify-center">
            {trailingElement}
          </div>
        )}
      </div>
    );
  }
);

TextInput.displayName = 'TextInput';

export default TextInput;
