import { CircleAlert } from 'lucide-react';

/** A problem with the whole form, said right above its button. */
export default function FormAlert({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-lg border-[1.5px] border-destructive bg-card px-4 py-3"
    >
      <CircleAlert className="mt-0.5 h-6 w-6 shrink-0 text-destructive" aria-hidden="true" />
      <p className="min-w-0 text-sm font-medium text-foreground">{message}</p>
    </div>
  );
}
