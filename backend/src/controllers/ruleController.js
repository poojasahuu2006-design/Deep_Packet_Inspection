import net from 'node:net';
import { z } from 'zod';
import { APP_TYPE_LIST, PACKET_ACTION, RULE_DIRECTION, RULE_TYPE } from '../dpi/constants.js';
import { normalizeDomain } from '../dpi/appClassifier.js';
import { ApiError } from '../middleware/errorHandler.js';
import { Rule } from '../models/Rule.js';

const VALID_PROTOCOLS = new Set(['TCP', 'UDP', 'ICMP', 'ICMPV6']);
const VALID_APPS_MAP = new Map(APP_TYPE_LIST.map((app) => [app.toLowerCase(), app]));
const DOMAIN_PATTERN = /^(\*\.)?[a-z0-9-]+(\.[a-z0-9-]+)*$/i;

export const createRuleSchema = z.object({
  type: z.enum(Object.values(RULE_TYPE)),
  value: z.union([z.string(), z.number()]).transform((val) => String(val).trim()),
  direction: z.enum(Object.values(RULE_DIRECTION)).optional().default(RULE_DIRECTION.ANY),
  action: z.enum([PACKET_ACTION.DROP, PACKET_ACTION.LOG_ONLY]).optional().default(PACKET_ACTION.DROP),
  enabled: z.boolean().optional().default(true),
  description: z.string().max(280).optional().default(''),
});

export const updateRuleSchema = createRuleSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'Provide at least one field to update.' }
);

function normalizeAndValidateRuleFields(type, value, direction) {
  const normalizedDirection =
    type === RULE_TYPE.IP || type === RULE_TYPE.PORT ? direction : RULE_DIRECTION.ANY;

  if (type === RULE_TYPE.IP) {
    if (net.isIP(value) === 0) {
      throw new ApiError(400, `Invalid IP address: "${value}".`);
    }
    return { value, direction: normalizedDirection };
  }

  if (type === RULE_TYPE.PORT) {
    const port = Number.parseInt(value, 10);
    if (!/^\d+$/.test(value) || port < 1 || port > 65535) {
      throw new ApiError(400, `Invalid port "${value}". Expected an integer between 1 and 65535.`);
    }
    return { value: String(port), direction: normalizedDirection };
  }

  if (type === RULE_TYPE.PROTOCOL) {
    const proto = value.toUpperCase();
    if (!VALID_PROTOCOLS.has(proto)) {
      throw new ApiError(400, `Unsupported protocol "${value}". Expected one of: ${Array.from(VALID_PROTOCOLS).join(', ')}.`);
    }
    return { value: proto, direction: normalizedDirection };
  }

  if (type === RULE_TYPE.APP) {
    const canonical = VALID_APPS_MAP.get(value.toLowerCase());
    if (!canonical || canonical === 'Unknown') {
      throw new ApiError(400, `Unsupported app "${value}". Valid values: ${APP_TYPE_LIST.filter((a) => a !== 'Unknown').join(', ')}.`);
    }
    return { value: canonical, direction: normalizedDirection };
  }

  if (type === RULE_TYPE.DOMAIN) {
    const domain = normalizeDomain(value);
    if (!domain || !DOMAIN_PATTERN.test(domain)) {
      throw new ApiError(400, `Invalid domain or wildcard pattern: "${value}". Example: "youtube.com" or "*.tiktok.com".`);
    }
    return { value: domain, direction: normalizedDirection };
  }

  throw new ApiError(400, `Unsupported rule type: "${type}".`);
}

