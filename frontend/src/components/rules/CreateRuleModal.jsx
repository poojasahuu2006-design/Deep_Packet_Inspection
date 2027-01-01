import { useState } from 'react';
import { Plus, X } from '@phosphor-icons/react';
import { SUPPORTED_APPS } from '../../data/apps.js';

export function CreateRuleModal({ open, onClose, onSubmit, busy }) {
  const [form, setForm] = useState({
    type: 'DOMAIN',
    value: '',
    direction: 'ANY',
    action: 'DROP',
    description: '',
  });
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.value.trim()) {
      setError('Enter a target value before saving the rule.');
      return;
    }
    setError('');
    const rect = e.currentTarget.getBoundingClientRect();
    onSubmit(
      { ...form, value: form.value.trim() },
      { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    );
    setForm({ type: 'DOMAIN', value: '', direction: 'ANY', action: 'DROP', description: '' });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-drawer flex items-center justify-center bg-[#101828]/35 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        data-testid="create-rule-modal"
        className="w-full max-w-lg animate-fade-up rounded-2xl border border-[#E4E7EC] bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#101828]">Create firewall rule</h2>
            <p className="text-xs text-[#667085]">Supports IP, port, protocol, app, and wildcard domains.</p>
          </div>
          <button
            type="button"
            data-testid="create-rule-close-button"
            onClick={onClose}
            className="rounded-lg border border-[#E4E7EC] p-1.5 text-[#667085] transition-[background-color,color] duration-300 hover:bg-[#F2F4F7] hover:text-[#101828]"
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5 text-xs font-medium text-[#344054]">
              <span>Rule type</span>
              <select
                data-testid="rule-type-select"
                value={form.type}
                onChange={(e) => {
                  setForm({ ...form, type: e.target.value, value: '' });
                  setError('');
                }}
                className="w-full rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-sm text-[#101828] transition-[border-color] duration-300 focus:border-[#175CD3] focus:outline-none"
              >
                <option value="DOMAIN">DOMAIN (*.wildcard)</option>
                <option value="APP">APP</option>
                <option value="IP">IP</option>
                <option value="PORT">PORT</option>
                <option value="PROTOCOL">PROTOCOL</option>
              </select>
            </label>

            <label className="block space-y-1.5 text-xs font-medium text-[#344054]">
              <span>Enforcement action</span>
              <select
                data-testid="rule-action-select"
                value={form.action}
                onChange={(e) => setForm({ ...form, action: e.target.value })}
                className="w-full rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-sm text-[#101828] transition-[border-color] duration-300 focus:border-[#175CD3] focus:outline-none"
              >
                <option value="DROP">DROP (Block traffic)</option>
                <option value="LOG_ONLY">LOG_ONLY (Audit)</option>
              </select>
            </label>
          </div>

          <label className="block space-y-1.5 text-xs font-medium text-[#344054]">
            <span>Target value</span>
            {form.type === 'APP' ? (
              <select
                data-testid="rule-value-input"
                value={form.value}
                onChange={(e) => {
                  setForm({ ...form, value: e.target.value });
                  setError('');
                }}
                required
                className="w-full rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-sm text-[#101828] transition-[border-color] duration-300 focus:border-[#175CD3] focus:outline-none"
              >
                <option value="">Select an application...</option>
                {SUPPORTED_APPS.map((app) => (
                  <option key={app.key} value={app.name}>{app.name}</option>
                ))}
              </select>
            ) : form.type === 'PROTOCOL' ? (
              <select
                data-testid="rule-value-input"
                value={form.value}
                onChange={(e) => {
                  setForm({ ...form, value: e.target.value });
                  setError('');
                }}
                required
                className="w-full rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-sm text-[#101828] transition-[border-color] duration-300 focus:border-[#175CD3] focus:outline-none"
              >
                <option value="">Select protocol...</option>
                <option value="TCP">TCP</option>
                <option value="UDP">UDP</option>
                <option value="ICMP">ICMP</option>
                <option value="ICMPV6">ICMPV6</option>
              </select>
            ) : (
              <input
                type="text"
                data-testid="rule-value-input"
                value={form.value}
                onChange={(e) => {
                  setForm({ ...form, value: e.target.value });
                  setError('');
                }}
                required
                placeholder={
                  form.type === 'DOMAIN'
                    ? 'e.g. *.tiktokv.com or youtube.com'
                    : form.type === 'IP'
                    ? 'e.g. 192.168.1.50'
                    : 'e.g. 443 or 23'
                }
                className="w-full rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 font-mono text-sm text-[#101828] placeholder:text-[#98A2B3] transition-[border-color] duration-300 focus:border-[#175CD3] focus:outline-none"
              />
            )}
            {error && (
              <span role="alert" className="block text-xs font-medium text-[#D92D20]">
                {error}
              </span>
            )}
          </label>

          {(form.type === 'IP' || form.type === 'PORT') && (
            <label className="block space-y-1.5 text-xs font-medium text-[#344054]">
              <span>Direction</span>
              <select
                data-testid="rule-direction-select"
                value={form.direction}
                onChange={(e) => setForm({ ...form, direction: e.target.value })}
                className="w-full rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-sm text-[#101828] transition-[border-color] duration-300 focus:border-[#175CD3] focus:outline-none"
              >
                <option value="ANY">ANY</option>
                <option value="SRC">SRC (Source)</option>
                <option value="DST">DST (Destination)</option>
              </select>
            </label>
          )}

          <label className="block space-y-1.5 text-xs font-medium text-[#344054]">
            <span>Description (optional)</span>
            <input
              type="text"
              data-testid="rule-description-input"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Explain why this policy rule exists"
              className="w-full rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-sm text-[#101828] placeholder:text-[#98A2B3] transition-[border-color] duration-300 focus:border-[#175CD3] focus:outline-none"
            />
          </label>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#D0D5DD] bg-white px-4 py-2 text-sm font-medium text-[#344054] transition-[background-color] duration-300 hover:bg-[#F7F8FA]"
            >
              Cancel
            </button>
            <button
              type="submit"
              data-testid="create-rule-submit-button"
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#175CD3] px-4 py-2 text-sm font-semibold text-white transition-[background-color] duration-300 hover:bg-[#154FC7] disabled:opacity-60"
            >
              <Plus size={16} />
              Save rule
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
