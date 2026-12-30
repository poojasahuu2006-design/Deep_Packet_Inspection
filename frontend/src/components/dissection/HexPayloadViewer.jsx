export function HexPayloadViewer({ payloadPreview }) {
  const hexString = payloadPreview?.hex?.trim() || '';
  if (!hexString) {
    return (
      <div
        data-testid="hex-payload-empty"
        className="rounded-lg border border-dashed border-[#D0D5DD] bg-[#F9FAFB] p-6 text-center text-xs text-[#667085]"
      >
        No application payload bytes carried in this frame.
      </div>
    );
  }

  const tokens = hexString.split(/\s+/);
  const rows = [];
  for (let i = 0; i < tokens.length; i += 16) {
    const slice = tokens.slice(i, i + 16);
    const ascii = slice
      .map((byteHex) => {
        const code = Number.parseInt(byteHex, 16);
        return Number.isFinite(code) && code >= 0x20 && code <= 0x7e ? String.fromCharCode(code) : '.';
      })
      .join('');
    rows.push({
      offset: i.toString(16).padStart(4, '0'),
      hex: slice.join(' ').padEnd(47, ' '),
      ascii,
    });
  }

  return (
    <div
      data-testid="hex-payload-viewer"
      className="overflow-x-auto rounded-lg border border-[#E4E7EC] bg-[#F9FAFB]"
    >
      <div className="flex items-center justify-between border-b border-[#EAECF0] bg-white px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
        <span>Offset · Hex (16 bytes / row)</span>
        <span>ASCII · {payloadPreview?.totalBytes || tokens.length} B total</span>
      </div>
      <div className="divide-y divide-[#EAECF0] font-mono text-[11.5px] leading-6">
        {rows.map((row) => (
          <div key={row.offset} className="grid grid-cols-[54px_1fr_140px] gap-3 px-3 py-1">
            <span className="text-[#667085]">0x{row.offset}</span>
            <span className="whitespace-pre text-[#175CD3]">{row.hex}</span>
            <span className="whitespace-pre border-l border-[#EAECF0] pl-3 text-[#344054]">{row.ascii}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
