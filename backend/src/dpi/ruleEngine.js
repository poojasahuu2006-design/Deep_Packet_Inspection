import { normalizeDomain } from './appClassifier.js';
import { PACKET_ACTION, PROTOCOL_NAMES, RULE_DIRECTION, RULE_TYPE } from './constants.js';

function domainMatchesPattern(domain, pattern) {
  if (!domain || !pattern) return false;
  if (domain === pattern) return true;

  if (pattern.startsWith('*.')) {
    const bare = pattern.slice(2);
    if (!bare) return false;
    return domain === bare || domain.endsWith(`.${bare}`);
  }

  return false;
}

function normalizeRule(rule) {
  const type = String(rule.type || '').toUpperCase();
  const direction = String(rule.direction || RULE_DIRECTION.ANY).toUpperCase();
  const action = String(rule.action || PACKET_ACTION.DROP).toUpperCase();
  const rawValue = String(rule.value ?? '').trim();

  let value = rawValue;
  if (type === RULE_TYPE.DOMAIN) value = normalizeDomain(rawValue);
  if (type === RULE_TYPE.PROTOCOL) value = rawValue.toUpperCase();
  if (type === RULE_TYPE.APP) value = rawValue.toLowerCase();
  if (type === RULE_TYPE.PORT) value = Number.parseInt(rawValue, 10);

  return {
    id: rule._id ? String(rule._id) : rule.id ? String(rule.id) : null,
    type,
    value,
    rawValue,
    direction,
    action: action === PACKET_ACTION.LOG_ONLY ? PACKET_ACTION.LOG_ONLY : PACKET_ACTION.DROP,
    enabled: rule.enabled !== false,
    description: rule.description || '',
  };
}

export class RuleEngine {
  constructor(rules = []) {
    this.rules = [];
    this.ipRules = [];
    this.portRules = [];
    this.protocolRules = [];
    this.appRules = [];
    this.domainExact = new Map();
    this.domainWildcards = [];

    for (const rule of rules) {
      this.addRule(rule);
    }
  }

  addRule(input) {
    const rule = normalizeRule(input);
    if (!rule.enabled) return;

    this.rules.push(rule);

    switch (rule.type) {
      case RULE_TYPE.IP:
        this.ipRules.push(rule);
        break;
      case RULE_TYPE.PORT:
        if (Number.isInteger(rule.value) && rule.value >= 1 && rule.value <= 65535) {
          this.portRules.push(rule);
        }
        break;
      case RULE_TYPE.PROTOCOL:
        this.protocolRules.push(rule);
        break;
      case RULE_TYPE.APP:
        this.appRules.push(rule);
        break;
      case RULE_TYPE.DOMAIN:
        if (rule.value.includes('*')) {
          this.domainWildcards.push(rule);
        } else if (rule.value) {
          const existing = this.domainExact.get(rule.value);
          // Prefer DROP over LOG_ONLY if duplicate domain rules exist.
          if (!existing || rule.action === PACKET_ACTION.DROP) {
            this.domainExact.set(rule.value, rule);
          }
        }
        break;
      default:
        break;
    }
  }

  #matchIp(rule, srcIp, dstIp) {
    if (!srcIp && !dstIp) return false;
    if (rule.direction === RULE_DIRECTION.SRC) return srcIp === rule.value;
    if (rule.direction === RULE_DIRECTION.DST) return dstIp === rule.value;
    return srcIp === rule.value || dstIp === rule.value;
  }

  #matchPort(rule, srcPort, dstPort) {
    if (srcPort == null && dstPort == null) return false;
    if (rule.direction === RULE_DIRECTION.SRC) return srcPort === rule.value;
    if (rule.direction === RULE_DIRECTION.DST) return dstPort === rule.value;
    return srcPort === rule.value || dstPort === rule.value;
  }

  #toMatchResult(rule) {
    return {
      action: rule.action,
      ruleId: rule.id,
      type: rule.type,
      value: rule.rawValue,
      direction: rule.direction,
      reason: `${rule.type}:${rule.rawValue}${rule.direction !== RULE_DIRECTION.ANY ? ` (${rule.direction})` : ''}`,
    };
  }

  evaluate({ srcIp, dstIp, srcPort, dstPort, protocol, protocolName, app, domain }) {
    const matches = [];

    for (const rule of this.ipRules) {
      if (this.#matchIp(rule, srcIp, dstIp)) matches.push(rule);
    }

    for (const rule of this.portRules) {
      if (this.#matchPort(rule, srcPort, dstPort)) matches.push(rule);
    }

    const protoUpper = String(protocolName || PROTOCOL_NAMES[protocol] || '').toUpperCase();
    if (protoUpper) {
      for (const rule of this.protocolRules) {
        if (rule.value === protoUpper) matches.push(rule);
      }
    }

    const appLower = String(app || '').toLowerCase();
    if (appLower && appLower !== 'unknown') {
      for (const rule of this.appRules) {
        if (rule.value === appLower) matches.push(rule);
      }
    }

    const normalizedDomain = normalizeDomain(domain);
    if (normalizedDomain) {
      const exactRule = this.domainExact.get(normalizedDomain);
      if (exactRule) matches.push(exactRule);

      for (const rule of this.domainWildcards) {
        if (domainMatchesPattern(normalizedDomain, rule.value)) {
          matches.push(rule);
        }
      }
    }

    if (matches.length === 0) {
      return { action: PACKET_ACTION.FORWARD, ruleId: null, type: null, value: null, direction: null, reason: null };
    }

    // DROP always takes precedence over LOG_ONLY.
    const dropRule = matches.find((rule) => rule.action === PACKET_ACTION.DROP);
    return this.#toMatchResult(dropRule || matches[0]);
  }
}
