import mongoose from 'mongoose';
import { PACKET_ACTION, RULE_DIRECTION, RULE_TYPE } from '../dpi/constants.js';

const ruleSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: Object.values(RULE_TYPE),
      required: true,
      index: true,
    },
    value: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },
    direction: {
      type: String,
      enum: Object.values(RULE_DIRECTION),
      default: RULE_DIRECTION.ANY,
    },
    action: {
      type: String,
      enum: [PACKET_ACTION.DROP, PACKET_ACTION.LOG_ONLY],
      default: PACKET_ACTION.DROP,
    },
    enabled: {
      type: Boolean,
      default: true,
      index: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 280,
      default: '',
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

ruleSchema.index({ type: 1, value: 1, direction: 1 }, { unique: true });

export const Rule = mongoose.model('Rule', ruleSchema);
