import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const configPath = path.join(process.cwd(), 'config.json');
let fileConfig: any = {};

try {
    if (fs.existsSync(configPath)) {
        const fileContent = fs.readFileSync(configPath, 'utf-8');
        fileConfig = JSON.parse(fileContent);
        console.log('Loaded configuration from config.json');
    } else {
        console.warn('config.json not found, falling back to environment variables');
    }
} catch (error) {
    console.error('Error reading config.json:', error);
}

export const config = {
    port: fileConfig.server?.port || process.env.PORT || 8080,
    env: fileConfig.server?.env || process.env.NODE_ENV || 'development',
    cashfree: {
        appId: fileConfig.cashfree?.pg?.appId || process.env.CASHFREE_APP_ID || '',
        appSecret: fileConfig.cashfree?.pg?.appSecret || process.env.CASHFREE_APP_SECRET || '',
        env: fileConfig.cashfree?.pg?.env || process.env.CASHFREE_ENV || 'SANDBOX',
        apiVersion: fileConfig.cashfree?.pg?.apiVersion || '2023-08-01'
    },
    secureId: {
        appId: fileConfig.cashfree?.secureId?.appId || process.env.SECUREID_APP_ID || '',
        appSecret: fileConfig.cashfree?.secureId?.appSecret || process.env.SECUREID_APP_SECRET || ''
    },
    payouts: {
        clientId: fileConfig.cashfree?.payouts?.clientId || process.env.PAYOUTS_CLIENT_ID || '',
        clientSecret: fileConfig.cashfree?.payouts?.clientSecret || process.env.PAYOUTS_CLIENT_SECRET || '',
        env: fileConfig.cashfree?.payouts?.env || process.env.CASHFREE_ENV || 'SANDBOX'
    },
    verification: {
        clientId: fileConfig.cashfree?.verification?.clientId || process.env.VERIFICATION_CLIENT_ID || '',
        clientSecret: fileConfig.cashfree?.verification?.clientSecret || process.env.VERIFICATION_CLIENT_SECRET || '',
        env: fileConfig.cashfree?.verification?.env || process.env.CASHFREE_ENV || 'SANDBOX'
    },
    auth: {
        apiKey: fileConfig.auth?.apiKey || process.env.API_KEY || 'default-api-key',
        twoFactorSecret: fileConfig.auth?.twoFactorSecret || process.env.TWO_FACTOR_SECRET || ''
    },
    twoFactor: {
        publicKeyPath: fileConfig.cashfree?.twoFactor?.publicKeyPath || process.env.TWO_FA_PUBLIC_KEY_PEM_PATH || ''
    },
    firebase: {
        serviceAccount: fileConfig.firebase?.serviceAccount || process.env.FIREBASE_SERVICE_ACCOUNT || '',
        projectId: fileConfig.firebase?.projectId || process.env.FIREBASE_PROJECT_ID || ''
    }
};
