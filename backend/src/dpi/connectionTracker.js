import { APP_TYPE, CONNECTION_STATE, PACKET_ACTION, TCP_FLAG } from './constants.js';

function compareEndpoints(ipA, portA, ipB, portB) {
  if (ipA < ipB) return -1;
  if (ipA > ipB) return 1;
  return portA - portB;
}

export function buildFlowKey({ srcIp, dstIp, srcPort, dstPort, protocolName }) {
  const sIp = srcIp || '';
  const dIp = dstIp || '';
  const sPort = srcPort ?? 0;
  const dPort = dstPort ?? 0;
  const proto = protocolName || 'OTHER';

  if (compareEndpoints(sIp, sPort, dIp, dPort) <= 0) {
    return `${proto}|${sIp}:${sPort}<->${dIp}:${dPort}`;
  }
  return `${proto}|${dIp}:${dPort}<->${sIp}:${sPort}`;
}

export class ConnectionTracker {
  constructor() {
    this.flows = new Map();
  }

  getOrCreate(parsedPacket) {
    if (!parsedPacket.srcIp || !parsedPacket.dstIp) {
      return { flow: null, isClientToServer: true };
    }

    const flowKey = buildFlowKey(parsedPacket);
    let flow = this.flows.get(flowKey);

    if (!flow) {
      flow = {
        flowKey,
        srcIp: parsedPacket.srcIp,
        dstIp: parsedPacket.dstIp,
        srcPort: parsedPacket.srcPort ?? 0,
        dstPort: parsedPacket.dstPort ?? 0,
        protocol: parsedPacket.protocol,
        protocolName: parsedPacket.protocolName,
        state: CONNECTION_STATE.NEW,
        app: APP_TYPE.UNKNOWN,
        sni: null,
        httpHost: null,
        dnsQuery: null,
        tlsVersion: null,
        alpn: [],
        packetsIn: 0,
        packetsOut: 0,
        bytesIn: 0,
        bytesOut: 0,
        totalPackets: 0,
        totalBytes: 0,
        action: PACKET_ACTION.FORWARD,
        blockReason: null,
        synSeen: false,
        synAckSeen: false,
        finSeen: false,
        rstSeen: false,
        firstSeenMs: parsedPacket.timestampMs,
        lastSeenMs: parsedPacket.timestampMs,
      };
      this.flows.set(flowKey, flow);
    }

    const isClientToServer =
      parsedPacket.srcIp === flow.srcIp && (parsedPacket.srcPort ?? 0) === flow.srcPort;

    if (isClientToServer) {
      flow.packetsIn += 1;
      flow.bytesIn += parsedPacket.length;
    } else {
      flow.packetsOut += 1;
      flow.bytesOut += parsedPacket.length;
    }

    flow.totalPackets += 1;
    flow.totalBytes += parsedPacket.length;
    if (parsedPacket.timestampMs < flow.firstSeenMs) flow.firstSeenMs = parsedPacket.timestampMs;
    if (parsedPacket.timestampMs > flow.lastSeenMs) flow.lastSeenMs = parsedPacket.timestampMs;

    const flags = parsedPacket.tcpFlags || 0;
    if (flags) {
      if ((flags & TCP_FLAG.SYN) && (flags & TCP_FLAG.ACK)) {
        flow.synAckSeen = true;
      } else if (flags & TCP_FLAG.SYN) {
        flow.synSeen = true;
      } else if ((flags & TCP_FLAG.ACK) && flow.synSeen && flow.synAckSeen && flow.state === CONNECTION_STATE.NEW) {
        flow.state = CONNECTION_STATE.ESTABLISHED;
      }

      if (flags & TCP_FLAG.FIN) flow.finSeen = true;
      if (flags & TCP_FLAG.RST) flow.rstSeen = true;
      if ((flow.finSeen || flow.rstSeen) && flow.state !== CONNECTION_STATE.BLOCKED) {
        flow.state = CONNECTION_STATE.CLOSED;
      }
    }

    return { flow, isClientToServer };
  }

  applyInspection(flow, inspection, classifiedApp) {
    if (!flow) return;

    if (inspection.sni && !flow.sni) flow.sni = inspection.sni;
    if (inspection.http?.host && !flow.httpHost) flow.httpHost = inspection.http.host;
    if (inspection.dns?.domain && !flow.dnsQuery) flow.dnsQuery = inspection.dns.domain;
    if (inspection.tls?.tlsVersion && !flow.tlsVersion) flow.tlsVersion = inspection.tls.tlsVersion;
    if (inspection.tls?.alpn?.length && flow.alpn.length === 0) flow.alpn = inspection.tls.alpn;

    if (classifiedApp && classifiedApp !== APP_TYPE.UNKNOWN) {
      // Do not overwrite a specific brand app (e.g. YouTube) with generic HTTPS/TLS.
      const isGeneric = classifiedApp === APP_TYPE.HTTPS || classifiedApp === APP_TYPE.HTTP || classifiedApp === APP_TYPE.TLS;
      const hasSpecific =
        flow.app !== APP_TYPE.UNKNOWN &&
        flow.app !== APP_TYPE.HTTPS &&
        flow.app !== APP_TYPE.HTTP &&
        flow.app !== APP_TYPE.TLS;

      if (!hasSpecific || !isGeneric) {
        flow.app = classifiedApp;
      }
      if (flow.state !== CONNECTION_STATE.BLOCKED && flow.state !== CONNECTION_STATE.CLOSED) {
        flow.state = CONNECTION_STATE.CLASSIFIED;
      }
    }
  }

  applyDecision(flow, decision) {
    if (!flow) return;
    if (decision.action === PACKET_ACTION.DROP) {
      flow.action = PACKET_ACTION.DROP;
      flow.state = CONNECTION_STATE.BLOCKED;
      flow.blockReason = decision.reason;
    } else if (decision.action === PACKET_ACTION.LOG_ONLY && flow.action !== PACKET_ACTION.DROP) {
      flow.action = PACKET_ACTION.LOG_ONLY;
      flow.blockReason = decision.reason;
    }
  }

  getAllFlows() {
    return Array.from(this.flows.values());
  }
}
