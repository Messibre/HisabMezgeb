import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { Loader2 } from 'lucide-react';

import { cn } from '@/lib/utils';

/**
 * Buttons are pills; text fields are rectangles with a visible edge (TextInput).
 * `default` is the one main action of a screen, everything else is quieter.
 */
const buttonVariants = cva(
  "inline-flex min-w-0 select-none items-center justify-center gap-2 rounded-full border-[1.5px] border-transparent text-center text-sm font-semibold transition-colors duration-150 active:translate-y-px disabled:cursor-not-allowed disabled:active:translate-y-0 aria-disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground hover:bg-primary-hover disabled:bg-surface-container-highest disabled:text-muted-foreground',
        outline:
          'border-input bg-card text-foreground hover:bg-muted disabled:text-muted-foreground',
        secondary:
          'bg-secondary text-secondary-foreground hover:brightness-97 dark:hover:brightness-110',
        ghost: 'text-primary hover:bg-muted',
        destructive:
          'bg-destructive text-destructive-foreground hover:brightness-90 disabled:opacity-60',
        'destructive-outline':
          'border-destructive/60 bg-card text-destructive hover:bg-destructive/8',
      },
      size: {
        default: 'min-h-12 px-5 py-2.5',
        lg: 'min-h-14 px-6 py-3 text-base',
        icon: 'size-12 p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

function Button({
  className,
  variant = 'default',
  size = 'default',
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    /** Shows a spinner and blocks taps. Pass the words for the busy state as children. */
    loading?: boolean;
  }) {
  const classes = cn(buttonVariants({ variant, size, className }));

  if (asChild) {
    return (
      <Slot.Root className={classes} {...props}>
        {children}
      </Slot.Root>
    );
  }

  return (
    <button
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Loader2 className="motion-safe:animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

export { Button, buttonVariants };
