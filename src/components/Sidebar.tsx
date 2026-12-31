import { BarChart3, ClipboardList, LayoutDashboard, SquarePen } from 'lucide-react';
import { cn } from '../utils/helpers';

type Page = 'dashboard' | 'intake' | 'projects' | 'analytics';

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  projectCount: number;
  pendingCount: number;
}

const NAV_ITEMS: { id: Page; label: string; icon: React.ElementType }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: ClipboardList },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

/** A floating sidebar on wide layouts and a floating tab bar on narrow ones. */
export function Sidebar({ currentPage, onNavigate, projectCount, pendingCount }: SidebarProps) {
  return (
    <>
      <aside className="glass hidden min-[900px]:flex flex-col fixed left-2.5 top-2.5 bottom-2.5 w-60 z-40 rounded-card p-3 text-label">
        <div className="flex items-center justify-between pl-2.5 pb-3">
          <h1 className="text-headline font-semibold">Tollgates</h1>
          <button
            onClick={() => onNavigate('intake')}
            aria-label="New Request"
            title="New Request"
            aria-current={currentPage === 'intake' ? 'page' : undefined}
            className={cn(
              'w-8 h-8 rounded-full flex items-center justify-center hover:bg-fill-2 active:bg-fill',
              currentPage === 'intake' && 'bg-fill',
            )}
          >
            <SquarePen className="w-[1.125rem] h-[1.125rem]" aria-hidden />
          </button>
        </div>

        <nav aria-label="Main" className="flex-1 space-y-0.5 overflow-y-auto p-0.5 -m-0.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = currentPage === id;
            return (
              <button
                key={id}
                onClick={() => onNavigate(id)}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'w-full min-h-9 flex items-center gap-2.5 px-2.5 rounded-[10px] text-left text-subhead',
                  isActive ? 'bg-fill font-semibold' : 'hover:bg-fill-2',
                )}
              >
                <Icon className="w-[1.125rem] h-[1.125rem] text-accent-text shrink-0" aria-hidden />
                <span className="flex-1">{label}</span>
                {id === 'projects' && projectCount > 0 && (
                  <span className={cn('text-footnote font-normal tabular-nums', !isActive && 'text-label-2')}>{projectCount}</span>
                )}
                {id === 'dashboard' && pendingCount > 0 && (
                  <span className={cn('text-footnote font-normal tabular-nums', !isActive && 'text-label-2')}>
                    {pendingCount}
                    <span className="sr-only"> waiting for review</span>
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="px-2.5 pt-3">
          <p className="text-footnote font-semibold">Sarah Mitchell</p>
          <p className="text-footnote text-label-2">Procurement Director</p>
        </div>
      </aside>

      <nav
        aria-label="Main"
        className="glass min-[900px]:hidden fixed z-40 left-1/2 -translate-x-1/2 bottom-[max(1rem,env(safe-area-inset-bottom))] rounded-full p-1 flex text-label"
      >
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = currentPage === id;
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'min-w-24 min-h-[3.25rem] px-3 rounded-full flex flex-col items-center justify-center gap-1 text-caption font-semibold',
                isActive && 'bg-fill-2 text-accent-text',
              )}
            >
              <Icon className="w-5 h-5" aria-hidden />
              {label}
            </button>
          );
        })}
      </nav>
    </>
  );
}
