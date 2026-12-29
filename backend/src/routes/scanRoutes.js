import { Router } from 'express';
import {
  createSampleScan,
  createUploadScan,
  deleteScan,
  downloadFilteredPcap,
  exportScan,
  getPacketDetail,
  getScanById,
  getScanFlows,
  getScanPackets,
  listScans,
  rerunScan,
} from '../controllers/scanController.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { uploadPcap } from '../middleware/upload.js';

const router = Router();

router.get('/', asyncHandler(listScans));
router.post('/upload', uploadPcap.single('file'), asyncHandler(createUploadScan));
router.post('/sample', asyncHandler(createSampleScan));

router.route('/:id').get(asyncHandler(getScanById)).delete(asyncHandler(deleteScan));

router.post('/:id/rerun', asyncHandler(rerunScan));
router.get('/:id/flows', asyncHandler(getScanFlows));
router.get('/:id/packets', asyncHandler(getScanPackets));
router.get('/:id/packets/:packetIndex', asyncHandler(getPacketDetail));
router.get('/:id/export', asyncHandler(exportScan));
router.get('/:id/pcap', asyncHandler(downloadFilteredPcap));

export default router;
