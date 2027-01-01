import { useState } from 'react';
import { ArrowsClockwise, Plus, Sparkle } from '@phosphor-icons/react';
import { CreateRuleModal } from '../components/rules/CreateRuleModal.jsx';
import { QuickBlockGrid } from '../components/rules/QuickBlockGrid.jsx';
import { RulesTable } from '../components/rules/RulesTable.jsx';

export function RulesPage({
  rules,
  ruleHits,
  hasActiveScan,
  onCreateRule,
  onToggleRule,
  onDeleteRule,
  onSeedRules,
  onQuickToggleApp,
  onRerunCompare,
  busy,
}) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl">
            Firewall rules manager
          </h1>
          <p className="mt-1 text-sm text-[#475467]">
            Enforce Layer 7 application, wildcard domain, IP, port, and protocol policies with instant delta comparisons.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="seed-demo-rules-button"
            onClick={onSeedRules}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-xs font-semibold text-[#344054] transition-[background-color] duration-300 hover:bg-[#F7F8FA] disabled:opacity-60"
          >
            <Sparkle size={14} />
            Seed demo rules
          </button>

          {hasActiveScan && (
            <button
              type="button"
              data-testid="rules-rerun-compare-button"
              onClick={onRerunCompare}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#FECDCA] bg-[#FEF3F2] px-3 py-2 text-xs font-semibold text-[#D92D20] transition-[background-color] duration-300 hover:bg-[#FEE4E2] disabled:opacity-60"
            >
              <ArrowsClockwise size={14} />
              Re-run & compare
            </button>
          )}

          <button
            type="button"
            data-testid="open-create-rule-modal-button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#175CD3] px-3 py-2 text-xs font-semibold text-white transition-[background-color] duration-300 hover:bg-[#154FC7]"
          >
            <Plus size={15} />
            Create rule
          </button>
        </div>
      </div>

      <QuickBlockGrid rules={rules} onQuickToggleApp={onQuickToggleApp} />

      <RulesTable
        rules={rules}
        ruleHits={ruleHits}
        onToggleRule={onToggleRule}
        onDeleteRule={onDeleteRule}
      />

      <CreateRuleModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={onCreateRule}
        busy={busy}
      />
    </div>
  );
}
