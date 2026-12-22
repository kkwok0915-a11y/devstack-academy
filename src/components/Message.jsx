import { Check, Lightbulb, X } from 'lucide-react';
import Text from './Text.jsx';

// The result of an exercise.
export function Message({ good, children }) {
  const Icon = good ? Check : X;
  return (
    <p
      role="status"
      className={`mt-4 flex gap-3 rounded-md px-4 py-3 ${good ? 'bg-good-soft' : 'bg-bad-soft'}`}
    >
      <Icon className={`mt-0.5 size-5 shrink-0 ${good ? 'text-good' : 'text-bad'}`} aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

// Help that people ask for.
export function Hint({ children }) {
  return (
    <p className="mt-4 flex gap-3 rounded-md bg-panel px-4 py-3">
      <Lightbulb className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <span>
        <Text>{children}</Text>
      </span>
    </p>
  );
}
