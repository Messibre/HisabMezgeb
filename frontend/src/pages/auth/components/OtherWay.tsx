import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

interface OtherWayProps {
  question: string;
  label: string;
  to: string;
  /** Carried over so he does not type it twice. */
  phoneNumber: string;
}

/** The way from login to register and back: a real button, quieter than the main one. */
export default function OtherWay({ question, label, to, phoneNumber }: OtherWayProps) {
  return (
    <div className="mt-8 border-t border-border pt-6">
      <p className="mb-3 text-sm text-muted-foreground">{question}</p>
      <Button asChild variant="outline" className="w-full">
        <Link to={to} state={{ phoneNumber }}>
          {label}
        </Link>
      </Button>
    </div>
  );
}
