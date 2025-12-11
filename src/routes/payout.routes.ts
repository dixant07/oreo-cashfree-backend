import { Router } from 'express';
import { PayoutController } from '../controllers/payout.controller';

const router = Router();

router.post('/beneficiary', PayoutController.addBeneficiary);
router.post('/transfer', PayoutController.initiateTransfer);

export default router;
