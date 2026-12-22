// Shows text in which `backticks` mark pieces of code.
export default function Text({ children }) {
  return children.split('`').map((part, i) =>
    i % 2 === 1 ? (
      <code key={i} className="rounded-sm bg-ink/8 px-1 py-0.5 font-mono text-[0.92em]">
        {part}
      </code>
    ) : (
      part
    )
  );
}
