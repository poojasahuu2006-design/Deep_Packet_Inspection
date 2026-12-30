# Deep Packet Inspection (MERN Stack)

A **MERN-stack** PCAP packet analyzer and security dashboard built with **MongoDB, Express, React (Vite + Tailwind CSS), Node.js, and Socket.IO**. It parses `.pcap`/`.cap` files in pure JavaScript, extracts TLS SNI / HTTP Host / DNS queries, tracks 5-tuple flows, enforces blocking rules, and visualizes telemetry in a light-mode enterprise UI with interactive 3D previews.

## Key Features

### Backend (`backend/`)
- **PCAP Codec:** Reads LE/BE microsecond & nanosecond captures and exports Wireshark-compatible filtered `.pcap` files.
- **Protocol Dissection:** Ethernet (802.1Q VLAN), IPv4, IPv6, TCP, UDP, ICMP/ICMPv6, plus hex/ASCII payload previews.
- **DPI Extraction:** TLS ClientHello **SNI**, TLS version, ALPN, HTTP `Host`/method/path, DNS queries, and classification across 17+ apps.
- **Flow & Rules Engine:** Bidirectional 5-tuple tracking and persistent `DROP` / `LOG_ONLY` rules for IP, port, protocol, app, and wildcard domains (`*.example.com`).
- **Live Updates & Exports:** Async Socket.IO progress, rule re-run comparisons, JSON/CSV report exports, and a built-in sample capture generator.

### Frontend (`frontend/`)
- **3D Overview Landing Page:** Full-screen light SaaS entry with an interactive `cobe` **3D Network Traffic Globe** (blue `FORWARD` / red `DROP` arcs), an exploding **3D L2–L7 Packet Layer Stack**, and a 17-app marquee.
- **Enterprise Dashboard Workspace:** Clean light-mode UI (`Sidebar` + `TopHeader`) with **Traffic Overview** charts (`recharts`), **5-Tuple Flows Explorer**, **Packet Inspector** + slide-over layer dissection & hex/ASCII drawer, **PCAP Scans**, and **Firewall Rules Manager**.
- **17 Brand Logos & Effects:** Full-color offline inline SVG logos for all 17 classified apps, custom geometric DPI logo & favicon, subtle cobalt **Pond Ripple** click ping, and **Glass Shatter** burst when blocking apps/rules.
- **Auto Demo Mode:** Seamlessly falls back to rich interactive mock data when the backend/MongoDB isn't running, switching to **Live API** automatically when connected.

## Quick Start
Requires **Node.js 20+** and **MongoDB** (local or Atlas for live mode).

### Backend
```bash
cd backend
npm install
cp .env.example .env   # PowerShell: Copy-Item .env.example .env
# Set MONGO_URI (and CLIENT_ORIGIN if needed) in .env
npm run dev
```

Useful commands (inside `backend/`):
- `npm test` — run unit & API tests
- `npm run generate-sample` — regenerate `backend/samples/sample_traffic.pcap`

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` (works immediately in Demo Mode even before starting MongoDB).

## REST API

### Health & Rules
| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Server & database status |
| `GET` | `/api/rules/meta` | Valid rule types, directions, actions, protocols, apps |
| `GET` | `/api/rules` | List rules (`type`, `enabled`, `action`) |
| `POST` | `/api/rules` | Create a rule |
| `POST` | `/api/rules/seed` | Seed 4 demo rules (idempotent) |
| `PATCH` | `/api/rules/:id` | Update a rule |
| `PATCH` | `/api/rules/:id/toggle` | Enable/disable a rule |
| `DELETE` | `/api/rules/:id` | Delete a rule |

### Scans & Analysis
| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/scans/upload` | Upload `.pcap`/`.cap` (`file` field; `?sync=true` to wait) |
| `POST` | `/api/scans/sample` | Generate & analyze built-in sample PCAP |
| `GET` | `/api/scans` | Paginated scan history |
| `GET` | `/api/scans/:id` | Full stats, breakdowns, timeline, and rule comparison |
| `POST` | `/api/scans/:id/rerun` | Re-run capture with current rules |
| `DELETE` | `/api/scans/:id` | Delete scan, flows, packets, and unused files |
| `GET` | `/api/scans/:id/flows` | Filtered & paginated 5-tuple flows |
| `GET` | `/api/scans/:id/packets` | Filtered & paginated packets |
| `GET` | `/api/scans/:id/packets/:packetIndex` | Layer dissection & hex/ASCII preview |
| `GET` | `/api/scans/:id/export?format=json\|csv` | Download JSON report or flows CSV |
| `GET` | `/api/scans/:id/pcap` | Download filtered `.pcap` (forwarded packets only) |

## Socket.IO Events
- Emit: `scan:subscribe` (`scanId`), `scan:unsubscribe` (`scanId`)
- Listen: `scan:started`, `scan:progress`, `scan:completed`, `scan:failed`
