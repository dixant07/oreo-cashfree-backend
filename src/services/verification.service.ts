import { Cashfree } from 'cashfree-verification';
import { config } from '../config';

Cashfree.XClientId = config.verification.clientId;
Cashfree.XClientSecret = config.verification.clientSecret;
Cashfree.XEnvironment = config.verification.env === 'PRODUCTION' ? Cashfree.Environment.PRODUCTION : Cashfree.Environment.SANDBOX;

export const verification = Cashfree;
