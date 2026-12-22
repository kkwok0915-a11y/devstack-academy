// The round sign of a line, like on a metro map.
export default function Bullet({ track, size = 'medium' }) {
  const sizes = {
    small: 'size-7 text-[0.8125rem] leading-7',
    medium: 'size-10 text-base leading-10',
    large: 'size-14 text-2xl leading-14',
  };
  return (
    <span
      aria-hidden="true"
      style={{ '--line': `var(--t-${track.id})` }}
      className={`block shrink-0 rounded-full bg-line text-center font-bold text-on-line ${sizes[size]}`}
    >
      {/* inline-block keeps the underline of a link away from the letters */}
      <span className="inline-block">{track.code}</span>
    </span>
  );
}
