import { Router } from 'express';
import {
  createRule,
  deleteRule,
  getRuleById,
  getRuleMeta,
  listRules,
  seedDemoRules,
  toggleRule,
  updateRule,
} from '../controllers/ruleController.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

router.get('/meta', getRuleMeta);
router.post('/seed', asyncHandler(seedDemoRules));

router.route('/').get(asyncHandler(listRules)).post(asyncHandler(createRule));

router
  .route('/:id')
  .get(asyncHandler(getRuleById))
  .patch(asyncHandler(updateRule))
  .delete(asyncHandler(deleteRule));

router.patch('/:id/toggle', asyncHandler(toggleRule));

export default router;