export const DEFAULT_DEMO_RULES = [
  {
    type: RULE_TYPE.APP,
    value: 'YouTube',
    direction: RULE_DIRECTION.ANY,
    action: PACKET_ACTION.DROP,
    enabled: true,
    description: 'Block YouTube video streaming traffic',
  },
  {
    type: RULE_TYPE.DOMAIN,
    value: '*.tiktok.com',
    direction: RULE_DIRECTION.ANY,
    action: PACKET_ACTION.DROP,
    enabled: true,
    description: 'Block TikTok and all subdomains',
  },
  {
    type: RULE_TYPE.IP,
    value: '192.168.1.50',
    direction: RULE_DIRECTION.SRC,
    action: PACKET_ACTION.DROP,
    enabled: true,
    description: 'Drop packets originating from flagged host 192.168.1.50',
  },
  {
    type: RULE_TYPE.DOMAIN,
    value: 'discord.com',
    direction: RULE_DIRECTION.ANY,
    action: PACKET_ACTION.LOG_ONLY,
    enabled: true,
    description: 'Audit Discord TLS handshakes without dropping',
  },
];

export async function listRules(req, res) {
  const filter = {};
  if (req.query.type) filter.type = String(req.query.type).toUpperCase();
  if (req.query.enabled === 'true') filter.enabled = true;
  if (req.query.enabled === 'false') filter.enabled = false;
  if (req.query.action) filter.action = String(req.query.action).toUpperCase();

  const rules = await Rule.find(filter).sort({ createdAt: -1 }).lean();
  res.json({ count: rules.length, rules });
}

export async function getRuleById(req, res) {
  const rule = await Rule.findById(req.params.id).lean();
  if (!rule) throw new ApiError(404, 'Rule not found.');
  res.json({ rule });
}

export async function createRule(req, res) {
  const parsed = createRuleSchema.parse(req.body);
  const normalized = normalizeAndValidateRuleFields(parsed.type, parsed.value, parsed.direction);

  const rule = await Rule.create({
    ...parsed,
    ...normalized,
  });

  res.status(201).json({ rule });
}

export async function updateRule(req, res) {
  const parsed = updateRuleSchema.parse(req.body);
  const existing = await Rule.findById(req.params.id);
  if (!existing) throw new ApiError(404, 'Rule not found.');

  const nextType = parsed.type ?? existing.type;
  const nextValue = parsed.value ?? existing.value;
  const nextDirection = parsed.direction ?? existing.direction;
  const normalized = normalizeAndValidateRuleFields(nextType, nextValue, nextDirection);

  existing.type = nextType;
  existing.value = normalized.value;
  existing.direction = normalized.direction;
  if (parsed.action !== undefined) existing.action = parsed.action;
  if (parsed.enabled !== undefined) existing.enabled = parsed.enabled;
  if (parsed.description !== undefined) existing.description = parsed.description;

  await existing.save();
  res.json({ rule: existing });
}

export async function toggleRule(req, res) {
  const rule = await Rule.findById(req.params.id);
  if (!rule) throw new ApiError(404, 'Rule not found.');

  rule.enabled = !rule.enabled;
  await rule.save();
  res.json({ rule });
}

export async function deleteRule(req, res) {
  const deleted = await Rule.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Rule not found.');
  res.json({ message: 'Rule deleted.', id: deleted._id });
}

export async function seedDemoRules(_req, res) {
  const inserted = [];
  for (const demo of DEFAULT_DEMO_RULES) {
    const exists = await Rule.findOne({
      type: demo.type,
      value: demo.value,
      direction: demo.direction,
    }).lean();
    if (!exists) {
      inserted.push(await Rule.create(demo));
    }
  }
  const allRules = await Rule.find().sort({ createdAt: -1 }).lean();
  res.status(inserted.length ? 201 : 200).json({
    message: inserted.length ? `Added ${inserted.length} demo rules.` : 'Demo rules already exist.',
    added: inserted.length,
    rules: allRules,
  });
}

export async function getRuleMeta(_req, res) {
  res.json({
    types: Object.values(RULE_TYPE),
    directions: Object.values(RULE_DIRECTION),
    actions: [PACKET_ACTION.DROP, PACKET_ACTION.LOG_ONLY],
    protocols: Array.from(VALID_PROTOCOLS),
    apps: APP_TYPE_LIST.filter((app) => app !== 'Unknown'),
  });
}
