import { ChevronRight, CircleAlert, Plus } from 'lucide-react';
import type { Project, ProjectPriority, ProjectStatus } from '../types';
import { GATE_DEFINITIONS, PRIORITY_CONFIG, STATUS_CONFIG, TOLLGATE_STATUS_CONFIG } from '../data/constants';
import { formatCurrency, formatDate } from '../utils/helpers';
import { GateLine } from '../components/GateLine';
import { GateProgress } from '../components/GateProgress';

interface DashboardProps {
  projects: Project[];
  onViewProject: (project: Project) => void;
  onViewAll: () => void;
  onNewRequest: () => void;
}

const STATUS_ORDER: ProjectStatus[] = ['active', 'on_hold', 'draft', 'completed', 'cancelled'];
const PRIORITY_ORDER: ProjectPriority[] = ['critical', 'high', 'medium', 'low'];

export function Dashboard({ projects, onViewProject, onViewAll, onNewRequest }: DashboardProps) {
  const waitingCount = projects.filter((p) => p.gates.some((g) => g.status === 'in_review')).length;
  const totalBudget = projects.reduce((sum, p) => sum + p.estimatedBudget, 0);

  const recentProjects = [...projects]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  const statusRows = STATUS_ORDER.map((status) => ({
    label: STATUS_CONFIG[status].label,
    count: projects.filter((p) => p.status === status).length,
  })).filter((row) => row.count > 0);

  const priorityRows = PRIORITY_ORDER.map((priority) => ({
    label: PRIORITY_CONFIG[priority].label,
    count: projects.filter((p) => p.priority === priority).length,
  })).filter((row) => row.count > 0);

  return (
    <div className="space-y-8 text-label">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-large-title font-bold">Dashboard</h2>
          <p className="text-headline text-label-2 mt-1">
            {waitingCount === 0
              ? 'No gates are waiting for review.'
              : `${waitingCount} of ${projects.length} projects ${waitingCount === 1 ? 'is' : 'are'} waiting for a gate review.`}
          </p>
        </div>
        <button
          onClick={onNewRequest}
          className="min-h-11 pl-4 pr-5 rounded-full bg-accent-fill text-white text-subhead font-semibold flex items-center gap-1.5 active:opacity-80"
        >
          <Plus className="w-[1.125rem] h-[1.125rem]" strokeWidth={2.5} aria-hidden />
          New Request
        </button>
      </header>

      <section aria-labelledby="gate-line-title" className="bg-cell rounded-card p-5 min-[900px]:p-6">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 mb-6">
          <div>
            <h3 id="gate-line-title" className="text-title-2 font-bold">Value by Gate</h3>
            <p className="text-subhead text-label-2">{formatCurrency(totalBudget)} estimated in total</p>
          </div>
          <div className="flex gap-4 text-footnote text-label-2 pt-1.5">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[3px] bg-accent-fill" aria-hidden /> Waiting for review
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[3px] bg-label-3" aria-hidden /> Not in review
            </span>
          </div>
        </div>
        <GateLine projects={projects} />
      </section>

      <div className="grid gap-8 min-[1100px]:grid-cols-[minmax(0,1fr)_17rem] items-start">
        <section aria-labelledby="recent-title">
          <div className="flex items-center justify-between mb-2 px-1">
            <h3 id="recent-title" className="text-title-2 font-bold">Recently Updated</h3>
            <button
              onClick={onViewAll}
              className="min-h-11 px-2 -mr-2 rounded-lg text-subhead text-accent-text hover:underline"
            >
              Show All
            </button>
          </div>
          <ul className="bg-cell rounded-card overflow-hidden">
            {recentProjects.map((project) => (
              <ProjectRow key={project.id} project={project} onView={() => onViewProject(project)} />
            ))}
          </ul>
        </section>

        <div className="grid gap-8 min-[600px]:max-[1100px]:grid-cols-2">
          <CountList title="Status" rows={statusRows} />
          <CountList title="Priority" rows={priorityRows} />
        </div>
      </div>
    </div>
  );
}

function ProjectRow({ project, onView }: { project: Project; onView: () => void }) {
  const gateStatus = project.gates[project.currentGate]?.status ?? 'not_started';
  const gateName = GATE_DEFINITIONS[project.currentGate].name.replace(/^Gate \d: /, '');
  const details = [
    gateName,
    TOLLGATE_STATUS_CONFIG[gateStatus].label,
    project.status !== 'active' && STATUS_CONFIG[project.status].label,
  ].filter(Boolean);

  return (
    <li className="group">
      <button
        onClick={onView}
        className="w-full pl-5 text-left hover:bg-fill-2 active:bg-fill focus-visible:-outline-offset-3 focus-visible:rounded-card"
      >
        <span className="flex items-center gap-4 pr-4 py-3.5 border-b-[0.5px] border-separator group-last:border-0">
          <span className="flex-1 min-w-0">
            <span className="block text-headline font-semibold text-pretty">{project.title}</span>
            <span className="flex flex-wrap items-center gap-x-2 text-subhead text-label-2 mt-0.5">
              {project.priority === 'critical' && (
                <span className="inline-flex items-center gap-1 font-semibold text-critical">
                  <CircleAlert className="w-[0.9375rem] h-[0.9375rem]" aria-hidden /> Critical
                </span>
              )}
              <span>{details.join(' · ')}</span>
            </span>
          </span>
          <span className="hidden min-[600px]:block w-28 shrink-0 min-[600px]:mr-2">
            <GateProgress currentGate={project.currentGate} gates={project.gates} compact />
          </span>
          <span className="min-w-24 min-[600px]:w-28 shrink-0 text-right">
            <span className="block text-headline tabular-nums">{formatCurrency(project.estimatedBudget, project.currency)}</span>
            <span className="block text-footnote text-label-2 mt-0.5">{formatDate(project.updatedAt)}</span>
          </span>
          <ChevronRight className="w-4 h-4 shrink-0 text-label-3" strokeWidth={2.5} aria-hidden />
        </span>
      </button>
    </li>
  );
}

function CountList({ title, rows }: { title: string; rows: { label: string; count: number }[] }) {
  return (
    <section>
      <h3 className="text-title-2 font-bold px-1 mb-2 min-h-11 flex items-center">{title}</h3>
      <dl className="bg-cell rounded-card pl-5">
        {rows.map((row) => (
          <div
            key={row.label}
            className="min-h-11 pr-5 flex items-center justify-between text-headline font-normal border-b-[0.5px] border-separator last:border-0"
          >
            <dt>{row.label}</dt>
            <dd className="text-label-2 tabular-nums">{row.count}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
