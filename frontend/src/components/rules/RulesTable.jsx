import { Trash } from '@phosphor-icons/react';
import { ActionBadge } from '../common/ActionBadge.jsx';
import { AppLogo } from '../common/AppLogo.jsx';

export function RulesTable({ rules, ruleHits = {}, onToggleRule, onDeleteRule }) {
  return (
    <section className="card-surface overflow-hidden">
      <div className="flex items-center justify-between border-b border-[#EAECF0] px-5 py-4">
        <h2 className="text-base font-semibold text-[#101828]">Active policy rules</h2>
        <span className="rounded-md border border-[#EAECF0] bg-[#F7F8FA] px-2.5 py-0.5 font-mono text-xs font-medium text-[#475467]">
          {rules.length === 1 ? '1 rule' : `${rules.length} rules`}
        </span>
      </div>

      {rules.length === 0 ? (
        <div className="p-10 text-center text-sm text-[#667085]">
          No rules configured yet. Toggle any app above or create a custom policy rule.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E4E7EC] bg-[#F7F8FA] text-xs font-semibold text-[#475467]">
                <th className="px-5 py-3">Status</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Target value</th>
                <th className="px-4 py-3">Direction</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Matches</th>
                <th className="px-5 py-3 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAECF0]">
              {rules.map((rule) => (
                <tr
                  key={rule._id}
                  data-testid={`rule-row-${rule._id}`}
                  className={`transition-[background-color,opacity] duration-300 hover:bg-[#F7F8FA] ${
                    rule.enabled ? '' : 'opacity-55'
                  }`}
                >
                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      data-testid={`rule-toggle-${rule._id}`}
                      onClick={() => onToggleRule(rule._id)}
                      className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-[background-color] duration-300 ${
                        rule.enabled ? 'bg-[#175CD3]' : 'bg-[#D0D5DD]'
                      }`}
                      aria-label={rule.enabled ? 'Disable rule' : 'Enable rule'}
                    >
                      <span
                        className={`h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-500 ease-spring ${
                          rule.enabled ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="code-token">{rule.type}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    {rule.type === 'APP' ? (
                      <AppLogo name={rule.value} size={17} showLabel boxed={false} />
                    ) : (
                      <span className="font-mono text-xs font-semibold text-[#101828]">{rule.value}</span>
                    )}
                    {rule.description && (
                      <p className="mt-0.5 text-xs text-[#667085]">{rule.description}</p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-[#475467]">
                    {rule.direction || 'ANY'}
                  </td>
                  <td className="px-4 py-3.5">
                    <ActionBadge action={rule.action} />
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#344054]">
                    {(ruleHits[rule._id] || 0).toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      data-testid={`rule-delete-${rule._id}`}
                      onClick={() => onDeleteRule(rule._id)}
                      className="rounded-lg p-1.5 text-[#667085] transition-[background-color,color] duration-300 hover:bg-[#FEF3F2] hover:text-[#D92D20]"
                      aria-label="Delete rule"
                    >
                      <Trash size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
