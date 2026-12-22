import type { ReactNode } from 'react';

interface ReportSectionProps {
  id: string;
  title: string;
  hint?: string;
  children: ReactNode;
}

export function ReportSection({ id, title, hint, children }: ReportSectionProps) {
  return (
    <section aria-labelledby={id} className="space-y-3">
      <div>
        <h2 id={id} className="text-lg font-bold text-foreground">
          {title}
        </h2>
        {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </section>
  );
}
