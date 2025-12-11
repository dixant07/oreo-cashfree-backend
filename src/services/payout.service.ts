import { Cashfree } from 'cashfree-payout';
import { config } from '../config';

Cashfree.XClientId = config.payouts.clientId;
Cashfree.XClientSecret = config.payouts.clientSecret;
Cashfree.XEnvironment = config.payouts.env === 'PRODUCTION' ? Cashfree.Environment.PRODUCTION : Cashfree.Environment.SANDBOX;

export const payout = Cashfree;
