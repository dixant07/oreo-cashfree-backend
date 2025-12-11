import { Router } from 'express';
import { VerificationController } from '../controllers/verification.controller';

const router = Router();

router.post('/bank-account', VerificationController.verifyBankAccount);
router.post('/pan', VerificationController.verifyPAN);
router.post('/gstin', VerificationController.verifyGSTIN);

export default router;
