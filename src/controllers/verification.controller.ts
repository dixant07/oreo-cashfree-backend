import { Request, Response } from 'express';
import { verification } from '../services/verification.service';
import { config } from '../config';

export class VerificationController {

    static async verifyBankAccount(req: Request, res: Response) {
        try {
            const { verificationId, name, bankAccount, ifsc } = req.body;

            const request = {
                verification_id: verificationId,
                name: name,
                bank_account: bankAccount,
                ifsc: ifsc
            };

            const response = await verification.VrsReversePennyDropCreateRequest(request);
            res.json(response.data);
        } catch (error: any) {
            console.error('Error verifying bank account:', error.response?.data || error.message);
            res.status(500).json({ error: error.response?.data?.message || 'Internal Server Error' });
        }
    }

    static async verifyPAN(req: Request, res: Response) {
        try {
            const { verificationId, pan, name } = req.body;

            const request = {
                verification_id: verificationId,
                pan: pan,
                name: name // Optional for PAN Advance
            };

            const response = await verification.VrsPanAdvanceVerification(request);
            res.json(response.data);
        } catch (error: any) {
            console.error('Error verifying PAN:', error.response?.data || error.message);
            res.status(500).json({ error: error.response?.data?.message || 'Internal Server Error' });
        }
    }

    static async verifyGSTIN(req: Request, res: Response) {
        try {
            const { gstin, businessName } = req.body;

            const request = {
                GSTIN: gstin,
                business_name: businessName
            };

            const response = await verification.VrsGstinVerification(request);
            res.json(response.data);
        } catch (error: any) {
            console.error('Error verifying GSTIN:', error.response?.data || error.message);
            res.status(500).json({ error: error.response?.data?.message || 'Internal Server Error' });
        }
    }
}
