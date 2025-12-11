import { Request, Response } from 'express';
import { payout } from '../services/payout.service';
import { config } from '../config';

export class PayoutController {

    static async addBeneficiary(req: Request, res: Response) {
        try {
            const { beneficiaryId, name, email, phone, bankAccount, ifsc, address, city, state, postalCode } = req.body;

            const request = {
                beneficiary_id: beneficiaryId,
                beneficiary_name: name,
                beneficiary_contact_details: {
                    beneficiary_email: email,
                    beneficiary_phone: phone,
                    beneficiary_address: address,
                    beneficiary_city: city,
                    beneficiary_state: state,
                    beneficiary_postal_code: postalCode
                },
                beneficiary_instrument_details: {
                    bank_account_number: bankAccount,
                    bank_ifsc: ifsc
                }
            };

            const response = await payout.PayoutCreateBeneficiary(config.cashfree.apiVersion, undefined, request);
            res.json(response.data);
        } catch (error: any) {
            console.error('Error adding beneficiary:', error.response?.data || error.message);
            res.status(500).json({ error: error.response?.data?.message || 'Internal Server Error' });
        }
    }

    static async initiateTransfer(req: Request, res: Response) {
        try {
            const { transferId, amount, beneficiaryId, transferMode, remarks } = req.body;

            const request = {
                transfer_id: transferId,
                transfer_amount: amount,
                transfer_currency: 'INR',
                transfer_mode: transferMode || 'banktransfer',
                beneficiary_details: {
                    beneficiary_id: beneficiaryId
                },
                transfer_remarks: remarks
            };

            const response = await payout.PayoutInitiateTransfer(config.cashfree.apiVersion, undefined, request);
            res.json(response.data);
        } catch (error: any) {
            console.error('Error initiating transfer:', error.response?.data || error.message);
            res.status(500).json({ error: error.response?.data?.message || 'Internal Server Error' });
        }
    }
}
