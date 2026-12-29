# Deep Packet Inspection (MERN Stack)

A **MERN-stack** PCAP packet analyzer and security dashboard backend built with **Node.js, Express, MongoDB (Mongoose), and Socket.IO**. It dissects binary `.pcap`/`.cap` captures in pure JavaScript—extracting protocol headers, **TLS SNI**, **HTTP Host**, and **DNS queries**—tracks bidirectional 5-tuple flows, enforces policy rules, exports JSON/CSV reports and filtered `.pcap` files, and streams real-time scan progress to the upcoming React frontend.

> **Project status:** Backend API & DPI engine complete. Frontend (`frontend/`) will be designed next.

---

## Features

- **Pure JavaScript Binary PCAP Codec (`pcapCodec.js`):** Supports little-endian and big-endian headers in both microsecond and nanosecond formats, strict bounds/snaplen validation, and filtered `output.pcap` export compatible with Wireshark.
- **Multi-Layer Protocol Dissection (`packetParser.js`):** Ethernet (including 802.1Q / QinQ VLAN tags), IPv4, IPv6 (with extension header walk), TCP (flags, seq/ack, window), UDP, ICMP, and ICMPv6, plus hex/ASCII payload previews.
- **Deep Packet Inspection (`extractors.js` & `appClassifier.js`):** Extracts TLS ClientHello **SNI**, negotiated TLS version (`supported_versions`), ALPN, HTTP request line/`Host`/`User-Agent`, DNS query labels/`qtype`, and best-effort QUIC Initial SNI. Maps domains to 17+ applications with specific-first ordering.
- **Bidirectional 5-Tuple Flow Tracking (`connectionTracker.js`):** Aggregates client/server packets and bytes per flow, tracks TCP lifecycle flags (`SYN`, `SYN-ACK`, `FIN`, `RST`), and propagates block decisions across flows.
- **Policy Rule Engine (`ruleEngine.js`):** Persistent MongoDB rules for **IP** (`SRC`/`DST`/`ANY`), **Port** (`SRC`/`DST`/`ANY`), **Protocol**, **App**, and **Domain** (exact + `*.wildcard`), supporting `DROP` and `LOG_ONLY` actions with `DROP` taking priority.
- **Real-Time & Export APIs:** Async scan execution with Socket.IO progress events, rule **re-run comparisons** (dropped/forwarded deltas), paginated/filtered flow & packet explorers, safe CSV (formula-injection protected) & JSON exports, and filtered `.pcap` download.
- **Zero-Setup Demo Capture:** Built-in pure-JS synthetic multi-protocol PCAP generator (`POST /api/scans/sample`) with TLS 1.3, HTTP, DNS, ICMP, IPv6, and flagged IP traffic.

---

## Architecture

```text
frontend/ (React — to be designed next)
        │  REST API + Socket.IO (scan:started / progress / completed / failed)
        ▼
backend/ (Node.js + Express + Mongoose)
   ├── src/dpi/          Pure JS PCAP codec, packet parser, extractors, rule engine, flow tracker
   ├── src/models/       MongoDB schemas: ScanSession, Flow, Packet (capped), Rule
   ├── src/services/     Async scan runner, Socket.IO emitter, CSV/PCAP export helpers
   ├── src/controllers/  Validated request handlers (Zod + magic-byte upload validation)
   ├── src/routes/       /api/rules and /api/scans routers
   └── storage/          Git-ignored UUID uploads/ and filtered outputs/
```

> Raw packet payloads are never dumped unbounded into MongoDB—flow summaries and analytics are persisted in `ScanSession`/`Flow`, while dissected packet records are capped per scan via `MAX_STORED_PACKETS`.

---

## Quick Start (Backend)

### Prerequisites
- **Node.js** `>= 20`
- **MongoDB** (local instance or MongoDB Atlas URI)

### Setup

