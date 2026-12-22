export default function ProgressBar({ percent, label }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2 overflow-hidden rounded-full bg-rule"
    >
      <div className="h-full rounded-full bg-line transition-[width]" style={{ width: `${percent}%` }} />
    </div>
  );
}
