import { io } from 'socket.io-client';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || API_BASE || window.location.origin;

function buildUrl(path, params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      query.set(key, String(val));
    }
  });
  const qs = query.toString();
  return `${API_BASE}${path}${qs ? `?${qs}` : ''}`;
}

async function request(path, options = {}, params = {}) {
  const res = await fetch(buildUrl(path, params), {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      // ignore non-JSON body
    }
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }

  return res.json();
}

export const api = {
  health: () => request('/api/health'),

  // Rules
  getRuleMeta: () => request('/api/rules/meta'),
  listRules: (params) => request('/api/rules', {}, params),
  createRule: (body) => request('/api/rules', { method: 'POST', body: JSON.stringify(body) }),
  updateRule: (id, body) => request(`/api/rules/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  toggleRule: (id) => request(`/api/rules/${id}/toggle`, { method: 'PATCH' }),
  deleteRule: (id) => request(`/api/rules/${id}`, { method: 'DELETE' }),
  seedRules: () => request('/api/rules/seed', { method: 'POST' }),

  // Scans
  listScans: (params) => request('/api/scans', {}, params),
  getScan: (id) => request(`/api/scans/${id}`),
  createSampleScan: (name) =>
    request('/api/scans/sample', { method: 'POST', body: JSON.stringify(name ? { name } : {}) }),
  uploadScan: (file, name) => {
    const form = new FormData();
    form.append('file', file);
    if (name) form.append('name', name);
    return request('/api/scans/upload', { method: 'POST', body: form });
  },
  rerunScan: (id, name) =>
    request(`/api/scans/${id}/rerun`, { method: 'POST', body: JSON.stringify(name ? { name } : {}) }),
  deleteScan: (id) => request(`/api/scans/${id}`, { method: 'DELETE' }),
  getFlows: (id, params) => request(`/api/scans/${id}/flows`, {}, params),
  getPackets: (id, params) => request(`/api/scans/${id}/packets`, {}, params),
  getPacketDetail: (id, packetIndex) => request(`/api/scans/${id}/packets/${packetIndex}`),
  exportUrl: (id, format = 'json') => buildUrl(`/api/scans/${id}/export`, { format }),
  pcapDownloadUrl: (id) => buildUrl(`/api/scans/${id}/pcap`),
};

export function createScanSocket() {
  return io(SOCKET_URL, {
    transports: ['websocket', 'polling'],
    autoConnect: true,
    reconnectionAttempts: 3,
  });
}

export function formatBytes(bytes = 0) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const val = bytes / 1024 ** idx;
  return `${val >= 10 || idx === 0 ? val.toFixed(0) : val.toFixed(1)} ${units[idx]}`;
}

export function formatNumber(value = 0) {
  return Number(value || 0).toLocaleString();
}
