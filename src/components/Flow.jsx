import { ArrowRight } from 'lucide-react';
import Text from './Text.jsx';

// Everybody who can send or receive something, each with the colour of a line on the map.
const PARTIES = {
  app: { name: 'iPhone app', color: 'swiftui' },
  copy: { name: 'Copy on the phone', color: 'swift' },
  other: { name: 'Another phone', color: 'swift' },
  server: { name: 'Server', color: 'mobile' },
  node: { name: 'Node.js', color: 'nodejs' },
  spring: { name: 'Spring Boot', color: 'springboot' },
  db: { name: 'Database', color: 'github' },
  signin: { name: 'Sign-in service', color: 'react' },
  storage: { name: 'Storage', color: 'react' },
  apple: { name: 'Apple', color: 'nextjs' },
};
export const isParty = (id) => Object.hasOwn(PARTIES, id);

const colorOf = (id) => `var(--t-${PARTIES[id].color})`;

function Dot({ id }) {
  return <span className="size-3 shrink-0 rounded-full" style={{ background: colorOf(id) }} aria-hidden="true" />;
}

// One arrow between two vertical lines. A step that stays in one place is a ring on its line.
function Arrow({ from, to, order }) {
  const center = (id) => ((order.indexOf(id) + 0.5) * 100) / order.length;
  const [start, end] = [center(from), center(to)];
  return (
    <div className="relative hidden md:block" aria-hidden="true">
      {order.map((id) => (
        <span
          key={id}
          className="absolute inset-y-0 w-1.5 -translate-x-1/2"
          style={{ left: `${center(id)}%`, background: colorOf(id) }}
        />
      ))}
      {from === to ? (
        <span
          className="absolute top-6 size-6 -translate-1/2 rounded-full border-[5px] bg-ground"
          style={{ left: `${start}%`, borderColor: colorOf(from) }}
        />
      ) : (
        <>
          <span
            className="absolute top-6 h-0.5 -translate-y-1/2 bg-ink"
            style={{ left: `${Math.min(start, end)}%`, width: `${Math.abs(end - start)}%` }}
          />
          <span
            className="absolute top-6 size-3.5 -translate-1/2 rounded-full border-2 border-ground bg-ink"
            style={{ left: `${start}%` }}
          />
          <svg
            viewBox="0 0 12 16"
            className="absolute top-6 h-4 w-3"
            style={{
              left: `${end}%`,
              transform: `translate(${end > start ? '-115%' : '15%'}, -50%) ${end > start ? '' : 'scaleX(-1)'}`,
            }}
          >
            <path d="M0 0 12 8 0 16Z" fill="var(--ink)" />
          </svg>
        </>
      )}
    </div>
  );
}

// Who sends what to whom, from top to bottom. On a phone, each step names the two sides
// instead of drawing the lines.
export default function Flow({ flow }) {
  const nameOf = (id) => flow.names?.[id] ?? PARTIES[id].name;
  const order = [...new Set(flow.steps.flatMap(([from, to]) => [from, to]))];
  const columns = { gridTemplateColumns: `minmax(0, ${order.length * 5.75}rem) minmax(13rem, 1fr)` };

  return (
    <section className="mt-10 text-base leading-normal">
      <h2 className="text-2xl">{flow.title}</h2>

      <div className="mt-5 hidden gap-x-6 md:grid" style={columns} aria-hidden="true">
        <div className="flex">
          {order.map((id) => (
            <div key={id} className="flex flex-1 flex-col items-center justify-end gap-2 px-1">
              <span className="text-center text-[0.9375rem] leading-tight font-semibold">{nameOf(id)}</span>
              <span className="size-5 rounded-full border-[5px] bg-ground" style={{ borderColor: colorOf(id) }} />
            </div>
          ))}
        </div>
      </div>

      <ol className="mt-4 divide-y divide-rule border-y border-rule md:mt-0 md:divide-y-0 md:border-t-0">
        {flow.steps.map(([from, to, message, explanation], i) => (
          <li key={i} className="gap-x-6 py-4 md:grid md:py-0" style={columns}>
            <Arrow from={from} to={to} order={order} />
            <div className="md:py-3">
              <p className="mb-1 flex flex-wrap items-center gap-x-2 text-[0.9375rem] md:sr-only">
                <Dot id={from} />
                {nameOf(from)}
                {from !== to && (
                  <>
                    <ArrowRight className="size-4" aria-label="to" />
                    <Dot id={to} />
                    {nameOf(to)}
                  </>
                )}
              </p>
              <p className="font-semibold break-words">{message}</p>
              {explanation && (
                <p className="text-mute">
                  <Text>{explanation}</Text>
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
