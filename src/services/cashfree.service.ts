import { Cashfree, CFEnvironment } from 'cashfree-pg';
import { config } from '../config';

const cashfreeInstance = new Cashfree(
    config.cashfree.env === 'PRODUCTION' ? CFEnvironment.PRODUCTION : CFEnvironment.SANDBOX,
    config.cashfree.appId,
    config.cashfree.appSecret
);

// Set the API version on the instance
cashfreeInstance.XApiVersion = config.cashfree.apiVersion;

export const cashfree = cashfreeInstance;
