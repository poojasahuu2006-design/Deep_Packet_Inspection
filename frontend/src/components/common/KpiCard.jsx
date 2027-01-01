export function KpiCard({
  label,
  value,
  subtext,
  trend,
  icon: Icon,
  iconClass = 'bg-[#EFF8FF] text-[#175CD3] border-[#B2DDFF]',
  valueClass = 'text-[#101828]',
  testId,
}) {
  return (
    <article
      data-testid={testId}
      className="card-surface p-5 pb-6 transition-[border-color,box-shadow,transform] duration-500 ease-spring hover:-translate-y-0.5 hover:border-[#D0D5DD]"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-sm font-medium text-[#475467]">{label}</span>
        {Icon && (
          <span className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${iconClass}`}>
            <Icon size={18} />
          </span>
        )}
      </div>

      <div className={`mt-3 font-mono text-2xl font-bold tracking-tight sm:text-3xl ${valueClass}`}>
        {value}
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-[#667085]">{subtext}</span>
        {trend && (
          <span className="whitespace-nowrap rounded-md border border-[#EAECF0] bg-[#F9FAFB] px-2 py-0.5 font-medium text-[#344054]">
            {trend}
          </span>
        )}
      </div>
    </article>
  );
}
