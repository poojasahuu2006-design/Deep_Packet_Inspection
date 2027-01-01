import { useRef, useState } from 'react';
import {
  ArrowsClockwise,
  ArrowSquareOut,
  CloudArrowUp,
  Lightning,
  Trash,
} from '@phosphor-icons/react';
import { formatBytes, formatNumber } from '../services/api.js';

export function ScansPage({
  mode,
  scans,
  activeScanId,
  progressState,
  onUploadFile,
  onRunSample,
  onSelectScan,
  onRerunScan,
  onDeleteScan,
  busy,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [label, setLabel] = useState('');

  const handleFile = (file) => {
    if (!file) return;
    onUploadFile(file, label.trim());
    setLabel('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl">PCAP scans</h1>
          <p className="mt-1 text-sm text-[#475467]">
            Ingest <span className="code-token">.pcap</span> or <span className="code-token">.cap</span> captures, or launch the enterprise sample benchmark.
          </p>
        </div>

        <button
          type="button"
          data-testid="scans-run-sample-button"
          onClick={() => onRunSample(label.trim())}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg bg-[#175CD3] px-4 py-2.5 text-sm font-semibold text-white transition-[background-color] duration-300 hover:bg-[#154FC7] disabled:opacity-60"
        >
          <Lightning size={15} />
          Run sample capture
        </button>
      </div>

      {/* Upload Dropzone */}
      <section className="card-surface space-y-4 p-6">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            data-testid="scan-label-input"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Optional scan label (e.g. Branch office edge capture)"
            className="min-w-[240px] flex-1 rounded-lg border border-[#D0D5DD] bg-white px-3.5 py-2 text-sm text-[#101828] placeholder:text-[#98A2B3] transition-[border-color] duration-300 focus:border-[#175CD3] focus:outline-none"
          />
          <span className="text-xs font-medium text-[#667085]">Max 50 MB · magic byte validated</span>
        </div>

        <div
          data-testid="pcap-dropzone"
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-[border-color,background-color] duration-300 ${
            dragging
              ? 'border-[#175CD3] bg-[#EFF8FF]'
              : 'border-[#D0D5DD] bg-[#F7F8FA] hover:border-[#175CD3] hover:bg-[#EFF8FF]/45'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            data-testid="pcap-file-input"
            accept=".pcap,.cap"
            hidden
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#B2DDFF] bg-white text-[#175CD3]">
            <CloudArrowUp size={24} />
          </span>
          <p className="text-sm font-semibold text-[#101828]">
            Click to upload or drag and drop a PCAP file
          </p>
          <p className="mt-1 text-xs text-[#667085]">
            Supports LE/BE microsecond & nanosecond captures
            {mode === 'demo' && ' · Connect backend and MongoDB to dissect custom uploads'}
          </p>
        </div>

        {progressState && (
          <div
            data-testid="scan-progress-panel"
            className="rounded-xl border border-[#B2DDFF] bg-[#EFF8FF] p-4"
          >
            <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[#175CD3]">
              <span>{progressState.label || 'Analyzing packet stream...'}</span>
              <span className="font-mono">{progressState.percent}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white">
              <div
                className="h-full rounded-full bg-[#175CD3] transition-[width] duration-500 ease-spring"
                style={{ width: `${progressState.percent}%` }}
              />
            </div>
          </div>
        )}
      </section>

      {/* Scan History Table */}
      <section className="card-surface overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#EAECF0] px-5 py-4">
          <h2 className="text-base font-semibold text-[#101828]">Scan history</h2>
          <span className="rounded-md border border-[#EAECF0] bg-[#F7F8FA] px-2.5 py-0.5 font-mono text-xs font-medium text-[#475467]">
            {scans.length === 1 ? '1 capture' : `${scans.length} captures`}
          </span>
        </div>

        {scans.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#667085]">
            No captures yet. Upload a PCAP or click Run sample capture.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E4E7EC] bg-[#F7F8FA] text-xs font-semibold text-[#475467]">
                  <th className="px-5 py-3">Scan label</th>
                  <th className="px-4 py-3">File name</th>
                  <th className="px-4 py-3">Packets</th>
                  <th className="px-4 py-3">Flows</th>
                  <th className="px-4 py-3">Dropped</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECF0]">
                {scans.map((scan) => (
                  <tr
                    key={scan._id}
                    data-testid={`scan-row-${scan._id}`}
                    className={`transition-[background-color] duration-300 hover:bg-[#F7F8FA] ${
                      scan._id === activeScanId ? 'bg-[#EFF8FF]/50' : ''
                    }`}
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#101828]">{scan.name}</p>
                      <p className="text-xs text-[#667085]">{formatBytes(scan.fileSizeBytes)}</p>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#475467]">
                      {scan.originalFilename}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-[#101828]">
                      {formatNumber(scan.stats?.totalPackets)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-[#475467]">
                      {formatNumber(scan.stats?.uniqueFlows)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-[#D92D20]">
                      {formatNumber(scan.stats?.droppedPackets)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${
                          scan.status === 'completed'
                            ? 'border-[#ABEFC6] bg-[#ECFDF3] text-[#067647]'
                            : scan.status === 'failed'
                            ? 'border-[#FECDCA] bg-[#FEF3F2] text-[#D92D20]'
                            : 'border-[#B2DDFF] bg-[#EFF8FF] text-[#175CD3]'
                        }`}
                      >
                        {scan.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          data-testid={`scan-open-${scan._id}`}
                          onClick={() => onSelectScan(scan._id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#D0D5DD] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#344054] transition-[background-color] duration-300 hover:bg-[#F7F8FA]"
                        >
                          <ArrowSquareOut size={13} />
                          Open
                        </button>
                        <button
                          type="button"
                          data-testid={`scan-rerun-${scan._id}`}
                          onClick={() => onRerunScan(scan._id)}
                          title="Re-run against current rules"
                          className="rounded-lg border border-[#E4E7EC] p-1.5 text-[#475467] transition-[background-color] duration-300 hover:bg-[#F2F4F7]"
                        >
                          <ArrowsClockwise size={14} />
                        </button>
                        <button
                          type="button"
                          data-testid={`scan-delete-${scan._id}`}
                          onClick={() => onDeleteScan(scan._id)}
                          title="Delete scan"
                          className="rounded-lg border border-[#E4E7EC] p-1.5 text-[#667085] transition-[background-color,border-color,color] duration-300 hover:border-[#FECDCA] hover:bg-[#FEF3F2] hover:text-[#D92D20]"
                        >
                          <Trash size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
