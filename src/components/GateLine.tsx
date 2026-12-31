import type { GateId, Project } from '../types';
import { GATE_DEFINITIONS } from '../data/constants';
import { formatCompactCurrency } from '../utils/helpers';

const GATE_IDS: GateId[] = [0, 1, 2, 3, 4];

interface GateLineProps {
  projects: Project[];
}

/** The portfolio laid out along the five tollgates, sized by estimated value. */
export function GateLine({ projects }: GateLineProps) {
  const gates = GATE_IDS.map((id) => {
    const atGate = projects.filter((p) => p.currentGate === id);
    const waiting = atGate.filter((p) => p.gates[id]?.status === 'in_review');
    const sum = (list: Project[]) => list.reduce((total, p) => total + p.estimatedBudget, 0);
    return {
      id,
      name: GATE_DEFINITIONS[id].name.replace(/^Gate \d: /, ''),
      count: atGate.length,
      total: sum(atGate),
      waiting: sum(waiting),
    };
  });
  const max = Math.max(...gates.map((g) => g.total), 1);

  return (
    <ol className="grid gap-y-4 min-[900px]:grid-cols-5">
      {gates.map((gate) => (
        <li
          key={gate.id}
          className="grid grid-cols-[1fr_auto] gap-x-3 min-[900px]:flex min-[900px]:flex-col min-[900px]:justify-end min-[900px]:text-center"
        >
          <p className="order-2 min-[900px]:order-none text-right min-[900px]:text-center text-headline font-semibold tabular-nums min-[900px]:mb-1.5">
            {formatCompactCurrency(gate.total)}
          </p>

          <div className="order-3 min-[900px]:order-none col-span-2 mt-2 min-[900px]:mt-0 h-2.5 min-[900px]:h-auto flex justify-start min-[900px]:justify-center" aria-hidden>
            {gate.total > 0 && (
              <div
                className="gate-bar min-[900px]:max-w-20 rounded-full min-[900px]:rounded-none min-[900px]:rounded-t-[10px] overflow-hidden flex min-[900px]:flex-col-reverse"
                style={{ '--share': gate.total / max, animationDelay: `${gate.id * 40}ms` } as React.CSSProperties}
              >
                <div className="bg-accent-fill" style={{ flex: gate.waiting }} />
                <div className="bg-label-3" style={{ flex: gate.total - gate.waiting }} />
              </div>
            )}
          </div>

          {/* The road and its gate post. */}
          <div className="hidden min-[900px]:block relative h-px bg-separator mb-3" aria-hidden>
            <span className="absolute left-1/2 -translate-x-1/2 top-0 w-px h-2 bg-separator" />
          </div>

          <div className="order-1 min-[900px]:order-none">
            <p className="text-subhead font-semibold">{gate.name}</p>
            <p className="text-footnote text-label-2">
              Gate {gate.id} · {gate.count} {gate.count === 1 ? 'project' : 'projects'}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