```bash
cd backend
npm install
cp .env.example .env   # Windows PowerShell: Copy-Item .env.example .env
# Edit .env with your MONGO_URI and CLIENT_ORIGIN
npm run dev
```

Generate a standalone sample capture (optional):
```bash
npm run generate-sample
# Creates backend/samples/sample_traffic.pcap
```

Run tests:
```bash
npm test
```

---

## Environment Variables (`backend/.env.example`)

| Variable | Default | Description |
|---|---|---|
| `NODE_ENV` | `development` | Runtime mode (`development`, `production`, `test`) |
| `PORT` | `5000` | HTTP + Socket.IO port |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/deep_packet_inspection` | MongoDB connection string |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |
| `MAX_UPLOAD_MB` | `50` | Maximum `.pcap`/`.cap` upload size |
| `MAX_STORED_PACKETS` | `2000` | Max packet documents stored per scan |
| `STORAGE_DIR` | `./storage` | Directory for uploaded & filtered PCAP files |

---

## REST API Contract (For Frontend Integration)

### Health
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Server & MongoDB connection health status |

### Blocking Rules (`/api/rules`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/rules/meta` | Supported rule types, directions, actions, protocols, and apps |
| `GET` | `/api/rules` | List rules (query: `type`, `enabled`, `action`) |
| `POST` | `/api/rules` | Create rule (`{ type, value, direction?, action?, enabled?, description? }`) |
| `POST` | `/api/rules/seed` | Insert 4 demo rules (idempotent) |
| `GET` | `/api/rules/:id` | Get single rule |
| `PATCH` | `/api/rules/:id` | Update rule fields |
| `PATCH` | `/api/rules/:id/toggle` | Toggle `enabled` flag |
| `DELETE` | `/api/rules/:id` | Delete rule |

### Scans & Analysis (`/api/scans`)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/scans/upload` | `multipart/form-data` (`file`: `.pcap`/`.cap`, optional `name`). Returns `202` async by default; add `?sync=true` to wait. |
| `POST` | `/api/scans/sample` | Generate & analyze built-in multi-protocol sample PCAP (`201`) |
| `GET` | `/api/scans` | Paginated scan history (`page`, `limit`, `status`) |
| `GET` | `/api/scans/:id` | Full scan summary, `stats`, `protocolBreakdown`, `appBreakdown`, `topDomains`, `topSrcIps`, `topDstIps`, `timeline`, `rulesApplied`, `comparison` |
| `POST` | `/api/scans/:id/rerun` | Re-run existing capture against current active rules with before/after `comparison` deltas |
| `DELETE` | `/api/scans/:id` | Delete scan, flows, packets, and unused PCAP files |
| `GET` | `/api/scans/:id/flows` | Paginated flows (`page`, `limit`, `protocol`, `action`, `app`, `state`, `search`, `sort=bytes\|packets\|recent`) |
| `GET` | `/api/scans/:id/packets` | Paginated packets (`page`, `limit`, `protocol`, `action`, `app`, `port`, `flowKey`, `search`) |
| `GET` | `/api/scans/:id/packets/:packetIndex` | Full packet detail with `layers` breakdown & `payloadPreview` (hex/ASCII) |
| `GET` | `/api/scans/:id/export?format=json\|csv` | Download scan report JSON or flows CSV |
| `GET` | `/api/scans/:id/pcap` | Download filtered `.pcap` containing forwarded (non-dropped) packets |

### Socket.IO Events

Connect to `http://localhost:5000` (or configured backend URL):
- Client emit: `scan:subscribe` (`scanId`), `scan:unsubscribe` (`scanId`)
- Server events:
  - `scan:started` → `{ scanId, name, status, progress }`
  - `scan:progress` → `{ scanId, processed, total, percent, droppedPackets }`
  - `scan:completed` → `{ scanId, status, progress, stats, comparison }`
  - `scan:failed` → `{ scanId, status, error }`

---

## License

MIT — © 2026 Pooja Sahu
