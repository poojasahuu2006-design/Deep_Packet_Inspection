import { SUPPORTED_APPS } from '../../data/apps.js';
import { AppLogo } from '../common/AppLogo.jsx';

export function QuickBlockGrid({ rules, onQuickToggleApp }) {
  const blockedSet = new Set(
    (rules || [])
      .filter((r) => r.enabled && r.type === 'APP' && r.action === 'DROP')
      .map((r) => String(r.value).toLowerCase())
  );

  return (
    <section className="card-surface p-5 pb-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-[#101828]">Quick block applications</h2>
          <p className="text-xs text-[#667085]">
            Toggle any monitored app between allowed and blocked in one click.
          </p>
        </div>
        <span className="rounded-md border border-[#FECDCA] bg-[#FEF3F2] px-2.5 py-1 font-mono text-xs font-semibold text-[#D92D20]">
          {blockedSet.size} / {SUPPORTED_APPS.length} blocked
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {SUPPORTED_APPS.map((app) => {
          const isBlocked = blockedSet.has(app.name.toLowerCase());
          return (
            <button
              key={app.key}
              type="button"
              data-testid={`app-quick-block-${app.key}`}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                onQuickToggleApp(app.name, {
                  x: rect.left + rect.width / 2,
                  y: rect.top + rect.height / 2,
                });
              }}
              className={`flex flex-col justify-between gap-3 rounded-xl border p-3.5 text-left transition-[border-color,background-color,box-shadow] duration-300 ${
                isBlocked
                  ? 'border-[#FECDCA] bg-[#FEF3F2]'
                  : 'border-[#E4E7EC] bg-[#F7F8FA] hover:border-[#D0D5DD] hover:bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <AppLogo name={app.name} size={18} />
                <span
                  aria-hidden="true"
                  className={`inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-[background-color] duration-300 ${
                    isBlocked ? 'bg-[#D92D20]' : 'bg-[#D0D5DD]'
                  }`}
                >
                  <span
                    className={`h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-500 ease-spring ${
                      isBlocked ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </span>
              </div>

              <div>
                <p className="text-sm font-semibold text-[#101828]">{app.name}</p>
                <p className={`text-xs font-medium ${isBlocked ? 'text-[#D92D20]' : 'text-[#067647]'}`}>
                  {isBlocked ? 'Blocked (DROP)' : 'Allowed'}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
